import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ChangeEvent } from "react";
import { useLocation } from "wouter";
import { ChevronRight } from "lucide-react";
import { PhoneShell } from "./_shared/PhoneShell";
import { TatwirAssistant } from "./_shared/TatwirAssistant";
import { NotificationBell, NotificationCenter } from "./_shared/LicenseFlowUI";
import {
  addInvestmentParticipation, participationError, getInvestmentParticipations,
  subscribeInvestmentParticipations, type InvestmentParticipation, type InvestmentService,
} from "./_shared/investment-store";

const sources = {
  auction: "https://gov.om/w/request-for-granting-the-right-of-use-contract-for-the-tatweer-platform-tender-",
  opportunity: "https://gov.om/w/get-a-usufruct-contract-for-investment-opportunities",
  choose: "https://gov.om/w/request-a-usufruct-contract-in-tatweer-platform-",
};
const services: { id: InvestmentService; label: string; short: string; fee: string; description: string }[] = [
  { id: "auction", label: "مزاد حق الانتفاع", short: "مزاد إلكتروني", fee: "١٠٥ ر.ع", description: "ترسية حق الانتفاع لصاحب أعلى سعر بعد انتهاء المزايدة، ثم استكمال الموافقات." },
  { id: "opportunity", label: "فرصة استثمارية محددة", short: "تقييم فني ومالي", fee: "١٠٥ ر.ع", description: "منافسة لنشاط محدد؛ التقييم الفني والمالي معاً أساس المفاضلة." },
  { id: "choose", label: "اختر واستثمر", short: "رسم انتفاع ثابت", fee: "١٠٠ ر.ع + ضريبة القيمة المضافة سنوياً", description: "قطع معروضة برسوم انتفاع محددة وفق تفاصيل كل فرصة." },
];
const listings = [
  { id: "land-east", title: "أرض بإطلالة جبلية", location: "محافظة الداخلية", type: "auction" as const, tag: "حق انتفاع · مزاد إلكتروني", image: "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/tatwir-investment-land.jpg", intro: "فرصة أرض حكومية للاستخدام المحدد وفق الاستعمال المساحي المسموح.", terms: "السعر الفائز هو الأعلى بعد فترة المزايدة، مع خضوع المنح للموافقات اللاحقة.", activity: "النشاط الاستثماري الدقيق يحدده الاستعمال المساحي المسموح." },
  { id: "district", title: "موقع لمشروع خدمي", location: "محافظة مسقط", type: "opportunity" as const, tag: "فرصة نشاط محدد", image: "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/tatwir-business-district.jpg", intro: "موقع مهيأ لمبادرة مؤسسية ضمن الأنشطة التي يحددها إعلان الفرصة.", terms: "الاختيار وفق التقييم الفني والمالي؛ لا يكفي أعلى سعر وحده.", activity: "تُحدد طبيعة النشاط والمتطلبات في مستندات الفرصة وكراسة الشروط." },
  { id: "coastal", title: "قطعة لمشروع متكامل", location: "محافظة جنوب الباطنة", type: "choose" as const, tag: "اختر واستثمر · رسم ثابت", image: "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/tatwir-oman-project.jpg", intro: "قطعة ذات مخطط واستعمال ومواصفات ورسوم انتفاع ثابتة مرتبطة بطرحها.", terms: "الرسم الثابت والتفاصيل الخاصة بالقطعة حسب إعلان الفرصة وكراسة الشروط.", activity: "يشترط إرفاق دراسة جدوى؛ التقديم لا يعني ترسية تلقائية." },
];
const stageNames: Record<InvestmentService, string[]> = {
  auction: ["تقديم الطلب", "الدراسة", "الموافقة المبدئية", "اعتماد لجنة الانتفاع", "إشعار المستفيد", "استكمال الطلب", "الموافقة النهائية", "إصدار عقد الانتفاع"],
  opportunity: ["تسجيل الطلب", "المشاركة في الفرصة", "استكمال الإجراءات"],
  choose: ["التسجيل", "المعالجة والدراسة", "إعادة طرح الأرض"],
};
const serviceFor = (id: InvestmentService) => services.find(item => item.id === id)!;
const asArabic = (value: number) => new Intl.NumberFormat("ar-OM", { maximumFractionDigits: 3 }).format(value);

type Props = { embedded?: boolean; onBack?: () => void };
export function InvestmentOpportunities({ embedded = false, onBack }: Props) {
  const [, setLocation] = useLocation();
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [filter, setFilter] = useState<InvestmentService | "all">("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"browse" | "mine">("browse");
  const [selected, setSelected] = useState<(typeof listings)[number] | null>(null);
  const [step, setStep] = useState<"details" | "apply" | "review" | "receipt" | null>(null);
  const [offer, setOffer] = useState("");
  const [member, setMember] = useState(false);
  const [crValid, setCrValid] = useState(false);
  const [partners, setPartners] = useState(false);
  const [ownership, setOwnership] = useState(false);
  const [consent, setConsent] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const replaceIndex = useRef<number | null>(null);
  const submitted = useRef(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<InvestmentParticipation | null>(null);
  const participations = useSyncExternalStore(subscribeInvestmentParticipations, getInvestmentParticipations, getInvestmentParticipations);
  const filtered = useMemo(() => listings.filter(item => (filter === "all" || item.type === filter) && `${item.title} ${item.location}`.includes(search.trim())), [filter, search]);
  const service = selected ? serviceFor(selected.type) : null;
  const openListing = (item: typeof listings[number], initial: "details" | "apply" = "details") => {
    setSelected(item); setStep(initial); setError(""); setOffer(""); setFiles([]);
    submitted.current = false;
    setMember(false); setCrValid(false); setPartners(false); setOwnership(false); setConsent(false);
  };
  useEffect(() => {
    if (new URLSearchParams(location.search).get("view") === "details") openListing(listings[0]);
    // Initialize only from the export's explicit details preview query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const close = () => { setSelected(null); setStep(null); setError(""); };
  const fileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files || []);
    const valid = incoming.filter(file => file.size > 0 && file.size <= 10 * 1024 * 1024 && /\.(pdf|jpg|jpeg|png)$/i.test(file.name));
    if (replaceIndex.current !== null) {
      const index = replaceIndex.current;
      replaceIndex.current = null;
      if (valid[0]) setFiles(current => current.map((file, currentIndex) => currentIndex === index ? valid[0] : file));
    } else {
      setFiles(current => [...current, ...valid].slice(0, 8));
    }
    if (valid.length !== incoming.length) setError("اختروا ملفات غير فارغة بصيغة PDF أو JPG أو PNG وبحجم أقصى ١٠ ميجابايت للملف.");
    else setError("");
    event.target.value = "";
  };
  const validationError = selected ? participationError({service:selected.type,member,crValid,partners,ownership,consent,fileCount:files.length,offer}) : "";
  const continueToReview = () => {
    setError(validationError);
    if (!selected || validationError) return;
    setStep("review");
  };
  const submit = () => {
    if (!selected || step !== "review" || submitted.current) return;
    if (validationError) { setError(validationError); setStep("apply"); return; }
    const record: InvestmentParticipation = {
      id: `SMA-${Date.now().toString(36).toUpperCase()}`, listingId: selected.id, title: selected.title, service: selected.type,
      createdAt: new Date().toISOString(), offer: selected.type === "auction" ? Number(offer) : undefined,
      status: "قيد المراجعة", stage: 0, files: files.map(file => file.name),
    };
    if (!addInvestmentParticipation(record)) { setError("تم تسجيل هذه المشاركة بالفعل."); return; }
    submitted.current = true;
    setReceipt(record); setStep("receipt"); setView("mine");
  };
  const downloadSummary = (item: InvestmentParticipation) => {
    const content = ["ملخص المشاركة", `رقم المتابعة: ${item.id}`, `الفرصة: ${item.title}`, `الخدمة: ${serviceFor(item.service).label}`, `الحالة: ${item.status}`, item.offer ? `العرض المقدم: ${asArabic(item.offer)} ر.ع` : "", `المرفقات: ${item.files.join("، ")}`].filter(Boolean).join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${item.id}.txt`; a.click(); URL.revokeObjectURL(a.href);
  };
  return <PhoneShell enabled={!embedded}>
    <main className="inv-screen" dir="rtl" lang="ar">
      <header className="inv-header">
        <div className="inv-top">{onBack ? <button type="button" onClick={onBack} aria-label="عودة إلى صفحة الشركة" className="inv-back"><ChevronRight aria-hidden="true" /></button> : <span className="inv-back-placeholder" aria-hidden="true" />}<span className="inv-wordmark">إعمار</span><NotificationBell onOpen={() => setNotificationOpen(true)} /></div>
        <div className="inv-hero"><span className="inv-eyebrow">سما للتطوير العقاري · فرص الشركة</span><h1>استثمارات<br/>تبدأ من أرض</h1><p>استكشفوا مسارات حق الانتفاع، وراجعوا شروط كل فرصة قبل المشاركة.</p></div>
        <div className="inv-hero-meta"><span>ثلاثة مسارات رسمية</span><span>سلطنة عُمان</span></div>
      </header>
      <section className="inv-scroll">
        <div className="inv-tabs" role="tablist" aria-label="قائمة الفرص">
          <button type="button" aria-selected={view === "browse"} onClick={() => setView("browse")}>الفرص</button>
          <button type="button" aria-selected={view === "mine"} onClick={() => setView("mine")}>مشاركاتي <b>{participations.length}</b></button>
        </div>
        {view === "browse" ? <>
          <div className="inv-intro"><div><span className="inv-kicker">خيارات استثمار مؤسسي</span><h2>ما المسار الأنسب لكم؟</h2></div><span className="inv-index">٠١ / ٠٣</span></div>
          <div className="inv-service-row">{services.map((item, index) => <button type="button" className={`inv-service inv-service-${item.id}`} key={item.id} onClick={() => setFilter(filter === item.id ? "all" : item.id)} aria-pressed={filter === item.id}><span className="inv-service-number">٠{index + 1}</span><strong>{item.label}</strong><small>{item.short}</small></button>)}</div>
          <label className="inv-search"><span aria-hidden="true">⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="ابحثوا باسم الفرصة أو المحافظة" aria-label="بحث في الفرص"/></label>
          <div className="inv-filter" aria-label="تصفية الفرص">{["all", ...services.map(s => s.id)].map(id => <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id as InvestmentService | "all")}>{id === "all" ? "الكل" : serviceFor(id as InvestmentService).short}</button>)}</div>
          <div className="inv-list-heading"><h2>فرص مختارة</h2><span>{filtered.length} فرص</span></div>
          {filtered.length ? <div className="inv-cards">{filtered.map((item, index) => <article className="inv-card" key={item.id}>
            <button type="button" className="inv-card-image" onClick={() => openListing(item)} aria-label={`تفاصيل ${item.title}`}><img src={item.image} alt="" loading="lazy"/><span>{item.tag}</span></button>
            <div className="inv-card-body"><div className="inv-card-location">{item.location}<span>·</span>{serviceFor(item.type).short}</div><h3>{item.title}</h3><p>{item.intro}</p><div className="inv-card-foot"><span>{item.type === "choose" ? "التفاصيل" : "التفاصيل والشروط"}</span><button type="button" onClick={() => openListing(item)} aria-label={`استكشف ${item.title}`}>استكشف <b>←</b></button></div></div>
            <span className="inv-card-index">٠{index + 1}</span>
          </article>)}</div> : <div className="inv-empty"><strong>لا توجد فرص مطابقة</strong><span>جرّبوا تغيير نوع الخدمة أو عبارة البحث.</span><button type="button" onClick={() => { setFilter("all"); setSearch(""); }}>عرض الكل</button></div>}
          <div className="inv-ownership-note"><strong>حق الانتفاع، لا نقل الملكية</strong><span>تختلف آلية الاختيار والرسوم وفق الخدمة وإعلان الفرصة.</span></div>
        </> : <section className="inv-mine"><div className="inv-intro"><div><span className="inv-kicker">ملف الشركة</span><h2>مشاركاتي</h2></div><span className="inv-index">{String(participations.length).padStart(2, "0")}</span></div>
          {!participations.length ? <div className="inv-empty"><div className="inv-empty-mark">ر</div><strong>لا توجد مشاركات بعد</strong><span>بعد تقديم طلب، ستظهر هنا تفاصيله ومراحل متابعته.</span><button type="button" onClick={() => setView("browse")}>استكشاف الفرص</button></div> : <div className="inv-cards">{participations.map(item => <article className="inv-participation" key={item.id}><div className="inv-part-head"><span>{serviceFor(item.service).label}</span><span className="inv-status">{item.status}</span></div><h3>{item.title}</h3><code>{item.id}</code>{item.offer && <div className="inv-offer-line"><span>عرضكم المقدم</span><strong>{asArabic(item.offer)} <small>ر.ع</small></strong></div>}<ol className="inv-timeline">{stageNames[item.service].map((name, i) => <li className={i === item.stage ? "current" : i < item.stage ? "done" : ""} key={name}><i/>{name}</li>)}</ol><div className="inv-part-actions"><button type="button" onClick={() => downloadSummary(item)}>تنزيل الملخص</button><a href={sources[item.service]} target="_blank" rel="noreferrer">مصدر الخدمة ↗</a><a href="https://tatwir.om/public/home" target="_blank" rel="noreferrer">استكمال الإجراءات في تطوير ↗</a></div></article>)}</div>}
        </section>}
        <footer className="inv-footer"><span>المعلومات التنظيمية</span><a href="https://gov.om/" target="_blank" rel="noreferrer">بوابة الخدمات الحكومية ↗</a></footer>
      </section>
      <nav className="inv-bottomnav" aria-label="التنقل في فرص الشركة">
        <button type="button" aria-current={view === "browse" ? "page" : undefined} onClick={() => setView("browse")}><span aria-hidden="true">⌂</span>الفرص</button>
        <button type="button" aria-current={view === "mine" ? "page" : undefined} onClick={() => setView("mine")}><span aria-hidden="true">▤</span>مشاركاتي</button>
        {onBack && <button type="button" onClick={onBack}><span aria-hidden="true">‹</span>حساب الشركة</button>}
      </nav>
      <TatwirAssistant bottomOffset={66} showScrollHint={false} context="investments"/>
      {selected && step && service && <div className="inv-overlay" role="presentation" onClick={close}>
        <section className="inv-sheet" role="dialog" aria-modal="true" aria-labelledby="inv-dialog-title" onClick={event => event.stopPropagation()}>
          <div className="inv-sheet-handle"/><div className="inv-sheet-top"><span>{service.short}</span><button type="button" onClick={close} aria-label="إغلاق">×</button></div>
          {step === "details" && <><img className="inv-detail-image" src={selected.image} alt=""/><div className="inv-sheet-content"><span className="inv-kicker">{selected.location} · حق انتفاع</span><h2 id="inv-dialog-title">{selected.title}</h2><p>{selected.intro}</p><div className="inv-terms"><strong>آلية الاختيار</strong><span>{selected.terms}</span><strong>النشاط والمتطلبات</strong><span>{selected.activity}</span></div>
            <Eligibility type={selected.type}/>
            <FeeBox type={selected.type}/>
            <a className="inv-source-link" href={sources[selected.type]} target="_blank" rel="noreferrer">قراءة وصف الخدمة الرسمي ↗</a>
            <button className="inv-primary" type="button" onClick={() => setStep("apply")}>متابعة المشاركة <span>←</span></button></div></>}
          {step === "apply" && <div className="inv-sheet-content"><span className="inv-kicker">بيانات المشاركة · ٠١</span><h2 id="inv-dialog-title">متطلبات الشركة</h2><p>أقرّوا بصحة بيانات الشركة قبل إرفاق مستندات الفرصة.</p>
            <div className="inv-checks"><Check label="أقر بسريان عضوية الشركة في منصة تطوير" checked={member} onChange={setMember}/><a href="https://tatwir.om/public/home" target="_blank" rel="noreferrer">فتح تطوير للتحقق من العضوية أو تجديدها ↗</a><Check label="السجل التجاري ساري المفعول" checked={crValid} onChange={setCrValid}/>
            {selected.type === "auction" && <Check label="النشاط التجاري ساري وجميع الشركاء مسجلون في السجل التجاري" checked={partners} onChange={setPartners}/>}
            {selected.type === "opportunity" && <><div className="inv-legal"><strong>شرط المساهمة</strong><p>مساهمة العُمانيين أو مواطني دول مجلس التعاون لا تقل عن ٣٠٪ من رأس المال. وفي مناطق حظر التملك: مساهمة العُمانيين فقط لا تقل عن ٦٠٪. وفق المرسوم السلطاني ٢٩/٢٠١٨ والقرار الوزاري ٢٩٢/٢٠٢٠.</p></div><Check label="أقرّ باستيفاء شرط المساهمة المنطبق على موقع الفرصة" checked={ownership} onChange={setOwnership}/></>}
            {selected.type === "choose" && <div className="inv-legal"><strong>المستند المطلوب</strong><p>دراسة جدوى. بقية المتطلبات والمرفقات بحسب مستندات الفرصة المحددة.</p></div>}
            {selected.type === "auction" && <div className="inv-field"><label htmlFor="inv-offer">سعر العرض المقدم <small>ر.ع</small></label><input id="inv-offer" inputMode="decimal" placeholder="مثال: ١٢٥٠٫٥٠٠" value={offer} onChange={event => setOffer(event.target.value.replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace("٫", "."))}/><small>أدخلوا عرضكم؛ لا يُحدد حد أدنى أو زيادة هنا.</small></div>}
            <div className="inv-upload"><label htmlFor="inv-files">{selected.type === "choose" ? "إرفاق دراسة الجدوى" : "مرفقات العرض أو مستندات الفرصة"} <small>{selected.type === "choose" ? "مطلوبة" : "وفق مستندات الفرصة"}</small></label><input id="inv-files" type="file" accept=".pdf,.jpg,.jpeg,.png" multiple onChange={fileChange}/><span>PDF أو JPG أو PNG · حتى ١٠ ميجابايت للملف</span>{files.map((file,index) => <div className="inv-file" key={`${file.name}-${index}`}><span>{file.name} · {(file.size / 1048576).toFixed(1)} MB</span><button type="button" onClick={() => { replaceIndex.current = index; document.getElementById("inv-files")?.click(); }}>استبدال</button><button type="button" aria-label={`حذف ${file.name}`} onClick={() => setFiles(current => current.filter((_,i) => i !== index))}>إزالة</button></div>)}</div>
            <Check label="أوافق على مراجعة إعلان الفرصة وكراسة الشروط والالتزام بما ورد فيهما" checked={consent} onChange={setConsent}/>
            {error && <p className="inv-error" role="alert">{error}</p>}<button className="inv-primary" type="button" disabled={!!validationError} onClick={continueToReview}>مراجعة المشاركة <span>←</span></button>
          </div></div>}
          {step === "review" && <div className="inv-sheet-content"><span className="inv-kicker">تحققوا قبل الإرسال · ٠٢</span><h2 id="inv-dialog-title">مراجعة المشاركة</h2><div className="inv-review"><span>الخدمة</span><strong>{service.label}</strong><span>الفرصة</span><strong>{selected.title}</strong>{selected.type === "auction" && <><span>عرضكم المالي</span><strong>{asArabic(Number(offer))} ر.ع</strong></>}<span>المرفقات</span><strong>{files.length ? files.map(f => f.name).join("، ") : "بحسب مستندات الفرصة"}</strong></div><FeeBox type={selected.type}/><p className="inv-review-note">الإرسال هنا يسجل طلباً للمتابعة. لا يعني الترسية أو الموافقة، ولا يتم تحصيل مدفوعات في هذه الخطوة.</p>{error && <p className="inv-error" role="alert">{error}</p>}<button className="inv-primary" type="button" onClick={submit}>تأكيد تسجيل المشاركة <span>←</span></button><button className="inv-secondary" type="button" onClick={() => setStep("apply")}>العودة لتعديل البيانات</button></div>}
      {step === "receipt" && receipt && <div className="inv-sheet-content inv-receipt"><span className="inv-receipt-check">✓</span><span className="inv-kicker">تم تسجيل المشاركة</span><h2 id="inv-dialog-title">طلبكم قيد المتابعة</h2><p>رقم المتابعة</p><code>{receipt.id}</code><div className="inv-status-card"><strong>قيد المراجعة</strong><span>سيظهر تحديث مسار الطلب في «مشاركاتي». التسجيل لا يعني ترسية أو موافقة.</span></div><FeeBox type={receipt.service}/><button type="button" className="inv-primary" onClick={close}>العودة إلى مشاركاتي</button><a className="inv-source-link" href={sources[receipt.service]} target="_blank" rel="noreferrer">فتح وصف الخدمة الرسمي في Gov.om ↗</a></div>}
        </section></div>}
      {notificationOpen && <NotificationCenter
        onClose={() => setNotificationOpen(false)}
        onOpenRequest={(id) => setLocation(`/applications/${id}`)}
        onOpenLicense={() => setLocation("/licenses")}
      />}
      <style>{STYLES}</style>
    </main>
  </PhoneShell>;
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="inv-check"><input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)}/><span>{label}</span></label>;
}
function Eligibility({ type }: { type: InvestmentService }) {
  return <div className="inv-eligibility"><strong>أهلية المشاركة</strong>{type === "auction" ? <p>عضوية فردية أو مؤسسية في المنصة، ونشاط تجاري ساري، وجميع شركاء الشركة مسجلون في السجل التجاري.</p> : type === "opportunity" ? <p>للأعضاء من الشركات: مساهمة عُمانية أو خليجية لا تقل عن ٣٠٪ من رأس المال. في مناطق حظر تملك غير العُمانيين، مساهمة عُمانية خالصة لا تقل عن ٦٠٪، وفق المرسوم السلطاني ٢٩/٢٠١٨ والقرار الوزاري ٢٩٢/٢٠٢٠.</p> : <p>للأعضاء من الشركات؛ يتطلب الدخول بالسجل التجاري وإرفاق دراسة جدوى. الرسوم الثابتة والمخطط ومتطلبات القطعة حسب إعلان الفرصة.</p>}</div>;
}
function FeeBox({ type }: { type: InvestmentService }) {
  return <div className="inv-fee"><div><span>الرسم المنشور لهذه الخدمة</span><strong>{serviceFor(type).fee}</strong></div><p>{type === "auction" ? "رسم تقديم طلب المزاد؛ ليس اشتراكاً سنوياً أو مبلغ تأمين أو أجرة انتفاع." : type === "opportunity" ? "رسم التسجيل على خدمة الفرص الاستثمارية؛ لا يُضاف إليه اشتراك سنوي تلقائياً." : "اشتراك سنوي صالح سنة واحدة، يتيح التقديم على عدد غير محدود من المزادات والفرص. لا تُكرر رسوم العضوية على العضو الساري."}</p><small>أي مبالغ أخرى: حسب إعلان الفرصة وكراسة الشروط.</small></div>;
}

const STYLES = `
:root{--inv-navy:#0a1d3c;--inv-navy2:#17375f;--inv-gold:#c9a85f;--inv-gold-light:#ead49b;--inv-ivory:#f7f2e8;--inv-paper:#fffdf8;--inv-ink:#182942;--inv-muted:#737e8b}
.inv-screen{position:relative;isolation:isolate;display:flex;flex-direction:column;width:100%;height:100%;min-height:0;overflow:hidden;color:var(--inv-ink);background:var(--inv-ivory);font-family:'IBM Plex Sans Arabic',sans-serif;-webkit-font-smoothing:antialiased}
.inv-screen *{box-sizing:border-box}
.inv-screen button,.inv-screen input{font-family:'IBM Plex Sans Arabic',sans-serif}
.inv-header{position:relative;isolation:isolate;flex:none;min-height:0;padding:9px 20px 12px;overflow:hidden;color:#fff9ed;background:#0a1d3c url('/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/tatwir-business-district.jpg') center 51%/cover}
.inv-header:before{position:absolute;z-index:-1;inset:0;content:"";background:linear-gradient(90deg,rgba(7,22,46,.92),rgba(9,28,57,.82) 49%,rgba(9,27,54,.75)),linear-gradient(0deg,rgba(5,19,40,.56),transparent 78%)}
.inv-header:after{position:absolute;z-index:-1;left:-55px;top:8px;width:200px;height:200px;border:1px solid rgba(226,194,119,.23);border-radius:50%;box-shadow:0 0 0 13px rgba(226,194,119,.035),0 0 0 27px rgba(226,194,119,.025);content:"";pointer-events:none}
.inv-top{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;height:32px;color:#e7e5df;font-size:10px}
.inv-back{width:34px;height:34px;display:grid;place-items:center;padding:0;border:0;border-radius:0;color:#fff;background:transparent;cursor:pointer}
.inv-back svg{width:20px;height:20px;stroke-width:1.8}
.inv-back-placeholder{width:34px;height:34px;flex:none}
.inv-wordmark{color:#f0d48c;font:700 19px 'Noto Naskh Arabic',serif;letter-spacing:-.04em}
.inv-mark{width:31px;height:31px;display:grid;place-items:center;border:1px solid rgba(214,180,101,.72);border-radius:10px 10px 10px 3px;color:#f0d48c;font:700 16px 'Noto Naskh Arabic',serif}
.inv-hero{position:relative;z-index:1;max-width:300px;margin:11px 0 0}
.inv-eyebrow,.inv-kicker{font-size:9px;color:#dfc37d;letter-spacing:.025em}
.inv-hero h1{margin:3px 0 4px;color:#fff9ec;font:700 27px/1.14 'Noto Naskh Arabic',serif;letter-spacing:-.035em}
.inv-hero p{max-width:280px;margin:0;color:#e0e4e8;font-size:9px;line-height:1.65}
.inv-hero-meta{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding-top:7px;border-top:1px solid rgba(226,203,153,.23);color:#e4d5ac;font-size:8px}
.inv-scroll{flex:1;min-height:0;overflow-x:hidden;overflow-y:auto;padding:11px 16px 150px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#c1a56b transparent;-webkit-overflow-scrolling:touch}
.inv-scroll::-webkit-scrollbar,.inv-sheet::-webkit-scrollbar{width:4px}
.inv-scroll::-webkit-scrollbar-thumb,.inv-sheet::-webkit-scrollbar-thumb{border-radius:6px;background:#c1a56b}
.inv-tabs{display:flex;gap:5px;padding:4px;border:1px solid #e2d7c1;border-radius:12px;background:#efe8da}
.inv-tabs button{flex:1;min-height:34px;padding:5px 8px;border:0;border-radius:9px;color:#6e7782;background:transparent;font-size:10px;font-weight:600;cursor:pointer;transition:background .18s,color .18s}
.inv-tabs button[aria-selected=true]{color:#f8efd9;background:var(--inv-navy)}
.inv-tabs b{margin-right:5px;color:#e8ce8b}
.inv-intro{display:flex;align-items:end;justify-content:space-between;margin:15px 0 8px}
.inv-intro h2,.inv-list-heading h2{margin:2px 0 0;color:var(--inv-navy);font:700 18px/1.35 'Noto Naskh Arabic',serif}
.inv-kicker{color:#987a42}
.inv-index{color:#a98c50;font-size:9px}
.inv-service-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.inv-service{position:relative;min-width:0;min-height:67px;padding:7px 7px 6px;text-align:right;border:1px solid #ded1b4;border-radius:11px;color:#243750;background:linear-gradient(145deg,#fffdf8,#f8f3e9);cursor:pointer;transition:transform .18s,border-color .18s,background .18s}
.inv-service:active{transform:scale(.975)}
.inv-service[aria-pressed=true]{border-color:#b79755;background:#f1e6cc;box-shadow:inset 0 0 0 1px rgba(183,151,85,.12)}
.inv-service-number{position:absolute;top:6px;left:7px;color:#b69b61;font:500 8px ui-monospace,monospace}
.inv-service strong,.inv-service small{display:block}
.inv-service strong{margin-top:15px;color:#1d3553;font-size:8px;font-weight:700;line-height:1.4;white-space:nowrap}
.inv-service small{margin-top:1px;color:#83878a;font-size:7px}
.inv-search{height:37px;display:flex;align-items:center;gap:8px;margin-top:9px;padding:0 10px;border:1px solid #e2d8c5;border-radius:10px;color:#a3844c;background:#fffdf8}
.inv-search span{font-size:20px;line-height:1}
.inv-search input{width:100%;min-width:0;height:100%;padding:0;border:0;outline:0;color:var(--inv-ink);background:transparent;font-size:9px}
.inv-search input::placeholder{color:#96999b}
.inv-filter{display:flex;gap:5px;overflow-x:auto;margin:8px 0 11px;padding:1px 0 3px;scrollbar-width:none}
.inv-filter::-webkit-scrollbar{display:none}
.inv-filter button{flex:none;min-height:28px;padding:4px 10px;border:1px solid #e3d9c6;border-radius:20px;color:#747b83;background:#fdfaf4;font-size:8px;cursor:pointer;transition:background .18s,border-color .18s}
.inv-filter button[aria-pressed=true]{border-color:var(--inv-navy);color:#f7e8c0;background:var(--inv-navy)}
.inv-list-heading{display:flex;align-items:center;justify-content:space-between;margin:0 0 7px}
.inv-list-heading h2{font-size:16px}
.inv-list-heading span{color:#8b8c89;font-size:8px}
.inv-cards{display:grid;gap:9px}
.inv-card{position:relative;overflow:hidden;border:1px solid #e3d8c2;border-radius:14px;background:var(--inv-paper);box-shadow:0 4px 12px rgba(30,42,60,.05);animation:inv-rise .3s both}
.inv-card-image{position:relative;width:100%;height:104px;padding:0;display:block;overflow:hidden;border:0;background:#d4c8ad;cursor:pointer}
.inv-card-image:after{position:absolute;inset:42% 0 0;background:linear-gradient(transparent,rgba(7,23,45,.61));content:"";pointer-events:none}
.inv-card-image img{width:100%;height:100%;display:block;object-fit:cover;object-position:center 55%;transition:transform .35s}
.inv-card-image:hover img{transform:scale(1.025)}
.inv-card-image>span{position:absolute;z-index:1;right:9px;bottom:7px;padding:4px 7px;border:1px solid rgba(245,223,168,.55);border-radius:6px;color:#fff5de;background:rgba(7,26,53,.82);font-size:7px}
.inv-card-body{padding:8px 11px 9px}
.inv-card-location{display:flex;gap:6px;color:#987d4c;font-size:8px}
.inv-card h3{margin:2px 0;color:#152a48;font:700 15px/1.35 'Noto Naskh Arabic',serif}
.inv-card p{margin:0;color:#727d88;font-size:8px;line-height:1.65}
.inv-card-foot{display:flex;justify-content:space-between;align-items:center;margin-top:7px;padding-top:6px;border-top:1px solid #eee7da;color:#8a8d91;font-size:7px}
.inv-card-foot button{min-height:28px;padding:3px 2px;border:0;color:#193658;background:none;font-size:8px;font-weight:700;cursor:pointer}
.inv-card-foot b{margin-right:4px;color:#b28d4a}
.inv-card-index{position:absolute;left:9px;top:107px;color:#fff0c9;font:9px 'IBM Plex Sans Arabic',sans-serif}
.inv-empty{display:grid;justify-items:center;gap:8px;padding:23px 16px;border:1px dashed #d8c9a9;border-radius:15px;color:#657181;background:rgba(255,253,248,.76);text-align:center}
.inv-empty strong{color:var(--inv-navy);font:700 16px 'Noto Naskh Arabic',serif}
.inv-empty span{font-size:9px;line-height:1.8}
.inv-empty button{min-height:36px;padding:0 15px;border:1px solid #c3a15b;border-radius:9px;color:#183253;background:#f9f1e0;font-size:9px;font-weight:600;cursor:pointer}
.inv-empty-mark{width:39px;height:39px;display:grid;place-items:center;border:1px solid #ddc98d;border-radius:50%;color:#a4823d;font:700 19px 'Noto Naskh Arabic',serif}
.inv-ownership-note{margin-top:10px;padding:9px 10px;border-right:3px solid var(--inv-gold);border-radius:0 9px 9px 0;background:#eee7d9}
.inv-ownership-note strong,.inv-ownership-note span{display:block}
.inv-ownership-note strong{color:#193353;font-size:9px}
.inv-ownership-note span{margin-top:2px;color:#737d87;font-size:8px;line-height:1.6}
.inv-footer{display:flex;justify-content:space-between;margin-top:12px;padding:9px 2px 2px;border-top:1px solid #e4dac7;color:#8b8b86;font-size:8px}
.inv-footer a,.inv-source-link{color:#81683b;text-decoration:none}
.inv-bottomnav{z-index:4;flex:none;min-height:58px;display:flex;align-items:center;justify-content:space-around;padding:5px 10px calc(7px + env(safe-area-inset-bottom));border-top:1px solid rgba(209,188,143,.55);color:#dbe0e7;background:linear-gradient(110deg,#081a39,#102951 70%,#0c2043);box-shadow:0 -5px 16px rgba(15,30,53,.11)}
.inv-bottomnav button{min-width:62px;min-height:42px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:3px 8px;border:0;border-radius:10px;color:#d7dce5;background:transparent;font-size:8px;cursor:pointer}
.inv-bottomnav button span{font-size:16px;line-height:1.1}
.inv-bottomnav button[aria-current=page]{color:#f1d48f;background:rgba(213,174,93,.12)}
.inv-mine .inv-participation{padding:12px;border:1px solid #e1d5be;border-radius:14px;background:#fffdf8;box-shadow:0 4px 12px rgba(30,42,60,.04)}
.inv-part-head{display:flex;justify-content:space-between;gap:8px;color:#987a42;font-size:8px}
.inv-status{padding:4px 8px;border-radius:15px;color:#496c58;background:#e9f0e7;white-space:nowrap}
.inv-participation h3{margin:7px 0 1px;color:var(--inv-navy);font:700 15px 'Noto Naskh Arabic',serif}
.inv-participation code,.inv-receipt code{color:#6c5833;font:600 10px ui-monospace,monospace;letter-spacing:.04em}
.inv-offer-line{display:flex;justify-content:space-between;margin-top:8px;padding:7px 0;border-block:1px solid #eee7da;font-size:9px}
.inv-offer-line strong{color:#142e50}.inv-offer-line small{font-size:8px}
.inv-timeline{list-style:none;margin:11px 0;padding:0;display:grid;gap:0}
.inv-timeline li{position:relative;min-height:24px;padding:1px 20px 4px 0;color:#92969a;font-size:8px;line-height:1.55}
.inv-timeline li:not(:last-child):after{position:absolute;right:4px;top:12px;width:1px;height:18px;background:#ded7c8;content:""}
.inv-timeline i{position:absolute;right:0;top:3px;width:9px;height:9px;border:1px solid #c8c4ba;border-radius:50%;background:#fff}
.inv-timeline li.current{color:#193554;font-weight:700}
.inv-timeline li.current i{border:2px solid #bd994e;background:#f3e5bf}
.inv-timeline li.done i{border-color:#77927b;background:#77927b}
.inv-part-actions{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap}
.inv-part-actions button,.inv-part-actions a{min-height:30px;padding:5px 0;border:0;color:#735f39;background:none;font-size:8px;font-weight:600;text-decoration:underline;cursor:pointer}
.inv-overlay{position:absolute;z-index:20;inset:0;display:flex;align-items:flex-end;overflow:hidden;background:rgba(5,18,38,.58);animation:inv-fade .18s}
.inv-sheet{width:100%;max-height:calc(100% - 18px);min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;border:1px solid rgba(209,188,143,.45);border-bottom:0;border-radius:23px 23px 0 0;background:var(--inv-paper);box-shadow:0 -10px 35px rgba(5,18,38,.24);animation:inv-up .23s}
.inv-sheet-handle{width:37px;height:4px;margin:8px auto 7px;border-radius:5px;background:#d9d1c2}
.inv-sheet-top{display:flex;justify-content:space-between;align-items:center;padding:0 17px 8px;color:#987a42;font-size:8px}
.inv-sheet-top button{width:32px;height:32px;display:grid;place-items:center;padding:0;border:1px solid #e8dfce;border-radius:50%;color:#576374;background:#fff;font-size:20px;cursor:pointer}
.inv-detail-image{width:100%;height:112px;display:block;object-fit:cover;object-position:center 53%}
.inv-sheet-content{padding:11px 17px calc(17px + env(safe-area-inset-bottom))}
.inv-sheet-content h2{margin:3px 0;color:var(--inv-navy);font:700 21px/1.3 'Noto Naskh Arabic',serif}
.inv-sheet-content>p{margin:4px 0 10px;color:#737d88;font-size:9px;line-height:1.75}
.inv-terms,.inv-eligibility,.inv-legal{display:grid;gap:3px;margin:8px 0;padding:9px 10px;border:1px solid #eee5d4;border-radius:10px;background:#faf6ed}
.inv-terms strong,.inv-eligibility strong,.inv-legal strong{color:#233a57;font-size:9px}
.inv-terms span,.inv-eligibility p,.inv-legal p{margin:0 0 3px;color:#6e7884;font-size:8px;line-height:1.7}
.inv-fee{margin:9px 0;padding:10px;border:1px solid #dac696;border-radius:11px;background:#f7f0e1}
.inv-fee>div{display:flex;align-items:center;justify-content:space-between;gap:8px}
.inv-fee>div span{color:#6f7480;font-size:8px}
.inv-fee>div strong{color:#142d4f;font:700 12px 'IBM Plex Sans Arabic',sans-serif;text-align:left}
.inv-fee p{margin:6px 0 3px;color:#626e7b;font-size:8px;line-height:1.7}
.inv-fee>small{color:#947744;font-size:7px}
.inv-source-link{display:block;min-height:28px;margin:6px 0 8px;padding:5px 0;font-size:8px}
.inv-primary,.inv-secondary{width:100%;min-height:43px;padding:8px 12px;border:1px solid #c3a25c;border-radius:11px;color:#fff8e8;background:var(--inv-navy);font-size:10px;font-weight:600;cursor:pointer;transition:transform .18s,background .18s}
.inv-primary:active,.inv-secondary:active{transform:scale(.99)}
.inv-primary span{float:left;color:#f2d48e;font-size:15px}
.inv-primary:disabled{border-color:#d7d1c4;color:#858982;background:#e9e5dc;cursor:not-allowed;opacity:.8}
.inv-secondary{margin-top:7px;border-color:#d8c9aa;color:#253b56;background:#f5efe2}
.inv-checks{display:grid;gap:7px;margin:10px 0}
.inv-check{min-height:30px;display:flex;align-items:flex-start;gap:8px;color:#39485b;font-size:9px;line-height:1.65;cursor:pointer}
.inv-check input{flex:none;width:17px;height:17px;margin:1px 0 0;accent-color:#18385b}
.inv-checks>a{display:inline-block;min-height:28px;margin-right:25px;padding:4px 0;color:#896c36;font-size:8px}
.inv-legal{display:block;border-color:#d9c58e;background:#f7f0e1}
.inv-legal p{margin:4px 0 0}
.inv-field{display:grid;gap:5px;margin:10px 0}
.inv-field label,.inv-upload>label{color:#243a56;font-size:9px;font-weight:700}
.inv-field label small,.inv-upload label small{color:#9a7d48;font-size:7px}
.inv-field input{width:100%;min-height:42px;padding:0 10px;border:1px solid #dcd1ba;border-radius:9px;color:#1a2f4c;background:#fff;font:12px ui-monospace,monospace;direction:ltr;text-align:right}
.inv-field>small,.inv-upload>span{color:#858b91;font-size:7px}
.inv-upload{display:grid;gap:6px;margin:10px 0;padding:9px;border:1px dashed #cabb98;border-radius:10px;background:#fbf8f1}
.inv-upload input[type=file]{width:100%;max-width:100%;font-size:8px;color:#657080}
.inv-file{display:flex;align-items:center;justify-content:space-between;gap:5px;padding-top:5px;border-top:1px solid #e9e1d2;color:#556273;font-size:7px}
.inv-file span{min-width:0;overflow-wrap:anywhere}
.inv-file button{min-height:28px;flex:none;padding:3px 5px;border:0;color:#765f36;background:transparent;font-size:8px;cursor:pointer}
.inv-file button:last-child{color:#93645a}
.inv-error{padding:7px 9px!important;border:1px solid #efd2cb;border-radius:8px;color:#963e36!important;background:#f8e8e4;font-size:8px!important}
.inv-review{display:grid;grid-template-columns:.8fr 1.2fr;gap:8px;padding:10px;border:1px solid #e8dfce;border-radius:11px;background:#fbf8f1}
.inv-review span{color:#7c858e;font-size:8px}
.inv-review strong{color:#1c3452;font-size:8px;overflow-wrap:anywhere}
.inv-review-note{padding:8px!important;border-right:2px solid #c5a35e;background:#f8f3e8}
.inv-receipt{text-align:center;padding-top:16px}
.inv-receipt-check{width:42px;height:42px;display:grid;place-items:center;margin:0 auto 9px;border:1px solid #d2e1d0;border-radius:50%;color:#406b52;background:#e6eee5;font-size:20px}
.inv-receipt .inv-kicker{display:block}
.inv-receipt code{display:block;margin:8px auto 12px;font-size:14px}
.inv-status-card{display:grid;gap:4px;margin:10px 0;padding:10px;border:1px solid #dce5d9;border-radius:10px;color:#516b56;background:#f1f6ef;text-align:right}
.inv-status-card strong{font-size:10px}
.inv-status-card span{font-size:8px;line-height:1.7}
.inv-receipt .inv-fee{text-align:right}
.inv-receipt .inv-source-link{margin:8px auto 0}
.inv-screen :is(button,a,input):focus-visible{outline:2px solid #b38b40;outline-offset:2px}
.inv-bottomnav button:focus-visible,.inv-screen :is(button,a,input):focus-visible{outline-color:#d7b65f}
.inv-screen :is(.inv-top,.inv-eyebrow,.inv-hero p,.inv-hero-meta,.inv-kicker,.inv-index,.inv-service-number,.inv-service small,.inv-filter button,.inv-list-heading span,.inv-card-image>span,.inv-card-location,.inv-card-foot,.inv-ownership-note span,.inv-footer,.inv-bottomnav button,.inv-part-head,.inv-sheet-top,.inv-source-link){font-size:11px;line-height:1.65}
.inv-service strong{font-size:12px;line-height:1.6;white-space:normal;overflow-wrap:normal}
.inv-service{min-height:90px}
.inv-screen :is(.inv-card p,.inv-empty span,.inv-ownership-note strong,.inv-offer-line,.inv-timeline li,.inv-sheet-content>p,.inv-terms span,.inv-eligibility p,.inv-legal p,.inv-fee p,.inv-check,.inv-review-note,.inv-status-card span){font-size:13px;line-height:1.85}
.inv-card h3{font-size:19px}
.inv-screen :is(.inv-card-foot button,.inv-empty button,.inv-part-actions button,.inv-part-actions a,.inv-primary,.inv-secondary,.inv-source-link){min-height:44px;font-size:12px}
.inv-screen :is(.inv-terms strong,.inv-eligibility strong,.inv-legal strong,.inv-status-card strong,.inv-fee small,.inv-field small,.inv-upload>span,.inv-file,.inv-review){font-size:12px;line-height:1.8}
.inv-screen :is(.inv-search input,.inv-field input){font-size:14px;min-height:44px}
.inv-sheet-top button{width:44px;height:44px}
.inv-tabs button{font-size:13px}
.inv-primary:disabled{opacity:.45;cursor:not-allowed}
@keyframes inv-rise{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
@keyframes inv-fade{from{opacity:0}to{opacity:1}}
@keyframes inv-up{from{opacity:.8;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:350px){.inv-scroll{padding-inline:11px}.inv-header{padding-inline:15px}.inv-service strong{font-size:11px}.inv-service-row{gap:4px}.inv-sheet-content{padding-inline:13px}}
@media(max-height:680px){.inv-header{padding-top:6px;padding-bottom:8px}.inv-hero{margin-top:6px}.inv-hero h1{font-size:23px}.inv-detail-image{height:88px}.inv-sheet-content{padding-top:8px}.inv-terms,.inv-eligibility,.inv-legal{margin:6px 0;padding:7px 9px}}
@media(prefers-reduced-motion:reduce){.inv-screen *, .inv-screen *:before,.inv-screen *:after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
`;
