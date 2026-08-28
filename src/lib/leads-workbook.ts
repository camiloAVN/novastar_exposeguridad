import ExcelJS from "exceljs";
import { LEAD_STATUS_LABELS } from "@/lib/lead-status";

/** Lo mínimo que necesita la hoja de cálculo de cada lead. */
export type LeadParaExportar = {
  name: string;
  email: string;
  phone: string;
  company: string | null;
  productName: string;
  status: string;
  message: string | null;
  notes: string | null;
  createdAt: Date;
};

/** Paleta del panel, para que el archivo se vea como el sitio. */
const AZUL_NOCHE = "FF0B1220";
const CIAN = "FF22D3EE";
const CIAN_OSCURO = "FF155E75";
const GRIS_SUAVE = "FF94A3B8";
const TEXTO = "FF1E293B";
const FILA_PAR = "FFF1F5F9";
const BORDE = "FFCBD5E1";

/** Color de fondo de la celda de estado, uno por estado. */
const COLOR_ESTADO: Record<string, string> = {
  NUEVO: "FFCFFAFE",
  CONTACTADO: "FFDBEAFE",
  EN_PROCESO: "FFFEF3C7",
  CERRADO: "FFD1FAE5",
  DESCARTADO: "FFE2E8F0",
};

const COLUMNAS = [
  { header: "#", key: "indice", width: 5 },
  { header: "Nombre", key: "name", width: 26 },
  { header: "Correo electrónico", key: "email", width: 32 },
  { header: "Teléfono", key: "phone", width: 18 },
  { header: "Empresa", key: "company", width: 24 },
  { header: "Producto de interés", key: "productName", width: 30 },
  { header: "Estado", key: "status", width: 14 },
  { header: "Mensaje", key: "message", width: 45 },
  { header: "Notas internas", key: "notes", width: 30 },
  { header: "Fecha de registro", key: "createdAt", width: 20 },
];

/** Fila donde arranca la tabla; encima va la portada. */
const FILA_ENCABEZADO = 4;

/** El panel lo usa el equipo comercial en Colombia. */
const ZONA = "America/Bogota";

/**
 * Pasa una fecha a la hora de pared de Bogotá.
 *
 * Excel guarda las fechas sin zona horaria y exceljs las serializa con los
 * componentes UTC. En Vercel el servidor corre en UTC, así que sin esto un
 * lead recibido a las 14:32 en Bogotá aparecería en la hoja como las 19:32.
 * Se reconstruye la fecha con los componentes de Bogotá para que la celda
 * muestre lo mismo que el dashboard, y siga siendo una fecha de verdad
 * (ordenable y filtrable), no un texto.
 */
function aHoraDeBogota(fecha: Date): Date {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(fecha);

  const valor = (tipo: Intl.DateTimeFormatPartTypes) =>
    Number(partes.find((parte) => parte.type === tipo)?.value ?? 0);

  return new Date(
    Date.UTC(
      valor("year"),
      valor("month") - 1,
      valor("day"),
      valor("hour"),
      valor("minute"),
      valor("second"),
    ),
  );
}

/**
 * Arma el .xlsx de los leads, ya formateado.
 *
 * Antes esto era un CSV plano: Excel en español usa `;` como separador de
 * lista, así que el archivo separado por comas caía entero en la columna A y
 * había que repartirlo a mano. Una hoja de verdad evita ese paso y además
 * deja los encabezados fijos, los filtros puestos y el estado con color.
 */
export async function buildLeadsWorkbook(
  leads: LeadParaExportar[],
): Promise<ExcelJS.Workbook> {
  const libro = new ExcelJS.Workbook();
  libro.creator = "NovaStar";
  libro.created = new Date();

  const hoja = libro.addWorksheet("Leads", {
    views: [{ state: "frozen", ySplit: FILA_ENCABEZADO }],
    pageSetup: {
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  });

  hoja.columns = COLUMNAS.map(({ key, width }) => ({ key, width }));

  const ultimaColumna = COLUMNAS.length;
  const letraFinal = hoja.getColumn(ultimaColumna).letter;

  /* ------------------------------- portada ------------------------------- */

  hoja.mergeCells(1, 1, 1, ultimaColumna);
  const titulo = hoja.getCell("A1");
  titulo.value = "NovaStar · Solicitudes de información";
  titulo.font = { name: "Calibri", size: 16, bold: true, color: { argb: CIAN } };
  titulo.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: AZUL_NOCHE },
  };
  titulo.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  hoja.getRow(1).height = 30;

  hoja.mergeCells(2, 1, 2, ultimaColumna);
  const subtitulo = hoja.getCell("A2");
  const generado = new Date().toLocaleString("es-CO", {
    timeZone: ZONA,
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  subtitulo.value = `${leads.length} ${
    leads.length === 1 ? "registro" : "registros"
  } · Exportado el ${generado}`;
  subtitulo.font = { name: "Calibri", size: 10, color: { argb: GRIS_SUAVE } };
  subtitulo.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: AZUL_NOCHE },
  };
  subtitulo.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  hoja.getRow(2).height = 18;

  hoja.getRow(3).height = 6; // respiro entre la portada y la tabla

  /* ------------------------------ encabezado ----------------------------- */

  const encabezado = hoja.getRow(FILA_ENCABEZADO);
  encabezado.values = COLUMNAS.map((columna) => columna.header);
  encabezado.height = 24;
  encabezado.eachCell((celda) => {
    celda.font = {
      name: "Calibri",
      size: 11,
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    celda.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: CIAN_OSCURO },
    };
    celda.alignment = {
      vertical: "middle",
      horizontal: "center",
      wrapText: true,
    };
    celda.border = {
      top: { style: "thin", color: { argb: CIAN_OSCURO } },
      left: { style: "thin", color: { argb: CIAN_OSCURO } },
      bottom: { style: "thin", color: { argb: CIAN_OSCURO } },
      right: { style: "thin", color: { argb: CIAN_OSCURO } },
    };
  });

  /* -------------------------------- filas -------------------------------- */

  leads.forEach((lead, indice) => {
    const fila = hoja.addRow({
      indice: indice + 1,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company ?? "—",
      productName: lead.productName,
      status: LEAD_STATUS_LABELS[lead.status as keyof typeof LEAD_STATUS_LABELS] ??
        lead.status,
      message: lead.message ?? "—",
      notes: lead.notes ?? "—",
      createdAt: aHoraDeBogota(lead.createdAt),
    });

    const par = indice % 2 === 1;
    fila.height = 22;

    fila.eachCell((celda) => {
      celda.font = { name: "Calibri", size: 11, color: { argb: TEXTO } };
      celda.alignment = { vertical: "top", wrapText: true };
      celda.border = {
        top: { style: "hair", color: { argb: BORDE } },
        left: { style: "hair", color: { argb: BORDE } },
        bottom: { style: "hair", color: { argb: BORDE } },
        right: { style: "hair", color: { argb: BORDE } },
      };
      if (par) {
        celda.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: FILA_PAR },
        };
      }
    });

    fila.getCell("indice").alignment = { vertical: "top", horizontal: "center" };

    // El correo y el teléfono quedan pulsables desde Excel.
    fila.getCell("email").value = {
      text: lead.email,
      hyperlink: `mailto:${lead.email}`,
    };
    fila.getCell("email").font = {
      name: "Calibri",
      size: 11,
      color: { argb: CIAN_OSCURO },
      underline: true,
    };

    const telefonoLimpio = lead.phone.replace(/[^\d+]/g, "");
    if (telefonoLimpio) {
      fila.getCell("phone").value = {
        text: lead.phone,
        hyperlink: `tel:${telefonoLimpio}`,
      };
      fila.getCell("phone").font = {
        name: "Calibri",
        size: 11,
        color: { argb: CIAN_OSCURO },
        underline: true,
      };
    }

    const estado = fila.getCell("status");
    estado.alignment = { vertical: "top", horizontal: "center" };
    estado.font = { name: "Calibri", size: 11, bold: true, color: { argb: TEXTO } };
    estado.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_ESTADO[lead.status] ?? FILA_PAR },
    };

    const fecha = fila.getCell("createdAt");
    fecha.numFmt = "dd/mm/yyyy hh:mm";
    fecha.alignment = { vertical: "top", horizontal: "center" };
  });

  // Filtros en la cabecera para ordenar y buscar sin tocar nada más.
  if (leads.length > 0) {
    hoja.autoFilter = {
      from: `A${FILA_ENCABEZADO}`,
      to: `${letraFinal}${FILA_ENCABEZADO + leads.length}`,
    };
  }

  return libro;
}
