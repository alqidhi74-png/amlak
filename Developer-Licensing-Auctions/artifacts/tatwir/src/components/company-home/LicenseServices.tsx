import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { PhoneShell } from "./_shared/PhoneShell";
import { TatwirAssistant } from "./_shared/TatwirAssistant";
import { CompanyPortfolio } from "./_shared/CompanyPortfolio";
import { LicenseApplication, type ApplicationDetails } from "./_shared/LicenseApplication";
import { LicenseChecklist } from "./_shared/LicenseChecklist";
import { LicenseTrackingPanel, NotificationBell, NotificationCenter, PhoneNoticeBanner } from "./_shared/LicenseFlowUI";
import { dismissBanner, getRequest, selectRequest, submitLicenseRequest, useLicenseFlow } from "./_shared/license-flow";

type ServiceId =
  | "electricity-approval"
  | "project-escrow"
  | "practice"
  | "project"
  | "international-no-sale"
  | "international-project"
  | "local-project"
  | "advertising";
type Screen = "hub" | "catalog" | "service" | "tracking" | "submitted";
const servicePhotos: Record<ServiceId, { src: string; alt: string; position: string }> = {
  "electricity-approval": { src: "/images/company-license-city.jpg", alt: "", position: "center 55%" },
  "project-escrow": { src: "/images/tatwir-business-district.jpg", alt: "", position: "center 56%" },
  practice: { src: "/images/tatwir-business-district.jpg", alt: "", position: "center 56%" },
  project: { src: "/images/tatwir-oman-project.jpg", alt: "", position: "center 55%" },
  "international-no-sale": { src: "/images/tatwir-muscat-residences.jpg", alt: "", position: "85% 70%" },
  "international-project": { src: "/images/tatwir-investment-land.jpg", alt: "", position: "center 56%" },
  "local-project": { src: "/images/tatwir-oman-project.jpg", alt: "", position: "center 55%" },
  advertising: { src: "/images/tatwir-muscat-residences.jpg", alt: "", position: "85% 70%" },
};

const serviceIcons: Record<ServiceId, string> = {
  "electricity-approval": "/assets/icons/electricity-approval.svg",
  "project-escrow": "/assets/icons/escrow-license.svg",
  practice: "/assets/icons/practice-license.svg",
  project: "/assets/icons/building-permit.svg",
  "international-no-sale": "/assets/icons/international-no-sale.svg",
  "international-project": "/assets/icons/international-property-display.svg",
  "local-project": "/assets/icons/local-property-display.svg",
  advertising: "/assets/icons/advertising-permit.svg",
};

const services: {
  id: ServiceId;
  kind: "ترخيص" | "تصريح";
  title: string;
  description: string;
  eligibility: string;
  requirements: string[];
  terms: string[];
  conditions: string[];
  source: string;
  sourceLabel: string;
  sourceName?: string;
  platformOnly?: boolean;
  fee?: string;
  processingDuration?: string;
  showSourceLink?: boolean;
  attachmentNote?: string;
}[] = [
  {
    id: "project-escrow",
    kind: "ترخيص",
    title: "ترخيص مشروع تطوير عقاري (حساب الضمان)",
    description: "هو ترخيص يطلبه المطور العقاري المعتمد لترخيص مشروع تطوير عقاري وفتح حساب الضمان للمشروع قبل البدء في مرحلة التسويق والترويج للمشروع.",
    eligibility: "الاشتراطات المنشورة في صفحة الخدمة بمنصة تطوير.",
    requirements: [
      "سند الملكية والرسم المساحي المحدث.",
      "اتفاقية عقد الانتفاع الموثقة من أمانة السجل العقاري، إذا لم تكن الأرض مملوكة لشركة التطوير العقاري.",
      "المخططات المعمارية المبدئية للمشروع المعتمدة من وزارة الإسكان والتخطيط العمراني والبلدية.",
      "جدول مساحات الوحدات في المشروع أو المرحلة.",
      "اتفاقية الاستشاري المشرف على المشروع، مع جدول مراحل التنفيذ وتكلفة المشروع.",
      "الكتيب التسويقي للمشروع المباع على الخارطة.",
      "نموذج عقد البيع على الخارطة بين المطور والمشتري، مطابقًا للخرائط والتصاميم والمساحات، مع دراسة الجدوى المبدئية للمشروع.",
      "تعهد باستخراج إباحة البناء للمشروع خلال 6 أشهر من الحصول على التراخيص، مع إمكانية تمديدها 6 أشهر إضافية كحد أقصى.",
      "خطاب بالمعلومات المطلوبة في المادة (13)، الفقرة (ج)، من اللائحة التنفيذية رقم 72/2019 لحساب الضمان لمشروعات التطوير العقاري.",
      "تخويل الجهة المختصة إبلاغ المصرف المرخص كتابيًا بالامتناع عن صرف دفعات من حساب الضمان وفق المادة (8)، الفقرة (ز)، من اللائحة التنفيذية رقم 72/2019.",
      "تقرير تثمين الأرض إذا لم يرغب المطور في إيداع 20% من قيمة المشروع أو تنفيذ أعمال إنشائية بالقيمة نفسها.",
      "نظام إدارة العقار المشترك، موضحًا الأجزاء المشتركة والمفرزة وإمكانية إدارة جمعية الملاك بعد اكتمال المشروع، لمراجعته واعتماده من الوزارة.",
    ],
    terms: [],
    conditions: [
      "يطلب الترخيص المطور العقاري المعتمد قبل البدء في تسويق المشروع والترويج له.",
      "يُرفق تقرير تثمين الأرض إذا لم يختر المطور إيداع 20% من قيمة المشروع أو تنفيذ أعمال إنشائية بالقيمة نفسها.",
      "يتعهد المطور باستخراج إباحة البناء خلال 6 أشهر من الترخيص، مع تمديد أقصاه 6 أشهر إضافية.",
    ],
    source: "https://tatwir.om/public/applyforservice/67a3630f6a307ed79cce1587",
    sourceLabel: "صفحة الخدمة في منصة تطوير",
    platformOnly: true,
    fee: "٢٠٠ ريال عماني",
    processingDuration: "٧ أيام",
    showSourceLink: false,
  },
  {
    id: "practice",
    kind: "ترخيص",
    title: "ترخيص ممارسة تطوير عقاري",
    description: "ترخيص ممارسة التطوير العقاري وفق اشتراطات نظام حساب الضمان لمشروعات التطوير العقاري الصادر بالمرسوم السلطاني رقم 30/2018.",
    eligibility: "يشترط أن تكون لدى الشركة القدرة والملاءة المالية وأن تضيف نشاط التطوير العقاري إلى سجلها التجاري.",
    requirements: [
      "الترخيص البلدي للنشاط.",
    ],
    terms: [
      "أن تكون لدى الشركة القدرة والملاءة المالية.",
      "إضافة نشاط التطوير العقاري رقم 711008 في السجل التجاري.",
      "سداد الرسوم المقررة وتقديم أي مستندات أو بيانات تطلبها الجهة المختصة.",
    ],
    conditions: [
      "أن تكون لدى الشركة القدرة والملاءة المالية.",
      "إضافة نشاط التطوير العقاري رقم 711008 في السجل التجاري.",
      "سداد الرسوم المقررة وتقديم أي مستندات أو بيانات تطلبها الجهة المختصة.",
    ],
    source: "https://gov.om/ar/w/get-real-estate-development-activity-license",
    sourceLabel: "صفحة الخدمة في Gov.om",
    fee: "٠ ريال عماني",
    processingDuration: "٧ أيام",
  },
  {
    id: "electricity-approval",
    kind: "ترخيص",
    title: "اعتماد الطاقة الكهربائية (نماء لتوزيع الكهرباء)",
    description: "اعتماد الطاقة الكهربائية من نماء لتوزيع الكهرباء.",
    eligibility: "تُراجع متطلبات الاعتماد لدى نماء لتوزيع الكهرباء.",
    requirements: ["تُحدد المستندات المطلوبة للاعتماد من نماء لتوزيع الكهرباء."],
    terms: ["تُراجع الرسوم والاشتراطات لدى نماء لتوزيع الكهرباء قبل التقديم."],
    conditions: ["تُراجع الرسوم والاشتراطات لدى نماء لتوزيع الكهرباء قبل التقديم."],
    source: "https://tatwir.om/public/applyforservice/6649e93729806f3f790d8603",
    sourceLabel: "تفاصيل الخدمة في منصة تطوير",
    sourceName: "منصة تطوير",
    fee: "٠ ريال عماني",
    processingDuration: "١٥ يومًا",
    showSourceLink: false,
    attachmentNote: "لم تُحدد أسماء المستندات المطلوبة في المعلومات المتاحة.",
  },
  {
    id: "project",
    kind: "ترخيص",
    title: "ترخيص مشروع تطوير عقاري مع إباحة بناء",
    description: "ترخيص يتيح للمطور العقاري تسويق مشروع بيع على الخارطة، ويصدر من خلاله خطاب لفتح حساب ضمان للمشروع.",
    eligibility: "تُراجع الاشتراطات والمستندات المعتمدة للمشروع قبل التقديم.",
    requirements: [
      "سند الملكية والرسم المساحي المحدث.",
      "اتفاقية عقد الانتفاع الموثقة من أمانة السجل العقاري، إذا لم تكن الأرض مملوكة لشركة التطوير العقاري.",
      "المخططات المعمارية المبدئية المعتمدة من وزارة الإسكان والتخطيط العمراني والبلدية.",
      "إباحة البناء.",
      "جدول مساحات الوحدات في المشروع أو المرحلة.",
      "اتفاقية الاستشاري المشرف وجدول مراحل التنفيذ وتكلفة المشروع.",
      "الكتيب التسويقي للمشروع المباع على الخارطة.",
      "نموذج عقد البيع على الخارطة، مطابقًا للخرائط والتصاميم والمساحات، مع دراسة جدوى مبدئية.",
      "تعهد باستخراج إباحة البناء خلال 6 أشهر من الحصول على التراخيص، مع تمديد أقصاه 6 أشهر إضافية.",
      "خطاب بالمعلومات المطلوبة في المادة (13)، الفقرة (ج)، من اللائحة التنفيذية رقم 72/2019 لحساب الضمان.",
      "تخويل الجهة المختصة إبلاغ المصرف المرخص بالامتناع عن صرف دفعات من حساب الضمان وفق المادة (8)، الفقرة (ز)، من اللائحة التنفيذية رقم 72/2019.",
      "تقرير تثمين الأرض إذا لم يرغب المطور في إيداع 20% من قيمة المشروع أو تنفيذ أعمال إنشائية بالقيمة نفسها.",
      "نظام إدارة العقار المشترك موضحًا الأجزاء المشتركة والمفرزة وإمكانية إدارة جمعية الملاك لمراجعته واعتماده.",
    ],
    conditions: [
      "يصدر من الخدمة خطاب فتح حساب الضمان الخاص بالمشروع موجّهًا إلى البنوك والمؤسسات التمويلية.",
      "تُقدّم المستندات المعتمدة للمشروع، بما فيها إباحة البناء.",
    ],
    terms: [
      "يصدر من الخدمة خطاب فتح حساب الضمان الخاص بالمشروع موجّهًا إلى البنوك والمؤسسات التمويلية.",
      "تُقدّم المستندات المعتمدة للمشروع، بما فيها إباحة البناء.",
    ],
    source: "https://gov.om/ar/w/get-real-estate-development-project-license",
    sourceLabel: "صفحة الخدمة في Gov.om",
    fee: "٢٠٠ ريال عماني",
    processingDuration: "٧ أيام",
  },
  {
    id: "international-no-sale",
    kind: "تصريح",
    title: "تصريح عرض عقارات دولية بدون بيع",
    description: "تصريح للمؤسسة الراغبة في عرض عقار دولي داخل سلطنة عمان لكل مشروع، دون بيع، عبر منصة تطوير.",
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
    terms: [
      "تُقدّم المستندات المطلوبة معتمدة من دولة العقار.",
      "يقتصر التصريح على عرض العقار الدولي داخل سلطنة عمان دون بيع.",
    ],
    conditions: [
      "تُقدّم المستندات المطلوبة معتمدة من دولة العقار.",
      "التصريح خاص بعرض العقار الدولي داخل سلطنة عمان دون بيع.",
    ],
    source: "https://tatwir.om/public/applyforservice/6541fbaf751fdadc36319883",
    sourceLabel: "تفاصيل الخدمة في منصة تطوير",
    fee: "٥٠٠ ريال عماني",
    processingDuration: "٧ أيام",
    showSourceLink: false,
  },
  {
    id: "international-project",
    kind: "تصريح",
    title: "تصريح عرض عقارات دولية داخل سلطنة عمان لكل مشروع",
    description: "تصريح للشخص الراغب في عرض عقار دولي داخل سلطنة عمان، وفق الاشتراطات والاعتمادات اللازمة.",
    eligibility: "يكون العقار مكتمل البناء وصادرًا له ما يلزم من تراخيص واشتراطات في دولة العقار.",
    requirements: ["جميع المستندات المتعلقة بالعقار معتمدة من سفارة سلطنة عمان في دولة العقار."],
    terms: [
      "يكون العقار مكتمل البناء وصادرًا له جميع التراخيص والاشتراطات اللازمة من دولة العقار.",
      "تُقدّم المستندات معتمدة من سفارة سلطنة عمان في دولة العقار.",
      "مدة التصريح 3 أشهر.",
      "يكون العرض عبر الأكشاك أو المعارض أو مكاتب الوساطة العقارية أو شركات التسويق أو المؤتمرات أو وسائل التواصل الاجتماعي.",
    ],
    conditions: [
      "يكون العقار مكتمل البناء وصادرًا له جميع التراخيص والاشتراطات اللازمة من دولة العقار.",
      "تُقدّم المستندات معتمدة من سفارة سلطنة عمان في دولة العقار.",
      "مدة التصريح 3 أشهر.",
      "يكون العرض عبر الأكشاك أو المعارض أو مكاتب الوساطة العقارية أو شركات التسويق أو المؤتمرات أو وسائل التواصل الاجتماعي.",
    ],
    attachmentNote: "لم تسمّ صفحة الخدمة مرفقات أخرى بأسمائها؛ وتشترط اعتماد المستندات من سفارة السلطنة في دولة العقار.",
    source: "https://tatwir.om/public/applyforservice/6541fb6e751fdadc36319881",
    sourceLabel: "تفاصيل الخدمة في منصة تطوير",
    fee: "١٠٬٠٠٠ ريال عماني",
    processingDuration: "٧ أيام",
    showSourceLink: false,
  },
  {
    id: "local-project",
    kind: "تصريح",
    title: "تصريح عرض عقارات محلية داخل سلطنة عمان لكل مشروع",
    description: "تصريح للشركة الراغبة في عرض عقار محلي داخل سلطنة عمان لمشروع محدد.",
    eligibility: "يكون العقار خاضعًا لنظام حساب الضمان للبيع على الخارطة وصادرًا له الموافقات والتراخيص اللازمة.",
    requirements: [],
    terms: [
      "يكون العقار خاضعًا لنظام حساب الضمان للبيع على الخارطة.",
      "تكون للمشروع الموافقات والتراخيص اللازمة.",
      "يكون مقدم الطلب وسيطًا مرخصًا أو مطورًا مرخصًا.",
      "يتم العرض عبر الأكشاك أو المعارض أو مكاتب الوساطة أو شركات التسويق أو المؤتمرات.",
    ],
    conditions: [
      "يكون العقار خاضعًا لنظام حساب الضمان للبيع على الخارطة.",
      "تكون للمشروع الموافقات والتراخيص اللازمة.",
      "يكون مقدم الطلب وسيطًا مرخصًا أو مطورًا مرخصًا.",
      "يتم العرض عبر الأكشاك أو المعارض أو مكاتب الوساطة أو شركات التسويق أو المؤتمرات.",
    ],
    attachmentNote: "لم تحدد صفحة الخدمة أو نموذجها المنشور أسماء مرفقات منفصلة.",
    source: "https://tatwir.om/public/applyforservice/6541fb15751fdadc3631987f",
    sourceLabel: "تفاصيل الخدمة في منصة تطوير",
    fee: "٥٠٠ ريال عماني",
    processingDuration: "٧ أيام",
    showSourceLink: false,
  },
  {
    id: "advertising",
    kind: "تصريح",
    title: "تصريح الإعلان عن عقارات محلية داخل سلطنة عمان",
    description: "تصريح الإعلان عن عقارات محلية داخل السلطنة لمشروع خاضع لنظام البيع على الخارطة.",
    eligibility: "تُتاح المشاريع الحاصلة على ترخيص تطوير معتمد وإباحة بناء وحساب ضمان مفتوح فقط.",
    requirements: [
      "نسخة من الإعلانات التسويقية للمشروع",
    ],
    terms: [
      "يجب أن يتضمن ملف نسخة الإعلانات التسويقية جميع التصاميم المزمع نشرها، بصيغة PDF فقط.",
      "يكون الإعلان عبر الصحف والمجلات أو اللوحات الإعلانية أو وسائل التواصل الاجتماعي.",
      "يسري التصريح لمدة 3 أشهر من تاريخ الإصدار.",
      "يصدر تصريح مستقل لكل مشروع.",
      "تُسدد الرسوم قبل الاعتماد النهائي.",
    ],
    conditions: [
      "يجب الحصول على ترخيص مشروع تطوير عقاري وفتح حساب ضمان لدى مصرف مرخص.",
      "يسري التصريح لمدة 3 أشهر من تاريخ الإصدار.",
      "يصدر تصريح مستقل لكل مشروع.",
      "تُسدد الرسوم قبل الاعتماد النهائي.",
    ],
    source: "https://gov.om/ar/w/get-a-permit-to-advertise-local-properties-within-the-sultanate-of-oman",
    sourceLabel: "صفحة الخدمة في Gov.om",
    fee: "٢٠٠ ريال عماني",
    processingDuration: "يومان",
  },
];

const serviceDisplayOrder = [
  "practice",
  "electricity-approval",
  "project",
  "project-escrow",
  "international-project",
  "local-project",
  "advertising",
  "international-no-sale",
] satisfies ServiceId[];

const orderedServices = serviceDisplayOrder.map((id) => {
  const service = services.find((item) => item.id === id);
  if (!service) throw new Error(`Missing license service: ${id}`);
  return service;
});

export function LicenseServices({ onBack, embedded = false, initialRequestId, initialLicenseId }: { onBack?: () => void; embedded?: boolean; initialRequestId?: string | null; initialLicenseId?: string | null } = {}) {
  const [screen, setScreen] = useState<Screen>(() => {
    if (initialRequestId) return "tracking";
    const view = new URLSearchParams(window.location.search).get("screen");
    return view === "catalog" || view === "service" ? view : "hub";
  });
  const content = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<ServiceId>("practice");
  const [requestId, setRequestId] = useState<string | null>(initialRequestId ?? null);
  const [targetLicenseId, setTargetLicenseId] = useState<string | null>(initialLicenseId ?? null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const flow = useLicenseFlow();
  const currentRequest = getRequest(requestId) ?? getRequest(flow.selectedId) ?? flow.requests[0];

  useEffect(() => { content.current?.scrollTo({ top: 0 }); }, [screen, selected]);
  useEffect(() => {
    if (screen !== "hub") dismissBanner();
  }, [screen]);
  useEffect(() => {
    if (screen !== "hub" || !targetLicenseId) return;
    const timer = window.setTimeout(() => {
      document.getElementById(`cp-license-${targetLicenseId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      setTargetLicenseId(null);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [screen, targetLicenseId]);

  const service = services.find((item) => item.id === selected) ?? services[0];
  const backToHub = () => {
    setScreen("hub");
  };
  const sendApplication = (details: ApplicationDetails) => {
    const request = submitLicenseRequest({ service: service.title, project: details.project, attachments: details.attachments });
    setRequestId(request.id);
    setScreen("submitted");
  };
  const scrollToApplication = () => content.current?.querySelector("#la-form")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  const openRequest = (id: string) => { selectRequest(id); setRequestId(id); setScreen("tracking"); setNotificationsOpen(false); };
  const openLicense = (id: string) => { setTargetLicenseId(id); setRequestId(null); setScreen("hub"); setNotificationsOpen(false); };

  return (
    <PhoneShell enabled={!embedded}>
    <main className="ls-screen" dir="rtl" lang="ar">
      <style>{`
        .ls-screen{--navy:#081b3d;--navy2:#102851;--gold:#d6ad58;--gold2:#f0cf7b;--ivory:#f8f3e9;--paper:#fffdf8;--ink:#172642;--muted:#778295;position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-height:0;overflow:hidden;color:var(--ink);background:radial-gradient(ellipse at 8% 42%,rgba(220,199,159,.2),transparent 32%),linear-gradient(180deg,#f7f1e7,#fbf8f2 53%,#f5efe4);font-family:'IBM Plex Sans Arabic',sans-serif;-webkit-font-smoothing:antialiased}
        .ls-screen *{box-sizing:border-box}.ls-status{height:32px;flex:none;padding:8px 24px 0;display:flex;justify-content:space-between;align-items:center;color:#fff9ed;background:var(--navy);font-size:11px;font-weight:600}.ls-status-icons{display:flex;align-items:center;gap:6px}.ls-status-icons svg{width:14px;height:14px}
         .ls-header{height:112px;flex:none;padding:11px 20px 15px;position:relative;overflow:hidden;color:#fffaf1;background:#0b2044}.ls-header-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 58%;opacity:.83}.ls-header-scrim{position:absolute;inset:0;z-index:0;background:linear-gradient(90deg,rgba(5,18,40,.42),rgba(8,26,55,.12) 48%,rgba(5,18,40,.38)),linear-gradient(180deg,rgba(7,23,49,.40),rgba(7,23,49,.18) 48%,rgba(7,23,49,.72));pointer-events:none}.ls-header:after{content:"";position:absolute;z-index:1;width:185px;height:180px;top:-108px;left:-49px;border:1px solid rgba(224,185,100,.25);border-radius:50%;box-shadow:0 0 0 10px rgba(224,185,100,.025),0 0 0 20px rgba(224,185,100,.025);pointer-events:none}.ls-ribbon{position:absolute;z-index:2;width:156px;height:45px;top:-11px;left:-42px;transform:rotate(-34deg);border-top:2px solid #f2d485;border-bottom:1px solid rgba(215,171,76,.75);pointer-events:none}
          .ls-headrow{position:relative;z-index:3;height:48px;display:flex;align-items:center;justify-content:space-between}.ls-icon{width:34px;height:34px;padding:0;display:grid;place-items:center;border:1px solid rgba(236,213,159,.46);border-radius:50%;color:#f6e3b1;background:rgba(8,27,61,.48);cursor:pointer}.ls-icon:disabled{opacity:.65;cursor:default}.ls-icon svg{width:17px;height:17px}.ls-brand{text-align:center;line-height:1.1;text-shadow:0 1px 5px rgba(0,0,0,.45)}.ls-lockup{display:flex;align-items:center;justify-content:center;gap:7px}.ls-brandname{font:700 26px 'Noto Naskh Arabic',serif;letter-spacing:-.04em}.ls-mark{height:27px;display:flex;align-items:flex-end;gap:3px;transform:skewY(-12deg)}.ls-mark i{width:7px;display:block;border-radius:2px 2px 0 0;background:linear-gradient(90deg,#b88734,#f2d487)}.ls-mark i:nth-child(1){height:18px}.ls-mark i:nth-child(2){height:25px}.ls-mark i:nth-child(3){height:21px}.ls-sub{display:block;margin-top:2px;color:#fff4de;font-size:9px}.ls-caption{position:relative;z-index:3;margin-top:10px;display:flex;justify-content:space-between;color:#fff4de;font-size:11px;text-shadow:0 1px 4px rgba(0,0,0,.5)}.ls-caption strong{color:#f3d58f;font-weight:600}
        .ls-main{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:17px 20px 110px;max-width:470px;width:100%;margin:0 auto;animation:ls-rise .45s both}.ls-main::-webkit-scrollbar{display:none}.ls-backline{display:flex;align-items:center;justify-content:space-between;margin-bottom:15px}.ls-back{display:flex;align-items:center;gap:6px;padding:4px 0;border:0;color:#687589;background:none;font:500 11px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}.ls-back svg{width:15px;height:15px}.ls-eyebrow{display:flex;align-items:center;gap:7px;color:#927747;font-size:10px;font-weight:600}.ls-eyebrow:before{content:"";width:17px;height:1px;background:var(--gold)}.ls-heading{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:16px}.ls-heading h1{margin:4px 0 3px;color:var(--navy);font:700 25px/1.35 'Noto Naskh Arabic',serif;letter-spacing:-.025em}.ls-heading p{margin:0;color:#778193;font-size:11px;line-height:1.7}.ls-seal{width:45px;height:45px;display:grid;place-items:center;border:1px solid rgba(184,145,70,.4);border-radius:15px 15px 15px 5px;color:#a9823e;background:linear-gradient(145deg,#fffaf0,#eee2ca);flex:none}.ls-seal svg{width:23px;height:23px}
        .ls-alert{display:flex;align-items:flex-start;gap:9px;margin:0 0 14px;padding:10px 11px;border:1px solid rgba(194,157,83,.36);border-radius:12px;color:#715c35;background:rgba(248,239,217,.77);font-size:9px;line-height:1.7}.ls-alert svg{width:16px;height:16px;flex:none;margin-top:1px;color:#a27d3d}
        .ls-hero{position:relative;overflow:hidden;margin-bottom:17px;padding:16px;border:1px solid rgba(221,194,132,.58);border-radius:17px;color:#fffaf0;background:linear-gradient(116deg,#091b3a,#122e59 78%,#0e254a);box-shadow:0 8px 20px rgba(8,27,61,.14)}.ls-hero:after{content:"";position:absolute;width:130px;height:130px;left:-28px;bottom:-93px;border:1px solid rgba(236,199,119,.18);border-radius:50%;box-shadow:0 0 0 12px rgba(236,199,119,.035),0 0 0 24px rgba(236,199,119,.025)}.ls-hero-row{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between}.ls-hero small{color:#dfc986;font-size:10px}.ls-hero h2{position:relative;z-index:1;margin:5px 0;color:#fffaf0;font:700 19px/1.45 'Noto Naskh Arabic',serif}.ls-hero p{position:relative;z-index:1;margin:0;color:rgba(245,239,224,.76);font-size:10px;line-height:1.7}.ls-primary{position:relative;z-index:1;width:100%;min-height:45px;margin-top:14px;border:1px solid #d8b45e;border-radius:11px;color:var(--navy);background:linear-gradient(110deg,#f2d891,#d5ad58);font:700 12px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer;transition:transform .2s}.ls-primary:active,.ls-service:active,.ls-request:active{transform:scale(.985)}
        .ls-section-head{display:flex;align-items:end;justify-content:space-between;margin:20px 0 10px}.ls-section-head h2{margin:0;color:var(--navy);font:700 17px 'Noto Naskh Arabic',serif}.ls-section-head p{margin:2px 0 0;color:#828a96;font-size:9px}.ls-count{color:#9b824d;font-size:10px}
        .ls-request{width:100%;padding:14px;text-align:right;border:1px solid rgba(197,164,98,.34);border-radius:15px;background:rgba(255,253,248,.88);box-shadow:0 5px 15px rgba(27,42,63,.045);cursor:pointer;transition:transform .2s}.ls-request-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.ls-request h3{margin:0 0 4px;color:var(--navy);font:700 14px/1.5 'Noto Naskh Arabic',serif}.ls-request p{margin:0;color:#7a8492;font-size:9px;line-height:1.7}.ls-pill{padding:5px 8px;border-radius:20px;color:#705c33;background:#f3ead3;font-size:8px;white-space:nowrap}.ls-request-foot{display:flex;align-items:center;justify-content:space-between;margin-top:12px;padding-top:9px;border-top:1px solid rgba(191,169,126,.25);color:#8a8f98;font-size:9px}.ls-ref{direction:ltr;font:600 9px ui-monospace,monospace;color:#8d7444}.ls-label{display:inline-block;margin-bottom:10px;padding:4px 7px;border:1px solid rgba(194,157,83,.35);border-radius:6px;color:#8b6d36;background:#f7f0e1;font-size:8px}
        .ls-project-photo{height:116px;margin:0 0 13px;position:relative;overflow:hidden;border:1px solid rgba(197,164,98,.4);border-radius:14px;background:#e9dfcb}.ls-project-photo img{width:100%;height:100%;display:block;object-fit:cover;object-position:center 54%}.ls-project-photo:after{content:"";position:absolute;inset:48% 0 0;background:linear-gradient(0deg,rgba(8,27,61,.64),transparent);pointer-events:none}.ls-project-photo figcaption{position:absolute;z-index:1;right:10px;bottom:7px;color:#fff8e9;font-size:8px;text-shadow:0 1px 4px rgba(0,0,0,.4)}
        .ls-catalog{display:grid;gap:9px}.ls-service{width:100%;padding:13px;text-align:right;border:1px solid rgba(197,164,98,.35);border-radius:14px;background:rgba(255,253,248,.86);cursor:pointer;transition:transform .2s,background .2s}.ls-service.selected{border-color:#b9944e;background:#f7f0df;box-shadow:inset -3px 0 #bd984e}.ls-service-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.ls-service h3{margin:0 0 4px;color:var(--navy);font:700 13px/1.5 'Noto Naskh Arabic',serif}.ls-service p{margin:0;color:#7a8492;font-size:9px;line-height:1.7}.ls-kind{flex:none;padding:4px 7px;border:1px solid #d9c99f;border-radius:7px;color:#876d3a;background:#faf4e6;font-size:8px}.ls-service-foot{display:flex;align-items:center;justify-content:space-between;margin-top:9px;color:#8a8f98;font-size:9px}.ls-arrow{font-size:15px;color:#98783d}
        .ls-card{margin:12px 0;padding:14px;border:1px solid rgba(197,164,98,.3);border-radius:15px;background:rgba(255,253,248,.86);box-shadow:0 5px 15px rgba(27,42,63,.04)}.ls-card-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.ls-card-head h2{margin:0;color:var(--navy);font:700 15px 'Noto Naskh Arabic',serif}.ls-card-head span{color:#927747;font-size:9px}.ls-eligibility{margin:0 0 12px;padding:9px 10px;border-radius:10px;color:#6e5d3d;background:#f4eddf;font-size:9px;line-height:1.7}.ls-checklist{display:grid;gap:7px}.ls-check{display:flex;align-items:flex-start;gap:8px;color:#34435a;font-size:10px;line-height:1.6}.ls-check input{width:15px;height:15px;margin:1px 0 0;accent-color:#947439;flex:none}.ls-link{display:inline-flex;align-items:center;gap:6px;margin-top:12px;color:#866b37;font-size:9px;text-decoration:underline;text-underline-offset:3px}.ls-link svg{width:12px;height:12px}
        .ls-field-label{display:block;margin-bottom:5px;color:#7e8794;font-size:9px}.ls-input{width:100%;min-height:41px;padding:9px 11px;border:1px solid rgba(190,155,84,.42);border-radius:10px;color:var(--ink);background:#fffdf8;font:11px 'IBM Plex Sans Arabic',sans-serif;outline:none}.ls-input:focus{border-color:#9d7d41;box-shadow:0 0 0 3px rgba(214,173,88,.14)}.ls-save{width:100%;min-height:43px;margin-top:12px;border:1px solid #c9a75e;border-radius:11px;color:#fff9ec;background:var(--navy);font:600 11px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}.ls-save:disabled{opacity:.5;cursor:not-allowed}.ls-draft{margin-top:10px;padding:11px;border:1px solid #b9c8b7;border-radius:10px;color:#45624f;background:#edf2e9;font-size:9px;line-height:1.8}
        .ls-track{position:relative;overflow:hidden;padding:15px;border:1px solid rgba(221,194,132,.6);border-radius:16px;color:#fffaf0;background:linear-gradient(116deg,#091b3a,#122e59 78%,#0e254a);box-shadow:0 8px 20px rgba(8,27,61,.14)}.ls-track small{color:#dfc986;font-size:9px}.ls-track h2{margin:8px 0 4px;font:700 18px/1.5 'Noto Naskh Arabic',serif}.ls-track p{margin:0;color:rgba(245,239,224,.76);font-size:10px;line-height:1.8}.ls-track-row{display:flex;justify-content:space-between;gap:10px;margin-top:14px;padding-top:11px;border-top:1px solid rgba(245,231,191,.16);font-size:9px;color:#d9dfeb}.ls-track-row strong{direction:ltr;color:#f5dda0;font-family:ui-monospace,monospace}.ls-muted-card{margin-top:12px;padding:13px;border:1px solid rgba(197,164,98,.3);border-radius:14px;background:rgba(255,253,248,.86)}.ls-muted-card h3{margin:0 0 7px;color:var(--navy);font:700 14px 'Noto Naskh Arabic',serif}.ls-muted-card p{margin:0;color:#778193;font-size:10px;line-height:1.8}.ls-note{margin-top:16px;padding:0 2px;color:#858b93;font-size:9px;line-height:1.8}.ls-note strong{color:#79633a}
        .ls-new-hero{position:relative;min-height:170px;margin:0 0 18px;overflow:hidden;border:1px solid #ceb574;border-radius:18px;background:var(--navy);box-shadow:0 8px 20px rgba(8,27,61,.12)}
        .ls-new-hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 52%}
        .ls-new-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(6,23,48,.94),rgba(6,23,48,.15) 90%)}
        .ls-new-hero-copy{position:relative;z-index:1;padding:17px;min-height:170px;display:flex;flex-direction:column;justify-content:flex-end}
        .ls-new-hero-copy>span{align-self:flex-start;margin-bottom:10px;padding:4px 9px;border:1px solid rgba(245,215,150,.5);border-radius:18px;color:#ffe7ab;background:rgba(8,27,61,.7);font-size:9px}
        .ls-new-hero h2{margin:0 0 4px;color:#fff9ee;font:700 22px/1.4 'Noto Naskh Arabic',serif}
        .ls-new-hero p{margin:0;color:#eee5d2;font-size:10px;line-height:1.8}
        .ls-new-steps{display:flex;align-items:center;justify-content:space-between;gap:7px;margin:0 0 18px;padding:11px 9px;border:1px solid #e4d7bd;border-radius:12px;background:#fffcf5}
        .ls-new-steps span{display:flex;align-items:center;gap:5px;color:#8c8e91;font-size:9px;white-space:nowrap}
        .ls-new-steps i{width:21px;height:21px;display:grid;place-items:center;border-radius:50%;background:#eee8dc;font:600 10px sans-serif;font-style:normal}
        .ls-new-steps .active{color:#715725;font-weight:600}.ls-new-steps .active i{color:#fff6dd;background:#142e51}
        .ls-catalog{gap:13px}
        .ls-service.ls-photo-service{padding:0;overflow:hidden;border-radius:17px;box-shadow:0 5px 16px rgba(8,27,61,.06)}
        .ls-service-photo{position:relative;height:100px;background:#ddd4c2;overflow:hidden}
        .ls-service-photo>img{display:block;width:100%;height:100%;object-fit:cover}
        .ls-service-photo:after{content:"";position:absolute;inset:50% 0 0;background:linear-gradient(0deg,rgba(8,27,61,.45),transparent)}
        .ls-service-photo .ls-kind{position:absolute;z-index:1;top:10px;right:11px;box-shadow:0 2px 6px rgba(8,27,61,.12);background:#fff8e8;color:#715523}
        .ls-service-photo>small{position:absolute;z-index:1;left:10px;bottom:7px;color:#fff7e8;font-size:8px}
        .ls-service-body{padding:13px 14px}
        .ls-service-heading{display:flex;align-items:center;gap:10px;margin-bottom:4px}
        .ls-service-icon{width:44px;height:44px;display:grid;place-items:center;flex:none;border-radius:10px;background:#F7EDD9}
        .ls-service-icon img{display:block;width:26px;height:26px}
        .ls-service-heading h3{flex:1;min-width:0;margin:0;font-size:15px;line-height:1.6}
        .ls-service-body h3{font-size:15px;line-height:1.6}
        .ls-service-body p{font-size:10px;line-height:1.8}
        .ls-service-body .ls-service-foot{padding-top:10px;border-top:1px solid #e9e0cd;color:#8b703d;font-weight:600}
        .ls-service-body .ls-arrow{width:27px;height:27px;display:grid;place-items:center;border-radius:50%;color:#ffe5a0;background:#142e51}
        .ls-selected-photo{margin-bottom:14px;height:146px}
        @keyframes ls-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}@media(max-width:360px){.ls-main{padding-right:15px;padding-left:15px}.ls-heading h1{font-size:22px}}@media(prefers-reduced-motion:reduce){.ls-screen *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
      `}</style>

      <div className="ls-status" aria-label="حالة الجهاز">
        <span>٩:٤١</span><div className="ls-status-icons" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none"><path d="M2 12V9m4 3V6m4 6V3m4 9V1.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
          <svg viewBox="0 0 18 16" fill="none"><path d="M2 5.5C5.7 2.2 12.3 2.2 16 5.5M4.5 8c2.2-2 6.8-2 9 0M7.2 10.7c.5-.5 3.1-.5 3.6 0M9 13.1h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          <svg viewBox="0 0 22 14" fill="none"><rect x="1" y="2" width="17" height="10" rx="2" stroke="currentColor" strokeWidth="1.4"/><path d="M20 5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><rect x="3" y="4" width="11" height="6" rx="1" fill="currentColor"/></svg>
        </div>
      </div>
      <header className="ls-header">
        <img className="ls-header-photo" src="/images/tatwir-muscat-residences.jpg" alt="" />
        <span className="ls-header-scrim" aria-hidden="true"/>
        <span className="ls-ribbon" aria-hidden="true"/>
        <div className="ls-headrow">
          <button className="ls-header-back" aria-label="العودة" disabled={screen === "hub" && !onBack} onClick={() => screen === "hub" ? onBack?.() : screen === "service" ? setScreen("catalog") : backToHub()}>
            <ChevronRight aria-hidden="true" />
          </button>
          <div className="ls-brand" aria-label="تطوير للتطوير والاستثمار العقاري"><div className="ls-lockup"><span className="ls-brandname">تطوير</span><span className="ls-mark" aria-hidden="true"><i/><i/><i/></span></div><span className="ls-sub">للتطوير والاستثمار العقاري</span></div>
          <NotificationBell onOpen={() => setNotificationsOpen(true)} />
        </div>
        <div className="ls-caption"><span>بوابة أعمال تطوير</span><strong>مسقط، سلطنة عُمان</strong></div>
      </header>

      <section ref={content} className="ls-main" aria-label="خدمات التراخيص">
        <div className="ls-backline"><span className="ls-eyebrow">سما للتطوير العقاري</span></div>

        {screen === "hub" && <>
          <div className="ls-heading"><div><div className="ls-eyebrow">خدمات الشركة</div><h1>التراخيص و الطلبات</h1><p>تابع حالة طلباتك الحالية أو قدّم طلب ترخيص جديد لنشاط آخر.</p></div><div className="ls-seal" aria-hidden="true"><svg viewBox="0 0 28 28" fill="none"><path d="M5 22V11l9-6 9 6v11M3 22h22M9 22v-6h10v6M11 12h.01M17 12h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 5V2m-2 2h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></div></div>
          <div className="ls-alert"><svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.2" stroke="currentColor" strokeWidth="1.4"/><path d="M10 9v4M10 6.5h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg><span>يمكنك متابعة طلباتك الحالية أو اختيار الخدمة المناسبة لطلب ترخيص جديد.</span></div>
            <div className="ls-hero"><div className="ls-hero-row"><small>إدارة خدمات الشركة</small><small>بوابة أعمال تطوير</small></div><h2>طلب خدمة جديدة</h2><p>اختر نوع الترخيص أو التصريح، وراجع المتطلبات والشروط، ثم أرفق المستندات وأرسل الطلب.</p><figure className="ls-project-photo"><img src="/images/tatwir-business-district.jpg" alt="" /><figcaption aria-hidden="true" /></figure><button className="ls-primary" onClick={() => { setScreen("catalog"); setSelected("practice"); }}>طلب ترخيص جديد</button></div>
          <div className="ls-section-head"><div><h2>الطلبات الحالية</h2><p>متابعة الطلبات المسجلة للشركة</p></div><span className="ls-count">{flow.requests.length} طلبات</span></div>
          {flow.requests.map(request => <button key={request.id} className="ls-request" style={{marginBottom:10}} onClick={() => openRequest(request.id)}><div className="ls-request-top"><div><h3>{request.service}</h3><p>{request.project}</p></div><span className="ls-pill">{request.stage === 4 ? "مكتمل" : `المرحلة ${request.stage + 1} من ٥`}</span></div><div className="ls-request-foot"><span>{request.stage === 4 ? "تم إصدار الترخيص" : `القسم: ${["منصة تطوير","قسم التراخيص","قسم المراجعة الفنية","جهة الاعتماد","قسم إصدار التراخيص"][request.stage]}`}</span><strong className="ls-ref">{request.reference}</strong></div></button>)}
          <CompanyPortfolio variant="full" />
        </>}

        {screen === "tracking" && <>
          {currentRequest && <LicenseTrackingPanel request={currentRequest} onBack={() => setScreen("hub")} />}
        </>}

        {screen === "catalog" && <>
          <div className="ls-heading"><div><div className="ls-eyebrow">خطوتك التالية مع تطوير</div><h1>طلب ترخيص جديد</h1><p>اختر الخدمة المناسبة لنشاطك أو مشروعك العقاري.</p></div></div>
           <div className="ls-new-hero"><img src="/images/tatwir-investment-land.jpg" alt="" /><div className="ls-new-hero-copy"><span>خدمات التطوير العقاري</span><h2>ابدأ خطوتك القادمة</h2><p>من اختيار الخدمة إلى تجهيز المستندات، كل التفاصيل في مكان واحد.</p></div></div>
          <div className="ls-new-steps" aria-label="مراحل تقديم الطلب"><span className="active"><i>١</i>اختيار الخدمة</span><span><i>٢</i>المتطلبات والشروط</span><span><i>٣</i>إرسال الطلب</span></div>
           <div className="ls-section-head"><div><h2>اختر الخدمة</h2><p>تعرّف على المتطلبات قبل البدء</p></div><span className="ls-count">٨ خدمات</span></div>
          <div className="ls-catalog">{orderedServices.map((item) => <button key={item.id} className="ls-service ls-photo-service" onClick={() => { setSelected(item.id); setScreen("service"); }}><div className="ls-service-photo"><img src={servicePhotos[item.id].src} alt="" style={{objectPosition:servicePhotos[item.id].position}} /><span className="ls-kind">{item.kind}</span></div><div className="ls-service-body"><div className="ls-service-heading"><span className="ls-service-icon" aria-hidden="true"><img src={serviceIcons[item.id]} alt="" /></span><h3>{item.title}</h3></div><p>{item.description}</p><div className="ls-service-foot"><span>عرض المتطلبات والتفاصيل</span><span className="ls-arrow" aria-hidden="true">←</span></div></div></button>)}</div>
            <p className="ls-note">يشمل الكتالوج التراخيص والتصاريح المرجعية. للتفاصيل والمستندات المعتمدة لكل خدمة، راجعي صفحة الخدمة الرسمية.</p>
        </>}

        {screen === "service" && <>
          <div className="ls-heading"><div><div className="ls-eyebrow">{service.kind} جديد</div><h1>{service.title}</h1>{!service.platformOnly && <p>{service.description}</p>}</div></div>
            <div className="ls-new-steps" aria-label="مراحل تقديم الطلب"><span><i>١</i>اختيار الخدمة</span><span className="active"><i>٢</i>المتطلبات والشروط</span><span><i>٣</i>إرسال الطلب</span></div>
            <figure className="ls-project-photo ls-selected-photo"><img src={servicePhotos[selected].src} alt="" style={{objectPosition:servicePhotos[selected].position}} /></figure>
            {service.platformOnly ? (
              <section className="ls-card" aria-label="تفاصيل الخدمة الرسمية">
                <div className="ls-card-head"><h2>وصف الخدمة</h2><span>{service.kind}</span></div>
                <p className="ls-eligibility">{service.description}</p>
                {service.conditions.length > 0 && <>
                  <div className="ls-card-head" style={{marginTop:14}}><h2>الاشتراطات</h2><span>{service.conditions.length} بندًا</span></div>
                  <ul className="ls-note" style={{paddingRight:18,marginTop:0,lineHeight:2}}>{service.conditions.map(condition => <li key={condition}>{condition}</li>)}</ul>
                </>}
                {service.requirements.length > 0 ? <>
                  <div className="ls-card-head" style={{marginTop:14}}><h2>المرفقات المطلوبة</h2><span>{service.requirements.length} مستندات</span></div>
                  <ul className="ls-note" style={{paddingRight:18,marginTop:0,lineHeight:2}}>{service.requirements.map(requirement => <li key={requirement}>{requirement}</li>)}</ul>
                </> : service.attachmentNote && <p className="ls-eligibility" style={{marginTop:14}}><strong>المرفقات:</strong> {service.attachmentNote}</p>}
                {service.fee && <div className="ls-card-head" style={{marginTop:14,paddingTop:11,borderTop:"1px solid rgba(191,169,126,.25)"}}><h2>رسوم الخدمة</h2><span>{service.fee}</span></div>}
                {service.processingDuration && <div className="ls-card-head" style={{marginTop:8,paddingTop:8,borderTop:"1px solid rgba(191,169,126,.2)"}}><h2>مدة التنفيذ</h2><span>{service.processingDuration}</span></div>}
                <LicenseChecklist serviceTitle={service.title} requirements={service.requirements} attachmentNote={service.attachmentNote} fee={service.fee} />
                {service.showSourceLink !== false && service.source && !service.source.startsWith("https://tatwir.om/") && <a className="ls-primary" style={{display:"flex",alignItems:"center",justifyContent:"center",textDecoration:"none"}} href={service.source} target="_blank" rel="noreferrer">{service.sourceLabel} ↗</a>}
              </section>
            ) : (
              <>
                <section className="ls-card" aria-label="الاشتراطات والمرفقات">
                  <div className="ls-card-head"><h2>الاشتراطات والمرفقات</h2><span>{service.kind}</span></div>
                  <p className="ls-eligibility">{service.eligibility}</p>
                  {service.conditions.length > 0 && <>
                    <div className="ls-card-head" style={{marginTop:12}}><h3>الاشتراطات</h3></div>
                    <ul className="ls-note" style={{paddingRight:18,marginTop:0,lineHeight:2}}>{service.conditions.map(condition => <li key={condition}>{condition}</li>)}</ul>
                  </>}
                  <div className="ls-card-head" style={{marginTop:12}}><h3>المرفقات المطلوبة</h3><span>{service.requirements.length > 0 ? `${service.requirements.length} مستندات` : "لا توجد أسماء محددة"}</span></div>
                  {service.requirements.length > 0
                    ? <ul className="ls-note" style={{paddingRight:18,marginTop:0,lineHeight:2}}>{service.requirements.map(requirement => <li key={requirement}>{requirement}</li>)}</ul>
                    : <p className="ls-eligibility" style={{marginTop:0}}>{service.attachmentNote}</p>}
                  {service.requirements.length > 0 && service.attachmentNote && <p className="ls-eligibility">{service.attachmentNote}</p>}
                  {service.fee && <div className="ls-card-head" style={{marginTop:12,paddingTop:11,borderTop:"1px solid rgba(191,169,126,.25)"}}><h3>رسوم الخدمة</h3><span>{service.fee}</span></div>}
                  {service.processingDuration && <div className="ls-card-head" style={{marginTop:8,paddingTop:8,borderTop:"1px solid rgba(191,169,126,.2)"}}><h3>مدة التنفيذ</h3><span>{service.processingDuration}</span></div>}
                  <LicenseChecklist serviceTitle={service.title} requirements={service.requirements} attachmentNote={service.attachmentNote} fee={service.fee} />
                  {service.showSourceLink !== false && service.source && !service.source.startsWith("https://tatwir.om/") && <a className="ls-link" href={service.source} target="_blank" rel="noreferrer">{service.sourceLabel}<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3h7v7M13 3 6 10M11 9v4H3V5h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg></a>}
                  <button type="button" className="ls-primary" onClick={scrollToApplication}>ابدأ تقديم الطلب</button>
                </section>
                <LicenseApplication key={selected} requirements={service.requirements} requirementsNote={service.attachmentNote} terms={service.terms} serviceTitle={service.title} serviceKind={service.kind} source={service.source} sourceName={service.sourceName} showSourceLink={service.showSourceLink} onSubmit={sendApplication} />
                <p className="ls-note">راجع الاشتراطات والمرفقات الخاصة بهذه الخدمة؛ قد تختلف المتطلبات بحسب حالة المشروع.</p>
              </>
            )}
        </>}
        {screen === "submitted" && <>
          <figure className="ls-project-photo"><img src="/images/tatwir-business-district.jpg" alt="" /></figure>
          <section className="ls-card" role="status">
            <div style={{width:54,height:54,margin:"0 auto 14px",display:"grid",placeItems:"center",borderRadius:"50%",background:"#e8eedf",color:"#526e4b",fontSize:30}} aria-hidden="true">✓</div>
            <div className="ls-heading" style={{textAlign:"center",display:"block"}}><h1>تم إرسال الطلب</h1><p>تم تسجيل الطلب في قائمة طلباتك.</p></div>
            <div className="ls-eligibility">رقم الطلب: <strong dir="ltr">{currentRequest.reference}</strong></div>
            <p className="ls-note"><strong>{currentRequest?.service}</strong><br/>{currentRequest?.project}<br/>الحالة: {currentRequest ? `لدى ${["منصة تطوير","قسم التراخيص","قسم المراجعة الفنية","جهة الاعتماد","قسم إصدار التراخيص"][currentRequest.stage]}` : ""}<br/>عدد المرفقات: {currentRequest?.attachments.length}</p>
            <button className="ls-primary" onClick={() => setScreen("tracking")}>متابعة الطلب</button>
            <button className="ls-save" onClick={backToHub}>العودة إلى طلباتي</button>
          </section>
        </>}
      </section>
      <TatwirAssistant />
      <PhoneNoticeBanner onOpenRequest={openRequest} onOpenLicense={openLicense} />
      {notificationsOpen && <NotificationCenter onClose={() => setNotificationsOpen(false)} onOpenRequest={openRequest} onOpenLicense={openLicense} />}
    </main>
      </PhoneShell>
  );
}

