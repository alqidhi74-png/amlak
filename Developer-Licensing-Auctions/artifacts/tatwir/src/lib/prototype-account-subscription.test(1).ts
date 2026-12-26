import assert from "node:assert/strict";
import test from "node:test";
import {
  createPrototypeAccountSubscription,
  getPrototypeSubscriptionRemainingDays,
  PROTOTYPE_ACCOUNT_SUBSCRIPTION_STORAGE_KEY,
  readPrototypeAccountSubscription,
  renewPrototypeAccountSubscription,
  savePrototypeAccountSubscription,
} from "./prototype-account-subscription.ts";

test("prototype account subscription is local, annual, and creates a demo invoice", () => {
  const start = Date.parse("2026-12-16T12:00:00.000Z");
  const initial = createPrototypeAccountSubscription(start, "2026-12-16");

  assert.deepEqual(initial, {
    startsAt: "2026-12-16",
    expiresAt: "2027-12-16",
    invoiceNumber: "EAM-TEST-2026-0001",
    invoiceIssuedAt: "2026-12-16",
    renewalCount: 0,
  });
  assert.equal(getPrototypeSubscriptionRemainingDays(initial.expiresAt, start), 365);
});

test("renewal is simulated locally, extends one year, and updates the demo invoice", () => {
  const now = Date.parse("2027-12-01T12:00:00.000Z");
  const current = createPrototypeAccountSubscription(Date.parse("2026-12-16T12:00:00.000Z"), "2026-12-16");
  const renewed = renewPrototypeAccountSubscription(current, now);

  assert.equal(renewed.startsAt, "2027-12-16");
  assert.equal(renewed.expiresAt, "2028-12-16");
  assert.equal(renewed.invoiceNumber, "EAM-TEST-2027-0002");
  assert.equal(renewed.renewalCount, 1);
  assert.equal(getPrototypeSubscriptionRemainingDays("2027-12-16", now), 15);
  assert.equal(getPrototypeSubscriptionRemainingDays("2027-12-31", now) <= 30, true);
  assert.equal(getPrototypeSubscriptionRemainingDays("2028-03-01", now) <= 30, false);
});

test("prototype subscription records restore from local storage without any backend", () => {
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    },
  });
  try {
    const saved = createPrototypeAccountSubscription(Date.parse("2026-12-16T12:00:00.000Z"), "2026-12-16");
    savePrototypeAccountSubscription(saved);
    assert.equal(storage.has(PROTOTYPE_ACCOUNT_SUBSCRIPTION_STORAGE_KEY), true);
    assert.deepEqual(readPrototypeAccountSubscription(), saved);
  } finally {
    delete (globalThis as { window?: unknown }).window;
  }
});
