import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, Eye, FileText, Trash2 } from "lucide-react";
import type { LicenseService } from "@workspace/api-client-react";
import { formatFeeBaisa } from "@/lib/tatwir";
import {
  localDisplayLocations,
  localDisplayMethods,
  type LocalDisplayApplicationDetails,
  type LocalDisplayPhase,
  type LocalDisplayProject,
} from "@/lib/local-display-data";

type Props = {
  service: LicenseService;
  projects: LocalDisplayProject[];
  initialDetails?: LocalDisplayApplicationDetails;
  onSubmit: (details: LocalDisplayApplicationDetails, file: File) => void;
  isResubmission?: boolean;
};

const steps = [
  "طريقة الإعلان",
  "تفاصيل الشركة المنظمة للمعرض",
  "تفاصيل المشروع",
  "عدد الوحدات العقارية المعروضة",
  "تفاصيل إضافية",
  "المرفقات",
];
const stepLabels = ["طريقة الإعلان", "الشركة المنظمة", "المشروع", "عدد الوحدات", "تفاصيل إضافية", "المرفقات"];

async function isValidPdf(file: File) {
  if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== "application/pdf")) return false;
  if (file.size === 0 || file.size > 10 * 1024 * 1024) return false;
  const header = new TextDecoder().decode(await file.slice(0, 1024).arrayBuffer());
  return header.includes("%PDF-");
}

function displayedDate(value: string) {
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString("ar-OM", { year: "numeric", month: "long", day: "numeric" });
}

export function LocalDisplayWizard({
  service,
  projects,
  initialDetails,
  onSubmit,
  isResubmission = false,
}: Props) {
  const [step, setStep] = useState(1);
  const [review, setReview] = useState(false);
  const [advertisingMethod, setAdvertisingMethod] = useState<LocalDisplayApplicationDetails["advertisingMethod"] | "">(
    initialDetails?.advertisingMethod ?? "",
  );
  const [organizerName, setOrganizerName] = useState(initialDetails?.organizerName ?? "");
  const [organizerCommercialRegister, setOrganizerCommercialRegister] = useState(initialDetails?.organizerCommercialRegister ?? "");
  const [chamberMembershipNumber, setChamberMembershipNumber] = useState(initialDetails?.chamberMembershipNumber ?? "");
  const [organizerGovernorate, setOrganizerGovernorate] = useState(initialDetails?.organizerGovernorate ?? "");
  const [organizerWilayat, setOrganizerWilayat] = useState(initialDetails?.organizerWilayat ?? "");
  const [organizerVillage, setOrganizerVillage] = useState(initialDetails?.organizerVillage ?? "");
  const [projectId, setProjectId] = useState(initialDetails?.projectId ?? "");
  const [phaseId, setPhaseId] = useState(initialDetails?.phaseId ?? "");
  const [selectedUnitIds, setSelectedUnitIds] = useState<Set<string>>(
    () => new Set(initialDetails?.selectedUnits.map((unit) => unit.id) ?? []),
  );
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");

  const organizerWilayats = localDisplayLocations.find((item) => item.governorate === organizerGovernorate)?.wilayats ?? [];
  const organizerVillages = organizerWilayats.find((item) => item.wilayat === organizerWilayat)?.villages ?? [];
  const project = projects.find((item) => item.id === projectId);
  const phase = project?.phases.find((item) => item.id === phaseId);
  const selectedUnits = useMemo(
    () => phase?.units.filter((unit) => selectedUnitIds.has(unit.id)) ?? [],
    [phase, selectedUnitIds],
  );
  const organizerComplete = Boolean(
    organizerName.trim()
    && organizerCommercialRegister.trim()
    && chamberMembershipNumber.trim()
    && organizerGovernorate
    && organizerWilayat
    && organizerVillage,
  );

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const changeStep = (next: number) => {
    setReview(false);
    setFormError("");
    setStep(Math.max(1, Math.min(6, next)));
  };

  const continueStep = () => {
    setFormError("");
    if (step === 1 && !advertisingMethod) return setFormError("اختر طريقة عرض واحدة.");
    if (step === 2 && !organizerComplete) return setFormError("أكمل بيانات الشركة المنظمة وموقع المعرض.");
    if (step === 3 && (!project || !phase)) return setFormError("اختر المشروع والمرحلة.");
    if (step === 4 && selectedUnits.length === 0) return setFormError("اختر وحدة عقارية واحدة على الأقل.");
    if (step === 5 && !phase) return setFormError("اختر المشروع والمرحلة أولاً.");
    if (step === 6) {
      if (!file) return setFormError("أرفق نسخة الإعلانات التسويقية بصيغة PDF.");
      setReview(true);
      return;
    }
    setStep((current) => Math.min(6, current + 1));
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0];
    event.target.value = "";
    if (!nextFile) return;
    if (!(await isValidPdf(nextFile))) {
      setFileError("ارفع نسخة الإعلانات التسويقية بصيغة PDF صالحة لا تتجاوز 10 MB.");
      return;
    }
    setFile(nextFile);
    setFileError("");
    setFormError("");
  };

  const submit = () => {
    if (!advertisingMethod || !organizerComplete || !project || !phase || selectedUnits.length === 0 || !file) {
      setFormError("أكمل بيانات الطلب وأرفق ملف الإعلانات قبل الإرسال.");
      return;
    }
    onSubmit({
      advertisingMethod,
      organizerName: organizerName.trim(),
      organizerCommercialRegister: organizerCommercialRegister.trim(),
      chamberMembershipNumber: chamberMembershipNumber.trim(),
      organizerGovernorate,
      organizerWilayat,
      organizerVillage,
      projectId: project.id,
      projectName: project.projectName,
      phaseId: phase.id,
      phaseName: phase.phaseName,
      plotNumber: phase.plotNumber,
      projectGovernorate: phase.governorate,
      projectWilayat: phase.wilayat,
      projectVillage: phase.village,
      projectLicenseNumber: phase.projectLicenseNumber,
      selectedUnits,
      escrowAccountNumber: phase.escrowAccountNumber,
      bankName: phase.bankName,
      developerName: phase.developerName,
      developerCommercialRegister: phase.developerCommercialRegister,
      practiceLicenseNumber: phase.practiceLicenseNumber,
      practiceLicenseExpiresAt: phase.practiceLicenseExpiresAt,
      marketingAttachmentName: file.name,
    }, file);
  };

  const readonlyRows = (selectedPhase: LocalDisplayPhase) => [
    ["رقم حساب الضمان", selectedPhase.escrowAccountNumber],
    ["اسم البنك", selectedPhase.bankName],
    ["اسم المطور", selectedPhase.developerName],
    ["رقم السجل التجاري للمطور", selectedPhase.developerCommercialRegister],
    ["رقم ترخيص ممارسة التطوير العقاري", selectedPhase.practiceLicenseNumber],
    ["تاريخ انتهاء الترخيص", displayedDate(selectedPhase.practiceLicenseExpiresAt)],
  ];

  return (
    <div className="att-workspace local-display-wizard" dir="rtl" data-testid="local-display-wizard">
      <header className="att-page-head">
        <h1>{review ? "مراجعة الطلب" : "تقديم طلب تصريح"}</h1>
        <div className="att-service-banner">
          <span className="att-service-banner-icon" aria-hidden="true"><FileText size={19} /></span>
          <div className="att-service-banner-copy">
            <strong>{service.title}</strong>
            <span>500 ر.ع · مدة البت: يومان · صلاحية التصريح: 3 أشهر</span>
          </div>
        </div>
      </header>

      {!review && (
        <ol className="att-stepper" aria-label="مراحل تقديم طلب تصريح العرض">
          {stepLabels.map((label, index) => {
            const number = index + 1;
            const state = number < step ? "done" : number === step ? "current" : "upcoming";
            return (
              <li key={label} className={`att-step is-${state}`} aria-current={number === step ? "step" : undefined}>
                <span className="att-step-circle" aria-hidden="true">{state === "done" ? <Check size={11} strokeWidth={3} /> : number}</span>
                <span className="att-step-label">{label}</span>
              </li>
            );
          })}
        </ol>
      )}

      {!review && (
        <section className="att-panel local-display-step-panel" aria-labelledby="local-display-step-title">
          <div className="att-docs-head" style={{ marginTop: 0 }}>
            <div className="att-docs-title">
              <span className="att-progress-count">المرحلة {step} من 6</span>
              <h2 id="local-display-step-title">{steps[step - 1]}</h2>
            </div>
          </div>

          {step === 1 && (
            <div className="local-display-radio-list" role="radiogroup" aria-label="طريقة الإعلان">
              {localDisplayMethods.map((method) => (
                <label className="local-display-choice" key={method}>
                  <input
                    type="radio"
                    name="local-display-method"
                    value={method}
                    checked={advertisingMethod === method}
                    onChange={() => { setAdvertisingMethod(method); setFormError(""); }}
                    data-testid={`radio-local-display-method-${method === "أكشاك" ? "kiosk" : "events"}`}
                  />
                  <span>{method}</span>
                </label>
              ))}
            </div>
          )}

          {step === 2 && (
            <>
              <label className="ls-field-label" htmlFor="local-display-organizer-name">اسم الشركة المنظمة</label>
              <input id="local-display-organizer-name" className="ls-input" value={organizerName} onChange={(event) => setOrganizerName(event.target.value)} data-testid="input-local-display-organizer-name" />
              <label className="ls-field-label" htmlFor="local-display-organizer-register">رقم السجل التجاري</label>
              <input id="local-display-organizer-register" className="ls-input" value={organizerCommercialRegister} onChange={(event) => setOrganizerCommercialRegister(event.target.value)} data-testid="input-local-display-organizer-register" />
              <label className="ls-field-label" htmlFor="local-display-chamber-number">رقم شهادة الانتساب بغرفة تجارة وصناعة عمان</label>
              <input id="local-display-chamber-number" className="ls-input" value={chamberMembershipNumber} onChange={(event) => setChamberMembershipNumber(event.target.value)} data-testid="input-local-display-chamber-number" />
              <div className="local-display-location-grid">
                <label className="ls-field-label">
                  محافظة المعرض
                  <select className="ls-input" value={organizerGovernorate} onChange={(event) => { setOrganizerGovernorate(event.target.value); setOrganizerWilayat(""); setOrganizerVillage(""); }}>
                    <option value="">اختر المحافظة</option>
                    {localDisplayLocations.map((item) => <option key={item.governorate} value={item.governorate}>{item.governorate}</option>)}
                  </select>
                </label>
                <label className="ls-field-label">
                  الولاية
                  <select className="ls-input" value={organizerWilayat} disabled={!organizerGovernorate} onChange={(event) => { setOrganizerWilayat(event.target.value); setOrganizerVillage(""); }}>
                    <option value="">اختر الولاية</option>
                    {organizerWilayats.map((item) => <option key={item.wilayat} value={item.wilayat}>{item.wilayat}</option>)}
                  </select>
                </label>
                <label className="ls-field-label">
                  القرية
                  <select className="ls-input" value={organizerVillage} disabled={!organizerWilayat} onChange={(event) => setOrganizerVillage(event.target.value)}>
                    <option value="">اختر القرية</option>
                    {organizerVillages.map((village) => <option key={village} value={village}>{village}</option>)}
                  </select>
                </label>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <label className="ls-field-label" htmlFor="local-display-project">اسم المشروع</label>
              <select
                id="local-display-project"
                className="ls-input"
                value={projectId}
                onChange={(event) => { setProjectId(event.target.value); setPhaseId(""); setSelectedUnitIds(new Set()); setFormError(""); }}
                data-testid="select-local-display-project"
              >
                <option value="">اختر مشروعًا مسجلًا ومصرحًا لك بالوصول إليه</option>
                {projects.map((item) => <option key={item.id} value={item.id}>{item.projectName}</option>)}
              </select>
              {project && (
                <>
                  <label className="ls-field-label" htmlFor="local-display-phase">المرحلة</label>
                  <select
                    id="local-display-phase"
                    className="ls-input"
                    value={phaseId}
                    onChange={(event) => { setPhaseId(event.target.value); setSelectedUnitIds(new Set()); setFormError(""); }}
                    data-testid="select-local-display-phase"
                  >
                    <option value="">اختر المرحلة</option>
                  {project.phases.filter((item) => item.escrowAccountStatus === "open" && item.projectLicenseNumber.trim()).map((item) => (
                      <option key={item.id} value={item.id}>{item.phaseName}</option>
                    ))}
                  </select>
                </>
              )}
              {phase && (
                <div className="local-display-project-fields" aria-label="البيانات المسجلة للمشروع والمرحلة">
                  {[
                    ["رقم القطعة", phase.plotNumber],
                    ["المحافظة", phase.governorate],
                    ["الولاية", phase.wilayat],
                    ["القرية", phase.village],
                    ["رقم ترخيص مشروع تطوير عقاري", phase.projectLicenseNumber],
                  ].map(([label, value]) => (
                    <label className="local-display-project-field" key={label}>
                      <span>{label}</span>
                      <input className="ls-input" value={value} readOnly aria-readonly="true" />
                    </label>
                  ))}
                </div>
              )}
              {projects.length === 0 && <p className="att-empty-note">لا توجد مشاريع مؤهلة متاحة لهذا الحساب التجريبي.</p>}
            </>
          )}

          {step === 4 && (
            <>
              <p className="att-format-note">اختر الوحدات المرتبطة بالمشروع والمرحلة. العدد يتحدث تلقائيًا.</p>
              {phase && phase.units.length > 0 ? (
                <div className="local-display-unit-list" role="group" aria-label="الوحدات العقارية">
                  {phase.units.map((unit) => (
                    <LocalDisplayUnitRow
                      key={unit.id}
                      unit={unit}
                      projectName={project?.projectName ?? ""}
                      phase={phase}
                      checked={selectedUnitIds.has(unit.id)}
                      onCheckedChange={(checked) => {
                        setSelectedUnitIds((current) => {
                          const next = new Set(current);
                          if (checked) next.add(unit.id);
                          else next.delete(unit.id);
                          return next;
                        });
                        setFormError("");
                      }}
                    />
                  ))}
                </div>
              ) : (
                <p className="att-empty-note">لا توجد وحدات مسجلة لهذه المرحلة.</p>
              )}
              <div className="local-display-unit-count" aria-live="polite">
                <span>العدد النهائي للوحدات المختارة</span>
                <strong data-testid="text-local-display-unit-count">{selectedUnits.length} وحدة</strong>
              </div>
            </>
          )}

          {step === 5 && phase && (
            <div className="local-display-readonly-grid">
              {readonlyRows(phase).map(([label, value]) => <div className="local-display-readonly-row" key={label}><span>{label}</span><strong>{value || "غير متوفر"}</strong></div>)}
            </div>
          )}

          {step === 5 && !phase && <p className="att-empty-note">اختر المشروع والمرحلة أولاً.</p>}

          {step === 6 && (
            <>
              <p className="att-format-note">نسخة من الإعلانات التسويقية للمشروع — ملف PDF واحد فقط.</p>
              <div className={`att-row${file ? " is-ready" : ""}`} data-testid="row-local-display-marketing-pdf">
                <span className="att-row-icon" aria-hidden="true"><FileText size={20} /></span>
                <div className="att-row-body">
                  <div className="att-row-title"><span>نسخة من الإعلانات التسويقية للمشروع</span><span className="att-req-star" aria-label="إلزامي">*</span></div>
                  {file && <div className="att-row-meta" dir="ltr">{file.name} · {(file.size / (1024 * 1024)).toFixed(2)} MB</div>}
                  {fileError && <div className="att-row-error" role="alert">{fileError}</div>}
                </div>
                <input id="local-display-marketing-pdf" type="file" accept=".pdf,application/pdf" hidden onChange={handleFile} data-testid="input-local-display-marketing-pdf" />
                <div className="att-row-actions">
                  {!file ? (
                    <button type="button" className="att-upload-btn" onClick={() => document.getElementById("local-display-marketing-pdf")?.click()}>
                      <FileText size={13} /><span>إرفاق PDF</span>
                    </button>
                  ) : (
                    <div className="local-display-file-actions">
                      {previewUrl && <a className="att-menu-item" href={previewUrl} target="_blank" rel="noreferrer"><Eye size={14} /><span>معاينة</span></a>}
                      <button type="button" className="att-menu-item" onClick={() => document.getElementById("local-display-marketing-pdf")?.click()}><ChevronRight size={14} /><span>استبدال</span></button>
                      <button type="button" className="att-menu-item is-danger" onClick={() => { setFile(null); setFileError(""); setFormError(""); }}><Trash2 size={14} /><span>حذف</span></button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {formError && <p className="att-row-error" role="alert">{formError}</p>}
          <div className={`att-footer-actions${step === 1 ? " is-single-action" : ""}`}>
            {step > 1 && <button type="button" className="att-btn-draft" onClick={() => changeStep(step - 1)}><ChevronRight size={15} /><span>السابق</span></button>}
            <button type="button" className="att-btn-review" onClick={continueStep} data-testid={`button-local-display-next-${step}`}>
              <span>{step === 6 ? "مراجعة الطلب" : "التالي"}</span><ChevronLeft size={15} />
            </button>
          </div>
        </section>
      )}

      {review && project && phase && file && (
        <section className="att-panel local-display-review" data-testid="section-local-display-review">
          <div className="att-docs-head" style={{ marginTop: 0 }}><div className="att-docs-title"><Check size={16} /><h2>مراجعة الطلب</h2></div></div>
          <ReviewSection title="طريقة الإعلان" step={1} onEdit={changeStep}><p>{advertisingMethod}</p></ReviewSection>
          <ReviewSection title="تفاصيل الشركة المنظمة للمعرض" step={2} onEdit={changeStep}>
            <div className="local-display-readonly-grid">
              <span>اسم الشركة المنظمة</span><strong>{organizerName}</strong>
              <span>رقم السجل التجاري</span><strong>{organizerCommercialRegister}</strong>
              <span>رقم شهادة الانتساب</span><strong>{chamberMembershipNumber}</strong>
              <span>محافظة المعرض</span><strong>{organizerGovernorate}</strong>
              <span>الولاية</span><strong>{organizerWilayat}</strong>
              <span>القرية</span><strong>{organizerVillage}</strong>
            </div>
          </ReviewSection>
          <ReviewSection title="تفاصيل المشروع" step={3} onEdit={changeStep}>
            <div className="local-display-readonly-grid">
              <span>اسم المشروع</span><strong>{project.projectName}</strong>
              <span>المرحلة</span><strong>{phase.phaseName}</strong>
              <span>رقم القطعة</span><strong>{phase.plotNumber}</strong>
              <span>الموقع</span><strong>{phase.governorate}، {phase.wilayat}، {phase.village}</strong>
              <span>رقم الترخيص</span><strong>{phase.projectLicenseNumber}</strong>
            </div>
          </ReviewSection>
          <ReviewSection title="الوحدات العقارية المعروضة" step={4} onEdit={changeStep}>
            <p>{selectedUnits.map((unit) => unit.label).join("، ")}</p>
            <strong>العدد الإجمالي: {selectedUnits.length}</strong>
          </ReviewSection>
          <ReviewSection title="تفاصيل إضافية" step={5} onEdit={changeStep}>
            <div className="local-display-readonly-grid">{readonlyRows(phase).map(([label, value]) => <div className="local-display-readonly-row" key={label}><span>{label}</span><strong>{value || "غير متوفر"}</strong></div>)}</div>
          </ReviewSection>
          <ReviewSection title="المرفق" step={6} onEdit={changeStep}>
            <div className="local-display-review-file" dir="ltr"><span>{file.name}</span>{previewUrl && <a href={previewUrl} target="_blank" rel="noreferrer">معاينة PDF</a>}</div>
          </ReviewSection>
          <div className="local-display-fee-summary">
            <span>رسوم التصريح</span><strong>{formatFeeBaisa(service.feeAmountBaisa)}</strong>
            <span>إجمالي المبلغ</span><strong>{formatFeeBaisa(service.feeAmountBaisa)}</strong>
            <span>مدة البت</span><strong>يومان</strong>
            <span>صلاحية التصريح</span><strong>3 أشهر · لكل مشروع تصريح مستقل</strong>
          </div>
          {formError && <p className="att-row-error" role="alert">{formError}</p>}
          <div className="att-footer-actions">
            <button type="button" className="att-btn-draft" onClick={() => changeStep(6)}><ChevronRight size={15} /><span>العودة للمرفقات</span></button>
            <button type="button" className="att-btn-review" onClick={submit} data-testid="button-local-display-submit">
              <span>{isResubmission ? "إعادة إرسال الطلب" : "إرسال الطلب والدفع"}</span><ChevronLeft size={15} />
            </button>
          </div>
        </section>
      )}

      <style>{`
        .local-display-wizard.att-workspace{gap:8px;padding-bottom:28px}
        .local-display-wizard .att-page-head h1{margin-bottom:5px;font-size:16px}
        .local-display-wizard .att-service-banner{gap:8px;padding:7px 9px}
        .local-display-wizard .att-service-banner-icon{width:32px;height:32px}
        .local-display-wizard .att-service-banner-copy strong{font-size:12px}
        .local-display-wizard .att-service-banner-copy span{font-size:10px;line-height:1.45}
        .local-display-wizard .att-stepper{grid-template-columns:repeat(6,minmax(0,1fr));gap:1px;margin:0}
        .local-display-wizard .att-stepper::before{right:8%;left:8%}
        .local-display-wizard .att-step-circle{width:22px;height:22px;font-size:10px}
        .local-display-wizard .att-step-label{max-width:55px;font-size:8px;line-height:1.2}
        .local-display-wizard .att-panel{gap:9px;padding:10px}
        .local-display-wizard .att-footer-actions{position:static;inset:auto;z-index:auto;margin-inline:0;margin-bottom:0;padding:8px 0 0;box-shadow:none}
        .local-display-wizard .att-footer-actions.is-single-action{grid-template-columns:1fr}
        .local-display-radio-list{display:grid;gap:8px}
        .local-display-choice{display:flex;align-items:center;gap:10px;min-height:44px;padding:10px;border:1px solid #e3d8c2;border-radius:10px;background:#fffdf8;font-size:12px}
        .local-display-choice input,.local-display-unit input{width:17px;height:17px;margin:0;accent-color:#9a7734}
        .local-display-location-grid{display:grid;gap:8px}
        .local-display-location-grid .ls-field-label{display:grid;gap:5px}
        .local-display-readonly-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:7px 10px;padding:9px 0}
        .local-display-readonly-grid span{color:#778193;font-size:10px}
        .local-display-readonly-grid strong{min-width:0;color:#233952;font-size:10px;text-align:left;overflow-wrap:anywhere}
        .local-display-readonly-row{display:contents}
        .local-display-project-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 10px;margin-top:5px}
        .local-display-project-field{display:grid;gap:5px;min-width:0;color:#778193;font-size:10px}
        .local-display-project-field input{min-width:0;margin:0;padding:8px 9px;color:#233952;background:#f7f3eb;text-align:right;opacity:1}
        .local-display-unit-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px 12px}
        .local-display-unit-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 7px;min-width:0}
        .local-display-unit{display:flex;align-items:center;gap:7px;min-height:36px;min-width:0;color:#233952;font-size:11px}
        .local-display-unit-detail-button{border:0;background:transparent;color:#866b37;font:inherit;font-size:9px;text-decoration:underline;cursor:pointer;white-space:nowrap}
        .local-display-unit-detail{grid-column:1/-1;display:grid;gap:5px;padding:7px 8px;border:1px solid #e9e0cd;border-radius:8px;background:#fffdf8;color:#526176;font-size:9px;line-height:1.5}
        .local-display-unit-detail div{display:flex;justify-content:space-between;gap:8px}
        .local-display-unit-detail strong{color:#233952;text-align:left}
        .local-display-unit-count{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-top:1px solid #e9e0cd;color:#526176;font-size:11px}
        .local-display-unit-count strong{color:#132a46;font-size:14px}
        .local-display-file-actions{display:grid;gap:4px;justify-items:start}
        .local-display-file-actions .att-menu-item{display:inline-flex;align-items:center;gap:5px;border:0;background:transparent;color:#6b5833;font:inherit;font-size:9px;text-decoration:none;cursor:pointer}
        .local-display-file-actions .att-menu-item.is-danger{color:#99544b}
        .local-display-review-section{padding:10px 0;border-bottom:1px solid #e9e0cd}
        .local-display-review-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;color:#233952;font-size:11px}
        .local-display-review-heading button{border:0;background:transparent;color:#866b37;font:inherit;font-size:9px;text-decoration:underline;cursor:pointer}
        .local-display-review-section p{margin:4px 0;color:#526176;font-size:10px;line-height:1.7}
        .local-display-review-file{display:flex;justify-content:space-between;gap:8px;padding:8px;background:#f7f1e5;border-radius:8px;font-size:9px}
        .local-display-review-file span{overflow-wrap:anywhere}
        .local-display-review-file a{color:#866b37;white-space:nowrap}
        .local-display-fee-summary{display:grid;grid-template-columns:1fr auto;gap:8px;padding:10px;border-radius:9px;background:#f7f1e5;color:#526176;font-size:11px}
        .local-display-fee-summary strong{color:#233952}
        @media(max-width:360px){.local-display-wizard .att-step-label{font-size:7px}.local-display-unit-list{gap:2px 8px}}
      `}</style>
    </div>
  );
}

function LocalDisplayUnitRow({
  unit,
  projectName,
  phase,
  checked,
  onCheckedChange,
}: {
  unit: { id: string; label: string };
  projectName: string;
  phase: LocalDisplayPhase;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  return (
    <div className="local-display-unit-row">
      <label className="local-display-unit">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onCheckedChange(event.target.checked)}
          data-testid={`checkbox-local-display-unit-${unit.id}`}
        />
        <span>{unit.label}</span>
      </label>
      <button
        type="button"
        className="local-display-unit-detail-button"
        aria-expanded={detailsOpen}
        aria-label={`عرض تفاصيل ${unit.label}`}
        onClick={() => setDetailsOpen((open) => !open)}
      >
        {detailsOpen ? "إخفاء التفاصيل" : "عرض التفاصيل"}
      </button>
      {detailsOpen && (
        <div className="local-display-unit-detail">
          <div><span>رقم الوحدة</span><strong>{unit.label}</strong></div>
          <div><span>المشروع</span><strong>{projectName}</strong></div>
          <div><span>المرحلة</span><strong>{phase.phaseName}</strong></div>
          <div><span>رقم القطعة</span><strong>{phase.plotNumber}</strong></div>
          <div><span>الموقع</span><strong>{phase.governorate}، {phase.wilayat}، {phase.village}</strong></div>
        </div>
      )}
    </div>
  );
}

function ReviewSection({
  title,
  step,
  onEdit,
  children,
}: {
  title: string;
  step: number;
  onEdit: (step: number) => void;
  children: ReactNode;
}) {
  return (
    <section className="local-display-review-section">
      <div className="local-display-review-heading">
        <strong>{title}</strong>
        <button type="button" onClick={() => onEdit(step)}>تعديل</button>
      </div>
      {children}
    </section>
  );
}
