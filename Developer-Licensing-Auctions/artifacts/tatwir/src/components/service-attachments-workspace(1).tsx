import { useRef, useState, type ChangeEvent } from "react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  Eye,
  FileSpreadsheet,
  FileText,
  Handshake,
  Info,
  Layers,
  Megaphone,
  MoreVertical,
  Paperclip,
  RefreshCw,
  Save,
  Trash2,
  TrendingUp,
  Upload,
} from "lucide-react";
import type { LicenseService } from "@workspace/api-client-react";
import { formatFeeBaisa, formatSize } from "@/lib/tatwir";

export type AttachmentRowSlot =
  | { state: "idle" }
  | { state: "uploading"; name: string; size: number }
  | { state: "ready"; name: string; size: number; previewUrl?: string }
  | { state: "error"; name?: string; error: string };

type Props = {
  service: LicenseService;
  companyName: string;
  project: string;
  onProjectChange: (value: string) => void;
  accepted: boolean;
  onAcceptedChange: (value: boolean) => void;
  slots: Record<string, AttachmentRowSlot>;
  onAttachFile: (requirement: string, file: File) => void;
  onRemoveFile: (requirement: string) => void;
  onSaveDraft: () => void;
  draftSavedMessage?: string;
  isSubmitting?: boolean;
  submitError?: string;
  onConfirmSubmit: () => void;
};

type StepKey = "attachments" | "review";

function iconForRequirement(req: string) {
  const text = req.trim();
  if (/مخطط|تصميم|معماري/.test(text)) return Layers;
  if (/جدول|مساحات|وحدات/.test(text)) return FileSpreadsheet;
  if (/اتفاقية|عقد|استشاري|مصرف|بنك/.test(text)) return Handshake;
  if (/تسويقي|إعلان|حملة|عرض/.test(text)) return Megaphone;
  if (/تثمين|تقييم|مالي|ميزانية|جدوى/.test(text)) return TrendingUp;
  return FileText;
}

export function ServiceAttachmentsWorkspace({
  service,
  companyName,
  project,
  onProjectChange,
  accepted,
  onAcceptedChange,
  slots,
  onAttachFile,
  onRemoveFile,
  onSaveDraft,
  draftSavedMessage,
  isSubmitting = false,
  submitError = "",
  onConfirmSubmit,
}: Props) {
  const [step, setStep] = useState<StepKey>("attachments");
  const [openMenuReq, setOpenMenuReq] = useState<string | null>(null);
  const [filesError, setFilesError] = useState("");
  const [consentError, setConsentError] = useState("");
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const isPermit = service.kind === "تصريح";
  const isAdvertisingPermit = service.id === "advertising";
  const pageTitle = isPermit ? "تقديم طلب تصريح" : "تقديم طلب ترخيص";
  const totalCount = service.requirements.length;
  const attachedCount = service.requirements.filter((req) => slots[req]?.state === "ready").length;
  const uploadingAny = service.requirements.some((req) => slots[req]?.state === "uploading");
  const progressPct = totalCount > 0 ? Math.round((attachedCount / totalCount) * 100) : 100;
  const allRequiredReady = service.requirements.every((req) => slots[req]?.state === "ready");

  const steps = [
    { key: "attachments", num: 1, label: "المرفقات", state: step === "review" ? "done" : "current" },
    { key: "review", num: 2, label: "المراجعة", state: step === "review" ? "current" : "upcoming" },
    { key: "submit", num: 3, label: "الإرسال", state: "upcoming" },
  ] as const;

  const handleFileInputChange = (requirement: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setOpenMenuReq(null);
    setFilesError("");
    onAttachFile(requirement, file);
  };

  const handleProceedToReview = () => {
    const nextFilesErr = !allRequiredReady ? "أرفق جميع المستندات الإلزامية المطلوبة قبل مراجعة الطلب." : "";
    const nextConsentErr = !accepted ? "وافق على الإقرار وشروط الخدمة للمتابعة." : "";
    setFilesError(nextFilesErr);
    setConsentError(nextConsentErr);
    if (nextFilesErr || nextConsentErr || uploadingAny) return;
    if (!project.trim()) onProjectChange(service.title);
    setStep("review");
  };

  return (
    <div className="att-workspace" dir="rtl" onClick={() => openMenuReq && setOpenMenuReq(null)}>
      <header className="att-page-head">
        <h1>{pageTitle}</h1>
        <div className="att-service-banner">
          <span className="att-service-banner-icon" aria-hidden="true">
            <FileText size={20} />
          </span>
          <div className="att-service-banner-copy">
            <strong>{service.title}</strong>
            <span>{companyName} · الرسوم: {formatFeeBaisa(service.feeAmountBaisa)}</span>
          </div>
        </div>
      </header>

      <ol className="att-stepper" aria-label="مراحل تقديم الطلب">
        {steps.map((item) => (
          <li key={item.key} className={`att-step is-${item.state}`}>
            <span className="att-step-circle" aria-hidden="true">
              {item.state === "done" ? <Check size={12} strokeWidth={3} /> : item.num}
            </span>
            <span className="att-step-label">{item.label}</span>
          </li>
        ))}
      </ol>

      {step === "attachments" ? (
        <>
          <section className="att-panel">
            <div className="att-docs-head" style={{ marginTop: 0 }}>
              <div className="att-docs-title">
                <Paperclip size={16} aria-hidden="true" />
                <h2>المستندات المطلوبة</h2>
              </div>
              <div className="att-progress-box">
                <span className="att-progress-count" data-testid="text-attachments-count">
                  {attachedCount} من {totalCount} {totalCount === 1 ? "مرفق" : "مرفقات"}
                </span>
                <div className="att-progress-track" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="att-progress-fill" style={{ width: `${progressPct}%` }} />
                </div>
              </div>
            </div>

            <div className="att-format-note" role="note">
              <Info size={14} aria-hidden="true" />
              <span>{isAdvertisingPermit ? "الصيغة المطلوبة: PDF فقط | الحد الأقصى لحجم الملف: 10 MB" : "الصيغ المدعومة: PDF, JPG, PNG | الحد الأقصى لحجم الملف: 10 MB"}</span>
            </div>

            {totalCount === 0 ? (
              <p className="att-empty-note">لا توجد مرفقات إلزامية مدرجة لهذه الخدمة وفق الدليل الحالي.</p>
            ) : (
              <div className="att-list" role="list">
                {service.requirements.map((req, index) => {
                  const slot = slots[req] ?? { state: "idle" };
                  const Icon = iconForRequirement(req);
                  const isReady = slot.state === "ready";
                  const isUploading = slot.state === "uploading";
                  const isError = slot.state === "error";
                  const menuOpen = openMenuReq === req;

                  return (
                    <div key={req} className={`att-row${isReady ? " is-ready" : ""}${isError ? " is-error" : ""}`} role="listitem" data-testid={`row-attachment-${index}`}>
                      <span className="att-row-icon" aria-hidden="true">
                        <Icon size={20} />
                      </span>

                      <div className="att-row-body">
                        <div className="att-row-title">
                          <span>{req}</span>
                          <span className="att-req-star" aria-label="إلزامي">*</span>
                        </div>
                        {isReady && (
                          <div className="att-row-meta" dir="ltr">
                            {slot.name} ({formatSize(slot.size)})
                          </div>
                        )}
                        {isUploading && (
                          <div className="att-row-meta">جارٍ رفع {slot.name}…</div>
                        )}
                        {isError && (
                          <div className="att-row-error" role="alert">{slot.error}</div>
                        )}
                      </div>

                      <input
                        ref={(el) => { inputRefs.current[req] = el; }}
                        type="file"
                        accept={isAdvertisingPermit ? ".pdf,application/pdf" : ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"}
                        style={{ display: "none" }}
                        onChange={(e) => handleFileInputChange(req, e)}
                        data-testid={`input-file-attachment-${index}`}
                      />

                      <div className="att-row-actions">
                        {isReady ? (
                          <span className="att-status-pill is-done">
                            <CheckCircle2 size={14} aria-hidden="true" />
                            <span>تم الإرفاق</span>
                          </span>
                        ) : isUploading ? (
                          <span className="att-status-pill is-uploading">جارٍ الرفع…</span>
                        ) : (
                          <button
                            type="button"
                            className="att-upload-btn"
                            onClick={() => inputRefs.current[req]?.click()}
                            data-testid={`button-upload-attachment-${index}`}
                          >
                            <Upload size={13} aria-hidden="true" />
                            <span>{isError ? "إعادة المحاولة" : "إرفاق"}</span>
                          </button>
                        )}

                        {isReady && (
                          <div className="att-menu-wrap" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="att-menu-btn"
                              aria-label={`خيارات ${req}`}
                              aria-expanded={menuOpen}
                              onClick={() => setOpenMenuReq(menuOpen ? null : req)}
                              data-testid={`button-menu-attachment-${index}`}
                            >
                              <MoreVertical size={16} />
                            </button>
                            {menuOpen && (
                              <div className="att-menu-dropdown" role="menu">
                                {slot.previewUrl && (
                                  <a
                                    href={slot.previewUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="att-menu-item"
                                    role="menuitem"
                                    onClick={() => setOpenMenuReq(null)}
                                  >
                                    <Eye size={14} aria-hidden="true" />
                                    <span>معاينة الملف</span>
                                  </a>
                                )}
                                <button
                                  type="button"
                                  className="att-menu-item"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuReq(null);
                                    inputRefs.current[req]?.click();
                                  }}
                                >
                                  <RefreshCw size={14} aria-hidden="true" />
                                  <span>استبدال الملف</span>
                                </button>
                                <button
                                  type="button"
                                  className="att-menu-item is-danger"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuReq(null);
                                    onRemoveFile(req);
                                  }}
                                >
                                  <Trash2 size={14} aria-hidden="true" />
                                  <span>حذف الملف</span>
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {filesError && <p className="reg-auth-error" role="alert">{filesError}</p>}

            <label className="att-consent">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => {
                  onAcceptedChange(e.target.checked);
                  setConsentError("");
                }}
                data-testid="checkbox-application-consent"
              />
              <span>أقر بصحة البيانات والمستندات المرفقة والموافقة على شروط الخدمة.</span>
            </label>
            {consentError && <p className="reg-auth-error" role="alert">{consentError}</p>}
            {draftSavedMessage && (
              <div className="ls-draft" role="status" style={{ marginTop: 8 }}>
                {draftSavedMessage}
              </div>
            )}
          </section>

          <div className="att-footer-actions">
            <button
              type="button"
              className="att-btn-draft"
              onClick={onSaveDraft}
              data-testid="button-save-draft"
            >
              <Save size={15} aria-hidden="true" />
              <span>حفظ كمسودة</span>
            </button>
            <button
              type="button"
              className="att-btn-review"
              onClick={handleProceedToReview}
              disabled={uploadingAny}
              data-testid="button-review-application"
            >
              <span>مراجعة الطلب</span>
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <>
          <section className="att-panel" data-testid="section-application-review">
            <div className="att-docs-head" style={{ marginTop: 0 }}>
              <div className="att-docs-title">
                <CheckCircle2 size={16} aria-hidden="true" />
                <h2>مراجعة بيانات الطلب</h2>
              </div>
            </div>
            <div className="reg-summary-rows" style={{ marginTop: 8 }}>
              <div><span>الخدمة</span><strong>{service.title}</strong></div>
              <div><span>المؤسسة</span><strong>{companyName}</strong></div>
              <div><span>الرسوم المقررة</span><strong>{formatFeeBaisa(service.feeAmountBaisa)}</strong></div>
              <div><span>المرفقات المكتملة</span><strong>{attachedCount} من {totalCount}</strong></div>
            </div>

            {totalCount > 0 && (
              <div className="att-review-files">
                <h3>المستندات المرفقة</h3>
                {service.requirements.map((req) => {
                  const slot = slots[req];
                  return (
                    <div key={req} className="att-review-file-row">
                      <span>{req}</span>
                      <strong dir="ltr">{slot?.state === "ready" ? `${slot.name} (${formatSize(slot.size)})` : "—"}</strong>
                    </div>
                  );
                })}
              </div>
            )}

            {submitError && <p className="reg-auth-error" role="alert" style={{ marginTop: 10 }}>{submitError}</p>}
          </section>

          <div className="att-footer-actions">
            <button
              type="button"
              className="att-btn-draft"
              onClick={() => setStep("attachments")}
              disabled={isSubmitting}
              data-testid="button-back-to-attachments"
            >
              <span>تعديل المرفقات</span>
            </button>
            <button
              type="button"
              className="att-btn-review"
              onClick={onConfirmSubmit}
              disabled={isSubmitting}
              data-testid="button-submit-application"
            >
              <span>
                {isSubmitting
                  ? "جارٍ الإرسال…"
                  : service.feeAmountBaisa > 0
                    ? `متابعة للدفع والإرسال · ${formatFeeBaisa(service.feeAmountBaisa)}`
                    : "إرسال الطلب"}
              </span>
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
