import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeExecutableSchema } from "@graphql-tools/schema";

process.env.JWT_SECRET ??= "secreto-solo-para-pruebas";
const { resolvers } = await import("../src/resolvers.js");

test("el esquema GraphQL compila con todos sus resolvers", () => {
   const typeDefs = readFileSync(new URL("../src/schema.graphql", import.meta.url), "utf8");
   const schema = makeExecutableSchema({ typeDefs, resolvers });
   for (const field of ["products", "categories", "orders", "adminStats"]) {
      assert.ok(schema.getQueryType().getFields()[field], `falta Query.${field}`);
   }
   assert.ok(schema.getMutationType().getFields().createOrder);
   assert.ok(schema.getSubscriptionType().getFields().productCreated);
});
