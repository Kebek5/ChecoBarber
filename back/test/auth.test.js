import { test } from "node:test";
import assert from "node:assert/strict";

process.env.JWT_SECRET ??= "secreto-solo-para-pruebas";
const { signToken, userFromRequest, requireAuth, requireAdmin, hashPassword, verifyPassword } =
   await import("../src/auth.js");

const req = (token) => ({ headers: token ? { authorization: `Bearer ${token}` } : {} });

test("un token firmado se lee de vuelta con id y rol", () => {
   const token = signToken({ id: 7, role: "ADMIN" });
   assert.deepEqual(userFromRequest(req(token)), { id: "7", role: "ADMIN" });
});

test("sin token o con token manipulado el usuario es anónimo", () => {
   assert.equal(userFromRequest(req()), null);
   const token = signToken({ id: 1, role: "CLIENT" });
   assert.equal(userFromRequest(req(`${token}x`)), null);
});

test("requireAuth y requireAdmin rechazan a quien no tiene permiso", () => {
   assert.throws(() => requireAuth({ user: null }), /iniciar sesión/);
   assert.throws(() => requireAdmin({ user: { id: "1", role: "CLIENT" } }), /permiso/);
   assert.deepEqual(requireAdmin({ user: { id: "1", role: "ADMIN" } }), { id: "1", role: "ADMIN" });
});

test("las contraseñas se guardan con hash y se verifican", async () => {
   const hash = await hashPassword("Secreta123");
   assert.notEqual(hash, "Secreta123");
   assert.equal(await verifyPassword("Secreta123", hash), true);
   assert.equal(await verifyPassword("otra", hash), false);
   assert.equal(await verifyPassword("otra", null), false);
});
