"use server";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { loginSchema } from "@/lib/validations";
import { checkLoginThrottle, lockMessage } from "@/lib/login-throttle";

export type LoginState = {
  error: string | null;
};

/** Mismo texto siempre, exista o no la cuenta: no se filtra que correos son validos. */
const ERROR_GENERICO = "Correo o contraseña incorrectos.";

async function ipDelCliente(): Promise<string> {
  const lista = await headers();
  const forwarded = lista.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return lista.get("x-real-ip") ?? "desconocida";
}

/** Server action del formulario de login. */
export async function authenticate(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  // Se valida el formato antes de tocar la base de datos.
  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) return { error: ERROR_GENERICO };

  // El bloqueo real lo aplica `authorize()` en src/auth.ts; esta consulta
  // solo existe para poder decirle al usuario cuantos minutos faltan.
  const veredicto = await checkLoginThrottle(parsed.data.email, await ipDelCliente());
  if (veredicto.blocked) {
    return { error: lockMessage(veredicto.retryAfterSeconds) };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        // Puede ser contraseña mala o el bloqueo que acaba de saltar.
        const ahora = await checkLoginThrottle(parsed.data.email, await ipDelCliente());
        if (ahora.blocked) return { error: lockMessage(ahora.retryAfterSeconds) };
        return { error: ERROR_GENERICO };
      }
      return { error: "No pudimos iniciar sesión. Inténtalo de nuevo." };
    }
    throw error;
  }

  // Fuera del try: `redirect()` funciona lanzando una excepcion, y el catch
  // de arriba la convertiria en un error de login.
  redirect("/dashboard/leads");
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}
