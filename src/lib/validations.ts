import { z } from "zod";
import { PRODUCT_SLUGS } from "@/data/products";

/** Formulario público de contacto de la landing. */
export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Escribe tu nombre completo (mínimo 3 caracteres)")
    .max(120, "El nombre es demasiado largo"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "El correo es obligatorio")
    .email("Escribe un correo electrónico válido")
    .max(160, "El correo es demasiado largo"),
  phone: z
    .string()
    .trim()
    .min(7, "El teléfono debe tener al menos 7 dígitos")
    .max(25, "El teléfono es demasiado largo")
    .regex(
      /^[+]?[\d\s().-]{7,25}$/,
      "El teléfono solo puede tener números, espacios y los signos + ( ) - .",
    ),
  company: z
    .string()
    .trim()
    .max(140, "El nombre de la empresa es demasiado largo")
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  /**
   * Producto de interes. Ya NO se pregunta en el formulario: solo llega
   * cuando el visitante entra desde la ficha de un producto. Por eso es
   * opcional, pero si llega tiene que ser un slug real del catalogo.
   */
  productSlug: z
    .string()
    .refine(
      (value) => value === "" || PRODUCT_SLUGS.includes(value),
      "Producto no reconocido",
    )
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  message: z
    .string()
    .trim()
    .max(1000, "El mensaje no puede superar los 1000 caracteres")
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  /** Campo trampa anti-spam: debe llegar vacío. */
  website: z.string().max(0).optional().or(z.literal("")),
});

export type LeadInput = z.input<typeof leadSchema>;
export type LeadPayload = z.output<typeof leadSchema>;

/** Credenciales del login de administradores. */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "El correo es obligatorio")
    .email("Correo electrónico inválido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export type LoginInput = z.infer<typeof loginSchema>;

/** Actualización de un lead desde el dashboard. */
export const leadUpdateSchema = z.object({
  status: z
    .enum(["NUEVO", "CONTACTADO", "EN_PROCESO", "CERRADO", "DESCARTADO"])
    .optional(),
  notes: z.string().trim().max(2000).optional(),
});

/** Convierte los errores de Zod en un mapa { campo: mensaje }. */
export function zodErrorToFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}
