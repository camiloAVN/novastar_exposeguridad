/**
 * Catálogo de productos NovaStar.
 *
 * Esta es la única fuente de verdad del catálogo: lo consume la landing,
 * las páginas de detalle, el selector del formulario de contacto y el
 * dashboard. Para agregar / editar un producto basta con tocar este archivo.
 */

export type ProductCategory =
  | "controladores"
  | "procesadores"
  | "tarjetas"
  | "reproductores"
  | "software";

export type SpecGroup = {
  title: string;
  specs: { label: string; value: string }[];
};

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  category: ProductCategory;
  description: string;
  /** Titulares cortos que se muestran en la tarjeta del catálogo. */
  highlights: string[];
  /** Ficha técnica completa, agrupada por bloques. */
  specGroups: SpecGroup[];
  applications: string[];
  featured?: boolean;
};

export const CATEGORIES: {
  id: ProductCategory;
  label: string;
  description: string;
}[] = [
  {
    id: "controladores",
    label: "Controladores todo en uno",
    description:
      "Procesamiento de video y envío de señal en un solo equipo, listos para instalar.",
  },
  {
    id: "procesadores",
    label: "Procesadores de video",
    description:
      "Escalado, multiventana y conmutación sin cortes para pantallas de gran formato.",
  },
  {
    id: "tarjetas",
    label: "Tarjetas receptoras",
    description:
      "El corazón del gabinete LED: calibración, alta escala de grises y bajo brillo.",
  },
  {
    id: "reproductores",
    label: "Reproductores multimedia",
    description:
      "Cartelería digital sincronizada y gestionada de forma remota.",
  },
  {
    id: "software",
    label: "Software y nube",
    description:
      "Configuración, publicación de contenido y monitoreo 24/7 de toda la red.",
  },
];

export const PRODUCTS: Product[] = [
  {
    slug: "vx1000-pro",
    name: "NovaStar VX1000 Pro",
    tagline: "Controlador todo en uno de 6,5 millones de píxeles",
    category: "controladores",
    featured: true,
    description:
      "Combina procesador de video y tarjeta emisora en un solo chasis. Pensado para pantallas LED de gran formato en salas de control, auditorios y eventos donde se necesita conmutación sin cortes y respaldo de señal.",
    highlights: [
      "6.500.000 px de capacidad de carga",
      "20 puertos Ethernet + 4 puertos ópticos",
      "Conmutación sin cortes y respaldo caliente",
    ],
    specGroups: [
      {
        title: "Capacidad",
        specs: [
          { label: "Capacidad de carga", value: "6.500.000 píxeles" },
          { label: "Ancho máximo", value: "16.384 px" },
          { label: "Alto máximo", value: "8.192 px" },
          { label: "Puertos Ethernet", value: "20 × Gigabit RJ45" },
          { label: "Puertos ópticos", value: "4 × 10G (multimodo LC)" },
        ],
      },
      {
        title: "Entradas de video",
        specs: [
          { label: "HDMI", value: "2 × HDMI 2.0 (4K@60Hz 4:4:4)" },
          { label: "DisplayPort", value: "1 × DP 1.2 (4K@60Hz)" },
          { label: "3G-SDI", value: "2 × entrada + 1 × loop out" },
          { label: "DVI", value: "2 × Single Link DVI" },
          { label: "Capas por pantalla", value: "Hasta 4 capas 4K + 1 capa OSD" },
        ],
      },
      {
        title: "Procesamiento",
        specs: [
          { label: "Profundidad de bits", value: "10 bits por color" },
          { label: "Escala de grises", value: "16 bits (LED)" },
          { label: "Frecuencia de refresco", value: "Hasta 7.680 Hz" },
          { label: "Espacio de color", value: "HDR10 / HLG, BT.2020" },
          { label: "Latencia", value: "1 cuadro (< 20 ms)" },
        ],
      },
      {
        title: "Físico y eléctrico",
        specs: [
          { label: "Formato", value: "Rack 19\" 2U" },
          { label: "Dimensiones", value: "482,6 × 401 × 88,1 mm" },
          { label: "Peso", value: "6,8 kg" },
          { label: "Alimentación", value: "100–240 V AC, 50/60 Hz, doble fuente" },
          { label: "Consumo", value: "≤ 150 W" },
          { label: "Temperatura de operación", value: "-20 °C a 60 °C" },
        ],
      },
      {
        title: "Control",
        specs: [
          { label: "Software", value: "NovaLCT, V-Can, COEX LCT" },
          { label: "Redundancia", value: "Backup de emisora y de fuente de poder" },
          { label: "Interfaces de control", value: "USB tipo B, Ethernet, RS232" },
          { label: "Pantalla frontal", value: "LCD a color + perilla de navegación" },
        ],
      },
    ],
    applications: [
      "Salas de control y monitoreo",
      "Auditorios y centros de convenciones",
      "Escenarios y eventos en vivo",
      "Pantallas corporativas de gran formato",
    ],
  },
  {
    slug: "vx600-pro",
    name: "NovaStar VX600 Pro",
    tagline: "Todo en uno compacto de 3,9 millones de píxeles",
    category: "controladores",
    featured: true,
    description:
      "La versión compacta de la familia VX Pro. Ideal para instalaciones fijas de tamaño medio: recibe la señal, la escala y la envía a la pantalla sin equipos intermedios.",
    highlights: [
      "3.900.000 px de capacidad de carga",
      "12 puertos Gigabit + 2 ópticos",
      "Chasis 1U, instalación en rack",
    ],
    specGroups: [
      {
        title: "Capacidad",
        specs: [
          { label: "Capacidad de carga", value: "3.900.000 píxeles" },
          { label: "Ancho máximo", value: "10.240 px" },
          { label: "Alto máximo", value: "8.192 px" },
          { label: "Puertos Ethernet", value: "12 × Gigabit RJ45" },
          { label: "Puertos ópticos", value: "2 × 10G" },
        ],
      },
      {
        title: "Entradas de video",
        specs: [
          { label: "HDMI", value: "1 × HDMI 2.0 (4K@60Hz)" },
          { label: "DisplayPort", value: "1 × DP 1.2" },
          { label: "3G-SDI", value: "1 × entrada con loop out" },
          { label: "DVI", value: "1 × Single Link" },
          { label: "Capas", value: "Hasta 2 capas + PIP" },
        ],
      },
      {
        title: "Procesamiento",
        specs: [
          { label: "Profundidad de bits", value: "10 bits" },
          { label: "Refresco de pantalla", value: "Hasta 3.840 Hz" },
          { label: "Baja latencia", value: "Modo de 1 cuadro" },
          { label: "Ajustes de imagen", value: "Brillo, gamma, temperatura de color, 3D LUT" },
        ],
      },
      {
        title: "Físico y eléctrico",
        specs: [
          { label: "Formato", value: "Rack 19\" 1U" },
          { label: "Dimensiones", value: "482,6 × 315 × 44,5 mm" },
          { label: "Peso", value: "3,6 kg" },
          { label: "Alimentación", value: "100–240 V AC" },
          { label: "Consumo", value: "≤ 80 W" },
        ],
      },
    ],
    applications: [
      "Salas de juntas y showrooms",
      "Retail y vitrinas digitales",
      "Iglesias y auditorios medianos",
      "Estudios de televisión pequeños",
    ],
  },
  {
    slug: "mx40-pro",
    name: "NovaStar MX40 Pro",
    tagline: "Controlador insignia con arquitectura COEX",
    category: "controladores",
    featured: true,
    description:
      "El controlador tope de gama de NovaStar. Arquitectura COEX con procesamiento 4K×4, calibración píxel a píxel y herramientas de producción en vivo como Ultra-Low Latency y sincronización con cámara.",
    highlights: [
      "9.000.000 px con 4 entradas 4K",
      "Latencia ultra baja de 1 ms",
      "Sincronización de cámara / Anti-flicker",
    ],
    specGroups: [
      {
        title: "Capacidad",
        specs: [
          { label: "Capacidad de carga", value: "9.000.000 píxeles" },
          { label: "Puertos Ethernet", value: "20 × Gigabit" },
          { label: "Puertos ópticos", value: "4 × 10G" },
          { label: "Resolución de salida", value: "Hasta 16.384 × 8.192" },
        ],
      },
      {
        title: "Entradas de video",
        specs: [
          { label: "HDMI 2.1", value: "2 × (hasta 8K@30Hz / 4K@120Hz)" },
          { label: "DisplayPort 1.4", value: "2 × (4K@120Hz)" },
          { label: "12G-SDI", value: "2 × entrada + loop" },
          { label: "Capas", value: "8 capas 4K escalables" },
        ],
      },
      {
        title: "Producción en vivo",
        specs: [
          { label: "Latencia", value: "1 ms (modo ultra baja latencia)" },
          { label: "Sincronización", value: "Genlock, Frame Sync, sincronía de cámara" },
          { label: "HDR", value: "HDR10, HLG, mapeo de tonos dinámico" },
          { label: "Calibración", value: "Píxel a píxel, corrección de baja escala de grises" },
        ],
      },
      {
        title: "Físico y eléctrico",
        specs: [
          { label: "Formato", value: "Rack 19\" 2U" },
          { label: "Peso", value: "8,2 kg" },
          { label: "Alimentación", value: "Doble fuente redundante 100–240 V AC" },
          { label: "Consumo", value: "≤ 200 W" },
          { label: "Refrigeración", value: "Ventilación forzada con control de velocidad" },
        ],
      },
    ],
    applications: [
      "Transmisiones y estudios XR / Virtual Production",
      "Giras y conciertos",
      "Estadios y arenas deportivas",
      "Salas de control críticas 24/7",
    ],
  },
  {
    slug: "k16-procesador",
    name: "NovaStar K16 Pro",
    tagline: "Procesador multiventana de 16 capas",
    category: "procesadores",
    description:
      "Procesador de video profesional para videowalls complejos: hasta 16 ventanas simultáneas, presets de escena, conmutación sin cortes y previsualización en tiempo real.",
    highlights: [
      "16 ventanas simultáneas",
      "Preview multiventana en salida dedicada",
      "Presets de escena con transición T-Bar",
    ],
    specGroups: [
      {
        title: "Procesamiento",
        specs: [
          { label: "Capas", value: "16 capas escalables + 4 capas OSD" },
          { label: "Salidas", value: "4 × HDMI 2.0 + 1 × preview" },
          { label: "Resolución por salida", value: "3840 × 2160@60Hz" },
          { label: "Transiciones", value: "Corte, fundido, cortina, T-Bar manual" },
        ],
      },
      {
        title: "Entradas",
        specs: [
          { label: "HDMI", value: "4 × HDMI 2.0" },
          { label: "DVI", value: "4 × Dual Link" },
          { label: "SDI", value: "4 × 3G-SDI" },
          { label: "Entrada IP", value: "8 × flujos H.264 / H.265 (opcional)" },
        ],
      },
      {
        title: "Físico y eléctrico",
        specs: [
          { label: "Formato", value: "Rack 19\" 2U modular" },
          { label: "Slots", value: "6 ranuras de entrada intercambiables en caliente" },
          { label: "Alimentación", value: "Doble fuente 100–240 V AC" },
          { label: "Consumo", value: "≤ 250 W" },
        ],
      },
    ],
    applications: [
      "Centros de comando y control",
      "Salas de crisis y seguridad",
      "Broadcast y estudios de noticias",
      "Centros de operaciones de red (NOC)",
    ],
  },
  {
    slug: "h-series-h9",
    name: "NovaStar H9 Series",
    tagline: "Splicer modular de gran escala",
    category: "procesadores",
    description:
      "Plataforma modular de 9 ranuras que combina splicing, escalado y envío en un solo chasis. Se configura a la medida del proyecto mezclando tarjetas de entrada, salida y emisoras.",
    highlights: [
      "Hasta 9 tarjetas intercambiables",
      "Splicing de hasta 4K×4",
      "Tarjetas emisoras integradas 4K",
    ],
    specGroups: [
      {
        title: "Arquitectura",
        specs: [
          { label: "Ranuras", value: "9 ranuras híbridas de entrada / salida" },
          { label: "Capacidad total", value: "Hasta 13.000.000 píxeles" },
          { label: "Tarjetas de entrada", value: "HDMI 2.0, 12G-SDI, DP 1.2, HDBaseT, IP" },
          { label: "Tarjetas emisoras", value: "4K sending card con 8 puertos Gigabit c/u" },
        ],
      },
      {
        title: "Procesamiento",
        specs: [
          { label: "Capas", value: "Hasta 32 capas según configuración" },
          { label: "Conmutación", value: "Sin cortes en todas las capas" },
          { label: "Escenas", value: "Presets ilimitados vía software V-Can" },
          { label: "Redundancia", value: "Backup 1+1 de dispositivo y de tarjeta" },
        ],
      },
      {
        title: "Físico y eléctrico",
        specs: [
          { label: "Formato", value: "Rack 19\" 4U" },
          { label: "Peso", value: "16 kg (chasis vacío)" },
          { label: "Alimentación", value: "Doble fuente redundante hot-swap" },
          { label: "Consumo", value: "≤ 500 W" },
        ],
      },
    ],
    applications: [
      "Videowalls corporativos multipantalla",
      "Aeropuertos y transporte masivo",
      "Museos e instalaciones inmersivas",
      "Grandes eventos y ferias",
    ],
  },
  {
    slug: "a10s-pro",
    name: "NovaStar A10s Pro",
    tagline: "Tarjeta receptora de alto refresco",
    category: "tarjetas",
    description:
      "Tarjeta receptora de referencia para gabinetes LED de paso fino. Alta escala de grises a bajo brillo, calibración por píxel y monitoreo de estado del gabinete.",
    highlights: [
      "512 × 256 px por tarjeta",
      "Refresco hasta 7.680 Hz",
      "Monitoreo de temperatura y voltaje",
    ],
    specGroups: [
      {
        title: "Capacidad",
        specs: [
          { label: "Píxeles por tarjeta", value: "512 × 256 (131.072 px)" },
          { label: "Grupos de datos", value: "20 grupos paralelos" },
          { label: "Escala de grises", value: "16 bits" },
          { label: "Refresco", value: "Hasta 7.680 Hz" },
        ],
      },
      {
        title: "Funciones",
        specs: [
          { label: "Calibración", value: "Brillo y color píxel a píxel" },
          { label: "Bajo brillo", value: "Alta escala de grises desde 1% de brillo" },
          { label: "Monitoreo", value: "Temperatura, voltaje, ventiladores, cables abiertos" },
          { label: "Respaldo", value: "Backup de puerto Ethernet en anillo" },
          { label: "Actualización", value: "Firmware remoto vía NovaLCT / VNNOX Care" },
        ],
      },
      {
        title: "Físico y eléctrico",
        specs: [
          { label: "Dimensiones", value: "142 × 84 × 12 mm" },
          { label: "Alimentación", value: "3,8 V – 5,5 V DC" },
          { label: "Consumo", value: "≤ 5 W" },
          { label: "Temperatura de operación", value: "-20 °C a 70 °C" },
          { label: "Humedad", value: "0% – 95% sin condensación" },
        ],
      },
    ],
    applications: [
      "Gabinetes LED de paso fino (P0.9 – P2.5)",
      "Pantallas para estudios de TV",
      "Salas de control",
      "Fabricantes de pantallas LED (OEM)",
    ],
  },
  {
    slug: "taurus-tb60",
    name: "NovaStar Taurus TB60",
    tagline: "Reproductor multimedia para cartelería digital",
    category: "reproductores",
    featured: true,
    description:
      "Reproductor de contenido todo en uno para pantallas LED publicitarias. Se administra de forma remota desde VNNOX, soporta programación por horarios, sincronización entre pantallas y sensores ambientales.",
    highlights: [
      "Hasta 1.300.000 px de carga",
      "Gestión remota vía VNNOX (4G / Wi-Fi)",
      "Sincronización multi-pantalla por GPS/NTP",
    ],
    specGroups: [
      {
        title: "Reproducción",
        specs: [
          { label: "Capacidad de carga", value: "1.300.000 px (máx. 4.096 × 1.152)" },
          { label: "Decodificación", value: "H.265 / H.264 hasta 4K@30Hz" },
          { label: "Formatos", value: "MP4, AVI, MKV, JPG, PNG, GIF, HTML, texto, RSS" },
          { label: "Almacenamiento", value: "16 GB eMMC (ampliable por SD hasta 128 GB)" },
          { label: "Memoria", value: "2 GB DDR" },
        ],
      },
      {
        title: "Conectividad",
        specs: [
          { label: "Red", value: "Ethernet, Wi-Fi 2.4G (AP + STA), 4G opcional" },
          { label: "Sincronización", value: "GPS, NTP, sincronía por Wi-Fi" },
          { label: "Sensores", value: "Luz ambiente, temperatura, humedad, humo" },
          { label: "Entrada externa", value: "1 × HDMI con conmutación automática" },
        ],
      },
      {
        title: "Gestión",
        specs: [
          { label: "Plataforma", value: "VNNOX Standard / AD" },
          { label: "Programación", value: "Por fecha, hora, semana y prioridad" },
          { label: "Control de energía", value: "Encendido / apagado programado, relé integrado" },
          { label: "Monitoreo", value: "VNNOX Care con alertas por correo" },
        ],
      },
      {
        title: "Físico y eléctrico",
        specs: [
          { label: "Dimensiones", value: "200 × 139 × 25 mm" },
          { label: "Alimentación", value: "5 V DC / 3 A" },
          { label: "Consumo", value: "≤ 12 W" },
          { label: "Temperatura de operación", value: "-20 °C a 60 °C" },
        ],
      },
    ],
    applications: [
      "Vallas publicitarias LED",
      "Cadenas de retail y franquicias",
      "Transporte público e información al pasajero",
      "Menús digitales y punto de venta",
    ],
  },
  {
    slug: "vnnox-novaicare",
    name: "VNNOX + NovaiCare",
    tagline: "Plataforma en la nube de contenido y monitoreo",
    category: "software",
    description:
      "Suite en la nube para publicar contenido y vigilar el estado de toda la red de pantallas desde un solo panel: alertas en tiempo real, reportes de disponibilidad y control de permisos por usuario.",
    highlights: [
      "Publicación remota de contenido",
      "Monitoreo 24/7 con alertas",
      "Roles y permisos multiusuario",
    ],
    specGroups: [
      {
        title: "Gestión de contenido",
        specs: [
          { label: "Terminales", value: "Sin límite (según plan)" },
          { label: "Programación", value: "Listas de reproducción, horarios y campañas" },
          { label: "Aprobación", value: "Flujo de revisión y publicación por roles" },
          { label: "Formatos", value: "Video, imagen, HTML5, streaming, widgets" },
        ],
      },
      {
        title: "Monitoreo (NovaiCare)",
        specs: [
          { label: "Métricas", value: "Temperatura, voltaje, humo, brillo, estado de gabinetes" },
          { label: "Alertas", value: "Correo y notificaciones en panel" },
          { label: "Diagnóstico", value: "Detección de módulos y cables en falla" },
          { label: "Reportes", value: "Disponibilidad, histórico y exportación a Excel" },
        ],
      },
      {
        title: "Plataforma",
        specs: [
          { label: "Acceso", value: "Navegador web y app móvil (iOS / Android)" },
          { label: "Seguridad", value: "HTTPS, autenticación por roles, registro de auditoría" },
          { label: "Integración", value: "API REST para sistemas de terceros" },
          { label: "Despliegue", value: "Nube pública o instalación on-premise" },
        ],
      },
    ],
    applications: [
      "Redes de pantallas distribuidas geográficamente",
      "Operadores de medios out-of-home",
      "Corporativos multi-sede",
      "Mantenimiento preventivo de pantallas",
    ],
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function getProductsByCategory(category: ProductCategory): Product[] {
  return PRODUCTS.filter((product) => product.category === category);
}

export function getCategoryLabel(id: ProductCategory): string {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id;
}

/** Opciones del selector "producto de interés" del formulario de contacto. */
export const PRODUCT_OPTIONS = [
  ...PRODUCTS.map((product) => ({ value: product.slug, label: product.name })),
  { value: "asesoria-general", label: "Aún no lo sé / necesito asesoría" },
];

export const PRODUCT_SLUGS = PRODUCT_OPTIONS.map((option) => option.value);

export function getProductLabel(slug: string): string {
  return (
    PRODUCT_OPTIONS.find((option) => option.value === slug)?.label ?? slug
  );
}
