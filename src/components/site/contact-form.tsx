"use client";

import { useEffect, useRef, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Loader2,
  MailCheck,
  RotateCcw,
  Send,
} from "lucide-react";
import { PRODUCT_OPTIONS } from "@/data/products";
import { leadSchema, zodErrorToFieldErrors } from "@/lib/validations";
import { useLeadFormStore } from "@/store/lead-form-store";
import { useUIStore } from "@/store/ui-store";

type ContactFormProps = {
  /** Producto preseleccionado (por ejemplo al llegar desde una ficha técnica). */
  defaultProductSlug?: string;
  onSuccess?: () => void;
  compact?: boolean;
};

export function ContactForm({
  defaultProductSlug,
  onSuccess,
  compact = false,
}: ContactFormProps) {
  const {
    values,
    errors,
    status,
    feedback,
    emailDelivered,
    setField,
    setErrors,
    setStatus,
    setFeedback,
    setEmailDelivered,
    resetAfterSuccess,
  } = useLeadFormStore();

  const selectedProductSlug = useUIStore((state) => state.selectedProductSlug);
  const contenedorRef = useRef<HTMLDivElement>(null);

  // Al confirmar, el check reemplaza al formulario: si el visitante estaba
  // abajo (típico en móvil, el botón queda al final) no lo vería. Lo traemos
  // a la vista.
  useEffect(() => {
    if (status !== "success") return;
    contenedorRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [status]);

  // Preselecciona el producto cuando se abre desde una tarjeta o ficha.
  useEffect(() => {
    const preset = defaultProductSlug ?? selectedProductSlug;
    if (preset && !values.productSlug) {
      setField("productSlug", preset);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultProductSlug, selectedProductSlug]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const payload = {
      ...values,
      website: "", // honeypot
    };

    const parsed = leadSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(zodErrorToFieldErrors(parsed.error));
      setStatus("error");
      setFeedback("Revisa los campos marcados en rojo.");
      return;
    }

    setStatus("submitting");
    setErrors({});
    setFeedback(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus("error");
        setErrors(data.errors ?? {});
        setFeedback(data.message ?? "No pudimos enviar tu solicitud.");
        return;
      }

      setStatus("success");
      setEmailDelivered(Boolean(data.emailSent));
      setFeedback(data.message);
      resetAfterSuccess();
      onSuccess?.();
    } catch {
      setStatus("error");
      setFeedback(
        "No pudimos conectarnos con el servidor. Verifica tu conexión e inténtalo de nuevo.",
      );
    }
  }

  if (status === "success") {
    return (
      <div ref={contenedorRef}>
        <div
          role="status"
          aria-live="polite"
          className="nova-card relative overflow-hidden p-7 text-center sm:p-10"
        >
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-nova-400/20 blur-[90px]"
            aria-hidden
          />

          <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
            {/* Onda expansiva detrás del check */}
            <span
              className="absolute inset-0 animate-ping rounded-full bg-nova-400/25"
              aria-hidden
            />
            <span className="nova-check relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-nova-300 to-nova-500 shadow-[0_0_55px_-6px_rgba(34,211,238,0.95)]">
              <Check className="h-12 w-12 text-night-950" strokeWidth={3.5} />
            </span>
          </div>

          <h3 className="mt-7 text-2xl font-extrabold text-white sm:text-3xl">
            ¡Solicitud enviada!
          </h3>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            {feedback}
          </p>

          <p className="mx-auto mt-5 flex max-w-sm items-center justify-center gap-2 rounded-full bg-night-900 px-4 py-2.5 text-xs leading-snug text-nova-300">
            <MailCheck className="h-4 w-4 shrink-0" />
            {emailDelivered
              ? "Te enviamos un correo de confirmación. Revisa también la carpeta de spam."
              : "Ya registramos tus datos. Un asesor te contactará muy pronto."}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => {
                setStatus("idle");
                setFeedback(null);
              }}
              className="flex items-center justify-center gap-2 rounded-full border border-night-500 px-6 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-nova-400/60 hover:text-nova-300"
            >
              <RotateCcw className="h-4 w-4" />
              Enviar otra solicitud
            </button>
            <Link
              href="/"
              className="flex items-center justify-center gap-2 rounded-full bg-nova-400 px-6 py-3.5 text-sm font-semibold text-night-950 transition-colors hover:bg-nova-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={contenedorRef}>
      <form
        onSubmit={handleSubmit}
        noValidate
        className={compact ? "space-y-4" : "nova-card space-y-5 p-5 sm:p-8"}
      >
        {!compact && (
          <div className="mb-1">
            <h3 className="text-xl font-bold text-white">
              Cuéntanos qué necesitas
            </h3>
            <p className="mt-1.5 text-sm text-slate-400">
              Te respondemos con la ficha técnica y una propuesta a la medida.
            </p>
          </div>
        )}

        {/* Honeypot: invisible para personas, atractivo para bots */}
        <div className="hidden" aria-hidden>
          <label htmlFor="website">No llenar este campo</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="name"
            label="Nombre completo"
            required
            value={values.name}
            error={errors.name}
            onChange={(value) => setField("name", value)}
            placeholder="Ana María Pérez"
            autoComplete="name"
          />
          <Field
            id="email"
            label="Correo electrónico"
            type="email"
            required
            value={values.email}
            error={errors.email}
            onChange={(value) => setField("email", value)}
            placeholder="ana@empresa.com"
            autoComplete="email"
            inputMode="email"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="phone"
            label="Teléfono"
            type="tel"
            required
            value={values.phone}
            error={errors.phone}
            onChange={(value) => setField("phone", value)}
            placeholder="+57 300 000 0000"
            autoComplete="tel"
            inputMode="tel"
          />
          <Field
            id="company"
            label="Empresa"
            optional
            value={values.company}
            error={errors.company}
            onChange={(value) => setField("company", value)}
            placeholder="Nombre de tu empresa"
            autoComplete="organization"
          />
        </div>

        <div>
          <label htmlFor="productSlug" className={labelClass}>
            Producto de interés <span className="text-nova-400">*</span>
          </label>
          <select
            id="productSlug"
            name="productSlug"
            value={values.productSlug}
            onChange={(event) => setField("productSlug", event.target.value)}
            aria-invalid={Boolean(errors.productSlug)}
            className={`${inputClass} ${
              errors.productSlug ? "border-red-500/70" : ""
            }`}
          >
            <option value="">Selecciona un producto…</option>
            {PRODUCT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError message={errors.productSlug} />
        </div>

        <div>
          <label htmlFor="message" className={labelClass}>
            Mensaje <span className="text-slate-500">(opcional)</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            value={values.message}
            onChange={(event) => setField("message", event.target.value)}
            placeholder="Tamaño de la pantalla, pixel pitch, tipo de instalación…"
            className={`${inputClass} resize-none ${
              errors.message ? "border-red-500/70" : ""
            }`}
          />
          <FieldError message={errors.message} />
        </div>

        {status === "error" && feedback && (
          <p className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {feedback}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "submitting"}
          className="flex w-full touch-manipulation items-center justify-center gap-2 rounded-full bg-nova-400 px-6 py-4 text-base font-semibold text-night-950 transition-colors hover:bg-nova-300 disabled:cursor-not-allowed disabled:opacity-60 sm:py-3.5"
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Enviando…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Enviar solicitud
            </>
          )}
        </button>

        <p className="text-center text-xs text-slate-500">
          Al enviar aceptas que te contactemos por correo o teléfono para
          atender tu solicitud.
        </p>
      </form>
    </div>
  );
}

/* --------------------------------- piezas --------------------------------- */

const labelClass = "mb-1.5 block text-sm font-medium text-slate-300";

// `text-base` (16px) no es capricho: con menos, iOS Safari hace zoom al
// enfocar el campo y descuadra la página en el celular.
const inputClass =
  "w-full rounded-xl border border-night-600 bg-night-900/60 px-4 py-3.5 text-base text-white placeholder:text-slate-600 transition-colors focus:border-nova-400 focus:outline-none sm:py-3 sm:text-sm";

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  required = false,
  optional = false,
  placeholder,
  autoComplete,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  required?: boolean;
  optional?: boolean;
  placeholder?: string;
  autoComplete?: string;
  /** Teclado que abre el móvil (numérico para el teléfono, etc.). */
  inputMode?: "text" | "tel" | "email" | "numeric";
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}{" "}
        {required && <span className="text-nova-400">*</span>}
        {optional && <span className="text-slate-500">(opcional)</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass} ${error ? "border-red-500/70" : ""}`}
      />
      <FieldError message={error} />
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-red-400">{message}</p>;
}
