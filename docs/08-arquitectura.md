# Arquitectura técnica

## Vista general

```mermaid
flowchart TB
   subgraph Navegador
      UI[Páginas Astro + islas React<br/>Zustand: carrito · PWA/Service Worker]
   end
   subgraph Vercel["Vercel (front, SSR)"]
      SSR[Astro SSR<br/>middleware de sesión<br/>/api/pagos proxy · /api/pedidos]
   end
   subgraph Render["Render (back)"]
      GQL[Apollo Server<br/>GraphQL en / · WS en /graphql]
      REST[Express<br/>/pagos · /webhooks]
      MCP[MCP<br/>/mcp]
   end
   PG[(PostgreSQL · Neon)]
   MG[(MongoDB · Atlas)]
   UI --> SSR
   UI -. WebSocket productCreated .-> GQL
   SSR --> GQL
   SSR --> REST
   MCP --> GQL
   GQL --> PG
   REST --> PG
   REST --> MG
   REST --> MP[Mercado Pago]
   REST --> PP[PayPal]
   GQL --> GC[Google Calendar]
   REST --> RS[Resend]
   SSR --> CL[Cloudinary]
```

## Front (`front/`) · arquitectura limpia

| Capa | Carpeta | Contenido |
| --- | --- | --- |
| Dominio | `src/domain/` | Entidades y reglas puras: `Cart`, `Product`, `Order`, `Appointment`, `User` |
| Aplicación | `src/application/` | Casos de uso (`PlaceOrder`, `AddItemToCart`, `ListProducts`…) y puertos (interfaces) |
| Infraestructura | `src/infrastructure/` | Adaptadores: gateways GraphQL, sesión (cookie), carrito con Zustand, Cloudinary; `container.ts` arma las dependencias |
| Presentación | `src/presentation/` + `src/pages/` | Componentes Astro/React y rutas |

- **SSR** con el adaptador de Vercel; i18n nativo de Astro: español sin prefijo y la versión en inglés bajo `/en` (textos en `src/i18n/ui.ts`).
- **Sesión:** cookie `httpOnly` con el JWT; `middleware.ts` protege `/dashboard` y páginas de cliente.
- **Pagos:** el navegador nunca ve el token del usuario hacia el API de pagos; `src/pages/api/pagos/[...ruta].ts` hace de proxy añadiendo la sesión.
- **PWA:** `src/sw.js` precachea el catálogo para uso sin conexión; `src/pwa/outbox.ts` encola acciones offline.

## Back (`back/`)

| Módulo | Responsabilidad |
| --- | --- |
| `src/index.js` | Arranque: Express, Apollo, WebSocket, rutas, MCP, `/health` |
| `src/schema.graphql` + `src/resolvers.js` | API GraphQL (catálogo, usuarios, pedidos, citas, estadísticas) |
| `src/auth.js` | bcrypt, JWT, `requireAuth` / `requireAdmin` |
| `src/payments/` | Mercado Pago (Checkout API, Point), PayPal (Orders v2), webhooks con validación de firma, sincronización |
| `src/facturacion/` | CFDI 4.0 en XML y envío por Resend |
| `src/calendar.js`, `src/appointments.js` | Google Calendar y cálculo de horarios libres |
| `src/stats.js` | Consultas de estadísticas del panel |
| `src/mongo.js` | Bitácora de eventos de pago (`pedido_eventos`) |
| `src/pubsub.js` | Suscripción `productCreated` |
| `src/mcp/` | Servidor MCP (ver [09](09-api-graphql-y-mcp.md)) |

## Datos

### PostgreSQL (transaccional)

```mermaid
erDiagram
   usuario ||--o{ pedido : hace
   usuario ||--o{ cita : agenda
   usuario ||--o| datos_fiscales : tiene
   categoria ||--o{ producto : agrupa
   pedido ||--|{ detalle_pedido : contiene
   producto ||--o{ detalle_pedido : aparece
   servicio ||--o{ cita : reserva
   pedido ||--o{ pago_evento : registra
   pedido ||--o| factura : genera
```

Esquema: `back/db.sql` + `back/migrations/001_pagos.sql`, `002_citas_google.sql`, `003_facturacion.sql`.

### MongoDB (no relacional)

Colección `pedido_eventos`: un documento por evento de pago o factura (`pedidoId`, proveedor, evento, estado, detalle, `creadoEn`), con índice `{ pedidoId, creadoEn }`. Se usa MongoDB porque cada proveedor devuelve una carga distinta y solo se consulta por pedido en orden cronológico.

## APIs y servicios de terceros

| # | Servicio | Uso | Dónde |
| --- | --- | --- | --- |
| 1 | **Mercado Pago** | Pago con tarjeta (Checkout API / Bricks), terminal Point, webhooks | `back/src/payments/mercadopago.js`, `front/.../MercadoPagoPayment.tsx` |
| 2 | **PayPal** | Orders v2 (crear y capturar), webhooks verificados | `back/src/payments/paypal.js`, `front/.../PayPalPayment.tsx` |
| 3 | **Google Calendar** | Crear/eliminar el evento de cada cita y leer horas ocupadas | `back/src/calendar.js` |
| 4 | **Cloudinary** | Subida y optimización de fotos de producto | `front/src/infrastructure/images/cloudinary.ts` |
| 5 | **Resend** | Envío de la factura por correo | `back/src/facturacion/mailer.js` |
| 6 | **Google Maps (embed)** | Mapa de la barbería en el footer | `front/.../ShopMap.astro` |
| 7 | **Neon / MongoDB Atlas** | Bases de datos administradas | Variables `DB_*`, `MONGO_URI` |
| 8 | **Vercel / Render / GitHub Actions** | Hosting y CI/CD | `.github/workflows/` |

## Seguridad

- Contraseñas con bcrypt (12 rondas) y comparación con hash ficticio para no revelar correos registrados.
- JWT HS256 con expiración (`JWT_EXPIRES_IN`), algoritmo fijado al verificar.
- Autorización por rol en cada resolver y ruta REST; el MCP hereda los mismos permisos.
- Webhooks: firma `x-signature` de Mercado Pago y `verify-webhook-signature` de PayPal.
- El estado del pago se confirma con el proveedor, no con lo que diga el navegador.
- Secretos solo en variables de entorno de cada plataforma ([07](07-cicd-y-despliegue.md)).
- Análisis CodeQL y Dependabot en el repositorio.

## Escalabilidad

- Front sin estado en funciones serverless (escala horizontal automática en Vercel).
- Pool de conexiones a PostgreSQL (`max: 10`) y bases administradas que escalan por plan.
- Imágenes servidas por CDN (Cloudinary) y estáticos por CDN de Vercel.
- El API es sin estado (JWT), así que admite varias instancias detrás del balanceador de Render; la suscripción en memoria (`pubsub`) tendría que pasar a Redis al usar más de una instancia.
