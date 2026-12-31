export interface PricingPlan {
  id: string;
  name: string;
  badge?: string;
  highlight?: boolean;
  audience: string;
  billingLabel: string;
  netPrice: number;
  ivaAmount: number;
  totalPrice: number;
  renewalNote?: string;
  features: string[];
  ctaLabel: string;
}

export interface AddonItem {
  name: string;
  detail: string;
  netPrice: number;
  ivaAmount: number;
  totalPrice: number;
  unit?: string;
}

export interface FaqCategory {
  id: string;
  title: string;
  icon: string;
  items: { q: string; a: string }[];
}

export const SITE_CONTACT = {
  brand: 'VUC.cl',
  parentBrand: 'Bello Design',
  email: 'hola@vuc.cl',
  supportEmail: 'soporte@vuc.cl',
  privacyEmail: 'privacidad@vuc.cl',
  defaultWhatsapp: '+56985460637',
  schedule: 'Lun a Vie · 09:00 a 18:30 hrs (Chile)',
  country: 'Chile',
  lastLegalUpdate: '31 de diciembre de 2026',
};

export function formatClp(amount: number): string {
  return `$${amount.toLocaleString('es-CL')}`;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'start',
    name: 'VUC Start',
    audience: 'Digital básica',
    billingLabel: 'Pago único',
    netPrice: 16798,
    ivaAmount: 3192,
    totalPrice: 19990,
    renewalNote: 'Sin mensualidad · Cambios aparte ($4.990 c/u)',
    features: [
      'Enlace corto vuc.cl/tu-nombre',
      '1 plantilla a elección (modo claro/oscuro)',
      'Botón Guardar contacto (.vcf) y código QR',
      'WhatsApp, correo, web y redes sociales',
      'Vista previa personalizada para WhatsApp',
    ],
    ctaLabel: 'Pedir VUC Start',
  },
  {
    id: 'pro',
    name: 'VUC Pro',
    badge: 'Más elegido',
    highlight: true,
    audience: 'Profesionales y freelancers',
    billingLabel: 'Pago anual',
    netPrice: 16798,
    ivaAmount: 3192,
    totalPrice: 19990,
    renewalNote: 'Equivale a $1.666 / mes · IVA incluido',
    features: [
      'Todo lo incluido en VUC Start',
      'Catálogo de servicios cotizable en WhatsApp',
      'Modal de Datos de Transferencia copiable',
      'Botón "Enviar datos" (captura de clientes)',
      'Horario, link de reserva y cambios incluidos',
      '1 cambio de plantilla al año sin costo',
    ],
    ctaLabel: 'Pedir VUC Pro',
  },
  {
    id: 'nfc-pvc',
    name: 'Pack Pro + PVC NFC',
    badge: 'Digital + Física',
    audience: 'Reuniones presenciales',
    billingLabel: '1er año + tarjeta',
    netPrice: 27723,
    ivaAmount: 5267,
    totalPrice: 32990,
    renewalNote: 'Renueva a $19.990/año · Envío por pagar o tarifa fija',
    features: [
      '1er año completo del plan VUC Pro',
      '1 tarjeta física PVC con chip NFC NTAG215',
      'Impresión personalizada con tu logo y QR',
      'Funciona al acercar a iPhone y Android sin apps',
    ],
    ctaLabel: 'Pedir Pack PVC',
  },
  {
    id: 'nfc-metal',
    name: 'Pack Pro + Metal NFC',
    badge: 'Premium',
    audience: 'Ejecutivos y gerencias',
    billingLabel: '1er año + tarjeta',
    netPrice: 50412,
    ivaAmount: 9578,
    totalPrice: 59990,
    renewalNote: 'Renueva a $19.990/año',
    features: [
      '1er año completo del plan VUC Pro',
      '1 tarjeta de acero negro mate grabada en láser',
      'Chip NFC integrado + código QR de alta precisión',
      'Estuche protector listo para presentación',
    ],
    ctaLabel: 'Pedir Pack Metal',
  },
  {
    id: 'comercio',
    name: 'Pack Comercio / Local',
    audience: 'Locales, clínicas y cafés',
    billingLabel: '1er año + stand',
    netPrice: 33605,
    ivaAmount: 6385,
    totalPrice: 39990,
    renewalNote: 'Renueva a $24.990/año',
    features: [
      'Perfil comercial con logo cuadrado/redondeado',
      'Stand acrílico NFC + QR para mesón o caja',
      'Reseñas Google, WhatsApp, catálogo y transferencia',
      'Actualización inmediata sin reimprimir el acrílico',
    ],
    ctaLabel: 'Pedir Pack Local',
  },
  {
    id: 'empresas',
    name: 'VUC Empresas',
    badge: 'B2B Equipos',
    audience: 'Desde 5 usuarios',
    billingLabel: 'Por usuario / año',
    netPrice: 15118,
    ivaAmount: 2872,
    totalPrice: 17990,
    renewalNote: '20+ usuarios: $13.990/u/año IVA incl. · Factura SII',
    features: [
      'Diseño maestro alineado a la marca corporativa',
      'Subdominio empresa.vuc.cl/nombre incluido',
      'Reasignación en 1 clic si un ejecutivo rota',
      'Soporte prioritario y factura electrónica',
      'Opción de tarjetas PVC NFC a $9.990 c/u',
    ],
    ctaLabel: 'Cotizar Empresas',
  },
];

export const ADDONS_LIST: AddonItem[] = [
  {
    name: 'Conexión de dominio propio',
    detail: 'Alta técnica + certificado SSL HTTPS (el dominio .cl se compra en NIC Chile a tu nombre)',
    netPrice: 16798,
    ivaAmount: 3192,
    totalPrice: 19990,
    unit: 'Setup',
  },
  {
    name: 'Gestión anual dominio propio',
    detail: 'Monitoreo DNS, renovación SSL y enrutamiento continuo en Cloudflare',
    netPrice: 16798,
    ivaAmount: 3192,
    totalPrice: 19990,
    unit: '/ año',
  },
  {
    name: 'Cambio puntual de datos',
    detail: 'Para clientes VUC Start (teléfono, correo, bio, horario, banco, foto o servicios)',
    netPrice: 4193,
    ivaAmount: 797,
    totalPrice: 4990,
    unit: 'c/vez',
  },
  {
    name: 'Cambio completo de plantilla',
    detail: 'Rediseño visual, paleta de colores y regeneración de vista previa para WhatsApp',
    netPrice: 8395,
    ivaAmount: 1595,
    totalPrice: 9990,
    unit: 'c/vez',
  },
  {
    name: 'Redacción comercial y carga de servicios',
    detail: 'Optimización de bio breve, etiquetas clave y armado de menú cotizable',
    netPrice: 8395,
    ivaAmount: 1595,
    totalPrice: 9990,
    unit: 'Único',
  },
  {
    name: 'QR vectorial imprimible (SVG / PDF)',
    detail: 'Archivo listo para imprenta, pendones, empaques o papelería corporativa',
    netPrice: 6714,
    ivaAmount: 1276,
    totalPrice: 7990,
    unit: 'Único',
  },
  {
    name: 'Tarjeta PVC NFC adicional (equipos)',
    detail: 'Tarjeta física personalizada extra para colaboradores del Plan Empresas',
    netPrice: 8395,
    ivaAmount: 1595,
    totalPrice: 9990,
    unit: 'c/u',
  },
];

export const CHANGE_POLICY_ROWS = [
  {
    item: 'Corrección de errores al entregar (primeros 7 días)',
    start: 'Gratis (1 ronda)',
    pro: 'Gratis',
    empresas: 'Gratis',
  },
  {
    item: 'Actualización de datos (teléfono, correo, bio, servicios, banco)',
    start: '$4.990 c/vez',
    pro: 'Incluido (hasta 2/mes)',
    empresas: 'Incluido',
  },
  {
    item: 'Cambio de plantilla o paleta de colores',
    start: '$9.990 c/vez',
    pro: '1 gratis al año',
    empresas: 'Cotizable por marca',
  },
  {
    item: 'Reasignar tarjeta NFC / enlace a otra persona',
    start: '$9.990',
    pro: '$6.990',
    empresas: 'Incluido',
  },
];

export const RUBROS_LIST = [
  { icon: 'fa-briefcase', title: 'Consultores y Profesionales', desc: 'Abogados, contadores, arquitectos e independientes.' },
  { icon: 'fa-heart-pulse', title: 'Salud y Bienestar', desc: 'Médicos, dentistas, psicólogos, kinesiólogos y estéticas.' },
  { icon: 'fa-house', title: 'Inmobiliaria y Ventas', desc: 'Corredores, ejecutivos comerciales y automotoras.' },
  { icon: 'fa-store', title: 'Comercios y Locales', desc: 'Cafés, barberías, talleres, estudios y tiendas.' },
  { icon: 'fa-screwdriver-wrench', title: 'Servicios Técnicos', desc: 'Mantención, climatización, electricidad y obras.' },
  { icon: 'fa-building', title: 'Equipos y Empresas', desc: 'Fuerzas de venta con subdominio y marca unificada.' },
];

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: 'uso',
    title: 'Funcionamiento y Compatibilidad',
    icon: 'fa-mobile-screen-button',
    items: [
      {
        q: '¿La otra persona necesita instalar alguna aplicación para ver mi tarjeta?',
        a: 'No. Tu tarjeta VUC se abre directamente en el navegador de cualquier celular (Safari, Chrome, etc.) en menos de un segundo, ya sea por enlace, código QR o acercando una tarjeta física NFC.',
      },
      {
        q: '¿Funciona en iPhone y Android?',
        a: 'Sí. Todos los iPhone (XR en adelante) y la gran mayoría de los Android leen NFC de forma nativa. Además, todas las tarjetas incluyen código QR como respaldo universal para teléfonos más antiguos.',
      },
      {
        q: '¿Cómo funciona el catálogo de servicios cotizable?',
        a: 'Al presionar el botón de Servicios, tus clientes ven un listado compacto con iconos, marcan uno o más servicios de interés y el botón de WhatsApp arma automáticamente el mensaje con su cotización lista para enviarte.',
      },
      {
        q: '¿Los datos bancarios de transferencia son seguros de mostrar?',
        a: 'El apartado de transferencia es 100% opcional: solo se activa si tú decides incluirlo para facilitar cobros. Puedes mostrar únicamente lo necesario (por ejemplo, RUT, banco y cuenta) y desactivarlo en cualquier momento.',
      },
    ],
  },
  {
    id: 'planes',
    title: 'Planes, Precios, IVA y Facturación',
    icon: 'fa-receipt',
    items: [
      {
        q: '¿Cuál es la diferencia entre Pago Único (Start) y Plan Anual (Pro)?',
        a: 'Con VUC Start pagas una sola vez por la creación y publicación de tu enlace básico; si más adelante necesitas modificar datos o diseño, se paga por cambio puntual. Con VUC Pro anual tienes todo desbloqueado (servicios cotizables, transferencia, captura de datos, horario y cambios de información incluidos durante todo el año).',
      },
      {
        q: '¿Los precios incluyen IVA? ¿Emiten boleta o factura?',
        a: 'Sí, todos los precios publicados para clientes finales están expresados con IVA incluido (19%). Emitimos boleta electrónica o factura electrónica SII si compras para empresa (solo indica tu RUT, Razón Social, Giro y Dirección al solicitarla).',
      },
      {
        q: '¿Qué pasa si no renuevo mi plan anual?',
        a: 'Te avisamos con anticipación antes del vencimiento. Si decides no renovar, tu enlace se pausa temporalmente sin perder tu información (puedes reactivarlo o bajarlo a una versión básica cuando quieras).',
      },
    ],
  },
  {
    id: 'dominio',
    title: 'Dominio Propio, Cambios y Actualizaciones',
    icon: 'fa-globe',
    items: [
      {
        q: '¿Puedo usar mi propio dominio (ej: tunombre.cl o tarjeta.miempresa.cl)?',
        a: 'Sí. El dominio .cl se registra a tu nombre en NIC Chile para que mantengas la propiedad legal, y nosotros lo conectamos con certificado HTTPS a tu tarjeta VUC mediante un servicio de alta y gestión anual.',
      },
      {
        q: '¿Cómo solicito cambios en mi información o diseño?',
        a: 'Puedes enviarnos un mensaje desde la sección Soporte o por WhatsApp indicando tu enlace vuc.cl y los datos nuevos. En planes Pro y Empresas los cambios de información están incluidos y se aplican en menos de 24 horas hábiles.',
      },
      {
        q: '¿Si VUC mejora el diseño de las plantillas, mi tarjeta también mejora?',
        a: 'Sí. Todas las tarjetas se alimentan de nuestra plataforma centralizada, por lo que las mejoras de rendimiento, accesibilidad y compatibilidad se aplican automáticamente a todas las tarjetas activas.',
      },
    ],
  },
  {
    id: 'fisicas',
    title: 'Tarjetas Físicas NFC, Plazos y Despachos',
    icon: 'fa-truck-fast',
    items: [
      {
        q: '¿Cuánto demora la entrega de mi tarjeta digital?',
        a: 'Una vez recibidos tus datos y confirmado el pago, enviamos tu vista previa en menos de 24 horas hábiles. Si incluye tarjeta física NFC, el despacho se coordina en 2 a 5 días hábiles según tu comuna.',
      },
      {
        q: '¿Hacen envíos a todo Chile?',
        a: 'Sí, despachamos tarjetas PVC, Metal y stands acrílicos NFC a todo Chile mediante Starken, Blue Express o Chilexpress.',
      },
      {
        q: '¿Si pierdo o cambio mi número, debo comprar otra tarjeta física NFC?',
        a: 'No. El chip NFC apunta siempre a tu enlace digital vuc.cl. Solo actualizamos tus datos en el sistema y tu tarjeta física sigue funcionando al instante sin reimprimirla.',
      },
    ],
  },
];
