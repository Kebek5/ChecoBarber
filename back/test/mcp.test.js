import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createMcpServer } from "../src/mcp/server.js";

// Conecta un cliente MCP real al servidor, con un `execute` falso en lugar del API GraphQL
async function connect(execute) {
   const server = createMcpServer(execute);
   const client = new Client({ name: "pruebas", version: "1.0.0" });
   const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
   await Promise.all([server.connect(serverSide), client.connect(clientSide)]);
   return client;
}

test("expone las herramientas del catálogo, la agenda y el panel", async () => {
   const client = await connect(async () => ({}));
   const { tools } = await client.listTools();
   const names = tools.map((t) => t.name).sort();
   assert.deepEqual(names, [
      "horarios_disponibles",
      "listar_categorias",
      "listar_pedidos",
      "listar_productos",
      "listar_servicios",
      "resumen_ventas",
      "ver_producto",
   ]);
});

test("listar_productos consulta GraphQL con paginación y devuelve JSON", async () => {
   const calls = [];
   const client = await connect(async (query, variables) => {
      calls.push({ query, variables });
      return { products: [{ id: "1", name: "Cera mate", price: 180 }] };
   });

   const result = await client.callTool({ name: "listar_productos", arguments: { limit: 5 } });
   assert.equal(result.isError, undefined);
   assert.deepEqual(JSON.parse(result.content[0].text), [{ id: "1", name: "Cera mate", price: 180 }]);
   assert.deepEqual(calls[0].variables, { limit: 5, offset: 0 });
   assert.match(calls[0].query, /products\(limit: \$limit, offset: \$offset\)/);
});

test("los errores del API (por ejemplo sin permiso) llegan como isError", async () => {
   const client = await connect(async () => {
      throw new Error("No tienes permiso para esto.");
   });
   const result = await client.callTool({ name: "resumen_ventas", arguments: {} });
   assert.equal(result.isError, true);
   assert.match(result.content[0].text, /permiso/);
});

test("ver_producto informa cuando el producto no existe", async () => {
   const client = await connect(async () => ({ product: null }));
   const result = await client.callTool({ name: "ver_producto", arguments: { id: "999" } });
   assert.equal(result.isError, true);
   assert.match(result.content[0].text, /No existe el producto 999/);
});

test("horarios_disponibles valida el formato de la fecha", async () => {
   const client = await connect(async () => ({ availableHours: [] }));
   const result = await client.callTool({
      name: "horarios_disponibles",
      arguments: { date: "22/10/2026", idService: "1" },
   });
   assert.equal(result.isError, true);
});
