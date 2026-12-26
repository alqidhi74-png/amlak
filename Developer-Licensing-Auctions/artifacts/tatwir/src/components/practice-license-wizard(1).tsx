import { useMemo, useState, type ChangeEvent } from "react";
import { Check, ChevronLeft, ChevronRight, FileText, Save, Trash2, Upload } from "lucide-react";
import type { LicenseService } from "@workspace/api-client-react";
import {
  demoCompanies,
  getRequiredPracticeAttachments,
  type AttachmentMetadata,
  type PracticeLicenseFormData,
} from "@/lib/developer-prototype-store";
import { formatSize } from "@/lib/tatwir";

type Props = {
  service: LicenseService;
  initialData?: PracticeLicenseFormData;
  onSaveDraft: (data: PracticeLicenseFormData) => void;
  onSubmit: (data: PracticeLicenseFormData) => void;
};

const stepLabels = [
  "تفاصيل المؤسسة",
  "تفاصيل المفوض",
  "عنوان المؤسسة",
  "المرفقات",
  "مراجعة الطلب",
];

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function isValidPhone(value: string) {
  const cleaned = value.trim().replace(/[\s\-()]/g, "");
  return /^(\+?968)?[279]\d{7}$/.test(cleaned) || /^\+\d{8,15}$/.test(cleaned);
}

function isValidOfficePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 5 && digits.length <= 15;
}

function isValidOptionalWebsite(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/\s/.test(trimmed)) return false;
  try {
    const normalized = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(normalized);
    return (parsed.protocol === "http:" || parsed.protocol === "https:")
      && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function isValidPdfFile(file: File): string {
  const isPdfName = /\.pdf$/i.test(file.name);
  const isPdfType = !file.type || file.type === "application/pdf";
  if (!isPdfName || !isPdfType) return "يرجى إرفاق ملف بصيغة PDF فقط.";
  if (file.size === 0) return "الملف فارغ؛ يرجى اختيار ملف آخر.";
  if (file.size > 10 * 1024 * 1024) return "الحد الأقصى لحجم الملف هو 10 ميجابايت.";
  return "";
}

export function PracticeLicenseWizard({ service, initialData, onSaveDraft, onSubmit }: Props) {
  const [step, setStep] = useState(1);
  const [commercialRegister, setCommercialRegister] = useState(initialData?.commercialRegister ?? "");
  const [permanentAddress, setPermanentAddress] = useState(initialData?.permanentAddress ?? "");
  const [phone, setPhone] = useState(initialData?.phone ?? "");
  const [email, setEmail] = useState(initialData?.email ?? "");
  const [website, setWebsite] = useState(initialData?.website ?? "");
  const [officePhone, setOfficePhone] = useState(initialData?.officePhone ?? "");
  const [attachments, setAttachments] = useState<Record<string, AttachmentMetadata>>(initialData?.attachments ?? {});
  const [acceptedDeclaration, setAcceptedDeclaration] = useState(initialData?.acceptedDeclaration ?? false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [draftNotice, setDraftNotice] = useState("");

  const selectedCompany = useMemo(
    () => demoCompanies.find((c) => c.commercialRegister === commercialRegister),
    [commercialRegister],
  );
  const requiredDocs = useMemo(() => getRequiredPracticeAttachments(), []);

  function buildFormData(): PracticeLicenseFormData {
    const company = selectedCompany ?? demoCompanies[0];
    const filteredAttachments: Record<string, AttachmentMetadata> = {};
    for (const req of requiredDocs) {
      if (attachments[req.key]?.attached) {
        filteredAttachments[req.key] = attachments[req.key];
      }
    }
    return {
      commercialRegister: selectedCompany?.commercialRegister ?? "",
      companyName: selectedCompany?.name ?? "",
      companyType: selectedCompany?.companyType ?? "",
      crExpiryDate: selectedCompany?.crExpiryDate ?? "",
      developmentActivity: selectedCompany?.developmentActivity ?? "",
      developerNumber: selectedCompany?.developerNumber ?? company.developerNumber,
      delegate: selectedCompany?.delegate ?? company.delegate,
      permanentAddress: permanentAddress.trim(),
      phone: phone.trim(),
      email: email.trim(),
      website: website.trim(),
      officePhone: officePhone.trim(),
      attachments: filteredAttachments,
      acceptedDeclaration,
    };
  }

  function validateStep(targetStep: number): boolean {
    setFormError("");
    const errs: Record<string, string> = {};

    if (targetStep === 1) {
      if (!selectedCompany) {
        errs.commercialRegister = "يرجى اختيار رقم السجل التجاري للمؤسسة.";
      }
    } else if (targetStep === 3) {
      if (permanentAddress.trim().length < 4) errs.permanentAddress = "أدخل عنوان المقر الدائم للمؤسسة.";
      if (!isValidPhone(phone)) errs.phone = "أدخل رقم هاتف صحيحًا (مثال: 91234567 أو +96891234567).";
      if (!isValidEmail(email)) errs.email = "أدخل بريدًا إلكترونيًا صحيحًا.";
      if (!isValidOptionalWebsite(website)) errs.website = "أدخل رابط موقع إلكتروني صحيحًا أو اتركه فارغًا.";
      if (!isValidOfficePhone(officePhone)) errs.officePhone = "أدخل رقم هاتف مكتب يحتوي على 5 إلى 15 رقمًا.";
    } else if (targetStep === 4) {
      for (const req of requiredDocs) {
        if (!attachments[req.key]?.attached) {
          errs[`doc_${req.key}`] = `يرجى إرفاق «${req.label}» بصيغة PDF.`;
        }
      }
    } else if (targetStep === 5) {
      if (!acceptedDeclaration) {
        errs.acceptedDeclaration = "يرجى الإقرار بصحة البيانات والمرفقات قبل تقديم الطلب.";
      }
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setFormError("يرجى استكمال الحقول المطلوبة بشكل صحيح قبل المتابعة.");
      return false;
    }
    return true;
  }

  function handleNext() {
    if (!validateStep(step)) return;
    setStep((prev) => Math.min(5, prev + 1));
  }

  function handleFileChange(requirementKey: string, label: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const error = isValidPdfFile(file);
    if (error) {
      setFieldErrors((prev) => ({ ...prev, [`doc_${requirementKey}`]: error }));
      return;
    }
    setAttachments((prev) => ({
      ...prev,
      [requirementKey]: {
        requirementKey,
        label,
        name: file.name,
        type: file.type || "application/pdf",
        size: file.size,
        attached: true,
      },
    }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`doc_${requirementKey}`];
      return next;
    });
    setFormError("");
    setDraftNotice("");
  }

  function handleRemoveFile(requirementKey: string) {
    setAttachments((prev) => {
      const next = { ...prev };
      delete next[requirementKey];
      return next;
    });
  }

  function handleDraftClick() {
    const data = buildFormData();
    onSaveDraft(data);
    setDraftNotice("تم حفظ المسودة محليًا. يمكنك العودة إليها من صفحة «طلباتي» في أي وقت.");
  }

  function handleSubmitClick() {
    if (!validateStep(1) || !validateStep(3) || !validateStep(4) || !validateStep(5)) return;
    onSubmit(buildFormData());
  }

  return (
    <div className="att-workspace dev-wizard" dir="rtl" data-testid="practice-license-wizard">
      <header className="att-page-head">
        <h1>تقديم طلب ترخيص</h1>
        <div className="att-service-banner">
          <span className="att-service-banner-icon" aria-hidden="true"><FileText size={20} /></span>
          <div className="att-service-banner-copy">
            <strong>{service.title}</strong>
            <span>بدون رسوم · محاكاة محلية لرحلة المطور</span>
          </div>
        </div>
      </header>

      <ol className="att-stepper dev-stepper-5" aria-label="خطوات ترخيص ممارسة تطوير عقاري">
        {stepLabels.map((label, index) => {
          const num = index + 1;
          const state = num < step ? "done" : num === step ? "current" : "upcoming";
          return (
            <li key={label} className={`att-step is-${state}`} aria-current={num === step ? "step" : undefined}>
              <span className="att-step-circle" aria-hidden="true">
                {state === "done" ? <Check size={12} strokeWidth={3} /> : num}
              </span>
              <span className="att-step-label">{label}</span>
            </li>
          );
        })}
      </ol>

      <section className="att-panel" aria-labelledby="practice-step-heading">
        <div className="att-docs-head" style={{ marginTop: 0 }}>
          <div className="att-docs-title">
            <span className="att-progress-count">الخطوة {step} من 5</span>
            <h2 id="practice-step-heading">{stepLabels[step - 1]}</h2>
          </div>
        </div>

        {step === 1 && (
          <div key="practice-step-1" className="dev-form-stack">
            <div>
              <label className="ls-field-label" htmlFor="practice-cr-select">رقم السجل التجاري</label>
              <select
                id="practice-cr-select"
                className="ls-input"
                value={commercialRegister}
                onChange={(e) => {
                  setCommercialRegister(e.target.value);
                  setFieldErrors({});
                  setFormError("");
                }}
                data-testid="select-practice-cr"
              >
                <option value="">اختر رقم السجل التجاري من القائمة التجريبية</option>
                {demoCompanies.map((c) => (
                  <option key={c.commercialRegister} value={c.commercialRegister}>
                    {c.commercialRegister} — {c.name}
                  </option>
                ))}
              </select>
              {fieldErrors.commercialRegister && <p className="att-row-error" role="alert">{fieldErrors.commercialRegister}</p>}
            </div>

            {selectedCompany && (
              <div className="dev-readonly-card" data-testid="practice-company-readonly">
                <p className="dev-sim-note">بيانات تجريبية محفوظة محليًا (للعرض فقط وغير قابلة للتعديل).</p>
                <div className="dev-kv-grid">
                  <div><span>اسم المؤسسة</span><strong>{selectedCompany.name}</strong></div>
                  <div><span>رقم السجل التجاري</span><strong dir="ltr">{selectedCompany.commercialRegister}</strong></div>
                  <div><span>نوع المؤسسة</span><strong>{selectedCompany.companyType}</strong></div>
                  <div><span>تاريخ انتهاء السجل التجاري</span><strong dir="ltr">{selectedCompany.crExpiryDate}</strong></div>
                  <div><span>نشاط التطوير العقاري</span><strong>{selectedCompany.developmentActivity}</strong></div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && selectedCompany && (
          <div key="practice-step-2" className="dev-readonly-card" data-testid="practice-delegate-readonly">
            <p className="dev-sim-note">تم جلب بيانات المفوض تلقائيًا في المحاكاة (للعرض فقط وغير قابلة للتعديل).</p>
            <div className="dev-kv-grid">
              <div><span>الرقم المدني</span><strong dir="ltr">{selectedCompany.delegate.civilId}</strong></div>
              <div><span>الاسم باللغة العربية</span><strong>{selectedCompany.delegate.fullNameAr}</strong></div>
              <div><span>تاريخ الميلاد</span><strong dir="ltr">{selectedCompany.delegate.birthDate}</strong></div>
              <div><span>تاريخ انتهاء البطاقة المدنية</span><strong dir="ltr">{selectedCompany.delegate.civilIdExpiry}</strong></div>
              <div><span>صفة المفوض</span><strong>{selectedCompany.delegate.roleTitle}</strong></div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="dev-form-stack">
            <div>
              <label className="ls-field-label" htmlFor="practice-address">المقر الدائم *</label>
              <input
                id="practice-address"
                className="ls-input"
                value={permanentAddress}
                onChange={(e) => {
                  setPermanentAddress(e.target.value);
                  setFieldErrors((p) => ({ ...p, permanentAddress: "" }));
                }}
                placeholder="أدخل عنوان المقر الدائم"
                data-testid="input-practice-address"
              />
              {fieldErrors.permanentAddress && <p className="att-row-error" role="alert">{fieldErrors.permanentAddress}</p>}
            </div>

            <div>
              <label className="ls-field-label" htmlFor="practice-phone">رقم الهاتف *</label>
              <input
                id="practice-phone"
                className="ls-input"
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => { setPhone(e.target.value); setFieldErrors((p) => ({ ...p, phone: "" })); }}
                placeholder="91234567"
                data-testid="input-practice-phone"
              />
              {fieldErrors.phone && <p className="att-row-error" role="alert">{fieldErrors.phone}</p>}
            </div>

            <div>
              <label className="ls-field-label" htmlFor="practice-email">البريد الإلكتروني *</label>
              <input
                id="practice-email"
                className="ls-input"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: "" })); }}
                placeholder="info@sama-dev.om"
                data-testid="input-practice-email"
              />
              {fieldErrors.email && <p className="att-row-error" role="alert">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="ls-field-label" htmlFor="practice-website">الموقع الإلكتروني (اختياري)</label>
              <input
                id="practice-website"
                className="ls-input"
                type="text"
                inputMode="url"
                dir="ltr"
                value={website}
                onChange={(e) => {
                  setWebsite(e.target.value);
                  setFieldErrors((p) => ({ ...p, website: "" }));
                  setFormError("");
                }}
                placeholder="https://..."
                data-testid="input-practice-website"
              />
              {fieldErrors.website && <p className="att-row-error" role="alert">{fieldErrors.website}</p>}
            </div>

            <div>
              <label className="ls-field-label" htmlFor="practice-office-phone">رقم هاتف المكتب *</label>
              <input
                id="practice-office-phone"
                className="ls-input"
                type="tel"
                dir="ltr"
                value={officePhone}
                onChange={(e) => { setOfficePhone(e.target.value); setFieldErrors((p) => ({ ...p, officePhone: "" })); }}
                placeholder="أدخل رقم هاتف المكتب"
                data-testid="input-practice-office-phone"
              />
              <p className="dev-sim-note">يُقبل رقم محلي أو دولي دون اشتراط بادئة محددة.</p>
              {fieldErrors.officePhone && <p className="att-row-error" role="alert">{fieldErrors.officePhone}</p>}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="dev-form-stack">
            <div className="att-format-note">جميع المرفقات المطلوبة بصيغة PDF فقط (الحد الأقصى 10 MB).</div>

            <div className="att-list" role="list">
              {requiredDocs.map((doc) => {
                const meta = attachments[doc.key];
                const err = fieldErrors[`doc_${doc.key}`];
                return (
                  <div key={doc.key} className={`att-row${meta?.attached ? " is-ready" : ""}${err ? " is-error" : ""}`} role="listitem">
                    <span className="att-row-icon" aria-hidden="true"><FileText size={19} /></span>
                    <div className="att-row-body">
                      <div className="att-row-title">
                        <span>{doc.label}</span>
                        <span className="att-req-star" aria-label="إلزامي">*</span>
                      </div>
                      {meta?.attached && (
                        <div className="att-row-meta" dir="ltr">{meta.name} ({formatSize(meta.size)})</div>
                      )}
                      {err && <div className="att-row-error" role="alert">{err}</div>}
                    </div>
                    <input
                      id={`practice-file-${doc.key}`}
                      type="file"
                      accept=".pdf,application/pdf"
                      hidden
                      onChange={(e) => handleFileChange(doc.key, doc.label, e)}
                      data-testid={`input-practice-file-${doc.key}`}
                    />
                    <div className="att-row-actions">
                      {meta?.attached ? (
                        <div className="dev-file-btns">
                          <button type="button" className="att-upload-btn" onClick={() => document.getElementById(`practice-file-${doc.key}`)?.click()}>
                            استبدال
                          </button>
                          <button type="button" className="dev-remove-btn" aria-label={`حذف ${doc.label}`} onClick={() => handleRemoveFile(doc.key)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="att-upload-btn"
                          onClick={() => document.getElementById(`practice-file-${doc.key}`)?.click()}
                          data-testid={`button-upload-practice-${doc.key}`}
                        >
                          <Upload size={13} aria-hidden="true" />
                          <span>إرفاق PDF</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 5 && selectedCompany && (
          <div className="dev-review-stack" data-testid="section-practice-review">
            <div className="dev-review-block">
              <div className="dev-review-head"><strong>تفاصيل المؤسسة</strong><button type="button" onClick={() => setStep(1)}>تعديل</button></div>
              <div className="dev-kv-grid">
                <div><span>اسم المؤسسة</span><strong>{selectedCompany.name}</strong></div>
                <div><span>رقم السجل التجاري</span><strong dir="ltr">{selectedCompany.commercialRegister}</strong></div>
                <div><span>نوع المؤسسة</span><strong>{selectedCompany.companyType}</strong></div>
                <div><span>انتهاء السجل</span><strong dir="ltr">{selectedCompany.crExpiryDate}</strong></div>
                <div><span>النشاط</span><strong>{selectedCompany.developmentActivity}</strong></div>
              </div>
            </div>

            <div className="dev-review-block">
              <div className="dev-review-head"><strong>تفاصيل المفوض</strong><button type="button" onClick={() => setStep(2)}>عرض</button></div>
              <div className="dev-kv-grid">
                <div><span>الاسم</span><strong>{selectedCompany.delegate.fullNameAr}</strong></div>
                <div><span>الرقم المدني</span><strong dir="ltr">{selectedCompany.delegate.civilId}</strong></div>
                <div><span>الصفة</span><strong>{selectedCompany.delegate.roleTitle}</strong></div>
              </div>
            </div>

            <div className="dev-review-block">
              <div className="dev-review-head"><strong>عنوان المؤسسة</strong><button type="button" onClick={() => setStep(3)}>تعديل</button></div>
              <div className="dev-kv-grid">
                <div><span>المقر الدائم</span><strong>{permanentAddress}</strong></div>
                <div><span>الهاتف</span><strong dir="ltr">{phone}</strong></div>
                <div><span>البريد الإلكتروني</span><strong dir="ltr">{email}</strong></div>
                {website && <div><span>الموقع الإلكتروني</span><strong dir="ltr">{website}</strong></div>}
                <div><span>هاتف المكتب</span><strong dir="ltr">{officePhone}</strong></div>
              </div>
            </div>

            <div className="dev-review-block">
              <div className="dev-review-head"><strong>المرفقات والترخيص البلدي</strong><button type="button" onClick={() => setStep(4)}>تعديل</button></div>
              <div className="dev-kv-grid">
                {requiredDocs.map((doc) => (
                  <div key={doc.key}>
                    <span>{doc.label}</span>
                    <strong dir="ltr">{attachments[doc.key]?.name ?? "—"}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="dev-fee-box">
              <span>رسوم الخدمة</span>
              <strong>بدون رسوم</strong>
            </div>

            <label className="att-consent">
              <input
                type="checkbox"
                checked={acceptedDeclaration}
                onChange={(e) => { setAcceptedDeclaration(e.target.checked); setFieldErrors((p) => ({ ...p, acceptedDeclaration: "" })); setFormError(""); }}
                data-testid="checkbox-practice-declaration"
              />
              <span>أقر بصحة جميع البيانات والمستندات المرفقة ضمن هذه المحاكاة.</span>
            </label>
            {fieldErrors.acceptedDeclaration && <p className="att-row-error" role="alert">{fieldErrors.acceptedDeclaration}</p>}
          </div>
        )}

        {draftNotice && <div className="ls-draft" role="status" data-testid="status-practice-draft-saved">{draftNotice}</div>}
        {formError && <p className="att-row-error" role="alert">{formError}</p>}

        <div className={`att-footer-actions dev-static-footer${step === 1 ? " is-single-action" : ""}`}>
          {step > 1 && step < 5 && (
            <button type="button" className="att-btn-draft" onClick={() => { setFormError(""); setStep((s) => s - 1); }}>
              <ChevronRight size={15} aria-hidden="true" />
              <span>السابق</span>
            </button>
          )}
          {step < 5 ? (
            <button type="button" className="att-btn-review" onClick={handleNext} data-testid={`button-practice-next-${step}`}>
              <span>{step === 4 ? "مراجعة الطلب" : "التالي"}</span>
              <ChevronLeft size={15} aria-hidden="true" />
            </button>
          ) : (
            <>
              <button type="button" className="att-btn-draft" onClick={handleDraftClick} data-testid="button-practice-save-draft">
                <Save size={15} aria-hidden="true" />
                <span>حفظ كمسودة</span>
              </button>
              <button type="button" className="att-btn-review" onClick={handleSubmitClick} data-testid="button-practice-submit">
                <span>تقديم الطلب</span>
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </section>

      <style>{`
        .dev-wizard.att-workspace{gap:8px;padding-bottom:20px}
        .dev-stepper-5{grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;margin:0}
        .dev-stepper-5::before{right:10%;left:10%}
        .dev-wizard .att-step-label{max-width:62px;font-size:8.5px;line-height:1.25}
        .dev-wizard .dev-static-footer{position:static;inset:auto;z-index:auto;margin-inline:0;margin-bottom:0;padding:10px 0 0;box-shadow:none}
        .dev-wizard .dev-static-footer.is-single-action{grid-template-columns:1fr}
        .dev-readonly-card{padding:11px;border:1px solid #e6dbc4;border-radius:12px;background:#faf5eb}
        .dev-sim-note{margin:0 0 9px;color:#826733;font-size:10px;font-weight:600}
        .dev-kv-grid{display:grid;gap:7px}
        .dev-kv-grid>div{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding-bottom:6px;border-bottom:1px solid #eee5d4;font-size:11px}
        .dev-kv-grid>div:last-child{border-bottom:0;padding-bottom:0}
        .dev-kv-grid span{color:#6d788b;flex:0 0 auto}
        .dev-kv-grid strong{color:#172642;text-align:left;overflow-wrap:anywhere}
        .dev-form-stack{display:grid;gap:10px}
        .dev-location-stack{display:grid;gap:8px}
        .dev-location-stack>div{display:grid;gap:3px}
        .dev-two-col{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
        .dev-radio-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:4px}
        .dev-radio-pill{display:flex;align-items:center;gap:7px;min-height:42px;padding:8px 10px;border:1px solid #e0d4bc;border-radius:10px;background:#fffdf8;font-size:11px;color:#233952;cursor:pointer}
        .dev-radio-pill.is-active{border-color:#b88d3a;background:#fbf4e2;font-weight:600}
        .dev-radio-pill input{margin:0;accent-color:#9a7734}
        .dev-file-btns{display:flex;align-items:center;gap:5px}
        .dev-remove-btn{display:grid;place-items:center;width:30px;height:30px;border:1px solid #e6c9c4;border-radius:8px;background:#fff6f5;color:#a0443c;cursor:pointer}
        .dev-review-stack{display:grid;gap:10px}
        .dev-review-block{padding:10px;border:1px solid #e8decb;border-radius:12px;background:#fffdf8}
        .dev-review-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;color:#132a46}
        .dev-review-head button{border:0;background:transparent;color:#866b37;font:inherit;font-size:10px;text-decoration:underline;cursor:pointer}
        .dev-fee-box{display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;background:#f7f1e5;color:#233952;font-size:12px}
        .dev-fee-box strong{color:#0b2044;font-size:14px}
        @media(max-width:360px){.dev-two-col,.dev-radio-row{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}
