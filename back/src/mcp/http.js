// Endpoint MCP por HTTP (transporte "Streamable HTTP", sin sesión) montado en /mcp.
// Cada petición crea su propio servidor MCP y ejecuta las consultas GraphQL en el mismo proceso,
// con el usuario que venga en el encabezado `Authorization: Bearer <token>` (igual que el API).
import express from "express";
import { graphql } from "graphql";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpServer } from "./server.js";
import { userFromRequest } from "../auth.js";

const methodNotAllowed = (_req, res) =>
   res.status(405).json({
      jsonrpc: "2.0",
      error: { code: -32000, message: "Método no permitido: usa POST." },
      id: null,
   });

export function mcpRouter(schema) {
   const router = express.Router();

   router.post("/", async (req, res) => {
      const contextValue = { user: userFromRequest(req) };
      const execute = async (source, variableValues) => {
         const result = await graphql({ schema, source, variableValues, contextValue });
         if (result.errors?.length) throw new Error(result.errors.map((e) => e.message).join("; "));
         return result.data;
      };

      const server = createMcpServer(execute);
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      res.on("close", () => {
         transport.close();
         server.close();
      });

      try {
         await server.connect(transport);
         await transport.handleRequest(req, res, req.body);
      } catch (error) {
         console.error("Error en /mcp:", error);
         if (!res.headersSent) {
            res.status(500).json({
               jsonrpc: "2.0",
               error: { code: -32603, message: "Error interno del servidor MCP." },
               id: null,
            });
         }
      }
   });

   router.get("/", methodNotAllowed);
   router.delete("/", methodNotAllowed);
   return router;
}
