import assert from "node:assert/strict";
import test from "node:test";
import {
  AMLAK_PROTOTYPE_STORAGE_KEY,
  REVIEW_DURATION_MS,
  addCompanyAsset,
  addCompanyProject,
  clearDeveloperPrototypeTimersForTests,
  completeProjectSimulatedPayment,
  demoCompanies,
  demoLands,
  demoOmanBanks,
  dismissPrototypeNotificationToast,
  getApprovedPracticeLicense,
  getCompanyAssets,
  getCompanyProjects,
  getDeveloperPrototypeState,
  getPrototypeNotificationToastQueue,
  getProjectSelectionErrors,
  getPrototypeRequestById,
  getRequiredPracticeAttachments,
  getRequiredProjectAttachments,
  getLinkedProjectAttachments,
  markEscrowLetterDownloaded,
  markPrototypeNotificationRead,
  markPrototypeNotificationToastShown,
  presentNextPrototypeNotificationToast,
  PROTOTYPE_NOTIFICATION_TOAST_STORAGE_KEY,
  reconcilePendingReviews,
  reloadDeveloperPrototypeStateFromStorage,
  savePracticeDraft,
  saveProjectDraft,
  submitEscrowAccountDetails,
  submitPracticeLicenseRequest,
  submitProjectLicenseRequest,
  type PracticeLicenseFormData,
  type ProjectLicenseFormData,
} from "./developer-prototype-store.ts";
import {
  buildEscrowBankLetterHtml,
  buildLinkedAssetDocumentSampleHtml,
  buildPracticeCertificateHtml,
  buildProjectLicenseHtml,
} from "./prototype-documents.ts";

function installMockWindow() {
  const store = new Map<string, string>();
  store.set("tatwir-demo-session", "active");
  const mockWindow = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
      clear: () => { store.clear(); },
    },
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  Object.defineProperty(globalThis, "window", { value: mockWindow, configurable: true, writable: true });
  reloadDeveloperPrototypeStateFromStorage();
  return store;
}

function makeSamplePracticeData(): PracticeLicenseFormData {
  const c = demoCompanies[1];
  return {
    commercialRegister: c.commercialRegister,
    companyName: c.name,
    companyType: c.companyType,
    crExpiryDate: c.crExpiryDate,
    developmentActivity: c.developmentActivity,
    developerNumber: c.developerNumber,
    delegate: c.delegate,
    permanentAddress: "مسقط، بوشر، شارع السلطان قابوس",
    phone: "91234567",
    email: "info@sama-dev.om",
    website: "https://sama-dev.om",
    officePhone: "24123456",
    attachments: {
      municipal_license: {
        requirementKey: "municipal_license",
        label: "ترخيص بلدي ساري المفعول",
        name: "municipal.pdf",
        type: "application/pdf",
        size: 92000,
        attached: true,
      },
    },
    acceptedDeclaration: true,
  };
}

function makeSampleProjectData(practiceId: string, practiceLicenseNo: string): ProjectLicenseFormData {
  const c = demoCompanies[1];
  const land = demoLands[1]; // عقد انتفاع
  const reqDocs = getRequiredProjectAttachments(land.tenureType);
  const attachments: ProjectLicenseFormData["attachments"] = {};
  for (const doc of reqDocs) {
    attachments[doc.key] = {
      requirementKey: doc.key,
      label: doc.label,
      name: `${doc.key}.pdf`,
      type: "application/pdf",
      size: 64000,
      attached: true,
    };
  }
  return {
    practiceRequestId: practiceId,
    companyName: c.name,
    commercialRegister: c.commercialRegister,
    developerNumber: c.developerNumber,
    practiceLicenseNumber: practiceLicenseNo,
    practiceIssuedAt: "2026-12-16",
    practiceExpiresAt: "2027-12-16",
    delegate: c.delegate,
    landId: land.id,
    assetName: land.assetName,
    surveyNumber: land.surveyNumber,
    plotNumber: land.plotNumber,
    governorate: land.governorate,
    wilayat: land.wilayat,
    areaSqm: land.areaSqm,
    tenureType: land.tenureType,
    projectTemplateId: "tpl-alwaha-villas",
    projectName: "فلل الواحة الحديثة",
    projectType: "مجمع فلل سكنية",
    totalPhases: 2,
    currentPhaseNumber: 1,
    phaseUnitsCount: 36,
    bankName: demoOmanBanks[0],
    executionPhases: [
      { phaseNumber: 1, phaseName: "المرحلة الأولى", startDate: "2026-04-01", endDate: "2027-03-31", costOmr: "125000" },
      { phaseNumber: 2, phaseName: "إتمام البناء", startDate: "2027-04-01", endDate: "2028-03-31", costOmr: "150000" },
    ],
    attachments,
    acceptedDeclaration: true,
  };
}

test("company assets and projects can be created, linked, and restored from local storage", () => {
  const storage = installMockWindow();
  try {
    const asset = addCompanyAsset({
      commercialRegister: demoCompanies[0].commercialRegister,
      assetName: "أرض اختبار المشروع",
      surveyNumber: "TEST-SURVEY-100",
      plotNumber: "501",
      governorate: "محافظة مسقط",
      wilayat: "بوشر",
      areaSqm: "7500",
      tenureType: "ملكية",
    });
    assert.equal(getCompanyAssets(demoCompanies[0].commercialRegister)[0].id, asset.id);
    assert.throws(() => addCompanyAsset({
      commercialRegister: demoCompanies[0].commercialRegister,
      assetName: "أرض مكررة",
      surveyNumber: "TEST-SURVEY-100",
      plotNumber: "501",
      governorate: "محافظة مسقط",
      wilayat: "بوشر",
      areaSqm: "7500",
      tenureType: "ملكية",
    }), /مسجل بالفعل/);

    const projectInput = {
      name: "مشروع الاختبار",
      projectType: "سكني",
      assetId: asset.id,
      totalPhases: 2,
      currentPhaseNumber: 1,
      phaseUnitsCount: 24,
      description: "مشروع تجريبي مرتبط بالأصل.",
      startDate: "2026-01-01",
      endDate: "2028-12-31",
      marketingFiles: [
        { category: "photo" as const, name: "project.jpg", type: "image/jpeg", size: 1200 },
        { category: "area" as const, name: "areas.pdf", type: "application/pdf", size: 2200 },
        { category: "brochure" as const, name: "brochure.pdf", type: "application/pdf", size: 3200 },
      ],
    };
    assert.throws(() => addCompanyProject({ ...projectInput, marketingFiles: [] }), /الكتيب التسويقي/);
    const project = addCompanyProject(projectInput);
    assert.equal(getCompanyProjects(demoCompanies[0].commercialRegister)[0].id, project.id);

    reloadDeveloperPrototypeStateFromStorage();
    assert.equal(getCompanyAssets(demoCompanies[0].commercialRegister)[0].id, asset.id);
    assert.equal(getCompanyProjects(demoCompanies[0].commercialRegister)[0].marketingFiles.length, 3);
    assert.ok((storage.get(AMLAK_PROTOTYPE_STORAGE_KEY) ?? "").includes("TEST-SURVEY-100"));
  } finally {
    clearDeveloperPrototypeTimersForTests();
  }
});

test("linked asset document samples use selected asset data and identify themselves as unofficial", () => {
  const asset = demoLands[0];
  const deedSample = buildLinkedAssetDocumentSampleHtml(
    { key: "ownership_deed", label: "سند الملكية" },
    asset,
    "مشروع تجريبي",
  );
  assert.match(deedSample, /نموذج محاكاة غير رسمي/);
  assert.match(deedSample, new RegExp(asset.assetName));
  assert.match(deedSample, /لا يُعد سند ملكية/);

  const permitSample = buildLinkedAssetDocumentSampleHtml(
    { key: "building_permit", label: "إباحة بناء سارية المفعول" },
    asset,
    "مشروع تجريبي",
  );
  assert.match(permitSample, /يجب التحقق من المستند الفعلي/);
  assert.match(permitSample, /مشروع تجريبي/);

  const mapsSample = buildLinkedAssetDocumentSampleHtml(
    { key: "municipality_maps", label: "الخرائط المعتمدة من البلدية" },
    asset,
  );
  assert.match(mapsSample, /رقم اعتماد المخطط وتاريخه/);
  assert.match(mapsSample, /لا يحل محل المستند الفعلي/);
});

test("practice requires only a valid municipal license; project assets link core records and upload remaining documents", () => {
  const practiceDocs = getRequiredPracticeAttachments();
  assert.deepEqual(practiceDocs, [{ key: "municipal_license", label: "ترخيص بلدي ساري المفعول" }]);
  assert.deepEqual(getProjectSelectionErrors("", ""), {
    projectTemplateId: "اختر المشروع المسجل من القائمة.",
    bankName: "اختر البنك المعتمد لفتح حساب الضمان.",
  });
  assert.deepEqual(getProjectSelectionErrors("tpl-sama-residences", demoOmanBanks[0]), {});

  const ownershipDocs = getRequiredProjectAttachments("ملكية").map((d) => d.key);
  assert.equal(ownershipDocs.length, 5);
  assert.equal(ownershipDocs.includes("ownership_deed"), false);
  assert.equal(ownershipDocs.includes("usufruct_contract"), false);
  assert.equal(ownershipDocs.includes("development_agreement"), false);
  assert.deepEqual(
    getLinkedProjectAttachments("ملكية").map((doc) => doc.key),
    ["ownership_deed", "building_permit", "municipality_maps"],
  );
  assert.equal(getLinkedProjectAttachments("ملكية").find((doc) => doc.key === "ownership_deed")?.label, "سند الملكية");
  assert.equal(
    getLinkedProjectAttachments("ملكية").find((doc) => doc.key === "building_permit")?.label,
    "ترخيص البناء (إباحة بناء سارية المفعول)",
  );
  assert.deepEqual(
    ownershipDocs,
    ["offplan_contract", "consultant_agreement", "consultant_plan", "land_valuation", "joint_property_system"],
  );

  const usufructDocs = getRequiredProjectAttachments("عقد انتفاع").map((d) => d.key);
  assert.equal(usufructDocs.length, 5);
  assert.equal(usufructDocs.includes("usufruct_contract"), false);
  assert.equal(getLinkedProjectAttachments("عقد انتفاع").some((doc) => doc.key === "usufruct_contract"), true);
  assert.equal(usufructDocs.includes("ownership_deed"), false);
  assert.equal(
    getLinkedProjectAttachments("عقد انتفاع").find((doc) => doc.key === "usufruct_contract")?.label,
    "نموذج عقد الانتفاع",
  );

  const agreementDocs = getRequiredProjectAttachments("اتفاقية تطوير عقاري").map((d) => d.key);
  assert.equal(agreementDocs.length, 5);
  assert.equal(agreementDocs.includes("development_agreement"), false);
  assert.equal(getLinkedProjectAttachments("اتفاقية تطوير عقاري").some((doc) => doc.key === "development_agreement"), true);
  assert.equal(agreementDocs.includes("ownership_deed"), false);
  assert.equal(
    getLinkedProjectAttachments("اتفاقية تطوير عقاري").find((doc) => doc.key === "development_agreement")?.label,
    "اتفاقية التطوير العقاري الموثقة",
  );
});

test("full practice + project journeys, persistence, 10s timers across reload/close, and deduplicated notifications", () => {
  const storage = installMockWindow();
  try {
    // 1. Project gate blocks before approved practice license exists
    assert.equal(getApprovedPracticeLicense(), undefined);

    // 2. Practice draft persists across simulated reload & keeps existing localStorage keys intact
    const practiceData = makeSamplePracticeData();
    const draft = savePracticeDraft(practiceData);
    assert.equal(draft.status, "مسودة");
    assert.equal(storage.get("tatwir-demo-session"), "active");
    const rawSaved = storage.get(AMLAK_PROTOTYPE_STORAGE_KEY) ?? "";
    assert.equal(rawSaved.includes("base64"), false);

    reloadDeveloperPrototypeStateFromStorage();
    assert.equal(getPrototypeRequestById(draft.id)?.status, "مسودة");

    // 3. Submit practice license -> under review + 10s timer
    const t0 = Date.now() + 60_000;
    const submittedPractice = submitPracticeLicenseRequest(practiceData, draft.id, t0);
    assert.equal(submittedPractice.status, "قيد المراجعة");
    assert.ok(submittedPractice.pendingReview);
    assert.equal(Date.parse(submittedPractice.pendingReview!.endsAt) - t0, REVIEW_DURATION_MS);

    // Reload mid-countdown (at +4s) -> still under review
    reloadDeveloperPrototypeStateFromStorage(t0 + 4_000);
    assert.equal(reconcilePendingReviews(t0 + 4_000), false);
    assert.equal(getPrototypeRequestById(submittedPractice.id)?.status, "قيد المراجعة");

    // Simulate app closed and reopened after 10s (+15s) -> approved immediately
    reloadDeveloperPrototypeStateFromStorage(t0 + 15_000);
    // Repeated reconcile must NOT duplicate notifications
    const notifCountAfterApproval = getDeveloperPrototypeState().notifications.length;
    assert.equal(reconcilePendingReviews(t0 + 25_000), false);
    assert.equal(getDeveloperPrototypeState().notifications.length, notifCountAfterApproval);

    const approvedPractice = getApprovedPracticeLicense();
    assert.ok(approvedPractice);
    assert.equal(approvedPractice.status, "تمت الموافقة");
    assert.ok(approvedPractice.issuedCertificate?.licenseNumber);

    const practiceCertHtml = buildPracticeCertificateHtml(approvedPractice);
    assert.equal(practiceCertHtml.includes(practiceData.companyName), true);
    assert.equal(practiceCertHtml.includes(approvedPractice.issuedCertificate!.licenseNumber), true);
    assert.equal(practiceCertHtml.includes("<svg"), true);
    assert.equal(practiceCertHtml.includes("شهادة محاكاة للبروتوتايب"), true);
    const certificateImageSrc = "data:image/png;base64,c2FtcGxl";
    const practiceCertWithImage = buildPracticeCertificateHtml(approvedPractice, certificateImageSrc);
    assert.equal(practiceCertWithImage.includes(certificateImageSrc), true);
    assert.equal(practiceCertWithImage.includes("alt=\"تصميم شهادة محاكاة لترخيص ممارسة التطوير العقاري\""), true);

    // 4. Project license draft -> submit -> 10s initial approval -> 200 OMR payment -> bank letter -> escrow -> 10s final approval
    const projectData = makeSampleProjectData(approvedPractice.id, approvedPractice.issuedCertificate!.licenseNumber);
    const projectDraft = saveProjectDraft(projectData);
    assert.equal(projectDraft.status, "مسودة");

    const t1 = t0 + 30_000;
    const submittedProject = submitProjectLicenseRequest(projectData, projectDraft.id, t1);
    assert.equal(submittedProject.status, "قيد المراجعة");

    assert.equal(reconcilePendingReviews(t1 + REVIEW_DURATION_MS), true);
    assert.equal(getPrototypeRequestById(submittedProject.id)?.status, "موافقة مبدئية");
    assert.deepEqual(getPrototypeRequestById(submittedProject.id)?.projectData?.executionPhases, projectData.executionPhases);
    assert.equal(getPrototypeRequestById(submittedProject.id)?.projectData?.attachments.consultant_agreement?.attached, true);

    const paidProject = completeProjectSimulatedPayment(submittedProject.id, "apple-pay");
    assert.equal(paidProject?.status, "بانتظار فتح حساب الضمان");
    assert.equal(paidProject?.payment?.amountOmr, 200);

    const bankLetterImageSrc = "data:image/png;base64,c2FtcGxl";
    const bankLetterHtml = buildEscrowBankLetterHtml(paidProject!, bankLetterImageSrc);
    assert.equal(bankLetterHtml.includes(projectData.bankName), true);
    assert.equal(bankLetterHtml.includes("محاكاة للبروتوتايب"), true);
    assert.equal(bankLetterHtml.includes(bankLetterImageSrc), true);
    assert.equal(bankLetterHtml.includes("alt=\"نموذج محاكاة لخطاب فتح حساب الضمان\""), true);

    const afterLetter = markEscrowLetterDownloaded(submittedProject.id);
    assert.ok(afterLetter?.escrowLetterDownloadedAt);

    const t2 = t1 + 60_000;
    const escrowSubmitted = submitEscrowAccountDetails(
      submittedProject.id,
      {
        bankName: projectData.bankName,
        accountNumber: "01616141997004",
        openedAt: "2026-12-16",
        bankLetterAttachment: {
          requirementKey: "escrow_bank_letter",
          label: "رسالة البنك بفتح حساب الضمان",
          name: "escrow-confirmation.pdf",
          type: "application/pdf",
          size: 51200,
          attached: true,
        },
      },
      t2,
    );
    assert.equal(escrowSubmitted?.status, "قيد الاعتماد النهائي");

    assert.equal(reconcilePendingReviews(t2 + REVIEW_DURATION_MS), true);
    const finalProject = getPrototypeRequestById(submittedProject.id);
    assert.equal(finalProject?.status, "تمت الموافقة");
    assert.ok(finalProject?.issuedCertificate?.licenseNumber);

    const projectLicenseHtml = buildProjectLicenseHtml(finalProject!);
    assert.equal(projectLicenseHtml.includes(projectData.projectName), true);
    assert.equal(projectLicenseHtml.includes(projectData.surveyNumber), true);
    assert.equal(projectLicenseHtml.includes(projectData.bankName), true);
    assert.equal(projectLicenseHtml.includes("<svg"), true);
    assert.equal(projectLicenseHtml.includes("مستند محاكاة للبروتوتايب"), true);

    // 5. Verify all notifications point to real requests and marking read works
    const allNotifications = getDeveloperPrototypeState().notifications;
    assert.ok(allNotifications.length >= 10);
    for (const n of allNotifications) {
      assert.ok(getPrototypeRequestById(n.requestId), `Notification ${n.id} points to existing request`);
      assert.equal(n.href, `/applications/${encodeURIComponent(n.requestId)}`);
    }
    const first = allNotifications[0];
    assert.equal(first.read, false);
    markPrototypeNotificationRead(first.id);
    assert.equal(getDeveloperPrototypeState().notifications.find((n) => n.id === first.id)?.read, true);
  } finally {
    clearDeveloperPrototypeTimersForTests();
  }
});

test("prototype toast queue is sequential, deduplicated, and independent of read state", () => {
  const storage = installMockWindow();
  try {
    const practiceData = makeSamplePracticeData();
    const draft = savePracticeDraft(practiceData);
    const t0 = Date.now() + 60_000;
    const submitted = submitPracticeLicenseRequest(practiceData, draft.id, t0);
    const initialNotices = getDeveloperPrototypeState().notifications.filter((notice) => notice.requestId === submitted.id);
    const initialIds = getPrototypeNotificationToastQueue().pendingIds;
    assert.ok(initialNotices.length > 0);
    assert.equal(initialIds.length, initialNotices.length);

    reloadDeveloperPrototypeStateFromStorage(t0 + 1);
    assert.deepEqual(new Set(getPrototypeNotificationToastQueue().pendingIds), new Set(initialIds));

    for (const notificationId of initialIds) {
      assert.equal(presentNextPrototypeNotificationToast(), notificationId);
      markPrototypeNotificationToastShown(notificationId);
      dismissPrototypeNotificationToast(notificationId);
      assert.equal(getDeveloperPrototypeState().notifications.find((notice) => notice.id === notificationId)?.read, false);
      assert.equal(getPrototypeNotificationToastQueue().shownIds.includes(notificationId), true);
    }

    // Existing notifications from before the queue existed must not replay after an upgrade.
    storage.delete(PROTOTYPE_NOTIFICATION_TOAST_STORAGE_KEY);
    reloadDeveloperPrototypeStateFromStorage(t0 + 2);
    assert.deepEqual(getPrototypeNotificationToastQueue().pendingIds, []);

    // A review completed while the app is closed queues its new result, not the old submission notice.
    reloadDeveloperPrototypeStateFromStorage(t0 + REVIEW_DURATION_MS + 1);
    const resultNotices = getDeveloperPrototypeState().notifications.filter(
      (notice) => notice.requestId === submitted.id && !initialIds.includes(notice.id),
    );
    const resultIds = getPrototypeNotificationToastQueue().pendingIds;
    assert.ok(resultNotices.length > 0);
    assert.deepEqual(new Set(resultIds), new Set(resultNotices.map((notice) => notice.id)));

    assert.equal(reconcilePendingReviews(t0 + REVIEW_DURATION_MS + 2), false);
    assert.deepEqual(new Set(getPrototypeNotificationToastQueue().pendingIds), new Set(resultIds));
    for (const [index, notificationId] of resultIds.entries()) {
      assert.equal(presentNextPrototypeNotificationToast(), notificationId);
      markPrototypeNotificationToastShown(notificationId);
      if (index === 0) markPrototypeNotificationRead(notificationId);
      dismissPrototypeNotificationToast(notificationId);
      assert.equal(
        getDeveloperPrototypeState().notifications.find((notice) => notice.id === notificationId)?.read,
        index === 0,
      );
    }

    reloadDeveloperPrototypeStateFromStorage(t0 + REVIEW_DURATION_MS + 3);
    assert.deepEqual(getPrototypeNotificationToastQueue().pendingIds, []);
    assert.equal(getPrototypeNotificationToastQueue().activeId, null);
    assert.ok(storage.has(PROTOTYPE_NOTIFICATION_TOAST_STORAGE_KEY));
  } finally {
    clearDeveloperPrototypeTimersForTests();
  }
});
