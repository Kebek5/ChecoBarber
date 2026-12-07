# CI/CD, despliegue y entorno de producción

## Infraestructura en la nube

```mermaid
flowchart LR
   dev[Desarrollador] -->|push / PR| gh[GitHub]
   gh --> ci[GitHub Actions<br/>CI/CD + CodeQL]
   ci -->|vercel deploy| vercel[Vercel<br/>front Astro SSR]
   ci -->|Deploy Hook| render[Render<br/>API Node + GraphQL + MCP]
   vercel -->|GraphQL / REST| render
   render --> neon[(Neon<br/>PostgreSQL)]
   render --> atlas[(MongoDB Atlas)]
   render --> ext[Mercado Pago · PayPal · Google Calendar · Resend]
   vercel --> cld[Cloudinary]
```

| Componente | Servicio | URL |
| --- | --- | --- |
| Front | Vercel | https://checo-barber.vercel.app |
| API (GraphQL `/`, REST `/pagos`, webhooks, MCP `/mcp`, `/health`) | Render | https://<api>.onrender.com |
| PostgreSQL | Neon | — |
| MongoDB | MongoDB Atlas | — |

## Pipeline (`.github/workflows/ci-cd.yml`)

```mermaid
flowchart LR
   A[push / pull request] --> B[Back: npm ci · check · test · audit]
   A --> C[Front: npm ci · test · audit · build]
   B --> D{¿PR o main?}
   C --> D
   D -- Pull request --> E[Deploy PREVIEW en Vercel<br/>entorno de pruebas]
   D -- push a main --> F[Deploy PRODUCCIÓN en Vercel]
   D -- push a main --> G[Deploy Hook de Render → prueba de humo /health]
```

| Etapa | Qué hace | Requisito del PI |
| --- | --- | --- |
| `npm ci` + `npm run check` | Instala con lockfile exacto y valida sintaxis del back | Validación y construcción |
| `npm test` (back) | 13 pruebas con `node:test`: autenticación, esquema GraphQL, servidor MCP (en memoria y HTTP) | Pruebas automatizadas |
| `npm test` (front) | 20 pruebas con Vitest: carrito, casos de uso de pedido, rutas e i18n | Pruebas automatizadas |
| `npm audit --audit-level=critical` | Falla si hay vulnerabilidades críticas en dependencias de producción | Análisis de calidad |
| CodeQL (`codeql.yml`) | Análisis estático de seguridad y calidad de JS/TS en cada PR y semanal | Análisis de calidad |
| Dependabot (`dependabot.yml`) | PRs semanales de actualización de dependencias | Análisis de calidad / seguridad |
| `npm run build` | Build de producción de Astro (adaptador Vercel); se guarda como artefacto | Build de producción |
| Deploy preview | En cada PR, Vercel publica una URL de pruebas | Despliegue a entorno de pruebas |
| Deploy producción | En `main`, Vercel `--prod` y Render vía Deploy Hook, con prueba de humo | Despliegue a producción |

## Configurar los secretos (una sola vez)

En GitHub → **Settings → Secrets and variables → Actions**:

| Nombre | Tipo | De dónde sale |
| --- | --- | --- |
| `VERCEL_TOKEN` | Secret | Vercel → Account Settings → Tokens |
| `VERCEL_ORG_ID` | Secret | `front/.vercel/project.json` tras `npx vercel link` (campo `orgId`) |
| `VERCEL_PROJECT_ID` | Secret | Mismo archivo (campo `projectId`) |
| `RENDER_DEPLOY_HOOK_URL` | Secret | Render → servicio → Settings → Deploy Hook |
| `API_HEALTH_URL` | Variable | `https://<api>.onrender.com/health` |

Para que el pipeline sea quien despliega (y no dos veces):

- **Vercel:** en el proyecto, *Settings → Git* → desactivar los despliegues automáticos de Git, o dejar la integración y usar el pipeline como verificación obligatoria (ver protección de rama).
- **Render:** en el servicio, *Settings → Auto-Deploy* → **Off** (el pipeline usa el Deploy Hook) o **After CI Checks Pass**.
- **Protección de rama `main`:** *Settings → Branches* → exigir PR y que pasen los checks `Back · validar y probar`, `Front · validar, probar y construir` y `CodeQL`.

Si un secreto no existe, su job de despliegue se salta con un aviso en lugar de fallar.

## Entorno de producción y manejo de secretos

Reglas:

1. **Ningún secreto en el código.** Solo se versionan `back/.env.example` y `front/.env.example` con valores de ejemplo; `.env` y `.env.*` están en `.gitignore`.
2. **Cada plataforma guarda sus secretos:** Render (*Environment*), Vercel (*Settings → Environment Variables*, separados por Production / Preview / Development) y GitHub Actions (*Secrets*).
3. **Variables `PUBLIC_*`** del front llegan al navegador: solo llaves públicas (Mercado Pago public key, PayPal client id).
4. **El API no arranca sin `JWT_SECRET`** (falla al iniciar).
5. **Credenciales de prueba vs. producción:** en Preview se usan llaves sandbox de Mercado Pago y PayPal (`PAYPAL_ENV=sandbox`); en Production las llaves `live`.
6. **Rotación:** si un secreto se expone (por ejemplo, quedó en un commit), se genera uno nuevo en el proveedor y se reemplaza en la plataforma. El `JWT_SECRET` que estuvo en `back/.env.example` debe considerarse expuesto: si es el de Render, rotarlo.

### Variables por entorno

| Variable | Render (back) | Vercel (front) |
| --- | --- | --- |
| `DB_*`, `DB_SSL=true` | ✔ (Neon) | |
| `MONGO_URI`, `MONGO_DB` | ✔ (Atlas) | |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | ✔ | |
| `FRONT_URL` | `https://checo-barber.vercel.app` | |
| `PUBLIC_API_URL` | `https://<api>.onrender.com` | |
| `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `MP_POINT_TERMINAL_ID` | ✔ | |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_ENV`, `PAYPAL_WEBHOOK_ID` | ✔ | |
| `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_CALENDAR_ID` | ✔ | |
| `RESEND_API_KEY`, `MAIL_FROM`, `FACTURA_*` | ✔ | |
| `GRAPHQL_URL` | | `https://<api>.onrender.com/` |
| `PUBLIC_GRAPHQL_WS_URL` | | `wss://<api>.onrender.com/graphql` |
| `PUBLIC_MP_PUBLIC_KEY`, `PUBLIC_PAYPAL_CLIENT_ID` | | ✔ |
| `CLOUDINARY_*` | | ✔ |
| `PUBLIC_SHOP_MAP_QUERY` | | ✔ |

## Despliegue manual (respaldo)

```bash
# Front
cd front && npx vercel --prod
# Back: Render → Manual Deploy → Deploy latest commit
```

Migraciones en Neon (una vez por migración nueva):

```bash
psql "$DATABASE_URL" -f back/migrations/003_facturacion.sql
```
