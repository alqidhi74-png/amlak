import { test } from "node:test";
import assert from "node:assert/strict";
import { services, termsSnapshot } from "../src/lib/license-services.ts";

test("requestable licenses expose current official fees and freeze them in the receipt snapshot", () => {
  const fees = Object.fromEntries(services.map(service => [service.id, service.feeAmountBaisa]));
  assert.deepEqual(fees, {
    practice: 0,
    project: 262_000,
    advertising: 210_000,
  });

  for (const service of services) {
    assert.ok(service.requirements.length > 0, `${service.id} must define its required attachments`);
    assert.equal(JSON.parse(termsSnapshot(service)).feeAmountBaisa, service.feeAmountBaisa);
  }
});
