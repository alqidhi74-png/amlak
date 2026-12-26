import { useEffect, useState, type FormEvent } from "react";
import { Building2, Check, ClipboardCheck, MapPinned, Plus, Ruler, ShieldCheck, X } from "lucide-react";
import type { CompanyAsset, CompanyAssetInput } from "@/lib/developer-prototype-store";
import "./account-assets-manager.css";

type Props = {
  assets: CompanyAsset[];
  commercialRegister: string;
  onAddAsset: (input: CompanyAssetInput) => CompanyAsset;
  mode?: "combined" | "form";
  onAdded?: (asset: CompanyAsset) => void;
  onCancel?: () => void;
};

const emptyForm = (commercialRegister: string): CompanyAssetInput => ({
  commercialRegister,
  assetName: "",
  surveyNumber: "",
  plotNumber: "",
  governorate: "",
  wilayat: "",
  areaSqm: "",
  tenureType: "ملكية",
});

export function AccountAssetsManager({ assets, commercialRegister, onAddAsset, mode = "combined", onAdded, onCancel }: Props) {
  const [form, setForm] = useState<CompanyAssetInput>(() => emptyForm(commercialRegister));
  const [reviewed, setReviewed] = useState(false);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const valid = Boolean(
    form.commercialRegister.trim() && form.assetName.trim() && form.surveyNumber.trim()
    && form.plotNumber.trim() && form.governorate.trim() && form.wilayat.trim()
    && form.areaSqm.trim() && Number(form.areaSqm.replace(/,/g, "")) > 0,
  );
  useEffect(() => {
    setForm((current) => ({ ...current, commercialRegister }));
  }, [commercialRegister]);

  function update<K extends keyof CompanyAssetInput>(key: K, value: CompanyAssetInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setReviewed(false);
    setError("");
    setAdded(false);
  }

  function review() {
    setError(valid ? "" : "أكمل الحقول المطلوبة، وأدخل مساحة أكبر من صفر، ثم راجع البيانات.");
    if (valid) setReviewed(true);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || !reviewed) return;
    try {
      const asset = onAddAsset({ ...form, commercialRegister });
      onAdded?.(asset);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذّرت إضافة الأصل.");
      return;
    }
    setForm(emptyForm(commercialRegister));
    setReviewed(false);
    setAdded(true);
  }

  return (
    <section
      className="asset-manager"
      dir="rtl"
      lang="ar"
      aria-labelledby={mode === "combined" ? "asset-manager-title" : undefined}
      aria-label={mode === "form" ? "إضافة أصل جديد" : undefined}
      data-testid="manager-company-assets"
    >
      {mode === "combined" && (
        <>
          <header className="am-head">
            <span className="am-kicker">ملف المؤسسة <span aria-hidden="true">/</span> الأصول</span>
            <div className="am-title-row">
              <span className="am-title-icon" aria-hidden="true"><Building2 size={19} /></span>
              <div>
                <h2 id="asset-manager-title">الأصول العقارية</h2>
                <p>سجّل بيانات الأصل أولاً، ثم اربطه بمشروعك.</p>
              </div>
              <span className="am-count" data-testid="text-asset-count">{assets.length} أصل</span>
            </div>
          </header>

          <section className="am-list" aria-label="الأصول المسجلة" data-testid="list-company-assets">
            {assets.length ? assets.map((asset) => (
              <article className="am-asset-card" key={asset.id} data-testid={`card-company-asset-${asset.id}`}>
                <div className="am-asset-card-head">
                  <span className="am-pin" aria-hidden="true"><MapPinned size={17} /></span>
                  <div className="am-asset-title">
                    <h3 data-testid={`text-asset-name-${asset.id}`}>{asset.assetName}</h3>
                    <span>{asset.governorate} · {asset.wilayat}</span>
                  </div>
                  <span className="am-tenure">{asset.tenureType}</span>
                </div>
                <div className="am-asset-meta">
                  <span><small>الرسم المساحي</small><b dir="ltr">{asset.surveyNumber}</b></span>
                  <span><small>رقم القطعة</small><b dir="ltr">{asset.plotNumber}</b></span>
                  <span><small>المساحة</small><b>{asset.areaSqm} م²</b></span>
                </div>
              </article>
            )) : (
              <div className="am-empty" data-testid="empty-company-assets">
                <span className="am-empty-icon" aria-hidden="true"><MapPinned size={22} /></span>
                <strong>لا توجد أصول مسجلة بعد</strong>
                <p>أضف بيانات الأصل للمتابعة إلى إنشاء مشروع مرتبط به.</p>
              </div>
            )}
          </section>
        </>
      )}

      <section className="am-form-panel" aria-labelledby="asset-form-title">
        <div className="am-section-title">
          <span className="am-section-icon" aria-hidden="true"><Plus size={17} /></span>
          <div><h3 id="asset-form-title">إضافة أصل جديد</h3><p>أدخل أرقام الأصل كما تظهر في مستنداتك.</p></div>
          {onCancel && (
            <button type="button" className="am-cancel" onClick={onCancel} aria-label="إلغاء إضافة الأصل" data-testid="button-cancel-add-asset">
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="am-note" role="note" data-testid="notice-asset-review">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>المراجعة هنا للتأكد من اكتمال البيانات المدخلة فقط، وليست استعلاماً من سجل رسمي.</span>
        </div>
        <form onSubmit={submit} noValidate>
          <div className="am-fields">
            <label className="am-field am-field--wide">
              <span>رقم السجل التجاري <i>*</i></span>
              <input value={commercialRegister} readOnly dir="ltr" aria-label="رقم السجل التجاري المرتبط بالحساب" data-testid="input-asset-commercial-register" />
            </label>
            <label className="am-field">
              <span>رقم الرسم المساحي <i>*</i></span>
              <input value={form.surveyNumber} onChange={(event) => update("surveyNumber", event.target.value)} required dir="auto" placeholder="أدخل رقم الرسم" data-testid="input-asset-survey-number" />
            </label>
            <label className="am-field">
              <span>رقم القطعة <i>*</i></span>
              <input value={form.plotNumber} onChange={(event) => update("plotNumber", event.target.value)} required dir="auto" placeholder="أدخل رقم القطعة" data-testid="input-asset-plot-number" />
            </label>
            <label className="am-field am-field--wide">
              <span>اسم الأصل <i>*</i></span>
              <input value={form.assetName} onChange={(event) => update("assetName", event.target.value)} required placeholder="مثال: أرض المشروع السكني" data-testid="input-asset-name" />
            </label>
            <label className="am-field">
              <span>المحافظة <i>*</i></span>
              <input value={form.governorate} onChange={(event) => update("governorate", event.target.value)} required placeholder="المحافظة" data-testid="input-asset-governorate" />
            </label>
            <label className="am-field">
              <span>الولاية <i>*</i></span>
              <input value={form.wilayat} onChange={(event) => update("wilayat", event.target.value)} required placeholder="الولاية" data-testid="input-asset-wilayat" />
            </label>
            <label className="am-field">
              <span>المساحة (م²) <i>*</i></span>
              <span className="am-input-icon"><Ruler size={15} aria-hidden="true" /><input type="number" min="0.01" step="any" inputMode="decimal" value={form.areaSqm} onChange={(event) => update("areaSqm", event.target.value)} required placeholder="0" data-testid="input-asset-area" /></span>
            </label>
            <label className="am-field">
              <span>نوع الحيازة <i>*</i></span>
              <select value={form.tenureType} onChange={(event) => update("tenureType", event.target.value as CompanyAssetInput["tenureType"])} data-testid="select-asset-tenure">
                <option value="ملكية">ملكية</option>
                <option value="عقد انتفاع">عقد انتفاع</option>
                <option value="اتفاقية تطوير عقاري">اتفاقية تطوير عقاري</option>
              </select>
            </label>
          </div>
          {error && <p className="am-error" role="alert" data-testid="error-asset-form">{error}</p>}
          {added && <p className="am-success" role="status" data-testid="status-asset-added"><Check size={15} /> تمت إضافة الأصل إلى قائمة المؤسسة.</p>}
          {reviewed && (
            <div className="am-review" role="status" data-testid="asset-review-summary">
              <ClipboardCheck size={17} aria-hidden="true" />
              <span>تمت مراجعة الحقول المدخلة. تأكد من مطابقة الأرقام للمستندات قبل الإضافة.</span>
            </div>
          )}
          <div className="am-actions">
            <button type="button" className="am-secondary" onClick={review} data-testid="button-review-asset">
              <ClipboardCheck size={16} aria-hidden="true" /> مراجعة البيانات
            </button>
            <button type="submit" className="am-primary" disabled={!valid || !reviewed} data-testid="button-add-asset">
              <Plus size={17} aria-hidden="true" /> إضافة الأصل
            </button>
          </div>
        </form>
      </section>
    </section>
  );
}

export default AccountAssetsManager;
