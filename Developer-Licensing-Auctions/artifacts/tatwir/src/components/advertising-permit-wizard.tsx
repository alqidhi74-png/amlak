import { Fragment, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { Check, ChevronLeft, ChevronRight, Eye, FileText, Trash2 } from "lucide-react";
import {
  advertisingPermitDemoCompanies,
  advertisingPermitMethods,
  getAdvertisingPermitCompany,
  getAdvertisingSurveyNumbers,
  getEligibleAdvertisingProjects,
  validateAdvertisingUnitCounts,
  type AdvertisingPermitApplicationDetails,
  type AdvertisingPermitCompanyRecord,
  type EditableAdvertisingUnitCounts,
  type AdvertisingUnitCounts,
} from "@/lib/advertising-permit-data";
import type { LicenseService } from "@workspace/api-client-react";
import { formatFeeBaisa } from "@/lib/tatwir";

type Props = {
  service: LicenseService;
  companyRecords?: AdvertisingPermitCompanyRecord[];
  onSubmit: (details: AdvertisingPermitApplicationDetails, file: File) => void;
  isSubmitting?: boolean;
  submitError?: string;
};

const stepLabels = ["تفاصيل الشركة", "طريقة الإعلان", "تفاصيل المشروع", "تفاصيل الوحدات", "المرفقات"];
const unitLabels: { key: keyof AdvertisingUnitCounts; label: string }[] = [
  { key: "villas", label: "عدد الفلل" },
  { key: "apartments", label: "عدد الشقق" },
  { key: "offices", label: "عدد المكاتب" },
  { key: "lands", label: "عدد الأراضي" },
  { key: "shops", label: "عدد المحلات" },
  { key: "other", label: "أخرى" },
];
const emptyUnitCounts: EditableAdvertisingUnitCounts = {
  villas: "",
  apartments: "",
  offices: "",
  lands: "",
  shops: "",
  other: "",
};
type UnitCountKey = keyof AdvertisingUnitCounts;

async function isPdfFile(file: File) {
  if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== "application/pdf")) return false;
  if (file.size === 0 || file.size > 10 * 1024 * 1024) return false;
  const header = new TextDecoder().decode(await file.slice(0, 1024).arrayBuffer());
  return header.includes("%PDF-");
}

export function AdvertisingPermitWizard({
  service,
  companyRecords = advertisingPermitDemoCompanies,
  onSubmit,
  isSubmitting = false,
  submitError = "",
}: Props) {
  const [step, setStep] = useState(1);
  const [review, setReview] = useState(false);
  const [commercialRegister, setCommercialRegister] = useState("");
  const [advertisingMethods, setAdvertisingMethods] = useState<string[]>([]);
  const [surveyNumber, setSurveyNumber] = useState("");
  const [projectId, setProjectId] = useState("");
  const [unitCounts, setUnitCounts] = useState<EditableAdvertisingUnitCounts>(emptyUnitCounts);
  const [touchedUnitCounts, setTouchedUnitCounts] = useState<Set<UnitCountKey>>(() => new Set());
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");
  const [accepted, setAccepted] = useState(false);

  const company = getAdvertisingPermitCompany(commercialRegister, companyRecords);
  const eligibleProjects = useMemo(
    () => getEligibleAdvertisingProjects(commercialRegister, companyRecords),
    [commercialRegister, companyRecords],
  );
  const surveyNumbers = useMemo(
    () => getAdvertisingSurveyNumbers(commercialRegister, companyRecords),
    [commercialRegister, companyRecords],
  );
  const projectsForSurvey = eligibleProjects.filter((project) => project.surveyNumber === surveyNumber);
  const selectedProject = eligibleProjects.find((project) => project.id === projectId);
  const [previewUrl, setPreviewUrl] = useState("");
  const unitCountErrors = useMemo(
    () => validateAdvertisingUnitCounts(unitCounts, selectedProject?.licensedUnitCounts),
    [selectedProject, unitCounts],
  );
  const unitCountsValid = Boolean(selectedProject) && Object.keys(unitCountErrors).length === 0;

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const continueStep = () => {
    setFormError("");
    if (step === 1 && !commercialRegister) return setFormError("اختر رقم السجل التجاري.");
    if (step === 2 && advertisingMethods.length === 0) return setFormError("اختر طريقة إعلان واحدة على الأقل.");
    if (step === 3 && (!surveyNumber || !selectedProject)) return setFormError("اختر رقم الرسم المساحي واسم المشروع.");
    if (step === 4 && !selectedProject) return setFormError("اختر المشروع أولاً لعرض أعداد وحداته المعتمدة.");
    if (step === 4 && !unitCountsValid) return;
    if (step === 5) {
      if (!file) return setFormError("أرفق نسخة الإعلانات التسويقية بصيغة PDF.");
      setReview(true);
      return;
    }
    setStep((current) => Math.min(5, current + 1));
  };

  const changeStep = (nextStep: number) => {
    if (review) setAccepted(false);
    setReview(false);
    setFormError("");
    setStep(Math.min(5, Math.max(1, nextStep)));
  };

  const updateMethod = (method: string, checked: boolean) => {
    setAdvertisingMethods((previous) =>
      checked ? [...previous, method] : previous.filter((item) => item !== method),
    );
    setFormError("");
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0];
    event.target.value = "";
    if (!nextFile) return;
    if (!(await isPdfFile(nextFile))) {
      setFileError("اختر ملف PDF صالحًا لا يتجاوز ١٠ ميجابايت.");
      return;
    }
    setFile(nextFile);
    setFileError("");
    setFormError("");
  };

  const submit = () => {
    if (!company || !selectedProject || !file || !accepted || !unitCountsValid) {
      setFormError("راجع بيانات الطلب وأقر بصحتها قبل الإرسال.");
      return;
    }
    onSubmit({
      commercialRegister: company.commercialRegister,
      organizationName: company.organizationName,
      advertisingMethods,
      surveyNumber: selectedProject.surveyNumber,
      projectId: selectedProject.id,
      projectName: selectedProject.projectName,
      projectPhase: selectedProject.phaseName,
      unitCounts: Object.fromEntries(unitLabels.map(({ key }) => [key, Number(unitCounts[key])])) as AdvertisingUnitCounts,
      marketingAttachmentName: file.name,
    }, file);
  };

  const selectValueClass = "ls-input";
  return (
    <div className="att-workspace advertising-permit-wizard" dir="rtl" data-testid="advertising-permit-wizard">
      <header className="att-page-head">
        <h1>{review ? "مراجعة الطلب" : "تقديم طلب تصريح"}</h1>
        <div className="att-service-banner">
          <span className="att-service-banner-icon" aria-hidden="true"><FileText size={20} /></span>
          <div className="att-service-banner-copy">
            <strong>{service.title}</strong>
          <span>الرسوم: {formatFeeBaisa(service.feeAmountBaisa)} · مدة البت: {service.processingDuration} · الصلاحية: 3 أشهر</span>
          </div>
        </div>
      </header>

      <ol className="att-stepper" aria-label="خطوات تقديم التصريح">
        {stepLabels.map((label, index) => {
          const number = index + 1;
          const state = review || number < step ? "done" : number === step ? "current" : "upcoming";
          return (
            <li key={label} className={`att-step is-${state}`} aria-current={number === step && !review ? "step" : undefined}>
              <span className="att-step-circle" aria-hidden="true">{state === "done" ? <Check size={12} strokeWidth={3} /> : number}</span>
              <span className="att-step-label">{label}</span>
            </li>
          );
        })}
      </ol>

      {!review && (
        <section className="att-panel advertising-step-panel" aria-labelledby="advertising-step-title">
          <div className="att-docs-head" style={{ marginTop: 0 }}>
            <div className="att-docs-title"><span className="att-progress-count">الخطوة {step} من 5</span><h2 id="advertising-step-title">{stepLabels[step - 1]}</h2></div>
          </div>

          {step === 1 && (
            <>
              <label className="ls-field-label" htmlFor="advertising-commercial-register">رقم السجل التجاري</label>
              <select
                id="advertising-commercial-register"
                className={selectValueClass}
                value={commercialRegister}
                onChange={(event) => {
                  setCommercialRegister(event.target.value);
                  setSurveyNumber("");
                  setProjectId("");
                   setUnitCounts(emptyUnitCounts);
                   setTouchedUnitCounts(new Set());
                  setFormError("");
                }}
                data-testid="select-advertising-commercial-register"
              >
                <option value="">اختر رقم السجل التجاري</option>
                {companyRecords.map((record) => (
                  <option value={record.commercialRegister} key={record.commercialRegister}>{record.commercialRegister}</option>
                ))}
              </select>
              <label className="ls-field-label" style={{ marginTop: 8 }} htmlFor="advertising-organization-name">اسم المؤسسة</label>
              <input
                id="advertising-organization-name"
                className={selectValueClass}
                value={company?.organizationName ?? ""}
                readOnly
                placeholder="يظهر اسم المؤسسة بعد اختيار السجل"
                data-testid="input-advertising-organization-name"
              />
            </>
          )}

          {step === 2 && (
            <div className="advertising-methods" role="group" aria-label="طرق الإعلان">
              {advertisingPermitMethods.map((method) => (
                <label className="advertising-method-option" key={method}>
                  <input
                    type="checkbox"
                    checked={advertisingMethods.includes(method)}
                    onChange={(event) => updateMethod(method, event.target.checked)}
                    data-testid={`checkbox-advertising-method-${advertisingPermitMethods.indexOf(method)}`}
                  />
                  <span>{method}</span>
                </label>
              ))}
            </div>
          )}

          {step === 3 && (
            <>
              <label className="ls-field-label" htmlFor="advertising-survey-number">رقم الرسم المساحي</label>
              <select
                id="advertising-survey-number"
                className={selectValueClass}
                value={surveyNumber}
                disabled={!commercialRegister}
                onChange={(event) => {
                  setSurveyNumber(event.target.value);
                  setProjectId("");
                  setUnitCounts(emptyUnitCounts);
                  setTouchedUnitCounts(new Set());
                  setFormError("");
                }}
                data-testid="select-advertising-survey-number"
              >
                <option value="">اختر رقم الرسم المساحي</option>
                {surveyNumbers.map((number) => <option value={number} key={number}>{number}</option>)}
              </select>
              <label className="ls-field-label" style={{ marginTop: 8 }} htmlFor="advertising-project">اسم المشروع</label>
              <select
                id="advertising-project"
                className={selectValueClass}
                value={projectId}
                disabled={!surveyNumber}
                onChange={(event) => {
                  setProjectId(event.target.value);
                  setUnitCounts(emptyUnitCounts);
                  setTouchedUnitCounts(new Set());
                  setFormError("");
                }}
                data-testid="select-advertising-project"
              >
                <option value="">اختر المشروع المرتبط بالرسم</option>
                {projectsForSurvey.map((project) => <option value={project.id} key={project.id}>{project.projectName}</option>)}
              </select>
              {commercialRegister && eligibleProjects.length === 0 && (
                <p className="att-empty-note">لا توجد مشاريع مستوفية للاعتماد وإباحة البناء وفتح حساب الضمان.</p>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <p className="att-format-note">يجب أن تطابق الأعداد الوحدات الواردة في ترخيص المشروع للمرحلة المحددة</p>
              <div className="advertising-unit-grid">
                {unitLabels.map(({ key, label }) => (
                  <label className="advertising-unit-field" key={key}>
                    <span>{label}</span>
                    <input
                      className="ls-input"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={selectedProject?.licensedUnitCounts[key] ?? 0}
                      step={1}
                      value={unitCounts[key]}
                      aria-label={label}
                      aria-invalid={touchedUnitCounts.has(key) && Boolean(unitCountErrors[key])}
                      aria-describedby={touchedUnitCounts.has(key) && unitCountErrors[key] ? `advertising-unit-error-${key}` : `advertising-unit-limit-${key}`}
                      onChange={(event) => {
                        const rawValue = event.target.value;
                        setUnitCounts((current) => ({ ...current, [key]: rawValue === "" ? "" : Number(rawValue) }));
                        setTouchedUnitCounts((current) => new Set(current).add(key));
                        setFormError("");
                      }}
                      onBlur={() => setTouchedUnitCounts((current) => new Set(current).add(key))}
                      onKeyDown={(event) => {
                        if (["-", "+", "e", "E", ".", ","].includes(event.key)) event.preventDefault();
                      }}
                      onPaste={(event) => {
                        if (!/^\d+$/.test(event.clipboardData.getData("text"))) event.preventDefault();
                      }}
                      data-testid={`input-advertising-units-${key}`}
                    />
                    <small id={`advertising-unit-limit-${key}`}>
                      العدد المعتمد في الترخيص: {selectedProject?.licensedUnitCounts[key] ?? 0}
                    </small>
                    {touchedUnitCounts.has(key) && unitCountErrors[key] && (
                      <small className="advertising-unit-error" id={`advertising-unit-error-${key}`} role="alert">
                        {unitCountErrors[key]}
                      </small>
                    )}
                  </label>
                ))}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div className="att-format-note">يجب أن يتضمن الملف جميع التصاميم الإعلانية المزمع نشرها. صيغة الملف: PDF فقط.</div>
              <div className={`att-row${file ? " is-ready" : ""}`} data-testid="row-advertising-marketing-attachment">
                <span className="att-row-icon" aria-hidden="true"><FileText size={20} /></span>
                <div className="att-row-body">
                  <div className="att-row-title">
                    <span>نسخة من الإعلانات التسويقية للمشروع</span>
                    <span className="att-req-star" aria-label="إلزامي">*</span>
                  </div>
                  {file && <div className="att-row-meta" dir="ltr">{file.name} · {(file.size / (1024 * 1024)).toFixed(2)} MB</div>}
                  {fileError && <div className="att-row-error" role="alert">{fileError}</div>}
                </div>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  style={{ display: "none" }}
                  id="advertising-marketing-pdf"
                  onChange={handleFile}
                  data-testid="input-advertising-marketing-pdf"
                />
                <div className="att-row-actions">
                  {!file ? (
                    <button type="button" className="att-upload-btn" onClick={() => document.getElementById("advertising-marketing-pdf")?.click()} data-testid="button-upload-advertising-pdf">
                      <FileText size={13} /><span>إرفاق PDF</span>
                    </button>
                  ) : (
                    <div className="advertising-file-actions">
                      {previewUrl && (
                        <a className="att-menu-item" href={previewUrl} target="_blank" rel="noreferrer" aria-label="معاينة نسخة الإعلانات التسويقية">
                          <Eye size={14} /><span>معاينة</span>
                        </a>
                      )}
                      <button type="button" className="att-menu-item" onClick={() => document.getElementById("advertising-marketing-pdf")?.click()} data-testid="button-replace-advertising-pdf">
                        <ChevronRight size={14} /><span>استبدال</span>
                      </button>
                      <button type="button" className="att-menu-item is-danger" onClick={() => { setFile(null); setFileError(""); setFormError(""); }} data-testid="button-remove-advertising-pdf">
                        <Trash2 size={14} /><span>حذف</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {formError && <p className="att-row-error" role="alert">{formError}</p>}
          {submitError && <p className="att-row-error" role="alert">{submitError}</p>}
          <div className={`att-footer-actions${step === 1 ? " is-single-action" : ""}`}>
            {step > 1 && (
              <button type="button" className="att-btn-draft" onClick={() => changeStep(step - 1)}>
                <ChevronRight size={15} aria-hidden="true" /><span>السابق</span>
              </button>
            )}
            <button
              type="button"
              className="att-btn-review"
              onClick={continueStep}
              disabled={isSubmitting || (step === 4 && !unitCountsValid)}
            >
              <span>{step === 5 ? "مراجعة الطلب" : "التالي"}</span><ChevronLeft size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {review && selectedProject && company && file && (
        <section className="att-panel advertising-review" data-testid="section-advertising-review">
          <div className="att-docs-head" style={{ marginTop: 0 }}><div className="att-docs-title"><Check size={16} /><h2>مراجعة بيانات الطلب</h2></div></div>
          <div className="advertising-review-section">
            <div className="advertising-review-heading"><strong>تفاصيل الشركة</strong><button type="button" onClick={() => changeStep(1)}>تعديل</button></div>
            <div className="advertising-review-grid">
              <span>رقم السجل التجاري</span><strong>{company.commercialRegister}</strong>
              <span>اسم المؤسسة</span><strong>{company.organizationName}</strong>
            </div>
          </div>
          <div className="advertising-review-section">
            <div className="advertising-review-heading"><strong>طريقة الإعلان</strong><button type="button" onClick={() => changeStep(2)}>تعديل</button></div>
            <p>{advertisingMethods.join("، ")}</p>
          </div>
          <div className="advertising-review-section">
            <div className="advertising-review-heading"><strong>تفاصيل المشروع والوحدات</strong><button type="button" onClick={() => changeStep(3)}>تعديل</button></div>
            <div className="advertising-review-grid">
              <span>رقم الرسم المساحي</span><strong>{selectedProject.surveyNumber}</strong>
              <span>اسم المشروع</span><strong>{selectedProject.projectName}</strong>
              <span>المرحلة</span><strong>{selectedProject.phaseName}</strong>
              {unitLabels.map(({ key, label }) => <Fragment key={key}><span>{label}</span><strong>{unitCounts[key]}</strong></Fragment>)}
            </div>
          </div>
          <div className="advertising-review-section">
            <div className="advertising-review-heading"><strong>المرفق الإلزامي</strong><button type="button" onClick={() => changeStep(5)}>تعديل</button></div>
            <p><strong>نسخة من الإعلانات التسويقية للمشروع</strong></p>
            <p>يجب أن يتضمن الملف جميع التصاميم الإعلانية المزمع نشرها.</p>
            <div className="advertising-review-file" dir="ltr">
              <span>{file.name}</span>
              {previewUrl && <a href={previewUrl} target="_blank" rel="noreferrer">معاينة PDF</a>}
            </div>
          </div>
          <div className="advertising-review-section advertising-permit-terms">
            <div className="advertising-review-grid">
              <span>الرسوم</span><strong>{formatFeeBaisa(service.feeAmountBaisa)}</strong>
              <span>مدة البت</span><strong>{service.processingDuration}</strong>
              <span>صلاحية التصريح</span><strong>3 أشهر</strong>
              <span>تقديم الطلب</span><strong>تصريح مستقل لكل مشروع</strong>
              <span>السداد</span><strong>قبل الاعتماد النهائي</strong>
            </div>
          </div>
          <label className="att-consent">
            <input type="checkbox" checked={accepted} onChange={(event) => { setAccepted(event.target.checked); setFormError(""); }} data-testid="checkbox-advertising-permit-consent" />
            <span>أقر بصحة بيانات الطلب والمرفق وأوافق على إرسال الطلب.</span>
          </label>
          {formError && <p className="att-row-error" role="alert">{formError}</p>}
          {submitError && <p className="att-row-error" role="alert">{submitError}</p>}
          <div className="att-footer-actions">
            <button type="button" className="att-btn-draft" onClick={() => { setAccepted(false); setReview(false); }}>
              <ChevronRight size={15} /><span>العودة للمرفقات</span>
            </button>
            <button type="button" className="att-btn-review" onClick={submit} disabled={!accepted || isSubmitting} data-testid="button-submit-advertising-permit">
              <span>{isSubmitting ? "جارٍ الإرسال..." : "إرسال الطلب"}</span><ChevronLeft size={16} />
            </button>
          </div>
        </section>
      )}

      <style>{`
        .advertising-permit-wizard.att-workspace{gap:7px;padding-bottom:8px}
        .advertising-permit-wizard .att-stepper{grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}
        .advertising-permit-wizard .att-stepper::before{right:10%;left:10%}
        .advertising-permit-wizard .att-step-label{max-width:64px;text-align:center;font-size:9px;line-height:1.3}
        .advertising-permit-wizard .att-page-head h1{margin-bottom:5px;font-size:16px}
        .advertising-permit-wizard .att-service-banner{gap:8px;padding:7px 9px;border-radius:10px}
        .advertising-permit-wizard .att-service-banner-icon{width:32px;height:32px;border-radius:8px}
        .advertising-permit-wizard .att-service-banner-copy strong{font-size:12px}
        .advertising-permit-wizard .att-service-banner-copy span{font-size:10px;line-height:1.5}
        .advertising-permit-wizard .att-stepper{margin:0 0 2px}
        .advertising-permit-wizard .att-panel{gap:8px;padding:10px}
        .advertising-permit-wizard .att-footer-actions{bottom:0;margin-inline:-10px;margin-bottom:-10px;padding:8px 10px calc(9px + env(safe-area-inset-bottom));box-shadow:0 -3px 10px rgba(19,42,70,.06)}
        .advertising-permit-wizard .att-footer-actions.is-single-action{grid-template-columns:1fr}
        .advertising-methods{display:grid;gap:7px}
        .advertising-method-option{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid #e3d8c2;border-radius:10px;background:#fffdf8;color:#233952;font-size:11px;cursor:pointer}
        .advertising-method-option input{width:17px;height:17px;margin:0;accent-color:#9a7734}
        .advertising-unit-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .advertising-unit-field{display:grid;align-content:start;gap:5px;min-width:0}
        .advertising-unit-field>span{color:#526176;font-size:10px;font-weight:600}
        .advertising-unit-field .ls-input{min-height:38px;padding:7px 9px;font-size:12px}
        .advertising-unit-field small{color:#778193;font-size:9px;line-height:1.4}
        .advertising-unit-field .advertising-unit-error{color:#a0443c}
        .advertising-unit-field .ls-input[aria-invalid="true"]{border-color:#b95248}
        .advertising-review-grid{display:grid;grid-template-columns:1fr auto;gap:8px 12px}
        .advertising-review-grid span{color:#778193;font-size:10px}
        .advertising-unit-field input{width:100%;min-width:0}
        .advertising-review-grid strong{color:#233952;font-size:10px;text-align:left}
        .advertising-file-actions{display:grid;gap:4px;justify-items:start}
        .advertising-file-actions .att-menu-item{display:inline-flex;align-items:center;gap:5px;border:0;background:transparent;color:#6b5833;font:inherit;font-size:9px;text-decoration:none;cursor:pointer}
        .advertising-file-actions .att-menu-item.is-danger{color:#99544b}
        .advertising-review-section{padding:12px 0;border-bottom:1px solid #e9e0cd}
        .advertising-review-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;color:#233952;font-size:11px}
        .advertising-review-heading button{border:0;background:transparent;color:#866b37;font:inherit;font-size:9px;text-decoration:underline;cursor:pointer}
        .advertising-review-section p{margin:4px 0;color:#526176;font-size:10px;line-height:1.7}
        .advertising-review-file{display:flex;justify-content:space-between;gap:10px;padding:9px;border-radius:8px;background:#f7f1e5;font-size:9px}
        .advertising-review-file span{overflow-wrap:anywhere}
        .advertising-review-file a{color:#866b37;white-space:nowrap}
        .advertising-permit-terms{margin-top:6px;padding:11px;border-radius:10px;background:#f7f1e5}
        @media(max-width:360px){.advertising-permit-wizard .att-step-label{font-size:8px}.advertising-unit-grid{gap:8px}}
      `}</style>
    </div>
  );
}
