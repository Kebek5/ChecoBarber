import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { makeExecutableSchema } from "@graphql-tools/schema";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

process.env.JWT_SECRET ??= "secreto-solo-para-pruebas";
const { mcpRouter } = await import("../src/mcp/http.js");
const { signToken } = await import("../src/auth.js");

// Esquema mínimo: categories es público y orders exige sesión, como en el API real
const schema = makeExecutableSchema({
   typeDefs: `
      type Category { id: ID! name: String! description: String! }
      type Client { name: String! email: String! }
      type Order {
         id: ID! reference: String! date: String! total: Float! status: String!
         paymentMethod: String! paymentStatus: String! deliveryType: String! client: Client!
      }
      type Query { categories: [Category!]! orders: [Order!]! }
   `,
   resolvers: {
      Query: {
         categories: () => [{ id: "1", name: "Barba", description: "Aceites y bálsamos" }],
         orders: (_, __, ctx) => {
            if (!ctx.user) throw new Error("Debes iniciar sesión.");
            return [];
         },
      },
   },
});

async function withServer(run) {
   const app = express();
   app.use("/mcp", express.json(), mcpRouter(schema));
   const server = app.listen(0);
   await new Promise((resolve) => server.once("listening", resolve));
   try {
      await run(`http://127.0.0.1:${server.address().port}/mcp`);
   } finally {
      server.close();
   }
}

async function connect(url, token) {
   const client = new Client({ name: "pruebas-http", version: "1.0.0" });
   const headers = token ? { Authorization: `Bearer ${token}` } : {};
   await client.connect(new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers } }));
   return client;
}

test("POST /mcp ejecuta herramientas contra el esquema GraphQL", async () => {
   await withServer(async (url) => {
      const client = await connect(url);
      const result = await client.callTool({ name: "listar_categorias", arguments: {} });
      assert.deepEqual(JSON.parse(result.content[0].text), [
         { id: "1", name: "Barba", description: "Aceites y bálsamos" },
      ]);
      await client.close();
   });
});

test("POST /mcp respeta la sesión del encabezado Authorization", async () => {
   await withServer(async (url) => {
      const anon = await connect(url);
      const denied = await anon.callTool({ name: "listar_pedidos", arguments: {} });
      assert.equal(denied.isError, true);
      await anon.close();

      const logged = await connect(url, signToken({ id: 1, role: "CLIENT" }));
      const allowed = await logged.callTool({ name: "listar_pedidos", arguments: {} });
      assert.equal(allowed.isError, undefined);
      await logged.close();
   });
});

test("GET /mcp responde 405", async () => {
   await withServer(async (url) => {
      const response = await fetch(url);
      assert.equal(response.status, 405);
   });
});
