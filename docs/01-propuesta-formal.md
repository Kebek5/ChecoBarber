# Propuesta formal del proyecto

## Datos generales

| Campo | Valor |
| --- | --- |
| Nombre | **ChecoBarber**: tienda en línea y agenda de citas para barbería |
| Categoría de productos (SFW) | Productos para cuidado del cabello y la barba (ceras, pomadas, aceites, bálsamos, shampoo, accesorios) y servicios de barbería |
| Tipo | E-commerce B2C con reserva de servicios |
| Sitio | https://checo-barber.vercel.app |

## Equipo de trabajo

| Integrante | Usuario de GitHub | Rol principal |
| --- | --- | --- |
| Quebec Fonseca | Kebek5 | Back end, pagos y base de datos |
| _(nombre completo)_ | serammon-alt | Front end, despliegue y CI/CD |
| Melanie | — | Diseño, documentación y pruebas |

> Ajusten nombres y roles reales antes de entregar.

## Problema

Las barberías de barrio venden productos de grooming solo en mostrador y agendan citas por WhatsApp o llamada. Esto provoca:

- Ventas limitadas al horario y al cliente que ya está en el local.
- Citas empalmadas, olvidadas o sin confirmación; tiempo del barbero dedicado a responder mensajes.
- Cobro solo en efectivo o terminal física, sin pago anticipado en línea.
- Ninguna información para decidir: qué se vende, cuándo hay más demanda, qué servicio deja más.

## Objetivo general

Desarrollar una plataforma web que permita a ChecoBarber vender sus productos en línea y agendar citas, con pagos digitales, panel administrativo y despliegue en la nube listo para producción.

## Objetivos específicos

1. Publicar un catálogo navegable por categoría, con ficha de producto, existencias y precio.
2. Ofrecer carrito persistente y checkout con Mercado Pago y PayPal, además de pago en tienda (terminal Point o efectivo).
3. Permitir agendar citas en horarios libres, sincronizadas con Google Calendar del barbero.
4. Dar al administrador un panel para gestionar productos, categorías, usuarios, pedidos, cobros, citas y facturas, con estadísticas de venta.
5. Emitir la factura (CFDI en XML) y enviarla por correo al aprobarse el pago.
6. Exponer el negocio a asistentes de IA mediante un servidor MCP.
7. Automatizar validación, pruebas, build y despliegue con un pipeline de CI/CD.

## Alcance

**Incluye:** catálogo, carrito, checkout, pagos (MP, PayPal, terminal, efectivo), seguimiento de pedido, citas, registro/inicio de sesión con roles, panel administrativo con estadísticas, facturación, PWA con modo sin conexión, sitio en español e inglés, API GraphQL, servidor MCP, CI/CD y despliegue.

**No incluye:** timbrado fiscal ante el SAT por un PAC (el XML se genera sin timbre), logística de paquetería con guía automática, app móvil nativa, programa de lealtad.

El detalle funcional está en el [SFW](04-sfw-alcance-funcional.md).

## Justificación

- El cliente de barbería compra los mismos productos que usa su barbero; venderlos en línea aprovecha esa confianza y extiende la venta fuera del local.
- Unificar tienda y agenda en un solo sitio reduce la dependencia de WhatsApp y de plataformas de reservas con comisión.
- Mercado Pago y PayPal cubren los medios que usa el público en México (tarjeta, saldo, meses, OXXO vía MP) y al extranjero (PayPal).
- La arquitectura en la nube con CI/CD permite crecer sin rehacer el sistema.

## Propuesta de solución

| Capa | Solución |
| --- | --- |
| Front | Astro (SSR en Vercel) con islas de React; Tailwind y componentes shadcn; PWA |
| Back | Node.js + Express + Apollo Server (GraphQL) en Render; REST solo para pagos y webhooks |
| Datos | PostgreSQL (Neon) para datos transaccionales; MongoDB (Atlas) para la bitácora de eventos de pago |
| IA | Servidor MCP con herramientas de catálogo, agenda, pedidos y ventas |
| Terceros | Mercado Pago, PayPal, Google Calendar, Cloudinary, Resend, Google Maps |
| DevOps | GitHub + GitHub Actions (CI/CD), CodeQL, Dependabot |

Arquitectura completa: [08-arquitectura.md](08-arquitectura.md).

## Cronograma (resumen)

| Fase | Entregables |
| --- | --- |
| 1. Análisis | FODA, mercado, SFW, propuesta |
| 2. Diseño | Brief, mapas, wireframes, mockups, prototipo |
| 3. Desarrollo base | Esquema de BD, API GraphQL, catálogo y carrito |
| 4. Integraciones | Pagos, citas con Calendar, imágenes, correo, facturación |
| 5. Panel y calidad | Dashboard, estadísticas, accesibilidad, SEO, PWA, i18n |
| 6. DevOps | Pruebas, CI/CD, despliegue, MCP, documentación final |
