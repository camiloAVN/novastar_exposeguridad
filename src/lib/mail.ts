import "server-only";
import { Resend } from "resend";
import { LeadThankYouEmail } from "@/emails/lead-thank-you";
import { SITE_URL } from "@/lib/site";

const apiKey = process.env.RESEND_API_KEY;

/** `null` cuando no hay API key: el sitio sigue funcionando sin enviar correos. */
const resend = apiKey ? new Resend(apiKey) : null;

const FROM = process.env.RESEND_FROM ?? "NovaStar <onboarding@resend.dev>";
const SALES_INBOX = process.env.RESEND_SALES_INBOX;

export type SendThankYouArgs = {
  to: string;
  name: string;
  productName: string;
  productSlug: string;
};

export type SendResult =
  | { sent: true; messageId: string | null }
  | { sent: false; reason: string };

/** Correo de agradecimiento para el interesado. */
export async function sendLeadThankYouEmail({
  to,
  name,
  productName,
  productSlug,
}: SendThankYouArgs): Promise<SendResult> {
  if (!resend) {
    return { sent: false, reason: "RESEND_API_KEY no configurada" };
  }

  const firstName = name.split(" ")[0] || name;
  const productUrl =
    productSlug === "asesoria-general"
      ? `${SITE_URL}/#productos`
      : `${SITE_URL}/productos/${productSlug}`;

  try {
    const { data, error } = await resend.emails.send({
      from: FROM,
      to,
      subject: `${firstName}, gracias por tu solicitud sobre ${productName}`,
      react: LeadThankYouEmail({
        name,
        productName,
        siteUrl: SITE_URL,
        productUrl,
      }),
    });

    if (error) {
      return { sent: false, reason: error.message };
    }

    return { sent: true, messageId: data?.id ?? null };
  } catch (error) {
    return {
      sent: false,
      reason: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

export type SalesNotificationArgs = {
  name: string;
  email: string;
  phone: string;
  company?: string;
  productName: string;
  message?: string;
};

/** Aviso interno al equipo comercial (opcional, solo si hay bandeja configurada). */
export async function sendSalesNotification(
  lead: SalesNotificationArgs,
): Promise<SendResult> {
  if (!resend || !SALES_INBOX) {
    return { sent: false, reason: "Notificación interna deshabilitada" };
  }

  const rows = [
    ["Nombre", lead.name],
    ["Correo", lead.email],
    ["Teléfono", lead.phone],
    ["Empresa", lead.company ?? "—"],
    ["Producto", lead.productName],
    ["Mensaje", lead.message ?? "—"],
  ];

  try {
    const { data, error } = await resend.emails.send({
      from: FROM,
      to: SALES_INBOX,
      replyTo: lead.email,
      subject: `Nuevo lead: ${lead.name} — ${lead.productName}`,
      html: `
        <h2 style="font-family:sans-serif">Nuevo lead desde la landing</h2>
        <table style="font-family:sans-serif;border-collapse:collapse">
          ${rows
            .map(
              ([label, value]) =>
                `<tr><td style="padding:6px 14px 6px 0;color:#666">${label}</td><td style="padding:6px 0"><strong>${escapeHtml(
                  value,
                )}</strong></td></tr>`,
            )
            .join("")}
        </table>
        <p style="font-family:sans-serif"><a href="${SITE_URL}/dashboard/leads">Abrir el dashboard</a></p>
      `,
    });

    if (error) return { sent: false, reason: error.message };
    return { sent: true, messageId: data?.id ?? null };
  } catch (error) {
    return {
      sent: false,
      reason: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
