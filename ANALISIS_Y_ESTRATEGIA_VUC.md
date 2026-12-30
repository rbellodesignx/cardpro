# Auditoría Integral, Plan de Producto y Estrategia de Crecimiento: De K4RD (CardPro) a **VUC.cl**

> **Objetivo del documento:** Revisión técnica exhaustiva del código actual del proyecto, evaluación estratégica de la compra del dominio **`vuc.cl`**, rediseño del modelo de monetización (SaaS + Hardware NFC) y hoja de ruta comercial para escalar la venta de tarjetas digitales a clientes de todo tipo con alta rentabilidad.

---

## 1. Diagnóstico Ejecutivo del Proyecto Actual

El proyecto actual (**K4RD / CardPro**) cuenta con una base tecnológica **moderna, rápida y de costo operativo casi nulo**, construida sobre **Astro 7 (SSR)**, **Cloudflare Workers** y **Cloudflare D1 (SQLite serverless)**.

### Lo que ya está muy bien logrado
1. **Costos de infraestructura marginales (~$0 USD/mes al inicio):** Gracias a Cloudflare Workers + D1, puedes alojar miles de tarjetas activas dentro del plan gratuito o el plan base de $5 USD/mes, logrando **márgenes brutos superiores al 95%** en software.
2. **Estética diferenciadora:** Las 6 plantillas actuales (`lumen-dark`, `minimal-light`, `corporate-pro`, `emerald-glass`, `sunset-gradient`, `monochrome-ink`), el mazo interactivo con soporte táctil (swipe) en portada y el selector de modo claro/oscuro tienen un acabado visual muy superior al de alternativas genéricas tipo Linktree.
3. **Diferenciador local potente (Chile):** El modal con **Datos de Transferencia Bancaria (RUT, Banco, Tipo y N° de Cuenta)** copiables en un toque resuelve una fricción cotidiana real para profesionales, comercios y freelancers en Chile.
4. **Observabilidad activa:** `cloudflare.config.ts` ya tiene habilitados `observability.enabled` y `traces.enabled`, alineado con las mejores prácticas de producción en Cloudflare Workers.

### El cuello de botella actual para escalar y ser rentable
Hoy el sistema opera como un **catálogo de agencia manual**:
- El cliente mira la demo → escribe por WhatsApp → tú cobras manualmente → tú entras a `/admin` a cargar sus datos → **si mañana el cliente cambia de teléfono, cargo o banco, depende de ti para editarlo**.
- Con 15 clientes funciona; con 300 clientes el soporte manual consumirá todo tu tiempo y frenará las ventas.

---

## 2. Auditoría Técnica del Código (Hallazgos y Mejoras Prioritarias)

Tras revisar el código fuente completo, estos son los puntos críticos que debes corregir antes de lanzar comercialmente bajo el nuevo dominio:

### 2.1. Bugs Críticos de Producto

| Prioridad | Archivo / Ubicación | Problema Detectado | Solución Recomendada |
| :--- | :--- | :--- | :--- |
| **CRÍTICA** | `src/components/BusinessCard.astro` (líneas 51–58) | **Fuga de datos bancarios ficticios en tarjetas reales:** Si creas una tarjeta para un cliente real y dejas vacíos sus datos bancarios, el código rellena por defecto el RUT `'18.452.910-K'`, `'Banco de Chile'`, cuenta `'00-123-45678-90'` y `'pagos@bellodesign.cl'` **a nombre del cliente real**. Un tercero podría transferir a una cuenta inexistente o equivocada. | Mostrar la pestaña/botón de transferencia **únicamente** cuando `card.vcard.bank` tenga datos reales cargados (`Boolean(card.vcard.bank?.accountNumber && card.vcard.bank?.rut)`). |
| **CRÍTICA** | `src/components/BusinessCard.astro` (línea 18 y 69–76) | **Falta el QR principal para compartir la tarjeta:** El componente recibe la prop `publicUrl`, pero **nunca la utiliza**. El botón de QR (`#open-qr-btn`) abre un QR con texto plano de transferencia bancaria (que las apps bancarias chilenas ni siquiera leen por cámara estándar), en vez de un QR que lleve a la URL de la tarjeta (`https://vuc.cl/slug`). | Convertir el modal QR en un **QR Dual con pestañas**: **Pestaña 1 (Principal):** QR hacia `publicUrl` para compartir la tarjeta en persona. **Pestaña 2 (Opcional):** Datos de transferencia copiables con 1 clic (solo si el cliente los configuró). |
| **ALTA** | `src/lib/cards.ts` (líneas 277–284) y `src/pages/admin/new.astro` | **Colisión de slugs con rutas del sistema:** `normalizeSlug()` permite crear tarjetas con slugs como `admin`, `demo`, `vcard`, `login`, `api` o duplicados que arrojan un error crudo de SQLite (`UNIQUE constraint failed`). | Mantener una lista `RESERVED_SLUGS = ['admin', 'demo', 'vcard', 'api', 'login', 'pricing', ' planes', 'mi-tarjeta']` y validar disponibilidad antes de insertar/actualizar. |

### 2.2. Escalabilidad, SEO Social y Rendimiento

1. **Avatares en Base64 dentro de D1 (`src/components/AdminCardForm.astro`, líneas 409–431):**
   - **Problema:** Al subir una foto, el formulario la convierte en un string Base64 (`data:image/webp;base64,...`) y la guarda directamente en la columna `avatar_url` de SQLite. Cuando tengas 500 tarjetas, `SELECT * FROM cards` en `/admin` descargará decenas de megabytes desde D1 en una sola consulta. Además, **WhatsApp y LinkedIn no aceptan imágenes Base64 en `<meta property="og:image">`**, por lo que al compartir la tarjeta por WhatsApp no aparece la foto ni el logo del cliente.
   - **Solución:** Vincular un bucket **Cloudflare R2** (`AVATARS: bindings.r2(...)`, gratis hasta 10 GB/mes y sin costo de transferencia) para guardar fotos en `https://cdn.vuc.cl/avatars/{slug}.webp` e inyectar `<meta property="og:image">` en `BaseLayout.astro` ( o incluso generar imágenes Open Graph dinámicas de la tarjeta).
2. **Desactivación total de caché en páginas públicas (`src/pages/[slug].astro:19` y `src/pages/index.astro:10`):**
   - **Problema:** `Cache-Control: no-store` obliga a consultar D1 y renderizar en servidor en cada visita, aunque una tarjeta se edita 2 veces al año y se visita cientos de veces.
   - **Solución:** Usar `Cache-Control: public, max-age=30, s-maxage=300, stale-while-revalidate=86400` en tarjetas públicas, invalidando caché al editar. La carga pasará a ~15 ms desde el borde de Cloudflare en Santiago.
3. **DDL en tiempo de ejecución y código heredado:**
   - Eliminar `CREATE TABLE IF NOT EXISTS` en `ensureSchema()` dentro del flujo de peticiones y manejar cambios de esquema con migraciones de D1 (`db/migrations/`).
   - Limpiar `src/content.config.ts` y `src/content/cards/*.json`, que quedaron huérfanos tras migrar a D1 (incluso les falta `'facebook'` en el enum respecto a `cards.ts`).
   - Enriquecer `src/pages/vcard/[slug].ts` agregando `CHARSET=UTF-8` para compatibilidad con contactos antiguos en iOS/Outlook, campo `NOTE` (biografía), redes sociales (`URL` adicionales) y foto (`PHOTO;VALUE=URI:...`).

### 2.3. Seguridad Antes de Salir a Producción

- **Credenciales fallback en código (`src/lib/auth.ts`, líneas 7–9):** Si olvidas configurar las variables de entorno en Cloudflare, la contraseña queda como `'cardpro-admin'` y el secreto HMAC como `'local-dev-secret-change-me'`. **Debes lanzar un error explícito si `ADMIN_PASSWORD` o `SESSION_SECRET` no existen en producción.**
- **Cookie de sesión (`src/lib/auth.ts`, línea 49):** Añadir el atributo `Secure` cuando se sirva bajo HTTPS (`https://vuc.cl`).
- **Protección contra fuerza bruta en `/admin/login`:** Integrar **Cloudflare Turnstile** (gratis e invisible) o Rate Limiting de Cloudflare para bloquear ataques automatizados de contraseñas.
- **Validación de esquemas URL (`src/lib/form-parser.ts`):** Validar que `contact_href` y `social_url` solo permitan protocolos seguros (`https://`, `http://`, `mailto:`, `tel:`) evitando inyecciones `javascript:`.

---

## 3. Análisis Estratégico del Dominio `www.vuc.cl`

**Veredicto directo: Si `vuc.cl` está disponible a un precio razonable, cómpralo de inmediato.** Es un activo estratégico muy superior a nombres genéricos largos como `cardpro.cl` o `tarjetasdigitaleschile.cl`.

### ¿Por qué `vuc.cl` es ideal para este negocio?
1. **Escasez y autoridad de 3 letras (`.cl`):** Los dominios de 3 letras transmiten solidez tecnológica (estilo SaaS / Fintech) y generan confianza inmediata tanto en un gasfíter independiente como en la gerencia de un banco o corredora.
2. **QR menos densos = Lectura instantánea en tarjetas físicas:**
   - `https://cardpro.rbellodesign.workers.dev/juanito-perez` = **54 caracteres** (QR denso, difícil de escanear si se imprime pequeño).
   - `https://vuc.cl/juanito` = **22 caracteres** (QR minimalista, limpio, escaneable a distancia y estético para grabar en láser sobre PVC o metal).
3. **Estética en biografías y firmas:** `vuc.cl/camila` cabe limpio en perfiles de Instagram, TikTok, LinkedIn y tarjetas impresas.
4. **Identidad de marca versátil (Significados para VUC):**
   - **VUC** — *Virtual Unified Card* ("Tu identidad digital unificada").
   - **VUC** — *Virtual User Card* / *VCard Ultra Connect*.
   - Funciona como sustantivo/verbo comercial: *"Pásame tu VUC"*, *"Escanea mi VUC"*.

### Arquitectura recomendada de URLs para `vuc.cl`
- **Usa el dominio raíz sin `www` como canónico:** Configura `https://vuc.cl` como principal y redirige `https://www.vuc.cl/*` → `https://vuc.cl/*` (301). Nadie quiere escribir ni imprimir `www.` en una tarjeta moderna.
- **Perfiles individuales:** `vuc.cl/nombre-apellido` o slugs cortos premium (`vuc.cl/drperez`, `vuc.cl/camila`).
- **Equipos y Empresas B2B (Subdominios Wildcard en Cloudflare):**
  - `remax.vuc.cl/camila-rojas` o `clinicaalemana.vuc.cl/dr-soto`.
  - Con Cloudflare DNS + Workers puedes enrutar `*.vuc.cl` al mismo Worker sin costo adicional, dándote una función **Enterprise** que puedes cobrar muy bien a empresas.

---

## 4. Evolución del Producto: Cómo Venderle a "Clientes de Todo Tipo"

Para que un abogado, una barbería, un corredor de propiedades, un médico y una empresa constructora quieran pagar por `vuc.cl`, la tarjeta debe pasar de ser un "folleto de enlaces" a una **herramienta que les hace ganar dinero o ahorrar tiempo**.

### 4.1. Las 6 Funciones Clave de Alto Valor Comercial

1. **Portal de Autogestión del Cliente (Adiós al cuello de botella manual):**
   - Cada cliente puede entrar a `vuc.cl/mi-tarjeta`, ingresar su correo y recibir un **Magic Link (código de 6 dígitos por email vía Cloudflare Email / Resend)** para editar su foto, cargo, enlaces y datos bancarios en tiempo real sin escribirte por WhatsApp.
2. **Intercambio Bilateral / Captura de Prospectos ("Déjame tu contacto"):**
   - Cuando alguien abre la tarjeta de un vendedor (`vuc.cl/juan`), además de guardar el contacto de Juan, aparece un botón secundario: **"Enviar mi contacto a Juan"**.
   - Abre un mini-formulario (Nombre, WhatsApp, Empresa/Consulta) que guarda el lead en la base de datos y abre/notifica directo al WhatsApp del dueño de la tarjeta. **Esto justifica por sí solo una suscripción anual para vendedores.**
3. **Analítica Simple que Demuestra el ROI:**
   - Registrar 4 eventos ligeros en D1 o Workers Analytics Engine: *Visitas a la tarjeta*, *Clics en WhatsApp*, *Descargas de Contacto (.vcf)* y *Copias de Datos Bancarios*.
   - Enviar un resumen mensual o mostrarlo en su panel: *"Este mes tu VUC fue vista 184 veces y generó 41 contactos en WhatsApp"*. Un cliente que ve resultados **renueva todos los años**.
4. **Bloques Modulares por Rubro ("Modo Negocio / Todo Tipo de Cliente"):**
   - **Servicios / Profesionales (Médicos, Psicólogos, Abogados, Barberías):** Botón destacado de **"Agendar Hora"** (compatible con Calendly, Reservo, AgendaPro o link directo).
   - **Freelancers y Oficios (Técnicos, Diseñadores, Banquetería):** Mini-carrusel de **3 a 6 servicios/precios o fotos de portafolio** + **Datos de Transferencia / Link de Pago** (MercadoPago, Flow, Fintoc, Webpay.cl).
   - **Comercios Locales (Restaurantes, Cafés, Tiendas, Clínicas):** Bloque **"Califícanos en Google Maps (5 estrellas)"** + botón **"Conectarse al Wi-Fi"** + **"Ver Carta / Catálogo PDF"**.
   - **Corredores y Ejecutivos B2B:** Descarga de **Brochure / Presentación Corporativa PDF** y enlace a catálogo de propiedades.
5. **Generador Automático de Firma de Correo + Fondo Virtual Zoom/Teams:**
   - Con los mismos datos que el cliente ya llenó en su VUC, regálale en su panel un código HTML copiable para la **firma de Gmail/Outlook** con su mini-QR incluido. A las empresas les encanta por consistencia de marca.
6. **Panel Multi-Tarjeta para Empresas (B2B):**
   - Una empresa compra 20 tarjetas para sus vendedores. Si un vendedor se va de la empresa, el administrador corporativo entra a su panel y **reasigna ese enlace/tarjeta física NFC al nuevo vendedor en 10 segundos** sin perder el plástico ni los códigos impresos.

---

## 5. Modelo de Negocio, Precios y Rentabilidad (Chile / CLP)

### El error que debes evitar
Muchos emprendedores venden tarjetas digitales a **$10.000 o $15.000 CLP pago único de por vida**. Eso te obliga a buscar clientes nuevos todos los meses para sobrevivir y con el tiempo te llena de soporte gratuito eterno.

### La fórmula más rentable: **Híbrido SaaS Recurrente + Hardware NFC de Alto Margen**

Combina **3 fuentes de ingreso complementarias**:
1. **Suscripción anual accesible (ARR - Ingreso Recurrente)** por la plataforma digital avanzada.
2. **Venta de soporte físico NFC (Tarjeta PVC personalizada, Metal grabado o Stand Acrílico de mesón)** con margen de 4x a 8x en la primera compra.
3. **Setup / Diseño Corporativo B2B** para empresas que quieren llave en mano.

### Estructura de Planes Sugerida para `VUC.cl`

| Plan | Público Objetivo | Precio Sugerido (CLP) | Qué Incluye | Rol Estratégico |
| :--- | :--- | :--- | :--- | :--- |
| **VUC Gratis (Freemium)** | Estudiantes, curiosos, red viral | **$0** | 1 plantilla básica, máx. 3 botones de contacto, QR de enlace, **marca visible en footer: *"Creado con VUC.cl — Crea la tuya gratis"***. Sin datos de transferencia ni analítica. | **Motor de adquisición viral gratuito.** Cada usuario gratis promociona `vuc.cl` en sus reuniones y redes. |
| **VUC Pro** *(Más vendido)* | Profesionales, freelancers, vendedores, oficios | **$19.990 / año**<br>*(~$1.660/mes)* | Todas las plantillas + colores de marca, foto/logo HD, **Datos de Transferencia QR/Copia**, vCard completa, captura de leads, estadísticas de clics, sin publicidad invasiva. | **Ingreso recurrente puro** (~97% de margen bruto). Precio anual impulsivo (menos que una caja de tarjetas de papel). |
| **Pack VUC Pro + Tarjeta Física NFC** | Todo profesional que hace reuniones presenciales | **$29.990 – $34.990 inicial**<br>*(Renueva a $19.990/año)* | Incluye **1 año de VUC Pro** + **Tarjeta física PVC NFC personalizada** con su nombre/logo y QR impreso enviada a domicilio (o **$49.990** en tarjeta de **Metal Negro Mate grabada en láser**). | **Flujo de caja inmediato alto.** Eleva el valor percibido de intangible a producto físico premium. |
| **Pack Comercio Local (Stand Mesón)** | Barberías, clínicas, cafés, tiendas, talleres | **$34.990 inicial**<br>*(Renueva a $24.990/año)* | Perfil comercial + **Tótem/Sticker NFC + QR de acrílico para el mesón** (Reseñas Google + Instagram + Wi-Fi + Datos de Transferencia). | Abre el gigantesco mercado de locales físicos de calle. |
| **VUC Empresas (Teams B2B)** | Corredoras, automotoras, clínicas, constructoras, pymes (5+ usuarios) | **$12.990 – $14.990 / usuario / año**<br>+ Tarjetas PVC opcionales ($8.990 c/u) | Subdominio (`empresa.vuc.cl`), plantilla corporativa bloqueada con logo oficial, panel central RRHH/Comercial para activar/reasignar empleados, firmas de correo corporativas, factura SII. | **Escala y retención.** Una sola venta de 30 ejecutivos equivale a 30 ventas individuales con churn casi cero. |

### Unit Economics (¿Por qué es tan rentable?)
- **Costo de una tarjeta PVC con chip NFC NTAG215:** Compradas al por mayor (AliExpress / Alibaba / proveedores locales de credenciales PVC), una tarjeta NFC blanca cuesta entre **$350 y $700 CLP**, e impresa personalizada en tirajes cortos o con impresora térmica de credenciales (ej. Evolis / Fargo o convenio con imprenta local) queda en **$1.500 – $2.800 CLP** puesta en sobre. Vendida en pack a **$32.990 CLP**, deja más de **$27.000 CLP de margen bruto en el día 1** + **$19.990 CLP de renovación anual automática**.
- **Costo de servidor por 1.000 clientes activos:** **~$5 USD/mes (~$4.800 CLP/mes)** en Cloudflare Workers Paid + D1 + R2. Con **solo 3 clientes Pro al año** cubres la infraestructura de todo el año; del cliente 4 al 1.000+ es utilidad operacional casi pura.

---

## 6. Estrategias de Crecimiento y Adquisición (Go-To-Market)

Para vender a clientes de todo tipo sin gastar fortunas en publicidad pagada, activa estos **5 motores de crecimiento en paralelo**:

### Motor 1: Viralidad Integrada en el Producto (Product-Led Growth)
Cada vez que alguien muestra su tarjeta `vuc.cl`, otra persona la ve en su celular:
1. **Footer inteligente con atribución:** En el plan Gratis (y sutilmente como `Powered by VUC.cl` en el Pro, removible en Empresas), el enlace lleva a `vuc.cl/?ref=slug-del-cliente`.
2. **Micro-banner post-descarga:** Justo después de que un visitante presiona *"Guardar contacto"* (momento donde ya recibió valor), mostrar durante 4 segundos una barra inferior discreta: *"¿Te gustó esta tarjeta? Crea la tuya en 1 minuto en VUC.cl"*.
3. **Programa "Invita y Gana 1 Año":** Si un cliente Pro refiere a 3 amigos que contraten Pro, su próximo año es gratis (costo para ti: $0; ganancia: 3 clientes nuevos pagados).

### Motor 2: Constructor Interactivo en Portada ("Efecto Wow en 15 Segundos")
En lugar de que la portada solo tenga un botón *"Cotizar por WhatsApp"*, agrega en `vuc.cl` un **probador instantáneo**:
- El visitante escribe su **Nombre**, **Cargo** y **Empresa** en 3 campos en la portada y ve **su propia tarjeta viva al instante** con su nombre en las 6 plantillas.
- Debajo aparece el botón: **"Reclamar `vuc.cl/tunombre` ahora ($19.990/año)"** conectado a **MercadoPago / Flow.cl** (Webpay, Mach, CuentaRUT, tarjetas).
- Quien quiera atención para empresas sigue teniendo el botón de WhatsApp B2B, pero las ventas individuales ocurren **24/7 en piloto automático mientras duermes**.

### Motor 3: Prospección B2B "Caballo de Troya" (Para cerrar equipos de 10 a 100 tarjetas)
No envíes correos fríos genéricos diciendo *"vendemos tarjetas digitales"*. Haz esto con corredoras de propiedades (RE/MAX, Century21, corredoras boutique), automotoras, clínicas dentales, estudios jurídicos y empresas de seguridad/logística:
1. Toma la foto pública y logo de LinkedIn del **Gerente Comercial** de la empresa objetivo.
2. Créale su tarjeta real de demostración en 2 minutos: `vuc.cl/demo-automotora-x`.
3. Envíale por LinkedIn o WhatsApp el enlace directo con este mensaje corto:
   > *"Hola [Nombre], vi al equipo comercial de [Empresa] y armé una demo funcional de cómo se verían sus ejecutivos con tarjetas digitales + NFC y descarga directa a agenda con la marca de ustedes: `vuc.cl/demo-empresa`. Si un vendedor rota, reasignan la tarjeta en 1 clic sin reimprimir. ¿Te dejo la tuya activa sin costo para que la pruebes esta semana?"*
- La tasa de respuesta cuando una persona **ve su propio nombre, foto y marca ya funcionando** se multiplica por 5x frente a un PDF comercial.

### Motor 4: Alianzas Mayoristas B2B2C (Canales Multiplicadores)
Busca socios que **ya atienden a miles de pymes y profesionales cada mes**:
1. **Imprentas tradicionales y locales de gráfica:** Cuando un cliente va a imprimir tarjetas de papel o pendones, la imprenta le ofrece el upgrade *"Pack 100 tarjetas papel + Tarjeta Digital NFC VUC.cl"* ganando un 25%–30% de comisión.
2. **Contadores y plataformas de "Crea tu Empresa en 1 Día":** Cada mes nacen miles de SpA en Chile. El contador que constituye la empresa le entrega o recomienda su primera tarjeta digital corporativa + firma de correo.
3. **Coworks, Cámaras de Comercio regionales, BNI y Ferias Empresariales:** Ofrece ser el partner oficial de networking de un evento local: cada expositor recibe una VUC del evento y descubre la plataforma en terreno.
4. **Agencias de Diseño y Branding (Marca Blanca):** Diseñadores freelance que entregan un manual de marca pueden incluir las tarjetas digitales de sus clientes usando tu infraestructura.

### Motor 5: Contenido Corto de Alto Impacto (TikTok / Instagram Reels / LinkedIn)
El producto es **100% visual y demostrativo**. Los videos de 15 segundos que mejor convierten en este nicho en Chile son:
- **El dolor del RUT al transferir:** *"¿Todavía mandas tu RUT, banco y número de cuenta escritos a mano por WhatsApp cada vez que cobras? Mira cómo cobro con mi VUC en 2 segundos"* (mostrando el botón QR/Copiar transferencia).
- **El tap NFC en vivo:** Acercar una tarjeta negra mate de metal a un iPhone y un Android en una reunión real y que aparezca la tarjeta con modo oscuro glassmorphism sin instalar ninguna app.
- **El dolor del Gerente Comercial:** *"Imprimiste 1.000 tarjetas para un vendedor y renunció al mes siguiente... Con VUC reasignas su tarjeta al nuevo ejecutivo en 5 segundos"*.

---

## 7. Hoja de Ruta Recomendada (Plan 30 - 60 - 90 Días)

### Fase 1: Cimientos, Rebranding a `VUC.cl` y Corrección Técnica (Días 1 al 15)
- [ ] Comprar **`vuc.cl`** en NIC Chile y delegar DNS a **Cloudflare**.
- [x] Preparar configuración Worker y middleware `https://vuc.cl` con redirección 301 desde `www.vuc.cl` (`cloudflare.config.ts`, `astro.config.mjs`, `src/middleware.ts`).
- [x] **Corregir el bug de datos bancarios por defecto** en `BusinessCard.astro` e implementar el **Modal QR Dual** (QR de URL de la tarjeta + pestaña opcional de Transferencia).
- [x] Integrar **Cloudflare R2** (`MEDIA`) para fotos/logos y habilitar `<meta property="og:image">` con imagen de respaldo `/og-vuc.png` para previsualización rica en WhatsApp y LinkedIn.
- [x] Endurecer seguridad (`ADMIN_PASSWORD`/`SESSION_SECRET` obligatorios en producción, `timingSafeEqual`, cookie `Secure`, protección CSRF, Rate Limiting en login, slugs reservados y caché Edge inteligente).

### Fase 2: Automatización de Ventas y Autogestión (Días 16 al 45)
- [ ] Crear **Landing Comercial orientada a conversión** en `vuc.cl` con:
  - Probador en vivo (*"Escribe tu nombre y mira tu VUC"*),
  - Tabla clara de planes (Gratis, Pro Anual, Pack NFC, Empresas),
  - Casos de uso por rubro (Profesionales, Comercios, Equipos).
- [ ] Integrar pasarela de pago local (**Flow.cl** o **MercadoPago Checkout Pro**) con webhook hacia el Worker para activar la tarjeta automáticamente tras el pago.
- [ ] Habilitar **Portal "Editar mi VUC"** (`vuc.cl/mi-tarjeta`) con acceso por código al email (Magic Link) para que cada cliente actualice sus propios datos 24/7.
- [ ] Implementar **contadores de analítica** (visitas, clics a WhatsApp, descargas `.vcf`) y formulario de **"Intercambiar contacto"**.

### Fase 3: Escalamiento Físico NFC y Motor B2B (Días 46 al 90)
- [ ] Adquirir primer lote piloto de **100 tarjetas PVC NFC NTAG215 + 20 tarjetas Metal NFC + 20 Tótems/Stickers NFC para comercios** y definir proveedor de impresión UV/térmica local.
- [ ] Construir el **Módulo Empresas (`empresa.vuc.cl`)** con administración multi-usuario para un administrador de empresa y generador de firmas de correo.
- [ ] Lanzar campaña **"Caballo de Troya" B2B** enfocada en 50 corredoras de propiedades, automotoras y clínicas privadas en Chile.
- [ ] Activar enlaces de afiliados/referidos en el footer de las tarjetas gratuitas y alianzas con 3–5 imprentas o agencias de diseño.

---

## 8. Resumen de Decisión

Tienes entre manos un producto con **arquitectura moderna, excelente diseño visual y costos fijos casi inexistentes**. Si aseguras **`vuc.cl`**, corriges los detalles técnicos detectados (especialmente el QR dual real, la ocultación de datos bancarios vacíos y el uso de R2 para vistas previas en WhatsApp) y pasas de un modelo de *"cotización manual uno a uno"* a un modelo **Self-Service Anual + Packs Físicos NFC + Equipos B2B**, tienes todo para construir un negocio digital altamente rentable, automatizable y escalable en todo Chile y Latinoamérica.
