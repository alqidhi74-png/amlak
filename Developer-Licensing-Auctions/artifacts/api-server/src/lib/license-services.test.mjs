import assert from "node:assert/strict";
import test from "node:test";
import {
  getPreviousService,
  getPreviousServices,
  getMissingPreviousServices,
  serviceApplicationOrder,
  services,
} from "./license-services.ts";

test("the API service list follows the required application sequence", () => {
  assert.deepEqual(services.map((service) => service.id), serviceApplicationOrder);
  assert.equal(services.some((service) => /نماء|الطاقة الكهربائية/.test(service.title)), false);
  assert.equal(getPreviousService("practice"), undefined);
  assert.equal(getPreviousService("project")?.id, "practice");
  assert.equal(getPreviousService("advertising")?.id, "project");
  assert.deepEqual(getPreviousServices("advertising").map((service) => service.id), ["practice", "project"]);
});

test("a service requires every earlier application, regardless of its decision status", () => {
  assert.deepEqual(getMissingPreviousServices("project", []).map((service) => service.id), ["practice"]);
  assert.deepEqual(getMissingPreviousServices("project", ["practice"]).map((service) => service.id), []);
  assert.deepEqual(getMissingPreviousServices("advertising", ["practice"]).map((service) => service.id), ["project"]);
  assert.deepEqual(getMissingPreviousServices("advertising", ["practice", "project"]).map((service) => service.id), []);
  assert.deepEqual(
    getMissingPreviousServices("local-display", ["practice", "project"]).map((service) => service.id),
    ["advertising"],
  );
});
