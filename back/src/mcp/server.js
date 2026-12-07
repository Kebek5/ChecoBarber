// Servidor MCP (Model Context Protocol) de ChecoBarber.
// Expone el catálogo, los servicios, la agenda y (para administradores) pedidos y estadísticas
// como herramientas que un asistente de IA puede llamar.
//
// No toca la base de datos directamente: cada herramienta ejecuta una consulta GraphQL mediante
// `execute(query, variables)`. Así se reutilizan los mismos resolvers, validaciones y permisos
// del API (requireAuth / requireAdmin). El transporte (HTTP o stdio) decide cómo se ejecuta.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

const DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Formato YYYY-MM-DD");

const asText = (data) => ({
   content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
});

const asError = (error) => ({
   isError: true,
   content: [{ type: "text", text: error instanceof Error ? error.message : String(error) }],
});

/**
 * @param {(query: string, variables?: Record<string, unknown>) => Promise<any>} execute
 *        Ejecuta una operación GraphQL y devuelve `data`; lanza un Error si hubo `errors`.
 */
export function createMcpServer(execute) {
   const server = new McpServer({ name: "checobarber", version: "1.0.0" });

   const tool = (name, config, run) =>
      server.registerTool(name, config, async (args) => {
         try {
            return asText(await run(args ?? {}));
         } catch (error) {
            return asError(error);
         }
      });

   tool(
      "listar_categorias",
      {
         title: "Listar categorías",
         description: "Categorías del catálogo de la tienda con su descripción.",
         annotations: { readOnlyHint: true },
      },
      async () => (await execute(`{ categories { id name description } }`)).categories
   );

   tool(
      "listar_productos",
      {
         title: "Listar productos",
         description: "Productos del catálogo con precio, existencias y categoría. Admite paginación.",
         inputSchema: {
            limit: z.number().int().min(1).max(100).optional().describe("Máximo de productos (1-100)"),
            offset: z.number().int().min(0).optional().describe("Productos a saltar"),
         },
         annotations: { readOnlyHint: true },
      },
      async ({ limit, offset }) =>
         (
            await execute(
               `query ($limit: Int, $offset: Int) {
                  products(limit: $limit, offset: $offset) {
                     id name price stock category { id name }
                  }
               }`,
               { limit: limit ?? 20, offset: offset ?? 0 }
            )
         ).products
   );

   tool(
      "ver_producto",
      {
         title: "Ver producto",
         description: "Detalle completo de un producto por su id.",
         inputSchema: { id: z.string().min(1).describe("Id del producto") },
         annotations: { readOnlyHint: true },
      },
      async ({ id }) => {
         const { product } = await execute(
            `query ($id: ID!) {
               product(id: $id) { id name description price stock img category { id name } }
            }`,
            { id }
         );
         if (!product) throw new Error(`No existe el producto ${id}.`);
         return product;
      }
   );

   tool(
      "listar_servicios",
      {
         title: "Listar servicios",
         description: "Servicios de la barbería (corte, barba, etc.) con precio y duración.",
         annotations: { readOnlyHint: true },
      },
      async () => (await execute(`{ services { id name description price duration } }`)).services
   );

   tool(
      "horarios_disponibles",
      {
         title: "Horarios disponibles",
         description: "Horas libres para agendar un servicio en una fecha (hora de Guadalajara).",
         inputSchema: {
            date: DATE.describe("Fecha YYYY-MM-DD"),
            idService: z.string().min(1).describe("Id del servicio"),
         },
         annotations: { readOnlyHint: true },
      },
      async ({ date, idService }) =>
         (
            await execute(
               `query ($date: String!, $idService: ID!) { availableHours(date: $date, idService: $idService) }`,
               { date, idService }
            )
         ).availableHours
   );

   tool(
      "listar_pedidos",
      {
         title: "Listar pedidos",
         description:
            "Pedidos con estado y pago. Requiere token: un cliente ve los suyos y un administrador todos.",
         annotations: { readOnlyHint: true },
      },
      async () =>
         (
            await execute(`{
               orders {
                  id reference date total status paymentMethod paymentStatus deliveryType
                  client { name email }
               }
            }`)
         ).orders
   );

   tool(
      "resumen_ventas",
      {
         title: "Resumen de ventas",
         description: "Ventas por día, ingresos por categoría y productos más vendidos. Solo administradores.",
         inputSchema: {
            days: z.number().int().min(1).max(365).optional().describe("Días hacia atrás (por defecto 30)"),
         },
         annotations: { readOnlyHint: true },
      },
      async ({ days }) =>
         (
            await execute(
               `query ($days: Int) {
                  adminStats(days: $days) {
                     days
                     salesByDay { date shop appointments orders }
                     revenueByCategory { label value }
                     topProductsPaid { label value }
                  }
               }`,
               { days: days ?? 30 }
            )
         ).adminStats
   );

   return server;
}
