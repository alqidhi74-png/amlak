import { useEffect, useState, type ChangeEvent } from "react";
import { Link, useLocation } from "wouter";
import {
  Clock,
  CreditCard,
  Download,
  Eye,
  FileText,
  Landmark,
  Pencil,
  Upload,
} from "lucide-react";
import { BackLine } from "@/components/shell";
import { ServiceFeeCheckout } from "@/components/service-fee-checkout";
import {
  completeProjectSimulatedPayment,
  markEscrowLetterDownloaded,
  reconcilePendingReviews,
  submitEscrowAccountDetails,
  useDeveloperPrototypeState,
  type AttachmentMetadata,
  type DeveloperPrototypeRequest,
} from "@/lib/developer-prototype-store";
import {
  buildDemoQrSvg,
  buildEscrowBankLetterHtml,
  buildPracticeCertificateHtml,
  buildProjectLicenseHtml,
  downloadHtmlFile,
} from "@/lib/prototype-documents";
import { formatDate, formatSize, img } from "@/lib/tatwir";

function formatShortDate(iso?: string | null) {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("ar-OM", { dateStyle: "long" }).format(parsed);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Image read failed"));
    reader.onerror = () => reject(new Error("Image read failed"));
    reader.readAsDataURL(blob);
  });
}

function getNextActionLabel(req: DeveloperPrototypeRequest): string {
  if (req.status === "مسودة") return "استكمل تعبئة البيانات وقدّم الطلب.";
  if (req.status === "قيد المراجعة") return "لا يوجد إجراء مطلوب منك حاليًا.";
  if (req.status === "موافقة مبدئية" || req.status === "بانتظار دفع الرسوم") {
    return "سداد رسوم ترخيص المشروع (200 ر.ع) عبر الدفع التجريبي لإصدار خطاب البنك.";
  }
  if (req.status === "بانتظار فتح حساب الضمان") {
    return req.escrowLetterDownloadedAt
      ? "أدخل بيانات حساب الضمان وأرفق رسالة البنك بصيغة PDF ثم أرسل للاعتماد النهائي."
      : "قم بتحميل خطاب فتح حساب الضمان أولًا، ثم أدخل بيانات حساب الضمان وأرفق رسالة البنك.";
  }
  if (req.status === "قيد الاعتماد النهائي") return "لا يوجد إجراء مطلوب منك حاليًا.";
  return req.serviceId === "practice"
    ? "تمت الموافقة وإصدار الشهادة. يمكنك عرض وتحميل شهادة الممارسة الآن."
    : "تمت الموافقة النهائية. يمكنك تحميل ترخيص المشروع والانتقال إلى تصريح الإعلان المحلي.";
}

export function PrototypeRequestDetail({ requestId }: { requestId: string }) {
  const [, setLocation] = useLocation();
  const state = useDeveloperPrototypeState();
  const req = state.requests.find((r) => r.id === requestId || r.requestNumber === requestId);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [showPayment, setShowPayment] = useState(false);
  const [paymentSuccessBanner, setPaymentSuccessBanner] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<"certificate" | "letter" | null>(null);
  const [downloadingCertificate, setDownloadingCertificate] = useState(false);
  const [certificateDownloadError, setCertificateDownloadError] = useState("");
  const [downloadingEscrowLetter, setDownloadingEscrowLetter] = useState(false);
  const [escrowLetterDownloadError, setEscrowLetterDownloadError] = useState("");

  const [escrowBankName, setEscrowBankName] = useState(req?.projectData?.bankName ?? "");
  const [escrowAccountNumber, setEscrowAccountNumber] = useState(req?.escrowData?.accountNumber ?? "");
  const [escrowOpenedAt, setEscrowOpenedAt] = useState(req?.escrowData?.openedAt ?? "");
  const [escrowPdf, setEscrowPdf] = useState<AttachmentMetadata | null>(req?.escrowData?.bankLetterAttachment ?? null);
  const [escrowError, setEscrowError] = useState("");

  useEffect(() => {
    if (req?.projectData?.bankName && !escrowBankName) {
      setEscrowBankName(req.projectData.bankName);
    }
  }, [req?.projectData?.bankName, escrowBankName]);

  useEffect(() => {
    if (!req?.pendingReview) return;
    const interval = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      reconcilePendingReviews(current);
    }, 400);
    return () => window.clearInterval(interval);
  }, [req?.pendingReview]);

  if (!req) {
    return (
      <div className="ls-empty" style={{ padding: "32px 16px" }}>
        <h3>تعذّر العثور على الطلب</h3>
        <p style={{ fontSize: 12, color: "#6d788b" }}>قد لا يوجد طلب بهذا الرقم في التخزين المحلي.</p>
        <Link href="/licenses" className="ls-primary" style={{ marginTop: 12, display: "inline-block", textDecoration: "none" }}>
          العودة إلى طلباتي
        </Link>
      </div>
    );
  }

  const remainingSeconds = req.pendingReview
    ? Math.max(0, Math.ceil((Date.parse(req.pendingReview.endsAt) - nowMs) / 1000))
    : 0;
  const showEscrowForm = req.serviceId === "project"
    && req.status === "بانتظار فتح حساب الضمان"
    && Boolean(req.escrowLetterDownloadedAt);

  async function handleDownloadBankLetter() {
    if (!req) return;
    setDownloadingEscrowLetter(true);
    setEscrowLetterDownloadError("");
    try {
      const response = await fetch(img("escrow-account-letter-mockup.png"));
      if (!response.ok) throw new Error("Could not load escrow letter mockup");
      const letterImageSrc = await blobToDataUrl(await response.blob());
      downloadHtmlFile(
        `escrow-letter-${req.requestNumber}.html`,
        buildEscrowBankLetterHtml(req, letterImageSrc),
      );
      markEscrowLetterDownloaded(req.id);
    } catch {
      setEscrowLetterDownloadError("تعذّر تجهيز الخطاب. تحقّق من الاتصال ثم أعد المحاولة.");
    } finally {
      setDownloadingEscrowLetter(false);
    }
  }

  async function handleDownloadCertificate() {
    if (!req) return;
    if (req.serviceId === "practice") {
      setDownloadingCertificate(true);
      setCertificateDownloadError("");
      try {
        const response = await fetch(img("practice-license-mockup.png"));
        if (!response.ok) throw new Error("Could not load practice license mockup");
        const certificateImageSrc = await blobToDataUrl(await response.blob());
        downloadHtmlFile(
          `practice-certificate-${req.issuedCertificate?.licenseNumber ?? req.requestNumber}.html`,
          buildPracticeCertificateHtml(req, certificateImageSrc),
        );
      } catch {
        setCertificateDownloadError("تعذّر تجهيز ملف الشهادة. تحقّق من الاتصال ثم أعد المحاولة.");
      } finally {
        setDownloadingCertificate(false);
      }
    } else {
      downloadHtmlFile(`project-license-${req.issuedCertificate?.licenseNumber ?? req.requestNumber}.html`, buildProjectLicenseHtml(req));
    }
  }

  function handleEscrowFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== "application/pdf")) {
      setEscrowError("يرجى إرفاق رسالة البنك بصيغة PDF فقط.");
      return;
    }
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setEscrowError("حجم الملف غير صالح (الحد الأقصى 10 MB).");
      return;
    }
    setEscrowPdf({
      requirementKey: "escrow_bank_letter",
      label: "رسالة البنك بفتح حساب الضمان",
      name: file.name,
      type: file.type || "application/pdf",
      size: file.size,
      attached: true,
    });
    setEscrowError("");
  }

  function handleEscrowSubmit() {
    if (!req) return;
    if (!escrowBankName.trim() || !escrowAccountNumber.trim() || !escrowOpenedAt || !escrowPdf?.attached) {
      setEscrowError("يرجى إدخال اسم البنك ورقم حساب الضمان وتاريخ فتح الحساب وإرفاق رسالة البنك بصيغة PDF.");
      return;
    }
    setEscrowError("");
    submitEscrowAccountDetails(req.id, {
      bankName: escrowBankName.trim(),
      accountNumber: escrowAccountNumber.trim(),
      openedAt: escrowOpenedAt,
      bankLetterAttachment: escrowPdf,
    });
  }

  if (showPayment && req.serviceId === "project") {
    return (
      <>
        <BackLine href="/licenses" label="العودة إلى طلباتي" eyebrow={req.requestNumber} />
        <ServiceFeeCheckout
          serviceTitle={req.serviceTitle}
          projectName={req.projectLabel}
          feeLabel="200 ر.ع"
          requestNumber={req.requestNumber}
          showFeeBreakdown
          confirmLabel="إتمام الدفع التجريبي"
          backLabel="العودة إلى تفاصيل الطلب"
          onBack={() => setShowPayment(false)}
          onConfirm={(method) => {
            completeProjectSimulatedPayment(req.id, method ?? "visa");
            setShowPayment(false);
            setPaymentSuccessBanner(true);
          }}
        />
      </>
    );
  }

  return (
    <div className="proto-detail" dir="rtl" data-testid="prototype-request-detail">
      <BackLine href="/licenses" label="كل الطلبات" eyebrow={req.requestNumber} />

      <div className="ls-heading" style={{ marginBottom: 12 }}>
        <div>
          <div className="ls-eyebrow">تفاصيل الطلب المحلي</div>
          <h1 style={{ fontSize: 20 }}>{req.serviceTitle}</h1>
          <p>{req.projectLabel}</p>
        </div>
      </div>

      <section className="proto-status-hero">
        <div className="proto-status-row">
          <span>الحالة الحالية</span>
          <strong data-testid="text-prototype-status">{req.status}</strong>
        </div>
        <div className="proto-meta-rows">
          <div><span>رقم الطلب</span><strong dir="ltr">{req.requestNumber}</strong></div>
          <div><span>تاريخ التقديم</span><strong>{req.submittedAt ? formatDate(req.submittedAt) : "مسودة لم تُرسل بعد"}</strong></div>
          <div><span>آخر تحديث</span><strong data-testid="text-prototype-last-updated">{formatDate(req.updatedAt)}</strong></div>
          <div><span>الرسوم</span><strong>{req.feeOmr} ر.ع</strong></div>
        </div>
        {req.pendingReview && (
          <div className="proto-countdown" role="status" data-testid="status-review-countdown">
            <Clock size={15} aria-hidden="true" />
            <span>المراجعة التجريبية جارية… التحديث التلقائي خلال <strong>{remainingSeconds}</strong> ثانية</span>
          </div>
        )}
      </section>

      {paymentSuccessBanner && (
        <div className="ls-draft" role="status" data-testid="status-project-payment-success">
          تم إتمام الدفع التجريبي بنجاح (200 ر.ع). يمكنك الآن تحميل خطاب فتح حساب الضمان واستكمال بيانات الحساب.
        </div>
      )}

      <section className="ls-muted-card">
        <h3>الإجراء المطلوب</h3>
        <p>{getNextActionLabel(req)}</p>

        <div className="proto-action-bar">
          {req.status === "مسودة" && (
            <Link
              href={`/services/${req.serviceId}/apply?draftId=${encodeURIComponent(req.id)}`}
              className="ls-primary"
              style={{ textAlign: "center", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
              data-testid="button-continue-draft"
            >
              <Pencil size={15} aria-hidden="true" />
              <span>متابعة الطلب</span>
            </Link>
          )}

          {req.serviceId === "project" && (req.status === "موافقة مبدئية" || req.status === "بانتظار دفع الرسوم") && (
            <button
              type="button"
              className="ls-primary"
              onClick={() => setShowPayment(true)}
              data-testid="button-pay-project-200"
            >
              <CreditCard size={15} aria-hidden="true" />
              <span>دفع 200 ر.ع</span>
            </button>
          )}

          {req.serviceId === "project" && req.status === "بانتظار فتح حساب الضمان" && (
            <div className="proto-dual-actions">
              <button
                type="button"
                className="ls-primary"
                onClick={handleDownloadBankLetter}
                data-testid="button-download-escrow-letter"
              >
                <Download size={15} aria-hidden="true" />
                <span>{downloadingEscrowLetter ? "جاري تجهيز الخطاب..." : "تحميل خطاب فتح حساب الضمان"}</span>
              </button>
              <button
                type="button"
                className="th-secondary-btn"
                onClick={() => {
                  markEscrowLetterDownloaded(req.id);
                  setPreviewDoc("letter");
                }}
                data-testid="button-preview-escrow-letter"
              >
                <Eye size={15} aria-hidden="true" />
                <span>معاينة الخطاب</span>
              </button>
              {showEscrowForm && (
                <button
                  type="button"
                  className="th-secondary-btn"
                  onClick={() => document.querySelector('[data-testid="section-escrow-form"]')?.scrollIntoView({ behavior: "smooth", block: "center" })}
                  data-testid="button-complete-escrow-account"
                >
                  <Landmark size={15} aria-hidden="true" />
                  <span>استكمال حساب الضمان</span>
                </button>
              )}
              {escrowLetterDownloadError && <p className="la-error" role="alert">{escrowLetterDownloadError}</p>}
            </div>
          )}

          {req.status === "تمت الموافقة" && req.issuedCertificate && (
            <div className="proto-dual-actions">
              {req.serviceId === "project" && req.escrowData && (
                <Link
                  href={`/services/advertising/apply?sourceProjectRequestId=${encodeURIComponent(req.id)}`}
                  className="ls-primary"
                  style={{ textAlign: "center", textDecoration: "none" }}
                  data-testid="button-start-local-advertising-permit"
                >
                  <FileText size={15} aria-hidden="true" />
                  <span>التقديم على تصريح الإعلان المحلي</span>
                </Link>
              )}
              <button
                type="button"
                className="ls-primary"
                onClick={handleDownloadCertificate}
                disabled={downloadingCertificate}
                data-testid={req.serviceId === "practice" ? "button-download-practice-cert" : "button-download-project-license"}
              >
                <Download size={15} aria-hidden="true" />
                <span>{req.serviceId === "practice" && downloadingCertificate ? "جارٍ تجهيز الملف..." : req.serviceId === "practice" ? "تحميل الشهادة" : "تحميل ترخيص المشروع"}</span>
              </button>
              <button
                type="button"
                className="th-secondary-btn"
                onClick={() => setPreviewDoc("certificate")}
                data-testid="button-preview-certificate"
              >
                <Eye size={15} aria-hidden="true" />
                <span>عرض الوثيقة</span>
              </button>
            </div>
          )}
          {certificateDownloadError && <p className="att-row-error" role="alert">{certificateDownloadError}</p>}
        </div>
      </section>

      {showEscrowForm && (
        <section className="ls-muted-card proto-escrow-card" data-testid="section-escrow-form">
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
            <Landmark size={17} aria-hidden="true" />
            <h3 style={{ margin: 0 }}>استكمال بيانات حساب الضمان</h3>
          </div>
          <div className="proto-escrow-fields">
            <div>
              <label className="ls-field-label" htmlFor="escrow-bank-name">اسم البنك *</label>
              <input
                id="escrow-bank-name"
                className="ls-input"
                value={escrowBankName}
                onChange={(e) => setEscrowBankName(e.target.value)}
                data-testid="input-escrow-bank"
              />
            </div>
            <div>
              <label className="ls-field-label" htmlFor="escrow-account-no">رقم حساب الضمان *</label>
              <input
                id="escrow-account-no"
                className="ls-input"
                dir="ltr"
                value={escrowAccountNumber}
                onChange={(e) => setEscrowAccountNumber(e.target.value)}
                placeholder="مثال: 01616141997004"
                data-testid="input-escrow-account-number"
              />
            </div>
            <div>
              <label className="ls-field-label" htmlFor="escrow-opened-at">تاريخ فتح الحساب *</label>
              <input
                id="escrow-opened-at"
                className="ls-input"
                type="date"
                dir="ltr"
                value={escrowOpenedAt}
                onChange={(e) => setEscrowOpenedAt(e.target.value)}
                data-testid="input-escrow-opened-at"
              />
            </div>
            <div>
              <label className="ls-field-label">رسالة البنك بفتح حساب الضمان (PDF) *</label>
              <input
                id="escrow-bank-pdf"
                type="file"
                accept=".pdf,application/pdf"
                hidden
                onChange={handleEscrowFile}
                data-testid="input-escrow-bank-pdf"
              />
              <div className={`att-row${escrowPdf?.attached ? " is-ready" : ""}`} style={{ marginTop: 4 }}>
                <span className="att-row-icon" aria-hidden="true"><FileText size={18} /></span>
                <div className="att-row-body">
                  <div className="att-row-title"><span>رسالة البنك بصيغة PDF</span></div>
                  {escrowPdf?.attached && (
                    <div className="att-row-meta" dir="ltr">{escrowPdf.name} ({formatSize(escrowPdf.size)})</div>
                  )}
                </div>
                <button
                  type="button"
                  className="att-upload-btn"
                  onClick={() => document.getElementById("escrow-bank-pdf")?.click()}
                  data-testid="button-upload-escrow-pdf"
                >
                  <Upload size={13} aria-hidden="true" />
                  <span>{escrowPdf?.attached ? "استبدال" : "إرفاق PDF"}</span>
                </button>
              </div>
            </div>
            {escrowError && <p className="att-row-error" role="alert">{escrowError}</p>}
            <button
              type="button"
              className="ls-primary"
              onClick={handleEscrowSubmit}
              data-testid="button-submit-final-approval"
            >
              إرسال للاعتماد النهائي
            </button>
          </div>
        </section>
      )}

      {req.status === "تمت الموافقة" && req.issuedCertificate && (
        <section className="ls-muted-card proto-cert-card" data-testid="card-issued-certificate">
          <h3>{req.serviceId === "practice" ? "الشهادة المحمّلة لممارسة التطوير العقاري (محاكاة)" : "ترخيص مشروع تطوير عقاري (محاكاة)"}</h3>
          <div className="proto-meta-rows light">
            <div><span>اسم المؤسسة</span><strong>{req.practiceData?.companyName ?? req.projectData?.companyName ?? "—"}</strong></div>
            {req.serviceId === "project" && <div><span>اسم المشروع</span><strong>{req.projectData?.projectName ?? "—"}</strong></div>}
            <div><span>رقم الترخيص</span><strong dir="ltr">{req.issuedCertificate.licenseNumber}</strong></div>
            {req.serviceId === "project" && (
              <>
                <div><span>الرسم المساحي / القطعة</span><strong dir="ltr">{req.projectData?.surveyNumber} · {req.projectData?.plotNumber}</strong></div>
                <div><span>البنك</span><strong>{req.escrowData?.bankName ?? req.projectData?.bankName}</strong></div>
              </>
            )}
            <div><span>تاريخ الإصدار</span><strong>{formatShortDate(req.issuedCertificate.issuedAt)}</strong></div>
            <div><span>تاريخ الانتهاء</span><strong>{formatShortDate(req.issuedCertificate.expiresAt)}</strong></div>
          </div>
          <div className="proto-qr-preview">
            <div dangerouslySetInnerHTML={{ __html: buildDemoQrSvg(req.issuedCertificate.qrPayload, 78) }} />
            <div>
              <strong>QR تحقق تجريبي</strong>
              <p style={{ margin: "3px 0 0", fontSize: 10, color: "#6c5323" }}>
                شهادة محاكاة للبروتوتايب فقط — غير صادرة من جهة حكومية.
              </p>
            </div>
          </div>
        </section>
      )}

      {previewDoc && (
        <div className="th-sheet-backdrop" role="dialog" aria-modal="true" onClick={() => setPreviewDoc(null)}>
          <div className="th-sheet" style={{ maxHeight: "82vh", display: "flex", flexDirection: "column" }} onClick={(e) => e.stopPropagation()}>
            <div className="th-sheet-head">
              <strong>{previewDoc === "letter" ? "خطاب فتح حساب الضمان (محاكاة)" : "معاينة الوثيقة التجريبية"}</strong>
              <button type="button" aria-label="إغلاق" onClick={() => setPreviewDoc(null)}>×</button>
            </div>
            <iframe
              title="معاينة الوثيقة"
              style={{ width: "100%", height: "54vh", border: "1px solid #e6dbc4", borderRadius: 10, background: "#fff" }}
              srcDoc={
                previewDoc === "letter"
                  ? buildEscrowBankLetterHtml(req, img("escrow-account-letter-mockup.png"))
                  : req.serviceId === "practice"
                    ? buildPracticeCertificateHtml(req, img("practice-license-mockup.png"))
                    : buildProjectLicenseHtml(req)
              }
            />
            <div className="th-sheet-actions" style={{ display: "grid", gap: 8, marginTop: 10 }}>
              <button
                type="button"
                className="ls-primary"
                onClick={previewDoc === "letter" ? handleDownloadBankLetter : handleDownloadCertificate}
              >
                تحميل الوثيقة
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .proto-detail{display:grid;gap:10px;padding-bottom:6px}
        .proto-status-hero{padding:14px;border-radius:15px;color:#fff8ea;background:linear-gradient(125deg,#091b3a,#15335e);border:1px solid rgba(221,194,132,.55);display:grid;gap:10px}
        .proto-status-row{display:flex;justify-content:space-between;align-items:center;gap:8px}
        .proto-status-row span{font-size:11px;color:#d6deec}
        .proto-status-row strong{padding:4px 10px;border-radius:999px;background:#efd17f;color:#0b2044;font-size:11px}
        .proto-meta-rows{display:grid;gap:6px}
        .proto-meta-rows>div{display:flex;justify-content:space-between;gap:10px;font-size:11px;padding-top:6px;border-top:1px solid rgba(255,255,255,.14)}
        .proto-meta-rows.light>div{border-top-color:#eee5d4}
        .proto-meta-rows.light span{color:#6d788b}
        .proto-meta-rows.light strong{color:#14233c;text-align:left}
        .proto-countdown{display:flex;align-items:center;gap:7px;padding:8px 10px;border-radius:10px;background:rgba(240,207,123,.18);color:#ffe8ad;font-size:11px}
        .proto-action-bar{margin-top:10px;display:grid;gap:8px}
        .proto-action-bar button{display:flex;align-items:center;justify-content:center;gap:6px}
        .proto-dual-actions{display:grid;gap:7px}
        .proto-escrow-fields{display:grid;gap:9px}
        .proto-cert-card{border:1px solid #d5b870 !important;background:#fffbf1 !important}
        .proto-qr-preview{display:flex;align-items:center;gap:12px;margin-top:10px;padding:10px;border:1px dashed #c9a85f;border-radius:10px;background:#fff}
        .proto-notif-list{display:grid;gap:7px}
        .proto-notif-row{display:grid;gap:2px;padding:9px;border-radius:10px;border:1px solid #ebe2d0;background:#fffdf8;font-size:11px;cursor:pointer}
        .proto-notif-row.is-unread{background:#fbf5e6;border-color:#dec58c}
        .proto-notif-row strong{color:#172642}
        .proto-notif-row span{color:#5e6c80;font-size:10px;line-height:1.5}
        .proto-notif-row time{color:#9a8255;font-size:9px}
      `}</style>
    </div>
  );
}
