export interface PricingPlan {
  id: string;
  name: string;
  badge?: string;
  highlight?: boolean;
  hidden?: boolean;
  audience: string;
  billingLabel: string;
  netPrice: number;
  ivaAmount: number;
  totalPrice: number;
  renewalNote?: string;
  oneTimeBillingLabel: string;
  oneTimeNetPrice: number;
  oneTimeIvaAmount: number;
  oneTimeTotalPrice: number;
  oneTimeNote?: string;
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
    billingLabel: 'Pago anual',
    netPrice: 16798,
    ivaAmount: 3192,
    totalPrice: 19990,
    renewalNote: 'Equivale a $1.666 / mes · Incluye cambios de datos',
    oneTimeBillingLabel: 'Pago único',
    oneTimeNetPrice: 25202,
    oneTimeIvaAmount: 4788,
    oneTimeTotalPrice: 29990,
    oneTimeNote: 'Sin renovación · Cambios aparte ($4.990 c/u)',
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
    audience: 'Profesionales con servicios',
    billingLabel: 'Pago anual',
    netPrice: 25202,
    ivaAmount: 4788,
    totalPrice: 29990,
    renewalNote: 'Equivale a $2.499 / mes · Cambios incluidos',
    oneTimeBillingLabel: 'Pago único',
    oneTimeNetPrice: 37807,
    oneTimeIvaAmount: 7183,
    oneTimeTotalPrice: 44990,
    oneTimeNote: 'Sin renovación · Cambios aparte ($4.990 c/u)',
    features: [
      'Todo lo incluido en VUC Start',
      'Catálogo de servicios cotizable en WhatsApp',
      'Modal de Datos de Transferencia copiable',
      'Botón "Enviar datos" (captura de clientes)',
      'Horario, link de reserva y cambios incluidos',
      '1 cambio de plantilla al año en plan anual',
    ],
    ctaLabel: 'Pedir VUC Pro',
  },
  {
    id: 'duo',
    name: 'Pack Dúo (2 Tarjetas)',
    badge: 'Oferta 2×',
    audience: 'Socios, pareja o 2 marcas',
    billingLabel: 'Pago anual (2 tarjetas)',
    netPrice: 42008,
    ivaAmount: 7982,
    totalPrice: 49990,
    renewalNote: 'Ahorras $9.990 vs. 2 VUC Pro ($24.995 c/u)',
    oneTimeBillingLabel: 'Pago único (2 tarjetas)',
    oneTimeNetPrice: 63017,
    oneTimeIvaAmount: 11973,
    oneTimeTotalPrice: 74990,
    oneTimeNote: 'Ahorras $14.990 vs. 2 VUC Pro ($37.495 c/u)',
    features: [
      '2 tarjetas VUC Pro completas e independientes',
      '2 enlaces cortos distintos bajo vuc.cl',
      'Cada tarjeta puede usar su propia plantilla y marca',
      'Catálogo cotizable, transferencia y captura de datos',
      'Ideal para socios, emprendimientos o 2 diseños',
    ],
    ctaLabel: 'Pedir Pack Dúo',
  },
  {
    id: 'comercio',
    name: 'VUC Local & Reseñas',
    badge: 'Local + QR',
    hidden: true,
    audience: 'Locales, clínicas y cafés',
    billingLabel: 'Pago anual',
    netPrice: 29403,
    ivaAmount: 5587,
    totalPrice: 34990,
    renewalNote: 'Equivale a $2.916 / mes · 100% digital (sin impresión)',
    oneTimeBillingLabel: 'Pago único',
    oneTimeNetPrice: 42008,
    oneTimeIvaAmount: 7982,
    oneTimeTotalPrice: 49990,
    oneTimeNote: 'Sin renovación · Cambios aparte ($4.990 c/u)',
    features: [
      'Todo lo incluido en VUC Pro',
      'Kit QR personalizado listo para imprimir (PDF / SVG / PNG)',
      'Botón y QR directo a Reseñas de Google',
      'Perfil comercial con logo, horario y transferencia',
      'Actualización instantánea sin volver a imprimir el QR',
    ],
    ctaLabel: 'Pedir Local & Reseñas',
  },
  {
    id: 'empresas',
    name: 'VUC Empresas',
    badge: 'B2B Equipos',
    audience: 'Desde 5 usuarios',
    billingLabel: 'Por usuario / año',
    netPrice: 19319,
    ivaAmount: 3671,
    totalPrice: 22990,
    renewalNote: '20+ usuarios: $18.990/u/año IVA incl. · Factura SII',
    oneTimeBillingLabel: 'Por usuario (único)',
    oneTimeNetPrice: 31084,
    oneTimeIvaAmount: 5906,
    oneTimeTotalPrice: 36990,
    oneTimeNote: 'Desde 5 usuarios · Factura electrónica SII',
    features: [
      'Diseño maestro alineado a la marca corporativa',
      'Subdominio empresa.vuc.cl/nombre incluido',
      'Reasignación en 1 clic si un ejecutivo rota',
      'QR vectorial imprimible incluido por colaborador',
      'Soporte prioritario y factura electrónica',
    ],
    ctaLabel: 'Cotizar Empresas',
  },
  {
    id: 'gratis',
    name: 'VUC Gratis',
    badge: 'Uso interno',
    hidden: true,
    audience: 'Personal, amigos o familia',
    billingLabel: 'Sin costo',
    netPrice: 0,
    ivaAmount: 0,
    totalPrice: 0,
    renewalNote: 'Tarjeta de cortesía · No suma al ARR',
    oneTimeBillingLabel: 'Sin costo',
    oneTimeNetPrice: 0,
    oneTimeIvaAmount: 0,
    oneTimeTotalPrice: 0,
    oneTimeNote: 'Tarjeta de cortesía · Todas las funciones activas',
    features: [
      'Todas las funciones de VUC Pro desbloqueadas',
      'Catálogo cotizable, transferencia, horario y leads',
      'Uso exclusivo interno desde el panel admin',
    ],
    ctaLabel: 'Cortesía',
  },
];

export const VISIBLE_PRICING_PLANS = PRICING_PLANS.filter((plan) => !plan.hidden);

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
    name: 'Kit QR personalizado + Reseñas Google',
    detail: 'Archivo digital en SVG / PDF / PNG de alta resolución con tu logo, listo para imprimir en mesón, mesa, vitrina o empaque',
    netPrice: 8395,
    ivaAmount: 1595,
    totalPrice: 9990,
    unit: 'Único',
  },
  {
    name: 'QR vectorial imprimible (solo enlace)',
    detail: 'Código QR limpio en SVG / PDF listo para imprenta, pendones o papelería corporativa',
    netPrice: 6714,
    ivaAmount: 1276,
    totalPrice: 7990,
    unit: 'Único',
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
    item: 'Reasignar enlace / tarjeta a otra persona',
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
        a: 'No. Tu tarjeta VUC se abre directamente en el navegador de cualquier celular (Safari, Chrome, etc.) en menos de un segundo, ya sea por enlace, código QR o desde tu propia etiqueta NFC si ya tienes una.',
      },
      {
        q: '¿Funciona en iPhone y Android?',
        a: 'Sí. Funciona en cualquier iPhone o Android mediante enlace o código QR. Y si además tienes una etiqueta NFC propia, puedes grabarle tu enlace vuc.cl sin problema.',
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
    id: 'qr-local',
    title: 'Kit QR para Local, Reseñas Google y Plazos',
    icon: 'fa-qrcode',
    items: [
      {
        q: '¿Cuánto demora la entrega de mi tarjeta digital?',
        a: 'Una vez recibidos tus datos y confirmado el pago, enviamos tu vista previa en menos de 24 horas hábiles. Todo el servicio se entrega de forma 100% digital.',
      },
      {
        q: '¿Incluyen impresión o envío de tarjetas físicas NFC?',
        a: 'Por el momento VUC.cl es un servicio 100% digital: no imprimimos ni despachamos tarjetas plásticas ni stands. En el plan VUC Local & Reseñas (o como adicional) te entregamos el diseño del QR en PDF, SVG y PNG de alta resolución listo para imprimir donde prefieras. Si ya tienes una etiqueta o tarjeta NFC propia, puedes grabarle tu enlace vuc.cl sin problema.',
      },
      {
        q: '¿Si cambio mis datos o servicios, debo volver a imprimir el QR?',
        a: 'No. El QR apunta siempre a tu enlace digital vuc.cl. Solo actualizamos tus datos en el sistema y el mismo QR impreso en tu local o papelería sigue funcionando al instante.',
      },
    ],
  },
];
