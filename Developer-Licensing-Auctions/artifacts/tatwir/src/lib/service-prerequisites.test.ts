import assert from "node:assert/strict";
import test from "node:test";
import {
  SERVICE_APPLICATION_ORDER,
  getPreviousServiceId,
  getPreviousServiceIds,
  getUnsubmittedPreviousServices,
  getPrototypeRequestSubmissionEvidence,
} from "./service-prerequisites.ts";

test("the service chain follows the published catalog order", () => {
  assert.deepEqual(SERVICE_APPLICATION_ORDER, [
    "practice",
    "project",
    "advertising",
    "local-display",
    "escrow-license",
    "international-display",
    "international-no-sale",
    "banks-financing-registration",
    "companies-institutions-registration",
  ]);
  assert.equal(getPreviousServiceId("practice"), undefined);
  assert.equal(getPreviousServiceId("project"), "practice");
  assert.equal(getPreviousServiceId("advertising"), "project");
  assert.equal(getPreviousServiceId("local-display"), "advertising");
  assert.equal(getPreviousServiceId("escrow-license"), "local-display");
  assert.deepEqual(getPreviousServiceIds("advertising"), ["practice", "project"]);
});

test("a service stays blocked until every earlier request is submitted", () => {
  assert.deepEqual(
    getUnsubmittedPreviousServices("project", []),
    [{ serviceId: "practice" }],
  );
  assert.deepEqual(
    getUnsubmittedPreviousServices("project", [
      { serviceId: "practice", submitted: false, status: "مسودة" },
    ]),
    [{
      serviceId: "practice",
      request: {
        serviceId: "practice",
        submitted: false,
        status: "مسودة",
      },
    }],
  );
  assert.deepEqual(
    getUnsubmittedPreviousServices("project", [
      { serviceId: "practice", submitted: true, status: "قيد المراجعة" },
    ]),
    [],
  );
});

test("drafts do not count as submitted applications", () => {
  const draftPracticeEvidence = getPrototypeRequestSubmissionEvidence({
    id: "practice-draft-1",
    serviceId: "practice",
    status: "مسودة",
  });
  assert.equal(draftPracticeEvidence[0].submitted, false);
  assert.equal(draftPracticeEvidence[0].requestHref, "/services/practice/apply?draftId=practice-draft-1");
  assert.deepEqual(
    getUnsubmittedPreviousServices("project", draftPracticeEvidence),
    [{ serviceId: "practice", request: draftPracticeEvidence[0] }],
  );
});

test("pending submissions unlock the next service but still require the full prefix", () => {
  const pendingPracticeEvidence = getPrototypeRequestSubmissionEvidence({
    id: "practice-request-1",
    serviceId: "practice",
    status: "قيد المراجعة",
  });
  assert.deepEqual(getUnsubmittedPreviousServices("project", pendingPracticeEvidence), []);

  const pendingProjectEvidence = getPrototypeRequestSubmissionEvidence({
    id: "project-request-1",
    serviceId: "project",
    status: "بانتظار دفع الرسوم",
  });
  assert.deepEqual(
    getUnsubmittedPreviousServices("advertising", [...pendingPracticeEvidence, ...pendingProjectEvidence]),
    [],
  );
  assert.deepEqual(
    getUnsubmittedPreviousServices("advertising", pendingPracticeEvidence),
    [{ serviceId: "project" }],
  );
  assert.deepEqual(
    getUnsubmittedPreviousServices("local-display", [...pendingPracticeEvidence, ...pendingProjectEvidence]),
    [{ serviceId: "advertising" }],
  );
});

test("a project submission does not count as a separate escrow-license submission", () => {
  const submittedProjectEvidence = getPrototypeRequestSubmissionEvidence({
    id: "project-request-1",
    serviceId: "project",
    status: "تمت الموافقة",
  });
  assert.equal(submittedProjectEvidence.some((evidence) => evidence.serviceId === "escrow-license"), false);
  assert.equal(
    getUnsubmittedPreviousServices("escrow-license", submittedProjectEvidence)
      .some((prerequisite) => prerequisite.serviceId === "local-display"),
    true,
  );
});
