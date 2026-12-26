import { useState, type ChangeEvent, type FormEvent } from "react";
import { Building2, CalendarDays, Check, FileImage, FileText, Layers3, MapPinned, Plus, Upload } from "lucide-react";
import type {
  CompanyAsset,
  CompanyProject,
  CompanyProjectInput,
  ProjectMarketingFile,
} from "@/lib/developer-prototype-store";
import "./company-projects-manager.css";

type Props = {
  assets: CompanyAsset[];
  projects: CompanyProject[];
  onCreateProject: (input: CompanyProjectInput) => void;
};

type ProjectForm = Omit<CompanyProjectInput, "marketingFiles"> & {
  marketingFiles: ProjectMarketingFile[];
  customProjectType: string;
};
const freshForm = (): ProjectForm => ({
  name: "",
  projectType: "",
  customProjectType: "",
  assetId: "",
  totalPhases: 1,
  currentPhaseNumber: 1,
  phaseUnitsCount: 1,
  description: "",
  startDate: "",
  endDate: "",
  marketingFiles: [],
});

const formatFileSize = (size: number) => size < 1024 * 1024
  ? `${Math.max(1, Math.round(size / 1024))} ك.ب`
  : `${(size / (1024 * 1024)).toFixed(1)} م.ب`;

export function CompanyProjectsManager({ assets, projects, onCreateProject }: Props) {
  const [form, setForm] = useState<ProjectForm>(freshForm);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);
  const hasAsset = assets.length > 0;
  const phaseBoundsValid = form.totalPhases >= 1
    && form.currentPhaseNumber >= 1
    && form.currentPhaseNumber <= form.totalPhases
    && form.phaseUnitsCount >= 1;
  const datesValid = !form.startDate || !form.endDate || form.endDate >= form.startDate;
  const hasRequiredMarketing = (["photo", "area", "brochure"] as const).every((category) =>
    form.marketingFiles.some((file) => file.category === category),
  );
  const projectType = form.projectType === "أخرى" ? form.customProjectType.trim() : form.projectType;
  const valid = Boolean(
    hasAsset && form.assetId && form.name.trim() && projectType
    && phaseBoundsValid && form.startDate && form.endDate && datesValid && form.description.trim()
    && hasRequiredMarketing,
  );

  function update<K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
    setCreated(false);
  }

  function addFiles(category: ProjectMarketingFile["category"], files: FileList | null) {
    if (!files?.length) return;
    const selectedFiles = Array.from(files);
    const acceptedFiles = selectedFiles.filter((file) => {
      const isImage = file.type.startsWith("image/");
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      return file.size > 0
        && file.size <= 10 * 1024 * 1024
        && (category === "photo" ? isImage : category === "area" ? isImage || isPdf : isPdf);
    });
    if (acceptedFiles.length !== selectedFiles.length) {
      setError("الصور تقبل ملفات الصور، والمخططات صور أو PDF، والكتيب PDF حتى 10 ميجابايت.");
    } else {
      setError("");
    }
    if (!acceptedFiles.length) return;
    const selected = acceptedFiles.map((file) => ({
      category,
      name: file.name,
      type: file.type,
      size: file.size,
    }));
    setForm((current) => ({
      ...current,
      marketingFiles: category === "brochure"
        ? [...current.marketingFiles.filter((file) => file.category !== "brochure"), ...selected.slice(0, 1)]
        : [...current.marketingFiles, ...selected],
    }));
  }

  function removeFile(index: number) {
    setForm((current) => ({ ...current, marketingFiles: current.marketingFiles.filter((_, i) => i !== index) }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!hasAsset) {
      setError("أضف أصلاً عقارياً قبل إنشاء المشروع.");
      return;
    }
    if (!valid) {
      setError("أكمل البيانات والمحتوى التسويقي المطلوب، وتأكد من صحة المراحل والجدول الزمني.");
      return;
    }
    try {
      const { customProjectType, ...projectFields } = form;
      void customProjectType;
      onCreateProject({ ...projectFields, projectType, marketingFiles: [...form.marketingFiles] });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذّرت إضافة المشروع.");
      return;
    }
    setForm(freshForm());
    setFormOpen(false);
    setCreated(true);
  }

  function renderUpload(category: ProjectMarketingFile["category"], label: string, multiple: boolean, accept: string) {
    const id = `project-${category}-files`;
    const count = form.marketingFiles.filter((file) => file.category === category).length;
    return (
      <div className="pm-upload-wrap" data-testid={`upload-group-${category}`}>
        <input
          id={id}
          className="pm-file-input"
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            addFiles(category, event.currentTarget.files);
            event.currentTarget.value = "";
          }}
          data-testid={`input-project-${category}-files`}
        />
        <label htmlFor={id} className="pm-upload-control">
          <span className="pm-upload-icon" aria-hidden="true">{category === "brochure" ? <FileText size={17} /> : <FileImage size={17} />}</span>
          <span className="pm-upload-copy"><strong>{label}</strong><small>{category === "brochure" ? "ملف واحد" : "يمكن اختيار أكثر من ملف"}</small></span>
          <span className="pm-upload-action"><Upload size={14} aria-hidden="true" /> إضافة</span>
        </label>
        <span className="pm-upload-count" data-testid={`text-project-${category}-count`}>{count ? `${count} ملف` : "لم تُضف ملفات"}</span>
      </div>
    );
  }

  const assetById = new Map(assets.map((asset) => [asset.id, asset]));

  return (
    <section className="company-projects-manager" dir="rtl" lang="ar" aria-labelledby="project-manager-title" data-testid="manager-company-projects">
      <header className="pm-head">
        <span className="pm-kicker">ملف المؤسسة <span aria-hidden="true">/</span> المشاريع</span>
        <div className="pm-title-row">
          <span className="pm-title-icon" aria-hidden="true"><Layers3 size={19} /></span>
          <div><h2 id="project-manager-title">مشاريع المؤسسة</h2><p>اختر أصلاً مسجلاً، ثم أضف تفاصيل المشروع ومحتواه.</p></div>
          <span className="pm-count" data-testid="text-project-count">{projects.length} مشروع</span>
        </div>
      </header>

      {!hasAsset && (
        <div className="pm-prerequisite" role="note" data-testid="notice-project-needs-asset">
          <MapPinned size={18} aria-hidden="true" />
          <span><strong>ابدأ بإضافة الأصل</strong><small>يلزم وجود أصل مسجل لدى المؤسسة قبل إنشاء مشروع جديد.</small></span>
        </div>
      )}
      {created && <div className="pm-created" role="status" data-testid="status-project-created"><Check size={16} /> تمت إضافة المشروع إلى قائمة المؤسسة.</div>}

      <section className="pm-project-list" aria-label="المشاريع المسجلة" data-testid="list-company-projects">
        {projects.length ? projects.map((project) => {
          const asset = assetById.get(project.assetId);
          return (
            <article key={project.id} className="pm-project-card" data-testid={`card-company-project-${project.id}`}>
              <div className="pm-project-card-top">
                <span className="pm-project-mark" aria-hidden="true"><Building2 size={17} /></span>
                <div className="pm-project-titles">
                  <h3 data-testid={`text-project-name-${project.id}`}>{project.name}</h3>
                  <span>{project.projectType}</span>
                </div>
                <span className="pm-phase-badge">{project.totalPhases} {project.totalPhases === 1 ? "مرحلة" : "مراحل"}</span>
              </div>
              <div className="pm-project-info">
                <span><small>الأصل المرتبط</small><b>{asset?.assetName ?? "الأصل غير متاح"}</b></span>
                <span><small>المرحلة الحالية</small><b>{project.currentPhaseNumber} من {project.totalPhases}</b></span>
                <span><small>وحدات المرحلة التالية</small><b>{project.phaseUnitsCount} وحدة</b></span>
              </div>
              <div className="pm-project-dates" data-testid={`text-project-timeline-${project.id}`}>
                <CalendarDays size={14} aria-hidden="true" /><span dir="ltr">{project.startDate} — {project.endDate}</span>
              </div>
              {project.description && <p className="pm-project-description">{project.description}</p>}
              {!!project.marketingFiles.length && (
                <div className="pm-project-file-summary" data-testid={`text-project-file-count-${project.id}`}>
                  <FileImage size={14} aria-hidden="true" /> {project.marketingFiles.length} مرفق تسويقي
                </div>
              )}
            </article>
          );
        }) : (
          <div className="pm-empty" data-testid="empty-company-projects">
            <span className="pm-empty-icon" aria-hidden="true"><Layers3 size={22} /></span>
            <strong>لا توجد مشاريع مسجلة بعد</strong>
            <p>بعد إضافة الأصل، أنشئ مشروعاً واربطه به لإكمال ملف المؤسسة.</p>
          </div>
        )}
      </section>

      {!formOpen ? (
        <button type="button" className="pm-start-button" onClick={() => { setFormOpen(true); setCreated(false); }} disabled={!hasAsset} data-testid="button-start-project">
          <Plus size={17} aria-hidden="true" /> إنشاء مشروع جديد
        </button>
      ) : (
        <section className="pm-form-panel" aria-labelledby="project-form-title">
          <div className="pm-section-heading">
            <span className="pm-section-icon" aria-hidden="true"><Plus size={17} /></span>
            <div><h3 id="project-form-title">تفاصيل المشروع</h3><p>الحقول المطلوبة مميزة بعلامة النجمة.</p></div>
            <button type="button" className="pm-close-form" onClick={() => { setFormOpen(false); setError(""); }} aria-label="إغلاق نموذج المشروع" data-testid="button-close-project-form">إغلاق</button>
          </div>

          <form onSubmit={submit} noValidate>
            <div className="pm-fields">
              <label className="pm-field pm-field--wide">
                <span>الأصل المرتبط بالمشروع <i>*</i></span>
                <select value={form.assetId} onChange={(event) => update("assetId", event.target.value)} data-testid="select-project-asset">
                  <option value="">اختر الأصل المسجل</option>
                  {assets.map((asset) => <option value={asset.id} key={asset.id}>{asset.assetName} · {asset.wilayat}</option>)}
                </select>
              </label>
              <label className="pm-field pm-field--wide">
                <span>اسم المشروع <i>*</i></span>
                <input value={form.name} onChange={(event) => update("name", event.target.value)} required placeholder="أدخل اسم المشروع" data-testid="input-project-name" />
              </label>
              <label className="pm-field pm-field--wide">
                <span>نوع المشروع <i>*</i></span>
                <select value={form.projectType} onChange={(event) => update("projectType", event.target.value)} required data-testid="select-project-type">
                  <option value="">اختر نوع المشروع</option>
                  <option value="سكني">سكني</option>
                  <option value="تجاري">تجاري</option>
                  <option value="سكني تجاري متعدد الاستخدامات">سكني تجاري متعدد الاستخدامات</option>
                  <option value="مجمع فلل سكنية">مجمع فلل سكنية</option>
                  <option value="تجاري ومكتبي">تجاري ومكتبي</option>
                  <option value="أخرى">أخرى</option>
                </select>
              </label>
              {form.projectType === "أخرى" && (
                <label className="pm-field pm-field--wide">
                  <span>اكتب نوع المشروع <i>*</i></span>
                  <input value={form.customProjectType} onChange={(event) => update("customProjectType", event.target.value)} required maxLength={100} data-testid="input-project-type-other" />
                </label>
              )}
              <label className="pm-field">
                <span>عدد مراحل المشروع <i>*</i></span>
                <input type="number" min="1" step="1" inputMode="numeric" value={form.totalPhases} onChange={(event) => update("totalPhases", Number(event.target.value))} required data-testid="input-project-total-phases" />
              </label>
              <label className="pm-field">
                <span>رقم المرحلة الحالية <i>*</i></span>
                <input type="number" min="1" max={form.totalPhases || undefined} step="1" inputMode="numeric" value={form.currentPhaseNumber} onChange={(event) => update("currentPhaseNumber", Number(event.target.value))} required data-testid="input-project-current-phase" />
              </label>
              <label className="pm-field pm-field--wide">
                <span>عدد الوحدات العقارية في المرحلة التالية <i>*</i></span>
                <input type="number" min="1" step="1" inputMode="numeric" value={form.phaseUnitsCount} onChange={(event) => update("phaseUnitsCount", Number(event.target.value))} required data-testid="input-project-phase-units" />
              </label>
              <label className="pm-field">
                <span>تاريخ بداية المشروع <i>*</i></span>
                <input type="date" value={form.startDate} onChange={(event) => update("startDate", event.target.value)} required data-testid="input-project-start-date" />
              </label>
              <label className="pm-field">
                <span>تاريخ نهاية المشروع <i>*</i></span>
                <input type="date" min={form.startDate || undefined} value={form.endDate} onChange={(event) => update("endDate", event.target.value)} required data-testid="input-project-end-date" />
              </label>
              <label className="pm-field pm-field--wide">
                <span>وصف المشروع <i>*</i></span>
                <textarea value={form.description} onChange={(event) => update("description", event.target.value)} required rows={3} maxLength={1000} placeholder="نبذة عن المشروع ومراحله ومحتواه" data-testid="input-project-description" />
                <small className="pm-char-count" data-testid="text-project-description-count">{form.description.length} / 1000</small>
              </label>
            </div>

            <fieldset className="pm-marketing">
              <legend>المحتوى التسويقي</legend>
              <p>أضف صور المشروع والمخططات المساحية والكتيب التعريفي.</p>
              <div className="pm-upload-list">
                {renderUpload("photo", "صور المشروع *", true, "image/*")}
                {renderUpload("area", "المساحات والمخططات *", true, "image/*,.pdf,application/pdf")}
                {renderUpload("brochure", "الكتيب التعريفي *", false, ".pdf,application/pdf")}
              </div>
              {form.marketingFiles.length > 0 && (
                <ul className="pm-file-list" aria-label="الملفات المختارة" data-testid="list-project-selected-files">
                  {form.marketingFiles.map((file, index) => (
                    <li key={`${file.category}-${file.name}-${index}`} data-testid={`row-project-file-${index}`}>
                      <span className="pm-file-type">{file.category === "photo" ? "صورة" : file.category === "area" ? "مخطط" : "كتيب"}</span>
                      <span className="pm-file-name" dir="auto" title={file.name}>{file.name}</span>
                      <small>{formatFileSize(file.size)}</small>
                      <button type="button" onClick={() => removeFile(index)} aria-label={`إزالة ${file.name}`} data-testid={`button-remove-project-file-${index}`}>إزالة</button>
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>
            {error && <p className="pm-error" role="alert" data-testid="error-project-form">{error}</p>}
            {!datesValid && <p className="pm-error" role="alert" data-testid="error-project-date-order">يجب أن يكون تاريخ النهاية بعد تاريخ البداية.</p>}
            {!phaseBoundsValid && <p className="pm-error" role="alert" data-testid="error-project-phases">تحقق من عدد المراحل ورقم المرحلة الحالية وعدد الوحدات.</p>}
            <div className="pm-form-actions">
              <button type="submit" className="pm-primary" disabled={!valid} data-testid="button-create-project"><Plus size={17} aria-hidden="true" /> حفظ المشروع</button>
              <button type="button" className="pm-secondary" onClick={() => { setForm(freshForm()); setError(""); }} data-testid="button-reset-project-form">مسح البيانات</button>
            </div>
          </form>
        </section>
      )}
    </section>
  );
}

export default CompanyProjectsManager;
