export const platformTerms = "أقر بصحة البيانات وبأنني مخوّل بتقديمها نيابة عن الشركة، وأوافق على حفظ الطلب والمستندات بشكل خاص داخل إعمار لغرض تجهيز ملف الخدمة ومتابعة استلامه. هذا الاستلام ليس تقديمًا حكوميًا ولا إصدار ترخيص ولا ضمانًا للقبول. شروط الخدمة التالية معلومات مرجعية ويجب مراجعة الجهة المختصة قبل أي إجراء رسمي.";

type ServiceDefinition = {
  id: string;
  termsVersion?: string;
  kind: "ترخيص" | "تصريح";
  title: string;
  description: string;
  eligibility: string;
  feeAmountBaisa: number;
  processingDuration: string;
  requirements: string[];
  attachmentNote?: string;
  terms: string[];
  source: string;
};

const serviceDefinitions: ServiceDefinition[] = [
  {
    id: "practice",
    kind: "ترخيص",
    title: "ترخيص ممارسة تطوير عقاري",
    description: "ترخيص ممارسة التطوير العقاري وفق اشتراطات نظام حساب الضمان لمشروعات التطوير العقاري الصادر بالمرسوم السلطاني رقم 30/2018.",
    eligibility: "يشترط أن تكون لدى الشركة القدرة والملاءة المالية وأن تضيف نشاط التطوير العقاري إلى سجلها التجاري.",
    feeAmountBaisa: 0,
    processingDuration: "7 أيام",
    requirements: [
      "الترخيص البلدي للنشاط.",
    ],
    terms: [
      "أن تكون لدى الشركة القدرة والملاءة المالية.",
      "إضافة نشاط التطوير العقاري رقم 711008 في السجل التجاري.",
      "سداد الرسوم المقررة وتقديم أي مستندات أو بيانات تطلبها الجهة المختصة.",
    ],
    source: "https://gov.om/ar/w/get-real-estate-development-activity-license",
  },
  {
    id: "electricity-approval",
    kind: "تصريح",
    title: "اعتماد الطاقة الكهربائية (نماء لتوزيع الكهرباء)",
    description: "اعتماد الخرائط الكهربائية ضمن مرحلة ترخيص واعتماد المشروع العقاري للبيع على الخارطة بدون وجود إباحة بناء.",
    eligibility: "لأي طلب يساوي فيه إجمالي الأحمال المطلوبة أو يزيد عن 2.5 ميغاواط.",
    feeAmountBaisa: 0,
    processingDuration: "15 يومًا",
    requirements: [
      "رسالة موجهة إلى مدير التخطيط توضح إجمالي الحمل المطلوب ومتى يُطلب.",
      "الخرائط (الرسم التخطيطي).",
      "جدول الأحمال يوضح متطلبات الطلب لكل محول توزيع (لوحة التوزيع الرئيسية).",
      "دراسة مستوى الخطأ: مساهمة مستوى العطل عند نقطة الاقتران المشترك (مستوى 3 طور أقصى خطأ في الدائرة القصيرة وفقًا لمعيار IEC60909/2001).",
      "عامل القدرة المستخدم في دراسة المشروع، وأن يكون متطابقًا مع تحديث OES 04.",
      "نسبة X/R (إذا كانت متاحة).",
      "مخطط التخطيط الكهربائي (SLD).",
    ],
    attachmentNote: "تُطبّق هذه المستندات على الطلبات التي يساوي فيها إجمالي الأحمال المطلوبة أو يزيد عن 2.5 ميغاواط.",
    terms: [
      "ينطبق على أي طلب يساوي فيه إجمالي الأحمال المطلوبة أو يزيد عن 2.5 ميغاواط.",
      "مراجعة الاشتراطات الفنية المعتمدة لدى نماء لتوزيع الكهرباء.",
    ],
    source: "https://tatwir.om/public/applyforservice/6649e93729806f3f790d8603",
  },
  {
    id: "project",
    kind: "ترخيص",
    title: "ترخيص مشروع تطوير عقاري مع وجود إباحة البناء",
    description: "ترخيص مشروع تطوير عقاري مع إرفاق إباحة البناء والمستندات المعتمدة للمشروع.",
    eligibility: "يشترط الحصول على ترخيص ممارسة نشاط التطوير العقاري واستخراج إباحة البناء قبل التقديم.",
    feeAmountBaisa: 200_000,
    processingDuration: "7 أيام",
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
    terms: [
      "يصدر من الخدمة خطاب فتح حساب الضمان الخاص بالمشروع موجّهًا إلى البنوك والمؤسسات التمويلية.",
      "تُقدّم المستندات المعتمدة للمشروع، بما فيها إباحة البناء.",
      "أن يكون لدى المستفيد ترخيص ممارسة التطوير العقاري.",
    ],
    source: "https://tatwir.om/public/applyforservice/6541f7f6751fdadc3631987b",
  },
  {
    id: "escrow-license",
    kind: "ترخيص",
    title: "ترخيص مشروع تطوير عقاري (حساب الضمان)",
    description: "ترخيص للمطور العقاري المعتمد قبل البدء في تسويق المشروع والترويج له وفتح حساب الضمان.",
    eligibility: "للمطور العقاري المعتمد الراغب في فتح حساب الضمان قبل استخراج إباحة البناء.",
    feeAmountBaisa: 200_000,
    processingDuration: "7 أيام",
    requirements: [
      "تعهد باستخراج إباحة البناء للمشروع خلال 6 أشهر من الحصول على الترخيص (تمدد 6 أشهر إضافية كحد أقصى).",
      "خطاب بالمعلومات المطلوبة في المادة (13) الفقرة (ج) من اللائحة التنفيذية رقم 72/2019 لحساب الضمان.",
      "تخويل الجهة المختصة إبلاغ المصرف المرخص كتابيًا بالامتناع عن صرف دفعات من حساب الضمان وفق المادة (8) الفقرة (ز) من اللائحة رقم 72/2019.",
      "نظام إدارة العقار المشترك موضحًا الأجزاء المشتركة والمفرزة وإدارة جمعية الملاك.",
      "المخططات المعمارية المبدئية المعتمدة وسند الملكية والرسم المساحي المحدث (أو عقد الانتفاع الموثق).",
      "نموذج عقد البيع على الخارطة وجدول مساحات الوحدات ودراسة الجدوى المبدئية والكتيب التسويقي.",
      "اتفاقية الاستشاري المشرف وخطة التنفيذ وتقرير تثمين الأرض (عند عدم إيداع 20% في حساب الضمان).",
    ],
    terms: [
      "يطلب الترخيص المطور العقاري المعتمد قبل البدء في تسويق المشروع والترويج له.",
      "يُرفق تقرير تثمين الأرض إذا لم يختر المطور إيداع 20% من قيمة المشروع أو تنفيذ أعمال إنشائية بالقيمة نفسها.",
      "يتعهد المطور باستخراج إباحة البناء خلال 6 أشهر من الترخيص، مع تمديد أقصاه 6 أشهر إضافية.",
    ],
    source: "https://tatwir.om/public/applyforservice/67a3630f6a307ed79cce1587",
  },
  {
    id: "international-display",
    kind: "تصريح",
    title: "تصريح عرض عقارات دولية داخل سلطنة عمان لكل مشروع",
    description: "تصريح لعرض عقار دولي داخل سلطنة عمان وفق الاشتراطات والاعتمادات اللازمة.",
    eligibility: "يكون العقار مكتمل البناء وصادرًا له ما يلزم من تراخيص واشتراطات في دولة العقار.",
    feeAmountBaisa: 10_000_000,
    processingDuration: "7 أيام",
    requirements: [
      "جميع المستندات المتعلقة بالعقار معتمدة من سفارة سلطنة عمان في دولة العقار.",
    ],
    attachmentNote: "لم تسمّ صفحة الخدمة مرفقات أخرى بأسمائها؛ وتشترط اعتماد المستندات من سفارة السلطنة في دولة العقار.",
    terms: [
      "يكون العقار مكتمل البناء وصادرًا له جميع التراخيص والاشتراطات اللازمة من دولة العقار.",
      "تُقدّم المستندات معتمدة من سفارة سلطنة عمان في دولة العقار.",
      "مدة التصريح 3 أشهر.",
      "يكون العرض عبر الأكشاك أو المعارض أو مكاتب الوساطة العقارية أو شركات التسويق أو المؤتمرات أو وسائل التواصل الاجتماعي.",
    ],
    source: "https://tatwir.om/public/applyforservice/6541fb6e751fdadc36319881",
  },
  {
    id: "local-display",
    termsVersion: "local-display-intake-2026-12-16-v2",
    kind: "تصريح",
    title: "تصريح عرض عقارات محلية داخل سلطنة عمان لكل مشروع",
    description: "تصريح لعرض عقار محلي مرتبط بمشروع واحد، عبر الأكشاك أو المعارض والمؤتمرات.",
    eligibility: "للمطور العقاري أو الوسيط العقاري المرخص له بترخيص مزاولة نشاط سارٍ، بعد تسجيل المشروع ووجود ترخيص مشروع تطوير عقاري وحساب ضمان مفتوح.",
    feeAmountBaisa: 500_000,
    processingDuration: "يومان",
    requirements: [
      "نسخة من الإعلانات التسويقية للمشروع",
    ],
    attachmentNote: "ارفع نسخة واحدة بصيغة PDF.",
    terms: [
      "المستفيد: المطور العقاري أو الوسيط العقاري المرخص له.",
      "الجهة المختصة: مركز خدمات التطوير العقاري.",
      "يلزم سريان ترخيص مزاولة النشاط للمطور أو الوسيط، وتسجيل المشروع ووجود ترخيص مشروع تطوير عقاري وحساب ضمان مفتوح للمشروع أو المرحلة.",
      "تُجهّز الإعلانات التسويقية بصيغة PDF وتُستكمل بيانات الشركة المنظمة للمعرض.",
      "تُسدد رسوم التصريح قبل الاعتماد النهائي.",
      "مدة سريان التصريح 3 أشهر، ويصدر التصريح لمشروع واحد فقط.",
      "مدة البت في الطلب يومان.",
      "لا يثبت السداد صدور الموافقة أو التصريح.",
    ],
    source: "https://tatwir.om/public/applyforservice/6541fb15751fdadc3631987f",
  },
  {
    id: "advertising",
    termsVersion: "intake-2026-12-16-advertising-6",
    kind: "تصريح",
    title: "تصريح الإعلان عن عقارات محلية داخل سلطنة عمان",
    description: "تصريح الإعلان عن عقارات محلية داخل السلطنة لمشروع خاضع لنظام البيع على الخارطة.",
    eligibility: "تُتاح المشاريع الحاصلة على ترخيص تطوير معتمد وإباحة بناء وحساب ضمان مفتوح فقط.",
    feeAmountBaisa: 200_000,
    processingDuration: "يومان",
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
    source: "https://gov.om/ar/w/get-a-permit-to-advertise-local-properties-within-the-sultanate-of-oman",
  },
  {
    id: "international-no-sale",
    kind: "تصريح",
    title: "تصريح عرض عقارات دولية بدون بيع",
    description: "تصريح للمؤسسة الراغبة في عرض عقار دولي داخل سلطنة عمان دون بيع.",
    eligibility: "تُقدّم المؤسسة المستندات المطلوبة معتمدة من دولة العقار.",
    feeAmountBaisa: 500_000,
    processingDuration: "7 أيام",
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
    source: "https://tatwir.om/public/applyforservice/6541fbaf751fdadc36319883",
  },
  {
    id: "banks-financing-registration",
    termsVersion: "intake-2026-12-15-banks-financing-registration-6",
    kind: "تصريح",
    title: "تسجيل البنوك والمؤسسات التمويلية",
    description: "تؤهل البنوك والمؤسسات التمويلية لفتح حسابات الضمان وتقديم خدماتها للمشاريع الخاضعة لنظام حساب الضمان وبيع الوحدات على الخارطة.",
    eligibility: "البنوك والمؤسسات التمويلية.",
    feeAmountBaisa: 1_000_000,
    processingDuration: "غير محددة في المصدر",
    requirements: ["الإثباتات الشخصية."],
    terms: [
      "تمكّن الخدمة البنوك والمؤسسات التمويلية من الحصول على شهادة تسجيل عبر المنصة الإلكترونية لمركز خدمات التطوير العقاري (تطوير).",
      "رسوم الخدمة المعروضة في إعمار: 1,000 ريال عماني.",
    ],
    source: "https://gov.om/w/get-a-registration-certificate-for-banks-and-financing-institutions",
  },
  {
    id: "companies-institutions-registration",
    termsVersion: "intake-2026-12-15-companies-institutions-registration-6",
    kind: "تصريح",
    title: "تسجيل الشركات والمؤسسات",
    description: "تؤهل شهادة التسجيل المكاتب الاستشارية الهندسية وشركات المقاولات والتثمين وتدقيق الحسابات لتقديم خدماتها في مشاريع حساب الضمان.",
    eligibility: "المكاتب الاستشارية الهندسية وشركات المقاولات والتثمين وتدقيق الحسابات، مع السجل التجاري بالتخصص المطلوب.",
    feeAmountBaisa: 500_000,
    processingDuration: "غير محددة في المصدر",
    requirements: ["شهادة الانتساب."],
    terms: [
      "تؤهل الخدمة المكاتب الاستشارية الهندسية وشركات المقاولات وشركات التثمين وشركات تدقيق الحسابات للحصول على شهادة تسجيل.",
      "رسوم الخدمة المعروضة في إعمار: 500 ريال عماني.",
    ],
    source: "https://gov.om/w/register-companies-and-institutions-",
  },
];

export const serviceApplicationOrder = [
  "practice",
  "project",
  "advertising",
  "local-display",
  "escrow-license",
  "international-display",
  "international-no-sale",
  "banks-financing-registration",
  "companies-institutions-registration",
] as const;

const orderedServiceDefinitions = serviceApplicationOrder.map((id) => {
  const service = serviceDefinitions.find((item) => item.id === id);
  if (!service) throw new Error(`Missing service definition: ${id}`);
  return service;
});

export const services = orderedServiceDefinitions.map(s => ({
  ...s,
  platformTerms,
  termsVersion: s.termsVersion ?? `intake-2026-12-14-${s.id}-5`,
}));

export function getPreviousServices(serviceId: string) {
  const index = serviceApplicationOrder.indexOf(serviceId as (typeof serviceApplicationOrder)[number]);
  if (index <= 0) return [];
  return serviceApplicationOrder.slice(0, index).flatMap((previousId) => {
    const service = services.find((item) => item.id === previousId);
    return service ? [service] : [];
  });
}

export function getPreviousService(serviceId: string) {
  return getPreviousServices(serviceId).at(-1);
}

export function getMissingPreviousServices(serviceId: string, submittedServiceIds: Iterable<string>) {
  const submitted = new Set(submittedServiceIds);
  return getPreviousServices(serviceId).filter((service) => !submitted.has(service.id));
}

export const getService = (id: string) => services.find(s => s.id === id);
export const termsSnapshot = (s: typeof services[number]) => JSON.stringify({
  serviceId: s.id, title: s.title, source: s.source, version: s.termsVersion,
  feeAmountBaisa: s.feeAmountBaisa,
  platformTerms: s.platformTerms, referenceTerms: s.terms,
});
