import { Router, type IRouter } from "express";
import { rateLimit } from "express-rate-limit";
import { and, eq, inArray, desc, gt, count } from "drizzle-orm";
import {
  db, companies, memberships, documents, applications, companySubscriptions, subscriptionInvoices,
  type ApplicationRow, type DocumentRow,
} from "@workspace/db";
import {
  GetCompanyResponse, ListServicesResponse, ListApplicationsResponse, GetApplicationParams,
  GetApplicationResponse, SubmitApplicationBody, SubmitApplicationResponse,
  RequestDocumentUploadBody, RequestDocumentUploadResponse,
  CompleteDocumentUploadParams, CompleteDocumentUploadResponse, DownloadDocumentParams,
  GetSubscriptionResponse, SimulateSubscriptionPaymentBody, SimulateSubscriptionPaymentResponse,
  SimulateApplicationPaymentBody,
} from "@workspace/api-zod";
import { createHash, randomUUID } from "node:crypto";
import { pipeline } from "node:stream/promises";
import { ObjectStorageService, objectStorageClient } from "../lib/objectStorage";
import {
  getMissingPreviousServices, getPreviousServices, getService, services, termsSnapshot,
} from "../lib/license-services";
import { validDocumentMetadata, validateDocumentBytes } from "../lib/document-validation";
import { requireAuthSession } from "./auth";

const router: IRouter = Router();
const storage = new ObjectStorageService();
class IntakeError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
const reject = (status: number, message: string): never => { throw new IntakeError(status, message); };
const publicDocument = (d: DocumentRow) => ({
  id: d.id, name: d.name, requirement: d.requirement, size: d.size, contentType: d.contentType,
});
const publicSubscription = (s: typeof companySubscriptions.$inferSelect, now = new Date()) => {
  const active = s.status === "active" && Boolean(s.expiresAt && s.expiresAt > now);
  return {
    id: s.id,
    plan: "institution-annual" as const,
    status: active ? "active" as const : "expired" as const,
    active,
    startsAt: s.startsAt?.toISOString() ?? null,
    expiresAt: s.expiresAt?.toISOString() ?? null,
    renewalCount: s.renewalCount,
  };
};
const publicInvoice = (i: typeof subscriptionInvoices.$inferSelect) => ({
  id: i.id,
  invoiceNumber: i.invoiceNumber,
  amountOmr: i.amountBaisa / 1000,
  status: "simulated_paid" as const,
  paymentMode: "simulation" as const,
  periodStart: i.periodStart.toISOString(),
  periodEnd: i.periodEnd.toISOString(),
  issuedAt: i.issuedAt.toISOString(),
  paidAt: i.paidAt.toISOString(),
  isRenewal: i.isRenewal,
});
function addOneCalendarYear(start: Date) {
  const end = new Date(start);
  const month = end.getUTCMonth();
  const day = end.getUTCDate();
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  if (month === 1 && day === 29 && end.getUTCMonth() !== 1) end.setUTCDate(0);
  return end;
}
async function requireAnnualSubscription(_req: any, res: any, next: any) {
  const [subscription] = await db.select().from(companySubscriptions)
    .where(eq(companySubscriptions.companyId, res.locals.company.id));
  if (!subscription || !publicSubscription(subscription).active) {
    res.status(402).json({ error: "يلزم اشتراك مؤسسي سنوي نشط لإرسال الطلبات ورفع المستندات." });
    return;
  }
  next();
}
async function record(a: ApplicationRow) {
  const docs = await db.select().from(documents).where(eq(documents.applicationId, a.id));
  return {
    id: a.id, reference: a.reference, serviceId: a.serviceId, title: a.title, project: a.project,
    status: a.status, submittedAt: a.submittedAt.toISOString(), acceptedAt: a.acceptedAt.toISOString(),
    termsVersion: a.termsVersion, termsSnapshot: a.termsSnapshot, documents: docs.map(publicDocument),
    feeAmountBaisa: a.feeAmountBaisa,
    paymentStatus: a.paymentStatus,
    paymentMode: a.paymentMode,
    paymentRecordedAt: a.paymentRecordedAt?.toISOString() ?? null,
  };
}

router.get("/tatwir/services", (_req, res) => { res.json(ListServicesResponse.parse(services)); });
router.use("/tatwir", requireAuthSession, async (req, res, next) => {
  const userId = res.locals.userId as string;
  res.set("Cache-Control", "private, no-store");
  // Never trust client-supplied company IDs or email domain for membership.
  const [membership] = await db.select({ company: companies }).from(memberships)
    .innerJoin(companies, eq(companies.id, memberships.companyId)).where(eq(memberships.userId, userId));
  res.locals.company = membership?.company ?? null;
  next();
});
router.get("/tatwir/company", (_req, res) => {
  res.json(GetCompanyResponse.parse({ company: res.locals.company }));
});
router.use("/tatwir", (req, res, next) => {
  if (!res.locals.company) { res.status(403).json({ error: "الحساب غير مرتبط بشركة. تواصل مع مسؤول الحساب." }); return; }
  if (!["GET", "HEAD"].includes(req.method)) {
    if (req.get("sec-fetch-site") === "cross-site") {
      res.status(403).json({ error: "طلب غير مسموح." }); return;
    }
    // All browser mutations require JSON, preventing cross-site form submissions.
    if (!req.is("application/json")) { res.status(415).json({ error: "يلزم إرسال JSON." }); return; }
  }
  next();
});
router.use("/tatwir", rateLimit({
  windowMs: 60_000, limit: 100, standardHeaders: "draft-8", legacyHeaders: false,
  keyGenerator: (_req, res) => res.locals.userId,
  message: { error: "طلبات كثيرة. يرجى الانتظار دقيقة." },
}));
router.get("/tatwir/subscription", async (_req, res): Promise<void> => {
  const [subscription] = await db.select().from(companySubscriptions)
    .where(eq(companySubscriptions.companyId, res.locals.company.id));
  const invoices = await db.select().from(subscriptionInvoices)
    .where(eq(subscriptionInvoices.companyId, res.locals.company.id))
    .orderBy(desc(subscriptionInvoices.issuedAt)).limit(50);
  res.json(GetSubscriptionResponse.parse({
    subscription: subscription ? publicSubscription(subscription) : null,
    invoices: invoices.map(publicInvoice),
  }));
});
router.post("/tatwir/subscription/simulate-payment", async (req, res): Promise<void> => {
  const parsed = SimulateSubscriptionPaymentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "مرجع عملية الدفع التجريبية غير صالح." }); return; }
  const result = await db.transaction(async tx => {
    await tx.select({ id: companies.id }).from(companies)
      .where(eq(companies.id, res.locals.company.id)).for("update");
    const [priorInvoice] = await tx.select().from(subscriptionInvoices).where(and(
      eq(subscriptionInvoices.companyId, res.locals.company.id),
      eq(subscriptionInvoices.idempotencyKey, parsed.data.idempotencyKey),
    ));
    const [existing] = await tx.select().from(companySubscriptions)
      .where(eq(companySubscriptions.companyId, res.locals.company.id)).for("update");
    if (priorInvoice && existing) return { subscription: existing, invoice: priorInvoice };

    const now = new Date();
    const isRenewal = Boolean(existing);
    const periodStart = existing?.expiresAt && existing.expiresAt > now ? existing.expiresAt : now;
    const periodEnd = addOneCalendarYear(periodStart);
    const [subscription] = existing
      ? await tx.update(companySubscriptions).set({
        status: "active",
        startsAt: existing.startsAt ?? periodStart,
        expiresAt: periodEnd,
        renewalCount: existing.renewalCount + (isRenewal ? 1 : 0),
        updatedAt: now,
      }).where(eq(companySubscriptions.id, existing.id)).returning()
      : await tx.insert(companySubscriptions).values({
        companyId: res.locals.company.id,
        plan: "institution-annual",
        status: "active",
        startsAt: periodStart,
        expiresAt: periodEnd,
      }).returning();
    const [invoice] = await tx.insert(subscriptionInvoices).values({
      subscriptionId: subscription.id,
      companyId: res.locals.company.id,
      invoiceNumber: `EMAAR-${now.getUTCFullYear()}-${randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase()}`,
      amountBaisa: 100_000,
      status: "simulated_paid",
      paymentMode: "simulation",
      periodStart,
      periodEnd,
      paidAt: now,
      idempotencyKey: parsed.data.idempotencyKey,
      isRenewal,
    }).returning();
    return { subscription, invoice };
  });
  res.status(201).json(SimulateSubscriptionPaymentResponse.parse({
    subscription: publicSubscription(result.subscription),
    invoice: publicInvoice(result.invoice),
  }));
});
router.get("/tatwir/applications", async (_req, res): Promise<void> => {
  const rows = await db.select().from(applications).where(eq(applications.companyId, res.locals.company.id))
    .orderBy(desc(applications.submittedAt)).limit(200);
  res.json(ListApplicationsResponse.parse(await Promise.all(rows.map(record))));
});
router.get("/tatwir/applications/:id", async (req, res): Promise<void> => {
  const p = GetApplicationParams.safeParse(req.params);
  if (!p.success) { res.status(400).json({ error: "مرجع غير صالح." }); return; }
  const [row] = await db.select().from(applications).where(and(
    eq(applications.id, p.data.id), eq(applications.companyId, res.locals.company.id),
  ));
  if (!row) { res.status(404).json({ error: "الطلب غير موجود." }); return; }
  res.json(GetApplicationResponse.parse(await record(row)));
});
router.post("/tatwir/applications/:id/simulate-payment", async (req, res): Promise<void> => {
  const params = GetApplicationParams.safeParse(req.params);
  const parsed = SimulateApplicationPaymentBody.safeParse(req.body);
  if (!params.success || !parsed.success || !parsed.data.accepted) {
    res.status(400).json({ error: "يلزم تأكيد محاكاة سداد رسوم الطلب." });
    return;
  }
  const application = await db.transaction(async tx => {
    const [row] = await tx.select().from(applications).where(and(
      eq(applications.id, params.data.id),
      eq(applications.companyId, res.locals.company.id),
    )).for("update");
    if (!row) return reject(404, "الطلب غير موجود.");
    if (row.paymentStatus === "simulated") return row;
    if (row.paymentStatus !== "pending" || row.feeAmountBaisa <= 0) {
      return reject(409, "لا توجد رسوم معلّقة للمحاكاة لهذا الطلب.");
    }
    const [updated] = await tx.update(applications).set({
      status: "قيد الإجراء داخليًا",
      paymentStatus: "simulated",
      paymentMode: "simulation",
      paymentRecordedAt: new Date(),
    }).where(eq(applications.id, row.id)).returning();
    return updated;
  });
  res.json(SubmitApplicationResponse.parse(await record(application)));
});
router.post("/tatwir/uploads", requireAnnualSubscription, async (req, res): Promise<void> => {
  const parsed = RequestDocumentUploadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "تحقق من بيانات الملف. الحد الأقصى 10 ميغابايت." }); return; }
  const input = parsed.data;
  const service = getService(input.serviceId);
  const advertisingPdfOnly = input.serviceId !== "advertising"
    || (
      input.requirement === "نسخة من الإعلانات التسويقية للمشروع"
      && input.contentType === "application/pdf"
      && /\.pdf$/i.test(input.name)
    );
  if (!service || !service.requirements.includes(input.requirement)
      || !advertisingPdfOnly
      || !validDocumentMetadata(input.name, input.size, input.contentType)) {
    res.status(400).json({ error: input.serviceId === "advertising"
      ? "ارفع نسخة الإعلانات التسويقية للمشروع بصيغة PDF فقط."
      : "المرفق غير صالح. يُسمح بملفات PDF وJPEG وPNG بالامتداد المطابق فقط." }); return;
  }
  const [quota] = await db.select({ total: count() }).from(documents).where(and(
    eq(documents.companyId, res.locals.company.id),
    gt(documents.createdAt, new Date(Date.now() - 86400_000)),
  ));
  if (quota.total >= 100) { res.status(429).json({ error: "تم بلوغ حد رفع المستندات اليومي للشركة." }); return; }
  const uploadURL = await storage.getObjectEntityUploadURL();
  const [row] = await db.insert(documents).values({
    ...input, companyId: res.locals.company.id, uploadedBy: res.locals.userId,
    temporaryPath: storage.normalizeObjectEntityPath(uploadURL),
  }).returning();
  res.status(201).json(RequestDocumentUploadResponse.parse({ id: row.id, uploadURL }));
});
router.post("/tatwir/uploads/:id/complete", requireAnnualSubscription, async (req, res): Promise<void> => {
  const parsed = CompleteDocumentUploadParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "مرجع ملف غير صالح." }); return; }
  const doc = await db.transaction(async tx => {
    const [row] = await tx.select().from(documents).where(and(
      eq(documents.id, parsed.data.id), eq(documents.companyId, res.locals.company.id),
      eq(documents.uploadedBy, res.locals.userId),
    )).for("update");
    if (!row) return reject(404, "الملف غير موجود.");
    if (row.validatedAt) return row;
    if (Date.now() - row.createdAt.getTime() > 3600_000) return reject(410, "انتهت صلاحية الرفع. أعد اختيار الملف.");
    let source;
    try { source = await storage.getObjectEntityFile(row.temporaryPath); }
    catch { return reject(400, "لم يكتمل رفع الملف. أعد المحاولة."); }
    const [metadata] = await source.getMetadata();
    if (Number(metadata.size) !== row.size || Number(metadata.size) > 10485760) {
      return reject(400, "حجم الملف الفعلي لا يطابق البيانات أو يتجاوز الحد المسموح.");
    }
    // Pin the generation: the still-valid PUT URL cannot race validation.
    const pinned = source.bucket.file(source.name, { generation: metadata.generation });
    const [bytes] = await pinned.download();
    if (!await validateDocumentBytes(bytes, row.name, row.size, row.contentType)) {
      return reject(400, "محتوى الملف لا يطابق نوعه أو أن الملف غير مكتمل.");
    }
    const dir = storage.getPrivateObjectDir().split("/").filter(Boolean);
    const destination = objectStorageClient.bucket(dir[0]).file(`${dir.slice(1).join("/")}/validated/${row.id}`);
    // This destination has no client write URL; bytes cannot change after validation.
    await destination.save(bytes, {
      resumable: false, contentType: row.contentType,
      metadata: { cacheControl: "private, no-store" },
    });
    const [updated] = await tx.update(documents).set({
      objectPath: `/objects/validated/${row.id}`, validatedAt: new Date(),
      sha256: createHash("sha256").update(bytes).digest("hex"),
    }).where(eq(documents.id, row.id)).returning();
    return updated;
  });
  res.json(CompleteDocumentUploadResponse.parse(publicDocument(doc)));
});
router.post("/tatwir/applications", requireAnnualSubscription, async (req, res): Promise<void> => {
  const parsed = SubmitApplicationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "تحقق من بيانات الطلب والمرفقات." }); return; }
  const input = parsed.data;
  const service = getService(input.serviceId);
  if (!service || !input.project.trim() || !input.accepted || input.termsVersion !== service.termsVersion
    || (service.feeAmountBaisa > 0 && !input.simulationAccepted)) {
    res.status(400).json({ error: "اختر خدمة صالحة ووافق على الشروط ومحاكاة الرسوم قبل الإرسال." }); return;
  }
  const ids = [...new Set(input.documentIds)];
  const application = await db.transaction(async tx => {
    // Serialize company submissions, including concurrent retries with the same key.
    await tx.select().from(companies).where(eq(companies.id, res.locals.company.id)).for("update");
    const [existing] = await tx.select().from(applications).where(and(
      eq(applications.companyId, res.locals.company.id), eq(applications.idempotencyKey, input.idempotencyKey),
    ));
    if (existing) {
      const oldDocs = await tx.select().from(documents).where(eq(documents.applicationId, existing.id));
      if (existing.serviceId !== input.serviceId || existing.project !== input.project.trim()
        || existing.termsVersion !== input.termsVersion
        || oldDocs.map(d => d.id).sort().join() !== [...ids].sort().join()) {
        return reject(409, "استُخدم مرجع الإرسال لطلب مختلف. افتح طلبًا جديدًا.");
      }
      return existing;
    }
    const previousServices = getPreviousServices(service.id);
    if (previousServices.length) {
      const previousApplications = await tx.select({
        serviceId: applications.serviceId,
      }).from(applications)
        .where(and(
          eq(applications.companyId, res.locals.company.id),
          inArray(applications.serviceId, previousServices.map((previousService) => previousService.id)),
        ));
      const missingServices = getMissingPreviousServices(
        service.id,
        previousApplications.map((application) => application.serviceId),
      );
      if (missingServices.length) {
        return reject(409, `يلزم تقديم طلبات الخدمات السابقة «${missingServices.map((previousService) => previousService.title).join("، ")}» قبل تقديم هذه الخدمة.`);
      }
    }
    const docs = ids.length > 0
      ? await tx.select().from(documents).where(and(
        inArray(documents.id, ids), eq(documents.companyId, res.locals.company.id),
      )).orderBy(documents.id).for("update")
      : [];
    if (ids.length !== input.documentIds.length || docs.length !== service.requirements.length
      || docs.length !== ids.length || docs.some(d => !d.validatedAt || !d.objectPath || d.applicationId
        || d.serviceId !== service.id || d.uploadedBy !== res.locals.userId)
      || !service.requirements.every(r => docs.filter(d => d.requirement === r).length === 1)) {
      return reject(400, "يلزم إرفاق ملف مُتحقق منه لكل متطلب من الخدمة، دون تكرار أو ملفات مستخدمة.");
    }
    const snapshot = termsSnapshot(service);
    const [row] = await tx.insert(applications).values({
      companyId: res.locals.company.id, userId: res.locals.userId,
      reference: `TW-${new Date().getUTCFullYear()}-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`,
      serviceId: service.id, title: service.title, project: input.project.trim(),
      status: service.feeAmountBaisa > 0 ? "بانتظار السداد التجريبي" : "قيد الإجراء داخليًا",
      termsVersion: service.termsVersion, termsSnapshot: snapshot,
      termsHash: createHash("sha256").update(snapshot).digest("hex"), idempotencyKey: input.idempotencyKey,
      feeAmountBaisa: service.feeAmountBaisa,
      paymentStatus: service.feeAmountBaisa > 0 ? "pending" : "not_required",
      paymentMode: service.feeAmountBaisa > 0 ? "simulation" : "none",
      paymentRecordedAt: null,
    }).returning();
    if (ids.length > 0) {
      await tx.update(documents).set({ applicationId: row.id }).where(inArray(documents.id, ids));
    }
    return row;
  });
  res.status(201).json(SubmitApplicationResponse.parse(await record(application)));
});
router.get("/tatwir/documents/:id", async (req, res): Promise<void> => {
  const p = DownloadDocumentParams.safeParse(req.params);
  if (!p.success) { res.status(400).json({ error: "مرجع غير صالح." }); return; }
  const [doc] = await db.select().from(documents).where(and(
    eq(documents.id, p.data.id), eq(documents.companyId, res.locals.company.id),
  ));
  if (!doc?.validatedAt || !doc.objectPath || !doc.applicationId) {
    res.status(404).json({ error: "المرفق غير موجود." }); return;
  }
  const file = await storage.getObjectEntityFile(doc.objectPath);
  res.set({
    "Content-Type": doc.contentType, "Content-Length": String(doc.size),
    "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store",
    "Content-Disposition": `attachment; filename="document.${doc.contentType === "application/pdf" ? "pdf" : doc.contentType === "image/png" ? "png" : "jpg"}"; filename*=UTF-8''${encodeURIComponent(doc.name)}`,
  });
  await pipeline(file.createReadStream(), res);
});
router.use((err: unknown, _req: any, res: any, next: any) => {
  if (err instanceof IntakeError) { res.status(err.status).json({ error: err.message }); return; }
  next(err);
});
export default router;
