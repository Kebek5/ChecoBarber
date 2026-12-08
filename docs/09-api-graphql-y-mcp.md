# API GraphQL y servidor MCP

## GraphQL

| | Local | Producción |
| --- | --- | --- |
| Consultas y mutaciones | `http://localhost:4000/` | `https://<api>.onrender.com/` |
| Suscripciones (WebSocket) | `ws://localhost:4000/graphql` | `wss://<api>.onrender.com/graphql` |

Esquema completo: `back/src/schema.graphql`. Autenticación: encabezado `Authorization: Bearer <token>` (el token sale de `login` o `register`).

### Ejemplos

```graphql
mutation {
  login(data: { email: "cliente@correo.com", password: "********" }) {
    token
    user { id name role }
  }
}
```

```graphql
query {
  categories { id name products { id name price stock } }
}
```

```graphql
mutation {
  createOrder(data: {
    lines: [{ idProduct: "1", amount: 2 }]
    paymentMethod: MERCADOPAGO
    deliveryType: PICKUP
  }) { id reference total paymentStatus }
}
```

```graphql
subscription { productCreated { id name price } }
```

| Operación | Permiso |
| --- | --- |
| `products`, `product`, `categories`, `category`, `services`, `service`, `availableHours` | Público |
| `me`, `orders`, `order`, `appointments`, `createOrder`, `createAppointment` | Cliente (cada quien ve lo suyo; admin ve todo) |
| `users`, `adminStats`, `create/update/deleteProduct`, `createCategory`, `createService`, `updateOrderStatus`, `updateAppointmentStatus`, `updateUserRole` | Administrador |

## REST (solo pagos)

| Método y ruta | Uso |
| --- | --- |
| `POST /pagos/mercadopago/pago` | Pagar un pedido con tarjeta (Mercado Pago) |
| `POST /pagos/paypal/orden` · `POST /pagos/paypal/capturar` | Crear y capturar la orden de PayPal |
| `GET /pagos/estado/:referencia` | Estado público del pedido |
| `POST /webhooks/mercadopago` · `POST /webhooks/paypal` | Notificaciones de los proveedores |
| `/pagos/admin/*` | Cobros en tienda, terminales, facturas (admin) |
| `GET /health` | Prueba de vida para el despliegue |

## Servidor MCP (Model Context Protocol)

Permite que un asistente de IA (Claude, VS Code Copilot, etc.) consulte la tienda. Código en `back/src/mcp/`:

| Archivo | Función |
| --- | --- |
| `server.js` | Define las herramientas; cada una ejecuta una consulta GraphQL, así reutiliza resolvers y permisos |
| `http.js` | Transporte *Streamable HTTP* sin sesión, montado en `POST /mcp` del API |
| `stdio.js` | Transporte stdio para clientes locales; llama al API por HTTP |

### Herramientas

| Herramienta | Parámetros | Permiso |
| --- | --- | --- |
| `listar_categorias` | — | Público |
| `listar_productos` | `limit?`, `offset?` | Público |
| `ver_producto` | `id` | Público |
| `listar_servicios` | — | Público |
| `horarios_disponibles` | `date` (YYYY-MM-DD), `idService` | Público |
| `listar_pedidos` | — | Token de cliente (los suyos) o admin (todos) |
| `resumen_ventas` | `days?` | Token de admin |

### Conectarse

**En VS Code (ya configurado):** el repo incluye `.vscode/mcp.json` con los servidores `checobarber-http` y `checobarber-stdio` apuntando a `localhost:4000`. Con el API corriendo, abre Copilot Chat en modo Agente, activa las herramientas de `checobarber-*` y, si quieres pedidos o ventas, pega un JWT cuando lo pida (se obtiene con la mutación `login`).

**Por HTTP (servidor desplegado)**, por ejemplo en VS Code (`.vscode/mcp.json`):

```json
{
  "servers": {
    "checobarber": {
      "type": "http",
      "url": "https://<api>.onrender.com/mcp",
      "headers": { "Authorization": "Bearer ${input:checobarberToken}" }
    }
  },
  "inputs": [
    { "id": "checobarberToken", "type": "promptString", "description": "JWT de ChecoBarber (opcional)", "password": true }
  ]
}
```

**Por stdio (local)**, por ejemplo en Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "checobarber": {
      "command": "node",
      "args": ["C:/ruta/a/checobarber/back/src/mcp/stdio.js"],
      "env": { "MCP_GRAPHQL_URL": "https://<api>.onrender.com/" }
    }
  }
}
```

**Probar con MCP Inspector:**

```bash
cd back
npx @modelcontextprotocol/inspector node src/mcp/stdio.js
```

Las pruebas `back/test/mcp.test.js` y `back/test/mcp-http.test.js` conectan un cliente MCP real a ambos transportes.
