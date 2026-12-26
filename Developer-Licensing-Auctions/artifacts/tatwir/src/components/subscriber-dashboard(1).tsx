import { useState, type ChangeEvent, type FormEvent } from "react";
import { useLocation } from "wouter";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ExternalLink,
  FileCheck2,
  Gavel,
  Landmark,
  Layers,
  Plus,
  Receipt,
  Scale,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import {
  getVisitorLicenseService,
  VisitorLicenseCatalog,
  type VisitorLicenseService,
} from "@/components/visitor-license-catalog";
import { ServiceFeeCheckout } from "@/components/service-fee-checkout";
import { useAuthSession } from "@/lib/auth";
import { formatSize, img } from "@/lib/tatwir";
import "@/styles/visitor-license-catalog.css";

type DashboardView =
  | "home"
  | "licenses"
  | "usufruct"
  | "choose-invest"
  | "opportunities"
  | "suggest-project";

type UsufructSubItem = "sale" | "usufruct" | null;

export interface SubscriberDashboardProps {
  accountType: "organization" | "individual";
  registrationScope: "oman" | "outside" | null;
  companyType: string;
  commercialRegister: string;
  organizationName: string;
  country: string;
  companySize: string;
  email: string;
  phone: string;
  companyDisplayName?: string;
  planTitle: string;
  planPrice: number;
  paymentMethod: "apple-pay" | "visa";
  paymentReference: string;
  paymentDate: string;
  authError: string;
  isSubmittingAccount: boolean;
  onCreateAccount?: () => void;
  onBackToReceipt?: () => void;
  mode?: "registration" | "sign-in";
  onSignOut?: () => void;
}

const serviceDetails: Record<
  Exclude<DashboardView, "home" | "licenses" | "usufruct">,
  {
    title: string;
    eyebrow: string;
    summary: string;
    bullets: string[];
    officialHref: string;
    officialLabel: string;
  }
> = {
  "choose-invest": {
    title: "اختر واستثمر",
    eyebrow: "الخدمات الاستثمارية",
    summary:
      "تتيح خدمة «اختر واستثمر» للمستثمرين والمطورين استعراض الأراضي والفرص المتاحة مباشرة وفق الاشتراطات المنشورة في دليل المنصة.",
    bullets: [
      "استعراض الفرص المطروحة وشروط التأهيل المعلنة لكل موقع.",
      "الاشتراك السنوي للمؤسسات يغطي الوصول للفرص وفق الضوابط الرسمية.",
      "تُراجع الطلبات والمستندات عبر مركز خدمات التطوير العقاري.",
    ],
    officialHref: "https://gov.om/w/request-a-usufruct-contract-in-tatweer-platform-",
    officialLabel: "عرض تفاصيل الخدمة الرسمية",
  },
  opportunities: {
    title: "الفرص الاستثمارية",
    eyebrow: "الخدمات الاستثمارية",
    summary:
      "استعراض الفرص الاستثمارية العقارية المطروحة بنظام التقييم الفني والمالي مع كراسات الشروط والضوابط المعتمدة.",
    bullets: [
      "تقديم العروض الفنية والمالية وفق كراسة الشروط لكل فرصة.",
      "الاطلاع على متطلبات التأهيل والمدة الزمنية المحددة للتقديم.",
      "متابعة المراحل والإشعارات عبر بوابة الوزارة المختصة.",
    ],
    officialHref: "https://gov.om/w/get-a-usufruct-contract-for-investment-opportunities",
    officialLabel: "عرض تفاصيل الفرص الرسمية",
  },
  "suggest-project": {
    title: "اقتراح مشروع",
    eyebrow: "المبادرات والمشاريع",
    summary:
      "تقديم أفكار ومقترحات مشاريع التطوير العقاري لدراستها وفق معايير التخطيط العمراني والأولويات التنموية.",
    bullets: [
      "تحديد نوع المشروع المقترح والموقع المستهدف والفكرة الأولية.",
      "إرفاق التصور المبدئي ودراسة الجدوى الأولية عند التقديم.",
      "مراجعة المقترح من الجهات المختصة وفق الإجراءات المعتمدة.",
    ],
    officialHref: "https://gov.om/ar",
    officialLabel: "الانتقال إلى البوابة الرسمية",
  },
};

export function SubscriberDashboard({
  accountType,
  registrationScope,
  companyType,
  commercialRegister,
  organizationName,
  country,
  companySize,
  email,
  phone,
  companyDisplayName,
  planTitle,
  planPrice,
  paymentMethod,
  paymentReference,
  paymentDate,
  authError,
  isSubmittingAccount,
  onCreateAccount,
  onBackToReceipt,
  mode = "registration",
  onSignOut,
}: SubscriberDashboardProps) {
  const [, setLocation] = useLocation();
  const session = useAuthSession();
  const [view, setView] = useState<DashboardView>("home");
  const [selectedLicenseId, setSelectedLicenseId] = useState<string | null>(null);
  const [applyingServiceId, setApplyingServiceId] = useState<string | null>(null);
  const [selectedUsufruct, setSelectedUsufruct] = useState<UsufructSubItem>(null);

  const isOrg = accountType === "organization";
  const displayName = companyDisplayName || (isOrg
    ? registrationScope === "outside"
      ? organizationName || "مؤسسة دولية"
      : companyType || "مؤسسة مسجلة"
    : "حساب مستخدم");

  const secondaryInfo = isOrg
    ? registrationScope === "outside"
      ? [country, companySize].filter(Boolean).join(" · ")
      : commercialRegister
        ? `سجل تجاري: ${commercialRegister}`
        : "مسجلة في سلطنة عُمان"
    : phone || email;

  if (view === "licenses") {
    const applyingService = applyingServiceId ? getVisitorLicenseService(applyingServiceId) : undefined;
    if (applyingService) {
      return (
        <div className="sub-view" data-testid="subscriber-view-license-apply">
          <button
            type="button"
            className="tw-company-login-back"
            onClick={() => setApplyingServiceId(null)}
            data-testid="button-subscriber-back"
          >
            <ArrowRight size={14} aria-hidden="true" />
            العودة لتفاصيل {applyingService.kind === "تصريح" ? "التصريح" : "الترخيص"}
          </button>

          <SubscriberServiceApplication
            key={applyingService.id}
            service={applyingService}
            companyName={displayName}
            onDone={() => {
              setApplyingServiceId(null);
              setSelectedLicenseId(null);
            }}
          />
        </div>
      );
    }

    return (
      <div className="sub-view" data-testid="subscriber-view-licenses">
        <button
          type="button"
          className="tw-company-login-back"
          onClick={() => {
            if (selectedLicenseId) {
              setSelectedLicenseId(null);
            } else {
              setView("home");
            }
          }}
          data-testid="button-subscriber-back"
        >
          <ArrowRight size={14} aria-hidden="true" />
          {selectedLicenseId ? "العودة لقائمة التراخيص والتصاريح" : "العودة إلى صفحة الخدمات"}
        </button>

        <VisitorLicenseCatalog
          selectedServiceId={selectedLicenseId}
          onSelectedServiceIdChange={setSelectedLicenseId}
          onApply={(serviceId) => {
            if (session.data?.user) {
              setLocation(`/services/${serviceId}/apply`);
            } else {
              setApplyingServiceId(serviceId);
            }
          }}
          applyLabel="ابدأ الخدمة"
        />
      </div>
    );
  }

  if (view === "usufruct") {
    return (
      <div className="sub-view" data-testid="subscriber-view-usufruct">
        <button
          type="button"
          className="tw-company-login-back"
          onClick={() => {
            setView("home");
            setSelectedUsufruct(null);
          }}
          data-testid="button-subscriber-back"
        >
          <ArrowRight size={14} aria-hidden="true" />
          العودة إلى صفحة الخدمات
        </button>

        <section className="sub-detail-card">
          <div className="ls-eyebrow">خدمات حق الانتفاع</div>
          <h1>حق الانتفاع</h1>
          <p className="sub-detail-desc">
            اختر نوع المزادات المتاحة ضمن خدمة حق الانتفاع لاستعراض التفاصيل والاشتراطات:
          </p>

          <div className="sub-usufruct-list">
            <button
              type="button"
              className={`sub-usufruct-card${selectedUsufruct === "sale" ? " is-active" : ""}`}
              onClick={() => setSelectedUsufruct(selectedUsufruct === "sale" ? null : "sale")}
              data-testid="button-usufruct-sale"
            >
              <span className="sub-usufruct-icon" aria-hidden="true">
                <Gavel size={19} />
              </span>
              <span className="sub-usufruct-copy">
                <strong>مزادات البيع</strong>
                <small>المزايدة على الأراضي والعقارات المطروحة للبيع وفق الشروط المعلنة</small>
              </span>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>

            {selectedUsufruct === "sale" && (
              <div className="sub-usufruct-panel" data-testid="panel-usufruct-sale">
                <p>
                  تتيح مزادات البيع للمشتركين الاطلاع على الإعلانات وشروط المزايدة ومواعيد الطرح
                  المعلنة عبر البوابة الرسمية.
                </p>
                <a
                  className="sub-official-link"
                  href="https://gov.om/ar"
                  target="_blank"
                  rel="noreferrer"
                >
                  عرض التفاصيل الرسمية لمزادات البيع
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            )}

            <button
              type="button"
              className={`sub-usufruct-card${selectedUsufruct === "usufruct" ? " is-active" : ""}`}
              onClick={() =>
                setSelectedUsufruct(selectedUsufruct === "usufruct" ? null : "usufruct")
              }
              data-testid="button-usufruct-auctions"
            >
              <span className="sub-usufruct-icon" aria-hidden="true">
                <Scale size={19} />
              </span>
              <span className="sub-usufruct-copy">
                <strong>مزادات الانتفاع</strong>
                <small>المزايدة على أراضي حق الانتفاع للاستثمار والتطوير العقاري</small>
              </span>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>

            {selectedUsufruct === "usufruct" && (
              <div className="sub-usufruct-panel" data-testid="panel-usufruct-auctions">
                <p>
                  تُطرح أراضي حق الانتفاع بنظام المزايدة لأعلى سعر وفق كراسة الشروط المعتمدة
                  ومتطلبات التأهيل في منصة تطوير.
                </p>
                <a
                  className="sub-official-link"
                  href="https://gov.om/w/request-for-granting-the-right-of-use-contract-for-the-tatweer-platform-tender-"
                  target="_blank"
                  rel="noreferrer"
                >
                  عرض التفاصيل الرسمية لمزادات الانتفاع
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  if (view !== "home") {
    const detail = serviceDetails[view];
    return (
      <div className="sub-view" data-testid={`subscriber-view-${view}`}>
        <button
          type="button"
          className="tw-company-login-back"
          onClick={() => setView("home")}
          data-testid="button-subscriber-back"
        >
          <ArrowRight size={14} aria-hidden="true" />
          العودة إلى صفحة الخدمات
        </button>

        <section className="sub-detail-card">
          <div className="ls-eyebrow">{detail.eyebrow}</div>
          <h1>{detail.title}</h1>
          <p className="sub-detail-desc">{detail.summary}</p>
          <ul className="ls-list sub-detail-list">
            {detail.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <a
            className="sub-official-link"
            href={detail.officialHref}
            target="_blank"
            rel="noreferrer"
          >
            {detail.officialLabel}
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </section>
      </div>
    );
  }

  return (
    <div className="sub-dashboard" data-testid="subscriber-dashboard">
      <section className="ls-hero sub-hero">
        <div className="ls-hero-row">
          <span className="sub-hero-pill">
            {isOrg ? <Building2 size={12} aria-hidden="true" /> : <User size={12} aria-hidden="true" />}
            {isOrg ? "صفحة المؤسسة" : "صفحة المستخدم"}
          </span>
          <span className="sub-plan-pill">
            <BadgeCheck size={12} aria-hidden="true" />
            {planPrice} ر.ع
          </span>
        </div>

        <h2>مرحبًا، {displayName}</h2>
        <p>{secondaryInfo}</p>
        {email && <p className="sub-hero-email" dir="ltr">{email}</p>}

        <div className="sub-hero-meta">
          <div>
            <span>الباقة المختارة</span>
            <strong>{planTitle}</strong>
          </div>
          <div>
            <span>مرجع الدفع</span>
            <strong dir="ltr">{paymentReference}</strong>
          </div>
        </div>
      </section>

      <section className="sub-services-section" aria-label="خدمات المنصة">
        <div className="sub-section-head">
          <h2>الخدمات المتاحة</h2>
          <span>5 خدمات</span>
        </div>

        <div className="sub-services-grid">
          <button
            type="button"
            className="sub-service-card"
            onClick={() => {
              setSelectedLicenseId(null);
              setView("licenses");
            }}
            data-testid="subscriber-service-licenses"
          >
            <span className="sub-service-photo">
              <img src={img("company-license-city.jpg")} alt="" loading="lazy" />
              <span className="sub-service-icon" aria-hidden="true"><FileCheck2 size={18} /></span>
            </span>
            <span className="sub-service-copy">
              <strong>التصاريح والتراخيص</strong>
              <small>جميع التراخيص والتصاريح العقارية</small>
            </span>
          </button>

          <button
            type="button"
            className="sub-service-card"
            onClick={() => {
              setSelectedUsufruct(null);
              setView("usufruct");
            }}
            data-testid="subscriber-service-usufruct"
          >
            <span className="sub-service-photo">
              <img src={img("tatwir-investment-land.jpg")} alt="" loading="lazy" />
              <span className="sub-service-icon" aria-hidden="true"><Gavel size={18} /></span>
            </span>
            <span className="sub-service-copy">
              <strong>حق الانتفاع</strong>
              <small>مزادات البيع · مزادات الانتفاع</small>
            </span>
          </button>

          <button
            type="button"
            className="sub-service-card"
            onClick={() => setView("choose-invest")}
            data-testid="subscriber-service-choose-invest"
          >
            <span className="sub-service-photo">
              <img src={img("company-investment-coast.jpg")} alt="" loading="lazy" />
              <span className="sub-service-icon" aria-hidden="true"><Landmark size={18} /></span>
            </span>
            <span className="sub-service-copy">
              <strong>اختر واستثمر</strong>
              <small>استثمار مباشر للأراضي المتاحة</small>
            </span>
          </button>

          <button
            type="button"
            className="sub-service-card"
            onClick={() => setView("opportunities")}
            data-testid="subscriber-service-opportunities"
          >
            <span className="sub-service-photo">
              <img src={img("company-investment-urban.jpg")} alt="" loading="lazy" />
              <span className="sub-service-icon" aria-hidden="true"><Layers size={18} /></span>
            </span>
            <span className="sub-service-copy">
              <strong>الفرص الاستثمارية</strong>
              <small>فرص التطوير والتقييم الفني</small>
            </span>
          </button>

          <button
            type="button"
            className="sub-service-card sub-service-card-center"
            onClick={() => setView("suggest-project")}
            data-testid="subscriber-service-suggest-project"
          >
            <span className="sub-service-photo">
              <img src={img("tatwir-business-district.jpg")} alt="" loading="lazy" />
              <span className="sub-service-icon" aria-hidden="true"><Sparkles size={18} /></span>
            </span>
            <span className="sub-service-copy">
              <strong>اقتراح مشروع</strong>
              <small>تقديم مبادرات ومقترحات المشاريع</small>
            </span>
          </button>
        </div>
      </section>

      {mode === "sign-in" ? (
        <section className="sub-account-box" aria-label="إدارة الجلسة">
          <button
            type="button"
            className="th-secondary-btn"
            style={{ width: "100%" }}
            onClick={onSignOut}
            data-testid="button-preview-sign-out"
          >
            تسجيل الخروج
          </button>
        </section>
      ) : (
        <section className="sub-account-box" aria-label="تفاصيل الاشتراك">
          <div className="sub-account-box-head">
            <ShieldCheck size={16} aria-hidden="true" />
            <strong>تم إنشاء الحساب بنجاح</strong>
          </div>
          <p>
            تفاصيل الدفع ({paymentMethod === "apple-pay" ? "Apple Pay" : "Visa"} · {paymentDate}) مسجّلة لهذه الجلسة ولا يتم خصم أي مبلغ حقيقي.
          </p>
          <button
            type="button"
            className="th-secondary-btn"
            style={{ width: "100%" }}
            onClick={onBackToReceipt}
            data-testid="button-view-payment-receipt"
          >
            <Receipt size={14} aria-hidden="true" style={{ marginLeft: 5, verticalAlign: "middle" }} />
            عرض تفاصيل الدفع
          </button>
        </section>
      )}
    </div>
  );
}

type LocalAttachmentSlot =
  | { state: "ready"; name: string; size: number }
  | { state: "error"; name?: string; error: string };

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

function isSupportedAttachment(file: File) {
  const type = file.type.toLowerCase();
  return (
    type === "application/pdf" ||
    type === "image/jpeg" ||
    type === "image/png" ||
    /\.(pdf|jpe?g|png)$/i.test(file.name)
  );
}

function hasServiceFee(fee: string) {
  return !/^0(\s|$)/.test(fee.trim());
}

function SubscriberServiceApplication({
  service,
  companyName,
  onDone,
}: {
  service: VisitorLicenseService;
  companyName: string;
  onDone: () => void;
}) {
  const requirements = service.requirements ?? [];
  const feeRequired = hasServiceFee(service.fee);
  const [project, setProject] = useState("");
  const [slots, setSlots] = useState<Record<string, LocalAttachmentSlot>>({});
  const [accepted, setAccepted] = useState(false);
  const [simulationAccepted, setSimulationAccepted] = useState(!feeRequired);
  const [showCheckout, setShowCheckout] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const attach = (requirement: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const error = !isSupportedAttachment(file)
      ? "اختر ملف PDF أو JPG أو PNG."
      : file.size === 0
        ? "الملف فارغ؛ اختر ملفاً آخر."
        : file.size > MAX_ATTACHMENT_BYTES
          ? "حجم الملف أكبر من ١٠ ميجابايت."
          : file.name.length > 180
            ? "اسم الملف طويل جداً."
            : "";
    if (error) {
      setSlots((prev) => ({ ...prev, [requirement]: { state: "error", name: file.name, error } }));
      return;
    }
    setSlots((prev) => ({ ...prev, [requirement]: { state: "ready", name: file.name, size: file.size } }));
  };

  const remove = (requirement: string) => {
    setSlots((prev) => {
      const next = { ...prev };
      delete next[requirement];
      return next;
    });
  };

  const readyCount = requirements.filter((req) => slots[req]?.state === "ready").length;
  const projectOk = project.trim().length >= 2;
  const complete = readyCount === requirements.length && projectOk && accepted && simulationAccepted;

  const finalizeSubmission = () => {
    const suffix = Math.random().toString(36).slice(2, 10).toUpperCase();
    setShowCheckout(false);
    setSubmittedRef(`TW-${new Date().getFullYear()}-${suffix}`);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!complete) return;
    if (feeRequired) {
      setShowCheckout(true);
      return;
    }
    finalizeSubmission();
  };

  if (showCheckout) {
    return (
      <ServiceFeeCheckout
        serviceTitle={service.title}
        projectName={project.trim()}
        feeLabel={service.fee}
        onConfirm={finalizeSubmission}
        onBack={() => setShowCheckout(false)}
      />
    );
  }

  if (submittedRef) {
    return (
      <section className="ls-card" data-testid="card-local-application-receipt">
        <div className="ls-card-head">
          <h2>تم تجهيز الطلب</h2>
          <span>{service.kind}</span>
        </div>
        <p className="ls-eligibility">
          تم تسجيل طلب <strong>{service.title}</strong> للمشروع <strong>{project.trim()}</strong> برقم مرجعي مؤقت <strong dir="ltr">{submittedRef}</strong>.
        </p>
        {requirements.length > 0 && (
          <ul className="ls-list">
            {requirements.map((req) => {
              const slot = slots[req];
              return (
                <li key={req}>
                  {req} {slot?.state === "ready" ? `— ${slot.name}` : ""}
                </li>
              );
            })}
          </ul>
        )}
        <p className="ls-note" style={{ marginTop: 10 }}>
          {feeRequired
            ? `تم تسجيل رسم الخدمة (${service.fee}) دون خصم مبلغ فعلي. لحفظ المرفقات على الخادم بشكل دائم، يلزم ربط الحساب بالمؤسسة من الإدارة.`
            : "لحفظ المرفقات على الخادم بشكل دائم، يلزم ربط الحساب بالمؤسسة من الإدارة."}
        </p>
        <button type="button" className="ls-primary" onClick={onDone} data-testid="button-local-receipt-done">
          العودة لقائمة التراخيص والتصاريح
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={onSubmit} data-testid={`form-local-apply-${service.id}`}>
      <div className="ls-heading">
        <div>
          <div className="ls-eyebrow">تقديم طلب خدمة</div>
          <h1>{service.title}</h1>
          <p>أرفق المستندات المطلوبة لإكمال طلب المؤسسة.</p>
        </div>
      </div>

      <section className="ls-card">
        <div className="ls-card-head">
          <h2>بيانات الطلب</h2>
          <span>{companyName}</span>
        </div>
        <label className="ls-field-label" htmlFor="sub-la-project">
          اسم النشاط أو المشروع <span aria-hidden="true">*</span>
        </label>
        <input
          id="sub-la-project"
          className="ls-input"
          required
          minLength={2}
          maxLength={200}
          value={project}
          onChange={(e) => setProject(e.target.value)}
          placeholder="أدخل اسم النشاط أو المشروع"
          data-testid="input-local-project"
        />
        {project.length > 0 && !projectOk && <p className="la-error">الاسم قصير جداً.</p>}
      </section>

      <section className="ls-card">
        <div className="ls-card-head">
          <h2>إرفاق المستندات</h2>
          <span data-testid="text-local-upload-count">{readyCount} / {requirements.length}</span>
        </div>
        {requirements.length > 0 ? (
          <>
            <p className="la-help">أرفق مستنداً لكل متطلب. PDF أو JPG أو PNG، حتى ١٠ ميجابايت لكل ملف.</p>
            <div className="la-uploads">
              {requirements.map((req, index) => {
                const slot = slots[req];
                const cls = slot?.state === "ready" ? "attached" : slot?.state === "error" ? "failed" : "";
                return (
                  <div className={`la-upload ${cls}`} key={req} data-testid={`local-upload-slot-${index}`}>
                    <div className="la-upload-heading">
                      <span className="la-file-icon" aria-hidden="true">
                        {slot?.state === "ready" ? <Check /> : slot?.state === "error" ? <AlertTriangle /> : <Plus />}
                      </span>
                      <strong>{req}</strong>
                    </div>
                    {slot?.state === "ready" && (
                      <div className="la-file-name">
                        <span dir="auto">{slot.name} — {formatSize(slot.size)}</span>
                        <button type="button" onClick={() => remove(req)} aria-label={`حذف مرفق ${req}`}>
                          حذف
                        </button>
                      </div>
                    )}
                    <label className="la-attach" htmlFor={`sub-la-file-${index}`}>
                      {slot?.state === "ready" ? "استبدال الملف" : slot?.state === "error" ? "اختيار ملف آخر" : "إرفاق المستند"}
                      <input
                        id={`sub-la-file-${index}`}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        onChange={(e) => attach(req, e)}
                        data-testid={`input-local-file-${index}`}
                      />
                    </label>
                    {slot?.state === "error" && (
                      <p className="la-error" role="alert">
                        {slot.name ? <span dir="auto">{slot.name}: </span> : null}
                        {slot.error}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <p className="la-help" data-testid="text-local-no-named-attachments">
            لم تحدد صفحة الخدمة أو نموذجها المنشور أسماء مرفقات منفصلة؛ يمكنك المتابعة بإكمال بيانات الطلب والموافقة على الشروط.
          </p>
        )}
      </section>

      {service.conditions && service.conditions.length > 0 && (
        <section className="ls-card">
          <div className="ls-card-head">
            <h2>الاشتراطات والشروط</h2>
            <span>{service.kind}</span>
          </div>
          <ul className="ls-list">
            {service.conditions.map((cond) => <li key={cond}>{cond}</li>)}
          </ul>
          <label className="la-consent" style={{ marginTop: 10 }}>
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              data-testid="checkbox-local-accept"
            />
            <span>أقر بصحة البيانات والمستندات المرفقة، وأوافق على شروط الخدمة.</span>
          </label>
        </section>
      )}

      {(!service.conditions || service.conditions.length === 0) && (
        <section className="ls-card">
          <label className="la-consent">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              data-testid="checkbox-local-accept"
            />
            <span>أقر بصحة البيانات والمستندات المرفقة.</span>
          </label>
        </section>
      )}

      <section className="ls-card">
        <div className="ls-card-head">
          <h2>رسوم الخدمة</h2>
          <span>{service.fee}</span>
        </div>
        {feeRequired ? (
          <label className="la-consent">
            <input
              type="checkbox"
              checked={simulationAccepted}
              onChange={(e) => setSimulationAccepted(e.target.checked)}
              data-testid="checkbox-local-simulated-payment"
            />
            <span>أوافق على رسم الخدمة الموضح ({service.fee}). لن يُخصم مبلغ حقيقي.</span>
          </label>
        ) : (
          <p className="ls-note">لا توجد رسوم منشورة لهذه الخدمة.</p>
        )}
      </section>

      <div className="la-summary">
        <span>جاهزية الطلب</span>
        <strong>{complete ? "مكتمل وجاهز للإرسال" : "أكمل البيانات والمرفقات والموافقة"}</strong>
      </div>

      <button
        type="submit"
        className="ls-primary"
        disabled={!complete}
        style={{ minHeight: 48, marginTop: 10 }}
        data-testid="button-local-submit"
      >
        {feeRequired ? "دفع الرسوم وإرسال الطلب" : "إرسال الطلب"} <span aria-hidden="true">←</span>
      </button>
    </form>
  );
}
