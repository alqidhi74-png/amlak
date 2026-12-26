import { useState, type ChangeEvent, type FormEvent } from "react";

export type ApplicationDetails = {
  project: string;
  attachments: { requirement: string; name: string; size: number }[];
};

export function LicenseApplication({ requirements, terms, serviceTitle, serviceKind, source, sourceName: providedSourceName, showSourceLink = true, requirementsNote, onSubmit }: {
  requirements: string[];
  terms: string[];
  serviceTitle: string;
  serviceKind: "ترخيص" | "تصريح";
  source: string;
  sourceName?: string;
  showSourceLink?: boolean;
  requirementsNote?: string;
  onSubmit: (details: ApplicationDetails) => void;
}) {
  const [project, setProject] = useState("");
  const [files, setFiles] = useState<Record<string, File>>({});
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const complete = requirements.every(requirement => files[requirement]) && !!project.trim() && accepted;
  const isTatwirSource = source.startsWith("https://tatwir.om/");
  const sourceName = providedSourceName ?? (isTatwirSource ? "منصة تطوير" : "Gov.om");

  const attach = (requirement: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowed = /\.(pdf|jpe?g|png)$/i.test(file.name);
    const error = !allowed ? "اختر ملف PDF أو JPG أو PNG." : file.size > 10 * 1024 * 1024 ? "حجم الملف أكبر من ١٠ ميجابايت." : file.size === 0 ? "الملف فارغ؛ اختر ملفاً آخر." : "";
    setErrors(previous => ({ ...previous, [requirement]: error }));
    if (error) {
      setFiles(previous => { const next = { ...previous }; delete next[requirement]; return next; });
      event.target.value = "";
      return;
    }
    setFiles(previous => ({ ...previous, [requirement]: file }));
    event.target.value = "";
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!complete) return;
    onSubmit({
      project: project.trim(),
      attachments: requirements.map(requirement => ({ requirement, name: files[requirement].name, size: files[requirement].size })),
    });
  };

  return (
    <form id="la-form" className="la-form" onSubmit={submit}>
      <section className="ls-card">
        <div className="ls-card-head"><h2>بيانات الطلب</h2><span>سما للتطوير العقاري</span></div>
        <label className="ls-field-label" htmlFor="la-project">اسم النشاط أو المشروع <span aria-hidden="true">*</span></label>
        <input id="la-project" className="ls-input" required maxLength={150} value={project} onChange={event => setProject(event.target.value)} placeholder="أدخل اسم النشاط أو المشروع" />
      </section>
      <section className="ls-card">
        <div className="ls-card-head"><h2>إرفاق المستندات</h2><span>{requirements.length > 0 ? `${Object.keys(files).length} / ${requirements.length}` : "لا توجد أسماء محددة"}</span></div>
        {requirements.length > 0 ? <>
          <p className="la-help">أرفق مستنداً لكل متطلب. PDF أو JPG أو PNG، حتى ١٠ ميجابايت لكل ملف.</p>
          <div className="la-uploads">
            {requirements.map((requirement, index) => (
              <div className={`la-upload ${files[requirement] ? "attached" : ""}`} key={requirement}>
                <div className="la-upload-heading"><span className="la-file-icon" aria-hidden="true">{files[requirement] ? "✓" : "+"}</span><strong>{requirement}</strong></div>
                {files[requirement] && <div className="la-file-name"><span dir="auto">{files[requirement].name}</span><button type="button" aria-label={`حذف مرفق ${requirement}`} onClick={() => { setFiles(previous => { const next = { ...previous }; delete next[requirement]; return next; }); setErrors(previous => ({ ...previous, [requirement]: "" })); }}>حذف</button></div>}
                <label className="la-attach" htmlFor={`la-file-${index}`}>{files[requirement] ? "استبدال الملف" : "إرفاق المستند"}<input id={`la-file-${index}`} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={event => attach(requirement, event)} aria-describedby={errors[requirement] ? `la-error-${index}` : undefined} /></label>
                {errors[requirement] && <p id={`la-error-${index}`} className="la-error" role="alert">{errors[requirement]}</p>}
              </div>
            ))}
          </div>
        </> : <p className="la-no-attachments">{requirementsNote ?? "لم تحدد صفحة الخدمة أسماء مرفقات منفصلة."}</p>}
      </section>
      <section className="ls-card" aria-labelledby="la-terms-title">
        <div className="ls-card-head"><h2 id="la-terms-title">الشروط والأحكام</h2><span>قبل الإرسال</span></div>
        <div className="la-terms">
          <p><strong>شروط خدمة {serviceTitle}</strong></p>
          <p>{source ? `الشروط والاشتراطات المنشورة لهذه الخدمة في ${sourceName}:` : `معلومات الاعتماد المتاحة من ${sourceName}:`}</p>
          <ul>
            {terms.map(term => <li key={term}>{term}</li>)}
          </ul>
          <p className="la-source">{source ? "المصدر الرسمي:" : "الجهة المرجعية:"} {sourceName}.</p>
          {showSourceLink && source && !isTatwirSource && <a className="ls-link" href={source} target="_blank" rel="noreferrer">المصدر الرسمي — شروط {serviceKind === "تصريح" ? "التصريح" : "الترخيص"} في Gov.om ↗</a>}
          <p>هذه شروط الخدمة المنشورة، وليست اتفاقية قانونية إضافية. راجع المصدر الرسمي للاطلاع على أي تحديثات.</p>
        </div>
        <label className="la-consent"><input type="checkbox" checked={accepted} required onChange={event => setAccepted(event.target.checked)} /><span>قرأت شروط خدمة «{serviceTitle}» المنشورة أعلاه وأوافق عليها.</span></label>
      </section>
      <div className="la-summary"><span>جاهزية الطلب</span><strong>{complete ? "مكتمل وجاهز للإرسال" : `أكمل البيانات${requirements.length > 0 ? " والمرفقات" : ""} والموافقة`}</strong></div>
      <button className="ls-primary la-send" type="submit" disabled={!complete}>إرسال الطلب <span aria-hidden="true">←</span></button>
      <style>{`
        .la-form{margin:0}.la-help{margin:0 0 12px;color:#7a8492;font-size:10px;line-height:1.8}
        .la-uploads{display:grid;gap:10px}.la-upload{padding:12px;border:1px dashed #c7b181;border-radius:12px;background:#fcf8ef}.la-upload.attached{border-style:solid;border-color:#bbceb9;background:#f3f7ef}
        .la-upload-heading{display:flex;align-items:center;gap:8px;margin-bottom:9px}.la-upload-heading strong{color:#233952;font-size:11px;line-height:1.7}
        .la-file-icon{display:grid;place-items:center;flex:none;width:26px;height:26px;border-radius:8px;color:#9b7a3e;background:#efe6d0;font-size:19px}.attached .la-file-icon{color:#4b6a4d;background:#e0ebdc;font-size:15px}
        .la-attach{position:relative;display:flex;justify-content:center;align-items:center;min-height:40px;padding:8px 12px;overflow:hidden;border:1px solid #d4c29b;border-radius:9px;color:#70582d;background:#fffdf6;font-size:10px;font-weight:600;cursor:pointer}
        .la-attach input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.la-attach:focus-within{outline:2px solid #a68545;outline-offset:2px}
        .la-file-name{display:flex;justify-content:space-between;gap:8px;margin-bottom:9px;font-size:10px;color:#4b6455}.la-file-name>span{overflow-wrap:anywhere;min-width:0}.la-file-name button{flex:none;min-height:30px;padding:3px 8px;border:0;border-radius:6px;background:#fff8f1;color:#99544b;font:inherit;cursor:pointer}
        .la-error{margin:8px 0 0;color:#a24636;font-size:10px;line-height:1.7}.la-terms{padding:11px;border-radius:10px;background:#f7f1e5;color:#6f6d68;font-size:10px;line-height:1.9}.la-terms p{margin:0 0 6px}.la-terms strong{color:#856735;font-size:9px}.la-terms ul{margin:0;padding-right:17px}.la-terms li+li{margin-top:5px}.la-no-attachments{margin:0;padding:10px;border-radius:9px;background:#f7f1e5;color:#736746;font-size:10px;line-height:1.8}
        .la-consent{display:flex;align-items:flex-start;gap:9px;margin-top:13px;color:#30415a;font-size:11px;line-height:1.9;cursor:pointer}.la-consent input{flex:none;width:18px;height:18px;margin:3px 0;accent-color:#9a7734}
        .la-terms .la-source{margin-top:12px}.la-terms .ls-link{display:inline-flex;min-height:36px;align-items:center;line-height:1.8}
         .la-summary{display:flex;flex-direction:column;gap:3px;margin-top:15px;padding:12px 14px;border:1px solid #e0d2b4;border-radius:12px;background:#f7f0df;font-size:10px;color:#8b7854}.la-summary strong{color:#233953;font-size:11px}
         .la-send{display:flex;justify-content:center;align-items:center;gap:13px;margin-top:12px;min-height:48px}.la-send:disabled{opacity:.48;cursor:not-allowed}.la-send span{font-size:20px}
      `}</style>
    </form>
  );
}
