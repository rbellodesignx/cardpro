# Plan Maestro Comercial, Técnico y Legal — **VUC.cl**

> Guía ordenada para transformar VUC.cl en un negocio rentable, escalable y legalmente sólido en Chile, respondiendo a todas las dudas de infraestructura, dominios, precios (Neto + IVA), operación con clientes y próximas fases de desarrollo.

---

## 1. ¿Cómo permitir que un cliente use su propio dominio?

Tienes **3 niveles**, según el plan que contrate el cliente:

| Nivel | Ejemplo | Costo Cloudflare | Complejidad para el cliente | Recomendación |
| :--- | :--- | :--- | :--- | :--- |
| **1. Enlace corto VUC** | `vuc.cl/camila` | **$0** | Ninguna | Incluido en todos los planes |
| **2. Subdominio corporativo** | `empresa.vuc.cl/camila` | **$0** (wildcard `*.vuc.cl`) | Ninguna | Incluido en Plan Empresas |
| **3. Dominio propio del cliente** | `camila.cl` o `tarjeta.empresa.cl` | **$0 los primeros 100 dominios**; luego **$0,10 USD/mes** c/u (~$95 CLP/mes) vía **Cloudflare for SaaS** | Solo agrega **1 registro CNAME** (o delega DNS) | Extra pagado (setup + mantención anual) |

### Cómo funciona técnicamente el dominio propio (Cloudflare for SaaS)
1. Activas **Cloudflare for SaaS** en tu zona `vuc.cl` (primeros **100 Custom Hostnames gratis**, hasta 50.000 en planes estándar).
2. Defines un *Fallback Origin* (por ejemplo `custom.vuc.cl`) apuntando a tu Worker.
3. En la base de datos D1 agregas el campo `custom_domain TEXT UNIQUE` a la tabla `cards`.
4. En `src/middleware.ts` / `index.astro`: si `url.hostname` no es `vuc.cl` ni `*.workers.dev`, buscas la tarjeta cuyo `custom_domain = hostname` y la renderizas directamente en `/` (sin cambiar la URL del cliente).
5. **El cliente crea un registro CNAME** en su proveedor de DNS (ej. `tarjeta.miempresa.cl` → `custom.vuc.cl`). Para un dominio raíz (`camila.cl`), es más estable pedirle que use Cloudflare DNS gratuito o un subdominio (`www.camila.cl` / `perfil.camila.cl`).
6. Cloudflare emite automáticamente el certificado **SSL (HTTPS)** sin intervención manual.

> **Regla de oro:** Que el cliente **compre y sea titular de su dominio en NIC Chile** (a su RUT). Tú cobras el servicio de conexión/configuración, no te haces dueño del dominio ni cargas con disputas de propiedad.

---

## 2. Precios de Mercado en Chile (Neto, IVA 19% y Total)

### Referencia actual del mercado chileno
- **Solo tarjeta digital web:** suele venderse entre **$9.990 y $24.990 CLP** (pago único básico o suscripción anual).
- **Tarjeta física PVC NFC + perfil digital:** **$15.990 – $32.990 CLP** IVA incluido.
- **Tarjeta NFC madera / bambú:** **$21.000 – $50.000 CLP**.
- **Tarjeta NFC metal grabada láser:** **$36.000 – $86.000 CLP**.
- **Display / Stand acrílico NFC para local (reseñas Google / menú):** **$17.990 – $25.000 CLP**.
- **Despacho Chile (Starken / Blue Express / Chilexpress):** **$3.990 – $5.990 CLP** aparte (o gratis en packs/pedidos sobre cierto monto).

### Tabla de precios recomendada para VUC.cl

> En Chile, para **clientes finales (personas)** siempre se muestra el precio **con IVA incluido** (SERNAC). Para **empresas (B2B)** puedes mostrar **`$X + IVA`** o aclarar *(IVA incl.)*.

| Plan / Producto | Modalidad | Neto (CLP) | IVA 19% (CLP) | **Total IVA incl. (CLP)** | Qué incluye |
| :--- | :--- | ---: | ---: | ---: | :--- |
| **VUC Start** *(digital básica)* | **Pago único** | $16.798 | $3.192 | **$19.990** | Tarjeta digital en `vuc.cl/nombre`, plantilla estándar, QR + vCard + WhatsApp + redes. **No incluye** cambios posteriores ni estadísticas (se cobran aparte). |
| **VUC Pro** *(la más rentable)* | **Anual** *(~$1.666/mes)* | $16.798 | $3.192 | **$19.990 / año** | Todo lo anterior + **Catálogo de servicios cotizable**, datos de transferencia, intercambio de contacto, **estadísticas**, **cambios de info incluidos** y 1 cambio de plantilla/año. |
| **Pack Pro + PVC NFC** | Inicial *(renueva $19.990/año)* | $27.723 | $5.267 | **$32.990** | 1er año **VUC Pro** + **1 tarjeta física PVC NFC** personalizada con QR + logo. |
| **Pack Pro + Metal NFC** | Inicial *(renueva $19.990/año)* | $50.412 | $9.578 | **$59.990** | 1er año **VUC Pro** + **1 tarjeta Metal Negro Mate** grabada en láser con NFC + QR. |
| **Pack Comercio / Local** | Inicial *(renueva $24.990/año)* | $33.605 | $6.385 | **$39.990** | Perfil comercial + **Stand acrílico NFC + QR de mesón** (Google Reviews, Instagram, carta/servicios, transferencia). |
| **VUC Empresas (5–19 pers.)** | **Anual por usuario** | $15.118 | $2.872 | **$17.990 / u / año** | Diseño maestro con logo corporativo, subdominio `empresa.vuc.cl`, reasignación si un vendedor rota, factura electrónica. |
| **VUC Empresas (20+ pers.)** | **Anual por usuario** | $11.756 | $2.234 | **$13.990 / u / año** | Todo lo anterior + tarifa por volumen y soporte prioritario. |
| **Setup Corporativo** *(opcional)* | Pago único | $42.008 | $7.982 | **$49.990** | Diseño maestro a medida + carga inicial de equipo (gratis desde 15 usuarios). |
| **PVC NFC extra equipo** | Unidad | $8.395 | $1.595 | **$9.990 c/u** | Tarjeta física adicional impresa con chip NFC. |

### Servicios adicionales (Add-ons de alto margen)

| Extra | Neto | IVA 19% | **Total IVA incl.** |
| :--- | ---: | ---: | ---: |
| Conexión de dominio propio *(alta + SSL)* | $16.798 | $3.192 | **$19.990** |
| Gestión anual de dominio propio *(no incluye compra NIC)* | $16.798 | $3.192 | **$19.990 / año** |
| Cambio puntual de datos *(clientes Start / pago único)* | $4.193 | $797 | **$4.990** |
| Rediseño o cambio completo de plantilla | $8.395 | $1.595 | **$9.990** |
| Redacción/optimización de bio + carga de servicios | $8.395 | $1.595 | **$9.990** |
| Diseño de QR vectorial imprimible (SVG/PDF listo para imprenta) | $6.714 | $1.276 | **$7.990** |

---

## 3. ¿Pago único vs. Plan anual? (El mejor modelo para VUC)

- **El error clásico:** vender *"todo ilimitado de por vida"* por $15.000 CLP. Terminas trabajando gratis cada vez que el cliente cambia de teléfono o pide soporte, y cada mes partes desde $0.
- **El modelo ganador (Híbrido):**
  1. **Mantén una opción de entrada "Pago Único" (`VUC Start`)** porque en Chile muchos clientes preguntan *"¿pago solo una vez?"*. Pero **déjale claras las reglas**: el enlace sigue vivo mientras exista el servicio, los cambios posteriores y estadísticas se pagan aparte (`$4.990` por cambio) o se desbloquean pasando a **Pro Anual**.
  2. **Empuja fuerte `VUC Pro Anual` (`$19.990/año`)** como el plan recomendado: cuesta menos que 1 caja de tarjetas de papel buenas y da **cambios de info incluidos, estadísticas, catálogo cotizable y vistas previas actualizadas**. Es una renovación casi automática con margen bruto >95%.
  3. **Sube el ticket del Día 1 con Hardware NFC** (`Pack Pro + PVC NFC $32.990` o `Metal $59.990`): el cliente percibe algo tangible de alto valor y tú capturas caja inmediata.

---

## 4. Capacidad real de Cloudflare (¿Cuántos clientes soporta gratis?)

### Límites actuales del Plan Gratuito de Cloudflare

| Servicio | Límite Gratuito | Qué significa en VUC.cl |
| :--- | :--- | :--- |
| **Workers** | **100.000 peticiones/día** · 10 ms CPU/petición · 128 MB RAM | Con caché Edge (`s-maxage=300`), soporta cómodamente **1.000 a 3.000+ tarjetas activas** con tráfico normal de networking. |
| **D1 (SQLite)** | **500 MB por base** (hasta 10 bases = 5 GB) · **5M lecturas/día** · **100k escrituras/día** | **Sin R2** (guardando foto + imagen OG en D1, ~150–200 KB/tarjeta): **~2.500 a 3.300 tarjetas** en una sola base D1.<br>**Con R2** (solo texto JSON en D1, ~3 KB/tarjeta): **+150.000 tarjetas** por base D1. |
| **R2 (Archivos)** | **10 GB/mes** · 1M escrituras/mes · 10M lecturas/mes · **Tráfico saliente $0** | Requiere registrar tarjeta para habilitarse, pero cuesta **$0 USD** bajo esos límites. Con fotos WebP + OG JPG (~150 KB/tarjeta), caben **~65.000 tarjetas**. |
| **Cloudflare for SaaS** | **100 dominios personalizados gratis** | Luego **$0,10 USD/mes** por dominio adicional. |

### ¿Cuándo pasar al plan Workers Paid ($5 USD/mes ≈ $4.800 CLP/mes)?
Cuando llegues a **~50–100 clientes** (o antes si activas estadísticas detalladas y más procesos en servidor). Con **solo 1 cliente Pro al año** ya cubres casi 4 meses del servidor completo. **Recomendación práctica:** activa **R2** pronto para sacar las imágenes Base64 de D1 y mantener la base ultrarrápida.

---

## 5. ¿Cómo actualizar diseños en tarjetas ya creadas?

**Ya lo tienes resuelto por arquitectura:**
- Todas las tarjetas públicas se renderizan en vivo desde el mismo componente (`src/components/BusinessCard.astro`) y la misma hoja CSS (`src/styles/card.css`).
- Cuando mejoras un botón, espaciado, accesibilidad o color de una plantilla y haces `git push` → **100% de las tarjetas de tus clientes se actualizan automáticamente en ~1 minuto** (y la caché del borde renueva en máximo 5 minutos).
- **Única excepción:** la imagen de vista previa de WhatsApp (`card_og_images`). Para eso ya creamos en `/admin` el botón **`Regenerar vistas WhatsApp`**, que las actualiza todas en bloque.
- **Buena práctica para cambios grandes:** si haces un rediseño *totalmente distinto* de una plantilla y un cliente corporativo prefiere el look anterior, crea una variante nueva (ej. `corporate-v2`) en lugar de reemplazar la anterior.

---

## 6. Política clara de Cambios de Información vs. Cambios de Diseño

Define esto desde el día 1 y publícalo en Términos y Condiciones y FAQ para evitar desgaste:

| Tipo de solicitud | Plan Start (Pago único) | Plan Pro (Anual) | Plan Empresas |
| :--- | :--- | :--- | :--- |
| **Corrección de errores al entregar** (primeros 7 días) | Gratis (1 ronda) | Gratis | Gratis |
| **Cambio de datos** (teléfono, correo, bio, horario, banco, servicios, foto) | **$4.990** c/vez | **Incluido** (hasta 2 solicitudes/mes; o ilimitado si activas portal de autogestión) | **Incluido** vía admin empresa / ejecutivo |
| **Cambio de plantilla o paleta completa** | **$9.990** c/vez | **1 gratis al año** (extras $6.990) | Cambio global bajo cotización |
| **Reasignación de tarjeta NFC a otra persona** | $9.990 | $6.990 | **Incluido** |

---

## 7. Kit de Onboarding: ¿Qué enviar al cliente cuando compra?

Envíale este mensaje por WhatsApp (o idealmente un enlace a un formulario `/solicitar` conectado directo a tu panel `/admin` para que entre como *"Pendiente"* y lo apruebes en 1 clic):

```text
¡Hola [Nombre]! Bienvenido/a a VUC.cl 🙌
Para armar tu tarjeta digital en menos de 24 hrs hábiles, respóndeme con:

1. Nombre y Apellido (como quieres que aparezca)
2. Cargo / Especialidad y Nombre de empresa o marca (si aplica)
3. Breve descripción en 1–2 líneas (qué haces / a quién ayudas)
4. Foto profesional o Logo (adjunta en buena calidad, indícame si prefieres circular o cuadrado)
5. Enlace deseado: vuc.cl/___________
6. Plantilla favorita (Lumen, Minimal, Corporate, Emerald, Sunset o Monochrome) y colores de marca (opcional)
7. Canales de contacto: WhatsApp, teléfono, correo, web, dirección
8. Redes sociales (Instagram, LinkedIn, Facebook, TikTok, etc.)
9. Horario de atención (opcional)
10. Link de agenda online (Calendly, Reservo, AgendaPro — opcional)
11. Tus servicios principales (3 a 6 nombres cortos para cotizar directo por WhatsApp — opcional)
12. Datos de transferencia bancaria (opcional: Titular, RUT, Banco, Tipo y N° cuenta, Correo)
13. Si necesitas boleta o factura electrónica (indicar RUT, Razón Social, Giro y Dirección si es factura)

¡Apenas lo reciba te envío la vista previa para aprobación!
```

---

## 8. Arquitectura del Nuevo Sitio Web de Venta + App Móvil + Admin Dashboard

### A. Sitio público (`vuc.cl`) — Enfoque Venta + Experiencia App en Teléfono
- **Escritorio:** Navbar superior limpia (`Modelos · Planes · Empresas · Nosotros · FAQ · Contacto`).
- **Móvil (estilo App nativa):** **Barra de navegación inferior fija (`bottom-tab-bar`)** con `safe-area-inset-bottom` (para iPhone/Android), iconos claros y 5 accesos:
  1. **Inicio** (`/` — propuesta de valor + demos interactivos)
  2. **Modelos** (`/modelos` — galería filtrable claro/oscuro)
  3. **Planes** (`/planes` — tabla comparativa Pago único, Pro Anual, Packs NFC y Empresas)
  4. **Pedir** (`/solicitar` — formulario guiado de datos/cotización que guarda en D1 y/o abre WhatsApp)
  5. **Soporte** (`/soporte` — ayuda, FAQ, solicitud de cambios y contacto)
- **PWA (opcional, muy potente):** `manifest.webmanifest` + icono instalable en pantalla de inicio para que tanto tú como tus clientes puedan abrir `vuc.cl` como app.

### B. Páginas institucionales y legales necesarias
1. **Nosotros (`/nosotros`):** Historia, respaldo de marca (Bello Design / equipo), promesa de servicio, clientes/casos de uso.
2. **Preguntas Frecuentes (`/faq`):** Cómo funciona NFC/QR, compatibilidad iPhone/Android, no requiere apps, pago único vs anual, tiempos de entrega, despachos, dominio propio, boleta/factura.
3. **Soporte y Cambios (`/soporte`):** Canal WhatsApp, horario, formulario para pedir actualización de datos, guía de cómo grabar/usar NFC y cómo añadir la tarjeta a pantalla de inicio.
4. **Términos y Condiciones (`/terminos`):** Alcance del servicio, plazos de entrega, propiedad del contenido del cliente vs licencia de la plataforma, política de cambios/diseño, renovaciones y suspensión por no pago, garantía de tarjetas físicas NFC, derecho a retracto/excepción de productos personalizados (Ley 19.496).
5. **Política de Privacidad (`/privacidad`):** Qué datos se tratan (clientes y visitantes), finalidades, proveedores/encargados (Cloudflare, pasarela de pago), plazos de conservación, cookies técnicas/analítica y medidas de seguridad.
6. **Ley de Datos Personales (`/ley-de-datos`):** Página específica alineada con la **Ley N° 21.719** *(entrada en vigencia plena fijada para el **15 de octubre de 2027** tras la Ley N° 21.855)*:
   - Identificación del Responsable del Tratamiento (Nombre/Razón Social, RUT, correo oficial de privacidad).
   - Bases de licitud y consentimiento expreso (sin casillas premarcadas).
   - Canal formal para ejercer **derechos ARCO+** (Acceso, Rectificación, Supresión, Oposición, Bloqueo y Portabilidad) con plazo de respuesta.
   - Nota clara sobre **responsabilidad compartida**: datos que el cliente decide hacer *públicos* en su tarjeta vs datos privados de facturación/contacto.

### C. Nuevo Dashboard en `/admin` (Gestión de Clientes + Estadísticas)
1. **Resumen Ejecutivo (KPIs):**
   - Tarjetas totales / activas / pausadas / por vencer en los próximos 30 días.
   - Total de visitas (hoy, 7 días, 30 días), descargas `.vcf`, clics a WhatsApp, aperturas de QR y envíos de servicios/leads.
   - Ingreso estimado anual recurrente (ARR) y ventas del mes.
2. **Registro de Clientes y Suscripciones (nuevas tablas D1):**
   - `clients`: nombre/razón social, RUT, email, teléfono, tipo (`persona`/`empresa`), notas internas.
   - `card_subscriptions`: plan (`start`, `pro`, `nfc`, `empresa`), estado (`pagado`, `pendiente`, `vencido`), fecha inicio, fecha renovación, monto cobrado, N° boleta/factura.
   - `card_requests`: solicitudes entrantes desde `/solicitar` para convertir en tarjeta en 1 clic.
3. **Analítica de uso por tarjeta (ligera y sin cookies invasivas):**
   - Tabla `card_events` (o contadores diarios agregados `card_stats_daily`: `card_id, day, views, vcard_downloads, wa_clicks, qr_opens, service_quotes, lead_submits`) para no inflar D1 ni violar privacidad.
   - Un endpoint ligero `POST /api/track` enviado con `navigator.sendBeacon(...)` desde `BusinessCard.astro`.

---

## 9. Checklist: ¿Qué falta o necesitas además del código?

### Legal, Tributario y Comercial (Chile)
- [ ] **Inicio de actividades / Razón Social** (Persona natural con giro o SpA en *Tu Empresa en un Día*) para emitir **Boleta o Factura Electrónica** (SII gratuito o FacturaX/Bsale/Haulmer).
- [ ] **Registro de marca `VUC`** en INAPI (cuando empieces a facturar constante, evita que te la copien).
- [ ] **Compra del dominio `vuc.cl`** en NIC Chile y delegación de DNS a Cloudflare.
- [ ] **Cuenta bancaria empresa** + **pasarela de pago** (Flow.cl, MercadoPago Checkout Pro, Fintoc o Transbank Webpay) si quieres cobrar automático 24/7.
- [ ] **Correo corporativo profesional** (`hola@vuc.cl`, `soporte@vuc.cl`, `privacidad@vuc.cl`) — puedes usar **Cloudflare Email Routing gratis** para recibir + Google Workspace o Zoho Mail para enviar.

### Técnico y Seguridad
- [ ] **Activar Cloudflare R2 (`vuc-media`)** y migrar fotos/OG fuera de D1 antes de pasar las 1.000 tarjetas.
- [ ] **Backups automáticos de D1** (exportación semanal SQL con `cf d1 export` o GitHub Action).
- [ ] **Turnstile (CAPTCHA invisible gratis de Cloudflare)** en `/solicitar`, `/soporte` y `/admin/login` para evitar spam y bots.
- [ ] **Banner de consentimiento de cookies** si agregas Google Analytics / Meta Pixel (obligatorio bajo Ley 21.719; si solo usas contadores internos propios sin cookies ni IP personal, no requieres tracking invasivo).
- [ ] **Sitemap (`sitemap.xml`) y `robots.txt`** (`Disallow: /admin`, indexar landing, modelos, planes, FAQ y marcar tarjetas privadas como `noindex` solo si el cliente lo pide).
- [ ] **Resend / Cloudflare Email** para notificaciones automáticas: aviso de nueva solicitud, confirmación de pedido y recordatorio de renovación 15 días antes del vencimiento.
- [ ] **Portal de autogestión (`/mi-tarjeta`)** con Magic Link (código al correo) para que los clientes Pro actualicen sus propios datos sin escribirte.
- [ ] **Página de error 404 personalizada** con diseño VUC.cl (hoy devuelve texto plano *"Tarjeta no encontrada"*).

### Operación Física (NFC)
- [ ] Proveedor confiable de tarjetas PVC blancas NTAG215/216 + impresora térmica/UV (o convenio con gráfica local).
- [ ] Packaging simple y profesional (sobre negro/kraft con mini-guía QR *"Cómo usar tu tarjeta NFC"*).
- [ ] Convenio de envío (Blue Express / Starken / Chilexpress) con tarifa fija nacional.

---

## 10. Orden Recomendado de Implementación en Código

1. **Fase A — Web Comercial tipo App + Páginas Institucionales/Legales:**
   - Rediseñar `/` como landing comercial completa (hero, carrusel de demos, planes con/sin IVA, cómo funciona, CTA) + **menú inferior móvil estilo App**.
   - Crear `/modelos`, `/planes`, `/solicitar`, `/nosotros`, `/faq`, `/soporte`, `/terminos`, `/privacidad`, `/ley-de-datos`, `404.astro`, `sitemap.xml` y `robots.txt`.
2. **Fase B — Dashboard Admin + Registro de Clientes + Estadísticas:**
   - Nuevas tablas D1 (`clients`, `card_subscriptions`, `card_requests`, `card_stats_daily`).
   - Endpoint ligero `/api/track` (sin cookies ni datos personales).
   - Panel `/admin` con KPIs, gráficos/tablas de uso por tarjeta, gestión de clientes, vencimientos y bandeja de solicitudes entrantes.
3. **Fase C — Dominio Propio, R2 y Automatización:**
   - Activar `vuc.cl` + R2 + `custom_domain` (Cloudflare for SaaS).
   - Integrar checkout (Flow / MercadoPago) + portal de autogestión `/mi-tarjeta`.
