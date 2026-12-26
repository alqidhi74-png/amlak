import { test } from "node:test";
import assert from "node:assert/strict";
import { services, termsSnapshot } from "../src/lib/license-services.ts";

test("requestable licenses expose current official fees and freeze them in the receipt snapshot", () => {
  const fees = Object.fromEntries(services.map(service => [service.id, service.feeAmountBaisa]));
  assert.deepEqual(fees, {
    practice: 0,
    project: 200_000,
    advertising: 200_000,
    "local-display": 500_000,
    "escrow-license": 200_000,
    "international-display": 10_000_000,
    "international-no-sale": 500_000,
    "banks-financing-registration": 1_000_000,
    "companies-institutions-registration": 500_000,
  });

  for (const service of services) {
    assert.ok(service.requirements.length > 0, `${service.id} must define its required attachments`);
    assert.equal(JSON.parse(termsSnapshot(service)).feeAmountBaisa, service.feeAmountBaisa);
  }
});
