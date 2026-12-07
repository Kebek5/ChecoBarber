// Servidor MCP por stdio, para clientes locales (Claude Desktop, VS Code, MCP Inspector).
// Habla con el API GraphQL ya desplegado o local, así que no necesita credenciales de base de datos.
//   MCP_GRAPHQL_URL  URL del API (por defecto http://localhost:4000/)
//   MCP_TOKEN        JWT opcional (de un login) para las herramientas de cliente o administrador
// Ejecutar: npm run mcp
import dotenv from "dotenv";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createMcpServer } from "./server.js";

// quiet: stdout es el canal del protocolo; cualquier log ahí rompería la conexión
dotenv.config({ quiet: true });

const url = process.env.MCP_GRAPHQL_URL || "http://localhost:4000/";
const token = process.env.MCP_TOKEN;

async function execute(query, variables = {}) {
   const response = await fetch(url, {
      method: "POST",
      headers: {
         "Content-Type": "application/json",
         ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
   });
   const body = await response.json().catch(() => null);
   if (body?.errors?.length) throw new Error(body.errors.map((e) => e.message).join("; "));
   if (!response.ok || !body) throw new Error(`El API respondió ${response.status}.`);
   return body.data;
}

const server = createMcpServer(execute);
await server.connect(new StdioServerTransport());
console.error(`MCP ChecoBarber (stdio) usando ${url}`);
