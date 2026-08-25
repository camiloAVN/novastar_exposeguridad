import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

export type LeadThankYouProps = {
  name: string;
  productName: string;
  siteUrl: string;
  productUrl?: string;
};

/**
 * Correo de agradecimiento que recibe el interesado apenas envía el
 * formulario. Usa la misma paleta de la landing (azul noche + cian).
 */
export function LeadThankYouEmail({
  name,
  productName,
  siteUrl,
  productUrl,
}: LeadThankYouProps) {
  const firstName = name.split(" ")[0] || name;

  return (
    <Html lang="es">
      <Head />
      <Preview>
        {`¡Gracias por tu solicitud, ${firstName}! Pronto te contactaremos.`}
      </Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={header}>
            <Text style={brand}>
              NOVA<span style={brandAccent}>STAR</span>
            </Text>
            <Text style={brandSub}>Tecnología LED de control y visualización</Text>
          </Section>

          <Section style={card}>
            <Heading style={h1}>¡Hola, {firstName}!</Heading>

            <Text style={paragraph}>
              Gracias por escribirnos. Ya recibimos tu solicitud de información
              sobre <strong style={strong}>{productName}</strong> y quedó
              registrada en nuestro sistema.
            </Text>

            <Section style={highlightBox}>
              <Text style={highlightLabel}>Producto de interés</Text>
              <Text style={highlightValue}>{productName}</Text>
            </Section>

            <Text style={paragraph}>
              En las próximas horas hábiles uno de nuestros asesores te
              enviará la ficha técnica completa, las opciones de configuración
              y una propuesta ajustada a tu proyecto.
            </Text>

            <Text style={paragraph}>
              Si quieres adelantar la conversación, puedes responder este
              correo contándonos el tamaño de la pantalla, el pixel pitch y el
              tipo de instalación. Con esos datos la cotización llega mucho más
              precisa.
            </Text>

            <Section style={buttonWrapper}>
              <Link href={productUrl ?? siteUrl} style={button}>
                Ver detalles técnicos
              </Link>
            </Section>

            <Hr style={divider} />

            <Text style={smallPrint}>
              Este mensaje se generó automáticamente al recibir tu solicitud en{" "}
              <Link href={siteUrl} style={inlineLink}>
                nuestro sitio web
              </Link>
              . Si no fuiste tú, puedes ignorarlo.
            </Text>
          </Section>

          <Section style={footer}>
            <Text style={footerText}>
              NovaStar · Soluciones de control y visualización LED
            </Text>
            <Text style={footerText}>
              <Link href={siteUrl} style={footerLink}>
                {siteUrl.replace(/^https?:\/\//, "")}
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default LeadThankYouEmail;

/* ---------------------------------- estilos --------------------------------- */

const body: React.CSSProperties = {
  backgroundColor: "#050b1a",
  margin: 0,
  padding: "32px 12px",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
};

const container: React.CSSProperties = {
  maxWidth: "600px",
  margin: "0 auto",
};

const header: React.CSSProperties = {
  textAlign: "center",
  paddingBottom: "24px",
};

const brand: React.CSSProperties = {
  color: "#ffffff",
  fontSize: "28px",
  fontWeight: 800,
  letterSpacing: "4px",
  margin: 0,
};

const brandAccent: React.CSSProperties = {
  color: "#22d3ee",
};

const brandSub: React.CSSProperties = {
  color: "#7b8db0",
  fontSize: "12px",
  letterSpacing: "1px",
  textTransform: "uppercase",
  margin: "6px 0 0",
};

const card: React.CSSProperties = {
  backgroundColor: "#0d1729",
  border: "1px solid #1c2b47",
  borderRadius: "16px",
  padding: "36px 32px",
};

const h1: React.CSSProperties = {
  color: "#ffffff",
  fontSize: "24px",
  fontWeight: 700,
  margin: "0 0 18px",
};

const paragraph: React.CSSProperties = {
  color: "#c3cfe4",
  fontSize: "15px",
  lineHeight: "26px",
  margin: "0 0 16px",
};

const strong: React.CSSProperties = {
  color: "#ffffff",
};

const highlightBox: React.CSSProperties = {
  backgroundColor: "#0a1a2f",
  border: "1px solid #1f3b5c",
  borderRadius: "12px",
  padding: "16px 20px",
  margin: "8px 0 22px",
};

const highlightLabel: React.CSSProperties = {
  color: "#22d3ee",
  fontSize: "11px",
  letterSpacing: "1.5px",
  textTransform: "uppercase",
  margin: "0 0 4px",
};

const highlightValue: React.CSSProperties = {
  color: "#ffffff",
  fontSize: "17px",
  fontWeight: 700,
  margin: 0,
};

const buttonWrapper: React.CSSProperties = {
  textAlign: "center",
  padding: "10px 0 4px",
};

const button: React.CSSProperties = {
  backgroundColor: "#22d3ee",
  color: "#04121f",
  fontSize: "15px",
  fontWeight: 700,
  textDecoration: "none",
  padding: "13px 28px",
  borderRadius: "999px",
  display: "inline-block",
};

const divider: React.CSSProperties = {
  borderColor: "#1c2b47",
  margin: "28px 0 18px",
};

const smallPrint: React.CSSProperties = {
  color: "#6f81a3",
  fontSize: "12px",
  lineHeight: "20px",
  margin: 0,
};

const inlineLink: React.CSSProperties = {
  color: "#22d3ee",
  textDecoration: "underline",
};

const footer: React.CSSProperties = {
  textAlign: "center",
  padding: "22px 0 0",
};

const footerText: React.CSSProperties = {
  color: "#5d6e8e",
  fontSize: "12px",
  margin: "3px 0",
};

const footerLink: React.CSSProperties = {
  color: "#7f93b5",
  textDecoration: "none",
};
