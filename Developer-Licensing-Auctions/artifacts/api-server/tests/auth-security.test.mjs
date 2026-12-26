import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hashPassword,
  hashSessionToken,
  normalizeCommercialRegister,
  normalizeEmail,
  verifyPassword,
  verifyPasswordOrDummy,
} from "../src/lib/auth-security.ts";

test("passwords are salted and verified without storing plaintext", async () => {
  const first = await hashPassword("my-secure-password");
  const second = await hashPassword("my-secure-password");
  assert.notEqual(first, second);
  assert.ok(first.startsWith("scrypt$"));
  assert.equal(first.includes("my-secure-password"), false);
  assert.equal(await verifyPassword("my-secure-password", first), true);
  assert.equal(await verifyPassword("wrong-password", first), false);
  assert.equal(await verifyPasswordOrDummy("wrong-password"), false);
});

test("login identifiers are normalized consistently", () => {
  assert.equal(normalizeEmail("  Company@Example.COM "), "company@example.com");
  assert.equal(normalizeCommercialRegister(" ١٢٣-٤٥ "), "12345");
  assert.notEqual(hashSessionToken("token-a"), hashSessionToken("token-b"));
});
