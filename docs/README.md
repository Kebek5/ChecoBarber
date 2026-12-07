# Documentación de ChecoBarber

Producto Integrador: e-commerce de productos de barbería con agenda de citas.

| # | Documento | Requisito del PI que cubre |
| --- | --- | --- |
| 01 | [Propuesta formal del proyecto](01-propuesta-formal.md) | Propuesta formal · Equipo de trabajo |
| 02 | [Análisis FODA](02-analisis-foda.md) | Análisis FODA |
| 03 | [Análisis de mercado](03-analisis-de-mercado.md) | Análisis de mercado |
| 04 | [SFW · alcance funcional](04-sfw-alcance-funcional.md) | SFW |
| 05 | [Mapas](05-mapas.md) | Mapas (sitio, navegación, procesos, experiencia) |
| 06 | [Diseño: brief, wireframes, mockups y prototipo](06-diseno.md) | Diseño |
| 07 | [CI/CD, despliegue y entorno de producción](07-cicd-y-despliegue.md) | CI/CD · Despliegue · Entorno de producción |
| 08 | [Arquitectura técnica](08-arquitectura.md) | Documentación técnica · APIs de terceros |
| 09 | [API GraphQL y servidor MCP](09-api-graphql-y-mcp.md) | Tipo de API: GraphQL y MCP |
| 10 | [Manual de uso](10-manual-de-uso.md) | Documentación funcional (uso) |

La instalación y configuración local están en el [README principal](../readme.md).

## Cumplimiento de requisitos

| Requisito | Dónde se cumple |
| --- | --- |
| Framework Astro + React | `front/` (Astro 7 SSR con islas de React 19) |
| PostgreSQL | `back/db.sql`, `back/migrations/` (Neon en producción) |
| MongoDB | `back/src/mongo.js`, bitácora `pedido_eventos` (Atlas en producción) |
| GraphQL | `back/src/schema.graphql`, `back/src/resolvers.js` (Apollo Server) |
| MCP | `back/src/mcp/` (HTTP en `/mcp` y stdio con `npm run mcp`) |
| Mercado Pago y PayPal | `back/src/payments/`, `front/src/presentation/components/customer/` |
| ≥ 5 APIs de terceros | Mercado Pago, PayPal, Google Calendar, Cloudinary, Resend, Google Maps (embed) |
| Control de versiones | Git + GitHub, trabajo por ramas y pull requests |
| CI/CD | `.github/workflows/ci-cd.yml` y `codeql.yml` |
| Pruebas automatizadas | `back/test/` (node:test) y `front/src/**/*.test.ts` (Vitest) |
| Despliegue en la nube | Vercel (front), Render (back), Neon, MongoDB Atlas |
| Secretos seguros | Variables de entorno en Vercel/Render/GitHub Secrets; `.env` ignorado por Git |
