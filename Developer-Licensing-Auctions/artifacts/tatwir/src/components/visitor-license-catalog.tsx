import { useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, FileText, LayoutGrid } from "lucide-react";
import {
  SERVICE_APPLICATION_ORDER,
  type ServicePrerequisite,
} from "@/lib/service-prerequisites";

export type VisitorLicenseService = {
  id: string;
  title: string;
  kind: "ترخيص" | "تصريح";
  fee: string;
  icon: string;
  image: string;
  category?: string;
  processingDuration?: string;
  description: string;
  eligibility?: string;
  requirements?: string[];
  conditions?: string[];
};

export const visitorLicenseServices: VisitorLicenseService[] = [
  {
    id: "practice",
    title: "ترخيص ممارسة تطوير عقاري",
    kind: "ترخيص",
    fee: "بدون رسوم",
    icon: "practice-license.svg",
    image: "/images/company-license-city.jpg",
    category: "الشركات والمؤسسات",
    processingDuration: "7 أيام",
    description: "ترخيص ممارسة التطوير العقاري وفق اشتراطات نظام حساب الضمان لمشروعات التطوير العقاري.",
    eligibility: "يشترط أن تكون لدى الشركة القدرة والملاءة المالية وأن تضيف نشاط التطوير العقاري إلى سجلها التجاري.",
    requirements: [
      "الترخيص البلدي للنشاط.",
    ],
    conditions: [
      "أن تكون لدى الشركة القدرة والملاءة المالية.",
      "إضافة نشاط التطوير العقاري رقم 711008 في السجل التجاري.",
      "سداد الرسوم المقررة وتقديم أي مستندات أو بيانات تطلبها الجهة المختصة.",
    ],
  },
  {
    id: "project",
    title: "ترخيص مشروع تطوير عقاري مع وجود إباحة البناء",
    kind: "ترخيص",
    fee: "200 ر.ع",
    icon: "building-permit.svg",
    image: "/images/company-license-villas.jpg",
    category: "الشركات والمؤسسات",
    processingDuration: "7 أيام",
    description: "ترخيص مشروع تطوير عقاري مع إرفاق إباحة البناء والمستندات المعتمدة للمشروع.",
    eligibility: "يشترط الحصول على ترخيص ممارسة نشاط التطوير العقاري واستخراج إباحة البناء قبل التقديم.",
    requirements: [
      "إباحة البناء الصادرة للمشروع.",
      "سند الملكية والرسم المساحي المحدث (أو عقد الانتفاع الموثق من أمانة السجل العقاري).",
      "المخططات المعمارية المعتمدة من وزارة الإسكان والتخطيط العمراني والبلدية.",
      "جدول مساحات الوحدات في المشروع أو المرحلة.",
      "اتفاقية الاستشاري المشرف مع جدول مراحل التنفيذ وتكلفة المشروع.",
      "الكتيب التسويقي للمشروع المباع على الخارطة.",
      "نموذج عقد البيع على الخارطة مطابقًا للخرائط والمساحات مع دراسة الجدوى المبدئية.",
      "تقرير تثمين أرض المشروع (أو ما يثبت إيداع 20% من قيمة المشروع أو تنفيذ أعمال إنشائية بالقيمة نفسها).",
    ],
    conditions: [
      "يصدر من الخدمة خطاب فتح حساب الضمان الخاص بالمشروع موجّهًا إلى البنوك والمؤسسات التمويلية.",
      "تُقدّم المستندات المعتمدة للمشروع، بما فيها إباحة البناء.",
    ],
  },
  {
    id: "escrow-license",
    title: "ترخيص مشروع تطوير عقاري (حساب الضمان)",
    kind: "ترخيص",
    fee: "200 ر.ع",
    icon: "escrow-license.svg",
    image: "/images/tatwir-business-district.jpg",
    category: "الشركات والمؤسسات",
    processingDuration: "7 أيام",
    description: "ترخيص للمطور العقاري المعتمد قبل البدء في تسويق المشروع والترويج له وفتح حساب الضمان.",
    eligibility: "للمطور العقاري المعتمد الراغب في فتح حساب الضمان قبل استخراج إباحة البناء.",
    requirements: [
      "تعهد باستخراج إباحة البناء للمشروع خلال 6 أشهر من الحصول على الترخيص (تمدد 6 أشهر إضافية كحد أقصى).",
      "خطاب بالمعلومات المطلوبة في المادة (13) الفقرة (ج) من اللائحة التنفيذية رقم 72/2019 لحساب الضمان.",
      "تخويل الجهة المختصة إبلاغ المصرف المرخص كتابيًا بالامتناع عن صرف دفعات من حساب الضمان وفق المادة (8) الفقرة (ز) من اللائحة رقم 72/2019.",
      "نظام إدارة العقار المشترك موضحًا الأجزاء المشتركة والمفرزة وإدارة جمعية الملاك.",
      "المخططات المعمارية المبدئية المعتمدة وسند الملكية والرسم المساحي المحدث (أو عقد الانتفاع الموثق).",
      "نموذج عقد البيع على الخارطة وجدول مساحات الوحدات ودراسة الجدوى المبدئية والكتيب التسويقي.",
      "اتفاقية الاستشاري المشرف وخطة التنفيذ وتقرير تثمين الأرض (عند عدم إيداع 20% في حساب الضمان).",
    ],
    conditions: [
      "يطلب الترخيص المطور العقاري المعتمد قبل البدء في تسويق المشروع والترويج له.",
      "يُرفق تقرير تثمين الأرض إذا لم يختر المطور إيداع 20% من قيمة المشروع أو تنفيذ أعمال إنشائية بالقيمة نفسها.",
      "يتعهد المطور باستخراج إباحة البناء خلال 6 أشهر من الترخيص، مع تمديد أقصاه 6 أشهر إضافية.",
    ],
  },
  {
    id: "advertising",
    title: "تصريح الإعلان عن عقارات محلية داخل سلطنة عمان",
    kind: "تصريح",
    fee: "200 ر.ع",
    icon: "advertising-permit.svg",
    image: "/images/company-investment-urban.jpg",
    category: "الشركات والمؤسسات",
    processingDuration: "يومان",
    description: "تصريح الإعلان عن عقارات محلية داخل السلطنة لمشروع خاضع لنظام البيع على الخارطة.",
    eligibility: "تُتاح المشاريع الحاصلة على ترخيص تطوير معتمد وإباحة بناء وحساب ضمان مفتوح فقط.",
    requirements: [
      "نسخة من الإعلانات التسويقية للمشروع",
    ],
    conditions: [
      "يجب أن يتضمن ملف المرفق جميع التصاميم الإعلانية المزمع نشرها، بصيغة PDF فقط.",
      "يكون الإعلان عبر الصحف والمجلات أو اللوحات الإعلانية أو وسائل التواصل الاجتماعي.",
      "يسري التصريح لمدة 3 أشهر من تاريخ الإصدار.",
      "يصدر تصريح مستقل لكل مشروع.",
      "تُسدد الرسوم قبل الاعتماد النهائي.",
    ],
  },
  {
    id: "local-display",
    title: "تصريح عرض عقارات محلية داخل سلطنة عمان لكل مشروع",
    kind: "تصريح",
    fee: "500 ر.ع",
    icon: "local-property-display.svg",
    image: "/images/company-license-residential.jpg",
    category: "الشركات والمؤسسات",
    processingDuration: "يومان",
    description: "تصريح لعرض عقار محلي مرتبط بمشروع واحد، عبر الأكشاك أو المعارض والمؤتمرات.",
    eligibility: "للمطور العقاري أو الوسيط العقاري المرخص له بترخيص مزاولة نشاط سارٍ، بعد تسجيل المشروع ووجود ترخيص مشروع تطوير عقاري وحساب ضمان مفتوح.",
    requirements: [
      "نسخة من الإعلانات التسويقية للمشروع",
    ],
    conditions: [
      "المستفيد: المطور العقاري أو الوسيط العقاري المرخص له.",
      "الجهة المختصة: مركز خدمات التطوير العقاري.",
      "يلزم سريان ترخيص مزاولة النشاط للمطور أو الوسيط، وتسجيل المشروع ووجود ترخيص مشروع تطوير عقاري وحساب ضمان مفتوح للمشروع أو المرحلة.",
      "تُجهّز الإعلانات التسويقية بصيغة PDF وتُستكمل بيانات الشركة المنظمة للمعرض.",
      "تُسدد رسوم التصريح قبل الاعتماد النهائي.",
      "مدة سريان التصريح 3 أشهر، ويصدر لمشروع واحد فقط.",
      "مدة البت في الطلب يومان.",
    ],
  },
  {
    id: "international-no-sale",
    title: "تصريح عرض عقارات دولية بدون بيع",
    kind: "تصريح",
    fee: "500 ر.ع",
    icon: "international-no-sale.svg",
    image: "/images/company-investment-coast.jpg",
    category: "الشركات والمؤسسات",
    processingDuration: "7 أيام",
    description: "تصريح للمؤسسة الراغبة في عرض عقار دولي داخل سلطنة عمان دون بيع.",
    eligibility: "تُقدّم المؤسسة المستندات المطلوبة معتمدة من دولة العقار.",
    requirements: [
      "السجل التجاري للشركة المنظمة.",
      "شهادة السجل التجاري المعتمدة في دولة العقار.",
      "إباحة البناء من الجهة المعنية في دولة العقار.",
      "ملكية الأرض المعتمدة في دولة العقار.",
      "الرسم المساحي للمشروع المعتمد في دولة العقار.",
      "نموذج عقد البيع المعتمد في دولة العقار.",
      "حساب ضمان أو ما يثبت وجود حساب ضمان في دولة العقار.",
      "نسخة من الإعلانات التسويقية للمشروع.",
    ],
    conditions: [
      "تُقدّم المستندات المطلوبة معتمدة من دولة العقار.",
      "يقتصر التصريح على عرض العقار الدولي داخل سلطنة عمان دون بيع.",
    ],
  },
  {
    id: "international-display",
    title: "تصريح عرض عقارات دولية داخل سلطنة عمان لكل مشروع",
    kind: "تصريح",
    fee: "10,000 ر.ع",
    icon: "international-property-display.svg",
    image: "/images/tatwir-investment-land.jpg",
    category: "الشركات والمؤسسات",
    processingDuration: "7 أيام",
    description: "تصريح لعرض عقار دولي داخل سلطنة عمان وفق الاشتراطات والاعتمادات اللازمة.",
    eligibility: "يكون العقار مكتمل البناء وصادرًا له ما يلزم من تراخيص واشتراطات في دولة العقار.",
    requirements: ["جميع المستندات المتعلقة بالعقار معتمدة من سفارة سلطنة عمان في دولة العقار."],
    conditions: [
      "يكون العقار مكتمل البناء وصادرًا له جميع التراخيص والاشتراطات اللازمة من دولة العقار.",
      "تُقدّم المستندات معتمدة من سفارة سلطنة عمان في دولة العقار.",
      "مدة التصريح 3 أشهر.",
      "يكون العرض عبر الأكشاك أو المعارض أو مكاتب الوساطة العقارية أو شركات التسويق أو المؤتمرات أو وسائل التواصل الاجتماعي.",
    ],
  },
  {
    id: "banks-financing-registration",
    title: "تسجيل البنوك والمؤسسات التمويلية",
    kind: "تصريح",
    fee: "1,000 ر.ع",
    icon: "bank-registration.svg",
    image: "/images/company-investment-urban.jpg",
    category: "البنوك والمؤسسات التمويلية",
    processingDuration: "غير محددة في المصدر",
    description: "تؤهل البنوك والمؤسسات التمويلية لفتح حسابات الضمان وتقديم خدماتها للمشاريع الخاضعة لنظام حساب الضمان وبيع الوحدات على الخارطة.",
    eligibility: "البنوك والمؤسسات التمويلية.",
    requirements: ["الإثباتات الشخصية."],
  },
  {
    id: "companies-institutions-registration",
    title: "تسجيل الشركات والمؤسسات",
    kind: "تصريح",
    fee: "500 ر.ع",
    icon: "company-registration.svg",
    image: "/images/company-license-city.jpg",
    category: "الشركات والمؤسسات",
    processingDuration: "غير محددة في المصدر",
    description: "تؤهل شهادة التسجيل المكاتب الاستشارية الهندسية وشركات المقاولات والتثمين وتدقيق الحسابات لتقديم خدماتها في مشاريع حساب الضمان.",
    eligibility: "المكاتب الاستشارية الهندسية وشركات المقاولات والتثمين وتدقيق الحسابات، مع السجل التجاري بالتخصص المطلوب.",
    requirements: ["شهادة الانتساب."],
  },
];

const visitorServiceDisplayOrder = SERVICE_APPLICATION_ORDER;

export function getVisitorLicenseService(id: string) {
  return visitorLicenseServices.find((item) => item.id === id);
}

const orderedVisitorLicenseServices = visitorServiceDisplayOrder.map((id) => {
  const service = visitorLicenseServices.find((item) => item.id === id);
  if (!service) throw new Error(`Missing visitor license service: ${id}`);
  return service;
});

type Props = {
  selectedServiceId: string | null;
  onSelectedServiceIdChange: (id: string | null) => void;
  onApply: (serviceId: string, title: string) => void;
  prerequisitesByService?: Record<string, ServicePrerequisite[]>;
  prerequisiteCheckEnabled?: boolean;
  prerequisiteCheckLoading?: boolean;
  prerequisiteCheckError?: boolean;
  onRetryPrerequisiteCheck?: () => void;
  applyLabel?: string;
  initialFilter?: "الكل" | "التراخيص" | "التصاريح";
};

export function VisitorLicenseCatalog({
  selectedServiceId,
  onSelectedServiceIdChange,
  onApply,
  prerequisitesByService = {},
  prerequisiteCheckEnabled = false,
  prerequisiteCheckLoading = false,
  prerequisiteCheckError = false,
  onRetryPrerequisiteCheck,
  applyLabel = "ابدأ الخدمة",
  initialFilter = "الكل",
}: Props) {
  const [filter, setFilter] = useState<"الكل" | "التراخيص" | "التصاريح">(initialFilter);
  const filteredServices = useMemo(
    () => orderedVisitorLicenseServices.filter((service) => filter === "الكل" || service.kind === (filter === "التراخيص" ? "ترخيص" : "تصريح")),
    [filter],
  );
  const selectedService = visitorLicenseServices.find((service) => service.id === selectedServiceId);

  if (selectedService) {
    const serviceRequirements = [...new Set([
      ...(selectedService.eligibility ? [selectedService.eligibility] : []),
      ...(selectedService.requirements ?? []),
      ...(selectedService.conditions ?? []),
    ])];
    const category = selectedService.category ?? "الشركات والمؤسسات";
    const processingDuration = selectedService.processingDuration ?? "غير محددة في الدليل";
    const missingPrerequisites = prerequisitesByService[selectedService.id] ?? [];
    const firstMissing = missingPrerequisites[0];
    const firstMissingService = firstMissing ? getVisitorLicenseService(firstMissing.serviceId) : undefined;
    return (
      <section className="vl-catalog" dir="rtl" data-testid="view-license-detail">
        <div className="vl-heading-row vl-detail-heading">
          <h1 data-testid={`title-service-${selectedService.id}`}>تفاصيل {selectedService.kind === "تصريح" ? "التصريح" : "الترخيص"}</h1>
        </div>
        <div className="vl-detail-scroll">
          <div className="vl-detail-service-card">
            <div className="vl-detail-service-copy">
              <strong>{selectedService.title}</strong>
              <span>{selectedService.kind}</span>
              <b>{selectedService.fee}</b>
            </div>
            <div className="vl-detail-photo-wrap">
              <img src={selectedService.image} alt="" />
              <span className="vl-detail-icon" aria-hidden="true">
                <img src={`/assets/icons/${selectedService.icon}`} alt="" />
              </span>
            </div>
          </div>
          <div className="vl-detail-meta">
            <div className="vl-detail-meta-row">
              <span className="vl-detail-meta-icon"><FileText size={17} aria-hidden="true" /></span>
              <div><strong>نوع {selectedService.kind === "تصريح" ? "التصريح" : "الترخيص"}</strong><span>{selectedService.kind}</span></div>
            </div>
            <div className="vl-detail-meta-row">
              <span className="vl-detail-meta-icon"><LayoutGrid size={17} aria-hidden="true" /></span>
              <div><strong>الفئة</strong><span>{category}</span></div>
            </div>
            <div className="vl-detail-meta-row">
              <span className="vl-detail-meta-icon"><CalendarDays size={17} aria-hidden="true" /></span>
              <div><strong>مدة العملية</strong><span>{processingDuration}</span></div>
            </div>
          </div>
          <section className="vl-info-block">
            <h2>الوصف</h2>
            <p>{selectedService.description}</p>
          </section>
          {serviceRequirements.length ? (
            <section className="vl-info-block">
              <h2>الاشتراطات</h2>
              <ul>{serviceRequirements.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
          ) : (
            <div className="vl-empty-info" data-testid={`status-no-detail-info-${selectedService.id}`}>
              <FileText size={20} aria-hidden="true" />
              <p>لا يتضمن الدليل المرفق اشتراطات إضافية لهذه الخدمة.</p>
            </div>
          )}
          {prerequisiteCheckEnabled && prerequisiteCheckLoading ? (
            <div className="vl-prerequisite-state" role="status" data-testid="status-prerequisite-checking">
              جارٍ التحقق من الطلبات السابقة قبل فتح التقديم.
            </div>
          ) : prerequisiteCheckEnabled && prerequisiteCheckError ? (
            <div className="vl-prerequisite-state is-error" role="alert" data-testid="status-prerequisite-check-error">
              <p>تعذّر التحقق من الطلبات السابقة، لذلك لا يمكن فتح التقديم الآن.</p>
              <button type="button" onClick={onRetryPrerequisiteCheck} data-testid="button-retry-prerequisite-check">
                إعادة التحقق
              </button>
            </div>
          ) : prerequisiteCheckEnabled && missingPrerequisites.length > 0 ? (
            <section className="vl-prerequisite-lock" role="alert" data-testid={`gate-service-${selectedService.id}`}>
              <h2>لا يمكنك التقديم على هذه الخدمة الآن</h2>
              <p>قدّم الخدمات السابقة التالية أولًا، ثم ارجع لإكمال طلبك:</p>
              <ul>
                {missingPrerequisites.map((prerequisite) => {
                  const previousService = getVisitorLicenseService(prerequisite.serviceId);
                  return (
                    <li key={prerequisite.serviceId} data-testid={`missing-service-${prerequisite.serviceId}`}>
                      {previousService?.title ?? prerequisite.serviceId}
                    </li>
                  );
                })}
              </ul>
              {firstMissing && (
                <button
                  type="button"
                  className="vl-apply"
                  onClick={() => onApply(firstMissing.serviceId, firstMissingService?.title ?? firstMissing.serviceId)}
                  data-testid={`button-apply-prerequisite-${firstMissing.serviceId}`}
                >
                  تقديم {firstMissingService?.title ?? "الخدمة السابقة"} أولًا
                  <ArrowLeft size={16} aria-hidden="true" />
                </button>
              )}
            </section>
          ) : (
            <button type="button" className="vl-apply" onClick={() => onApply(selectedService.id, selectedService.title)} data-testid={`button-apply-${selectedService.id}`}>
              {applyLabel} <ArrowLeft size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="vl-catalog" dir="rtl" data-testid="view-category-licenses">
      <div className="vl-heading-row">
        <h1>التراخيص والتصاريح</h1>
      </div>
      <div className="vl-filters" role="tablist" aria-label="تصفية الخدمات">
        {(["الكل", "التراخيص", "التصاريح"] as const).map((option) => (
          <button key={option} type="button" role="tab" aria-selected={filter === option} className={filter === option ? "active" : ""} onClick={() => setFilter(option)} data-testid={`filter-license-${option === "الكل" ? "all" : option === "التراخيص" ? "licenses" : "permits"}`}>{option}</button>
        ))}
      </div>
      <div className="vl-list" data-testid="list-license-services">
        {filteredServices.map((service) => (
          <button
            key={service.id}
            type="button"
            className="vl-service-card"
            onClick={() => onSelectedServiceIdChange(service.id)}
            data-testid={`card-license-service-${service.id}`}
            aria-label={`تفاصيل ${service.title}`}
          >
            <span className="vl-photo-wrap" aria-hidden="true">
              <img className="vl-service-photo" src={service.image} alt="" loading="lazy" />
              <span className="vl-icon-badge">
                <img className="vl-icon" src={`/assets/icons/${service.icon}`} alt="" />
              </span>
            </span>
            <span className="vl-copy">
              <strong>{service.title}</strong>
                <span className="vl-card-kind-row">
                  <span className="vl-card-kind">{service.kind}</span>
                  {prerequisiteCheckEnabled && !prerequisiteCheckLoading && !prerequisiteCheckError
                    && (prerequisitesByService[service.id]?.length ?? 0) > 0 && (
                      <span className="vl-card-prerequisite">تقديم السابق أولًا</span>
                    )}
                </span>
              <span className="vl-card-fee">{service.fee}</span>
              <span className="vl-open-details">عرض التفاصيل</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
