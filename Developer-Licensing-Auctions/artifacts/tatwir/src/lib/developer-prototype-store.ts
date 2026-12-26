import { useSyncExternalStore } from "react";

export const AMLAK_PROTOTYPE_STORAGE_KEY = "amlak_prototype_v1";
export const PROTOTYPE_NOTIFICATION_TOAST_STORAGE_KEY = "amlak_prototype_notification_toasts_v1";
export const REVIEW_DURATION_MS = 10_000;

export type LandTenureType = "ملكية" | "عقد انتفاع" | "اتفاقية تطوير عقاري";

export type AttachmentMetadata = {
  requirementKey: string;
  label: string;
  name: string;
  type: string;
  size: number;
  attached: boolean;
};

export type LinkedAuthorityDocument = {
  key: string;
  label: string;
  scope: "asset" | "project";
  authority: string;
  referenceNumber: string;
  issuedAt: string;
  expiresAt?: string;
  status: "موثق" | "ساري" | "معتمد";
};

export type ProjectExecutionPhase = {
  phaseNumber: number;
  phaseName: string;
  startDate: string;
  endDate: string;
  costOmr: string;
};

export type DemoDelegate = {
  civilId: string;
  fullNameAr: string;
  birthDate: string;
  civilIdExpiry: string;
  roleTitle: string;
};

export type DemoCompanyRecord = {
  commercialRegister: string;
  name: string;
  companyType: string;
  crExpiryDate: string;
  developmentActivity: string;
  developerNumber: string;
  delegate: DemoDelegate;
};

export type CompanyAsset = {
  id: string;
  commercialRegister: string;
  assetName: string;
  surveyNumber: string;
  plotNumber: string;
  governorate: string;
  wilayat: string;
  areaSqm: string;
  tenureType: LandTenureType;
};

export type DemoLandRecord = CompanyAsset;

export type ProjectMarketingFile = {
  category: "photo" | "area" | "brochure";
  name: string;
  type: string;
  size: number;
};

export type CompanyProject = {
  id: string;
  name: string;
  projectType: string;
  assetId: string;
  totalPhases: number;
  currentPhaseNumber: number;
  phaseUnitsCount: number;
  description: string;
  startDate: string;
  endDate: string;
  marketingFiles: ProjectMarketingFile[];
};

export type DemoProjectTemplate = CompanyProject;

export type CompanyAssetInput = Omit<CompanyAsset, "id">;
export type CompanyProjectInput = Omit<CompanyProject, "id">;

export type PracticeLicenseFormData = {
  commercialRegister: string;
  companyName: string;
  companyType: string;
  crExpiryDate: string;
  developmentActivity: string;
  developerNumber: string;
  delegate: DemoDelegate;
  permanentAddress: string;
  phone: string;
  email: string;
  website: string;
  officePhone: string;
  companyLocation?: string;
  attachments: Record<string, AttachmentMetadata>;
  acceptedDeclaration: boolean;
};

export type ProjectLicenseFormData = {
  practiceRequestId: string;
  companyName: string;
  commercialRegister: string;
  developerNumber: string;
  practiceLicenseNumber: string;
  practiceIssuedAt: string;
  practiceExpiresAt: string;
  delegate: DemoDelegate;
  landId: string;
  assetName: string;
  surveyNumber: string;
  plotNumber: string;
  governorate: string;
  wilayat: string;
  areaSqm: string;
  tenureType: LandTenureType;
  projectTemplateId: string;
  projectName: string;
  projectType: string;
  totalPhases: number;
  currentPhaseNumber: number;
  phaseUnitsCount: number;
  bankName: string;
  executionPhases: ProjectExecutionPhase[];
  linkedDocuments?: LinkedAuthorityDocument[];
  attachments: Record<string, AttachmentMetadata>;
  acceptedDeclaration: boolean;
};

export type PracticeStatus = "مسودة" | "قيد المراجعة" | "تمت الموافقة";
export type ProjectStatus =
  | "مسودة"
  | "قيد المراجعة"
  | "موافقة مبدئية"
  | "بانتظار دفع الرسوم"
  | "بانتظار فتح حساب الضمان"
  | "قيد الاعتماد النهائي"
  | "تمت الموافقة";

export type PrototypeRequestStatus = PracticeStatus | ProjectStatus;

export type PendingReviewTimer = {
  startedAt: string;
  endsAt: string;
  targetStatus: PrototypeRequestStatus;
  stageKey: "practice_review" | "project_initial_review" | "project_final_review";
};

export type SimulatedPaymentRecord = {
  amountOmr: number;
  method: "apple-pay" | "visa";
  paidAt: string;
  reference: string;
};

export type EscrowAccountData = {
  bankName: string;
  accountNumber: string;
  openedAt: string;
  bankLetterAttachment: AttachmentMetadata;
  submittedAt: string;
};

export type IssuedCertificateRecord = {
  licenseNumber: string;
  issuedAt: string;
  expiresAt: string;
  qrPayload: string;
};

export type StatusHistoryItem = {
  status: PrototypeRequestStatus;
  at: string;
  note?: string;
};

export type DeveloperPrototypeRequest = {
  id: string;
  requestNumber: string;
  serviceId: "practice" | "project";
  serviceTitle: string;
  projectLabel: string;
  status: PrototypeRequestStatus;
  feeOmr: number;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  practiceData?: PracticeLicenseFormData;
  projectData?: ProjectLicenseFormData;
  pendingReview?: PendingReviewTimer | null;
  payment?: SimulatedPaymentRecord | null;
  escrowLetterDownloadedAt?: string | null;
  escrowData?: EscrowAccountData | null;
  issuedCertificate?: IssuedCertificateRecord | null;
  history: StatusHistoryItem[];
};

export type PrototypeNotification = {
  id: string;
  dedupeKey: string;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
  requestId: string;
  requestNumber: string;
  href: string;
};

export type PrototypeNotificationToastQueue = {
  activeId: string | null;
  pendingIds: string[];
  shownIds: string[];
};

const EMPTY_TOAST_QUEUE: PrototypeNotificationToastQueue = {
  activeId: null,
  pendingIds: [],
  shownIds: [],
};

export type DeveloperPrototypeState = {
  version: 1;
  requests: DeveloperPrototypeRequest[];
  notifications: PrototypeNotification[];
  assets: CompanyAsset[];
  projects: CompanyProject[];
};

export const demoCompanies: DemoCompanyRecord[] = [
  {
    commercialRegister: "0000001",
    name: "سما للتطوير العقاري ش.م.م",
    companyType: "شركة ذات مسؤولية محدودة",
    crExpiryDate: "2028-09-30",
    developmentActivity: "711008 — أنشطة التطوير العقاري والمشاريع السكنية والتجارية",
    developerNumber: "DEV-OM-2026-104",
    delegate: {
      civilId: "18456231",
      fullNameAr: "سالم بن حمد بن ناصر الحارثي",
      birthDate: "1984-05-14",
      civilIdExpiry: "2029-11-20",
      roleTitle: "المفوض بالتوقيع والمدير التنفيذي",
    },
  },
  {
    commercialRegister: "0000002",
    name: "الواحة للتطوير العقاري ش.م.م",
    companyType: "شركة ذات مسؤولية محدودة",
    crExpiryDate: "2029-03-15",
    developmentActivity: "711008 — التطوير العقاري وإدارة مشاريع البيع على الخارطة",
    developerNumber: "DEV-OM-2026-208",
    delegate: {
      civilId: "21904412",
      fullNameAr: "خالد بن سعيد بن علي المعولي",
      birthDate: "1981-02-09",
      civilIdExpiry: "2028-08-12",
      roleTitle: "الشريك المفوض",
    },
  },
  {
    commercialRegister: "0000003",
    name: "ركاز للاستثمار والتطوير العقاري",
    companyType: "شركة مساهمة عُمانية مقفلة",
    crExpiryDate: "2030-01-20",
    developmentActivity: "711008 — تطوير المجمعات السكنية والتجارية المتكاملة",
    developerNumber: "DEV-OM-2026-315",
    delegate: {
      civilId: "16782345",
      fullNameAr: "فاطمة بنت عبدالله بن محمد البلوشي",
      birthDate: "1987-10-22",
      civilIdExpiry: "2030-04-01",
      roleTitle: "المفوضة بالتوقيع",
    },
  },
];

export const demoLands: DemoLandRecord[] = [
  {
    id: "land-bousher-101",
    commercialRegister: "0000001",
    assetName: "أرض الأنصب السكنية التجارية",
    surveyNumber: "KR-1001/2026",
    plotNumber: "412",
    governorate: "محافظة مسقط",
    wilayat: "بوشر",
    areaSqm: "14,500 م²",
    tenureType: "ملكية",
  },
  {
    id: "land-seeb-205",
    commercialRegister: "0000002",
    assetName: "أرض الخوض السادسة (حق انتفاع)",
    surveyNumber: "KR-2045/2026",
    plotNumber: "819",
    governorate: "محافظة مسقط",
    wilayat: "السيب",
    areaSqm: "22,000 م²",
    tenureType: "عقد انتفاع",
  },
  {
    id: "land-sohar-309",
    commercialRegister: "0000003",
    assetName: "أرض واجهة صحار (اتفاقية تطوير)",
    surveyNumber: "KR-3090/2026",
    plotNumber: "156",
    governorate: "محافظة شمال الباطنة",
    wilayat: "صحار",
    areaSqm: "18,750 م²",
    tenureType: "اتفاقية تطوير عقاري",
  },
];

export const demoProjectTemplates: DemoProjectTemplate[] = [
  {
    id: "tpl-sama-residences",
    name: "مجمع سما السكني",
    projectType: "سكني تجاري متعدد الاستخدامات",
    assetId: "land-bousher-101",
    totalPhases: 3,
    currentPhaseNumber: 1,
    phaseUnitsCount: 64,
    description: "مجمع سكني وتجاري متعدد الاستخدامات.",
    startDate: "2026-01-01",
    endDate: "2028-12-31",
    marketingFiles: [],
  },
  {
    id: "tpl-alwaha-villas",
    name: "فلل الواحة الحديثة",
    projectType: "مجمع فلل سكنية",
    assetId: "land-seeb-205",
    totalPhases: 2,
    currentPhaseNumber: 1,
    phaseUnitsCount: 36,
    description: "مجمع فلل سكنية.",
    startDate: "2026-03-01",
    endDate: "2028-09-30",
    marketingFiles: [],
  },
  {
    id: "tpl-sohar-plaza",
    name: "بوابة صحار للأعمال",
    projectType: "تجاري ومكتبي",
    assetId: "land-sohar-309",
    totalPhases: 2,
    currentPhaseNumber: 1,
    phaseUnitsCount: 48,
    description: "مشروع تجاري ومكتبي.",
    startDate: "2026-06-01",
    endDate: "2029-05-31",
    marketingFiles: [],
  },
];

export const demoOmanBanks = [
  "بنك مسقط",
  "بنك صحار الدولي",
  "بنك ظفار",
  "البنك الوطني العُماني",
  "بنك نزوى",
  "بنك العز الإسلامي",
];

export const PROJECT_BASE_ATTACHMENTS = [
  { key: "building_permit", label: "ترخيص البناء (إباحة بناء سارية المفعول)" },
  { key: "municipality_maps", label: "الخرائط المعتمدة من البلدية" },
  { key: "offplan_contract", label: "نموذج عقد البيع على الخارطة بين المطور والمشتري" },
  { key: "consultant_agreement", label: "اتفاقية الاستشاري لتنفيذ المشروع" },
  { key: "consultant_plan", label: "خطة تنفيذ المشروع من الاستشاري" },
  { key: "land_valuation", label: "تثمين الأرض" },
  { key: "joint_property_system", label: "نظام إدارة العقار المشترك" },
] as const;

const PROJECT_LINKED_ATTACHMENT_KEYS = new Set(["building_permit", "municipality_maps"]);

export function getTenureAttachmentRequirement(tenureType: LandTenureType): { key: string; label: string } {
  if (tenureType === "ملكية") {
    return { key: "ownership_deed", label: "سند الملكية" };
  }
  if (tenureType === "عقد انتفاع") {
    return { key: "usufruct_contract", label: "عقد الانتفاع" };
  }
  return { key: "development_agreement", label: "اتفاقية التطوير العقاري الموثقة" };
}

export function getLinkedProjectAttachments(tenureType: LandTenureType) {
  return [
    getTenureAttachmentRequirement(tenureType),
    ...PROJECT_BASE_ATTACHMENTS.filter((doc) => PROJECT_LINKED_ATTACHMENT_KEYS.has(doc.key)),
  ];
}

type LinkedAuthorityDocumentData = Omit<LinkedAuthorityDocument, "key" | "label" | "scope">;

const DEMO_ASSET_AUTHORITY_DOCUMENTS: Record<string, Record<string, LinkedAuthorityDocumentData>> = {
  "land-bousher-101": {
    ownership_deed: {
      authority: "وزارة الإسكان والتخطيط العمراني",
      referenceNumber: "TD-MCT-412-2026",
      issuedAt: "2026-01-15",
      status: "موثق",
    },
  },
  "land-seeb-205": {
    usufruct_contract: {
      authority: "وزارة الإسكان والتخطيط العمراني",
      referenceNumber: "UF-MCT-819-2026",
      issuedAt: "2026-02-09",
      expiresAt: "2046-02-08",
      status: "ساري",
    },
  },
  "land-sohar-309": {
    development_agreement: {
      authority: "وزارة الإسكان والتخطيط العمراني",
      referenceNumber: "DA-NB-156-2026",
      issuedAt: "2026-04-21",
      expiresAt: "2036-04-20",
      status: "ساري",
    },
  },
};

const DEMO_PROJECT_AUTHORITY_DOCUMENTS: Record<string, Record<string, LinkedAuthorityDocumentData>> = {
  "tpl-sama-residences": {
    building_permit: {
      authority: "بلدية مسقط",
      referenceNumber: "BP-BSH-2026-184",
      issuedAt: "2026-02-12",
      expiresAt: "2027-02-11",
      status: "ساري",
    },
    municipality_maps: {
      authority: "بلدية مسقط",
      referenceNumber: "MAP-BSH-412-2026",
      issuedAt: "2026-02-10",
      status: "معتمد",
    },
  },
  "tpl-alwaha-villas": {
    building_permit: {
      authority: "بلدية مسقط",
      referenceNumber: "BP-SEB-2026-271",
      issuedAt: "2026-03-18",
      expiresAt: "2027-03-17",
      status: "ساري",
    },
    municipality_maps: {
      authority: "بلدية مسقط",
      referenceNumber: "MAP-SEB-819-2026",
      issuedAt: "2026-03-14",
      status: "معتمد",
    },
  },
  "tpl-sohar-plaza": {
    building_permit: {
      authority: "بلدية صحار",
      referenceNumber: "BP-SOH-2026-093",
      issuedAt: "2026-06-22",
      expiresAt: "2027-06-21",
      status: "ساري",
    },
    municipality_maps: {
      authority: "بلدية صحار",
      referenceNumber: "MAP-SOH-156-2026",
      issuedAt: "2026-06-19",
      status: "معتمد",
    },
  },
};

export function getLinkedProjectDocumentRecords(
  asset: CompanyAsset,
  project?: CompanyProject,
): Array<{ key: string; label: string; scope: "asset" | "project"; record?: LinkedAuthorityDocument }> {
  return getLinkedProjectAttachments(asset.tenureType).map((document) => {
    const scope = document.key === "building_permit" || document.key === "municipality_maps"
      ? "project" as const
      : "asset" as const;
    const source = scope === "asset"
      ? DEMO_ASSET_AUTHORITY_DOCUMENTS[asset.id]?.[document.key]
      : project ? DEMO_PROJECT_AUTHORITY_DOCUMENTS[project.id]?.[document.key] : undefined;
    return {
      ...document,
      scope,
      record: source ? { ...document, scope, ...source } : undefined,
    };
  });
}

export function getRequiredProjectAttachments(tenureType: LandTenureType) {
  return PROJECT_BASE_ATTACHMENTS.filter((doc) => !PROJECT_LINKED_ATTACHMENT_KEYS.has(doc.key));
}

export function getProjectSelectionErrors(
  projectTemplateId: string,
  bankName: string,
  projects: CompanyProject[] = state.projects,
) {
  const errors: Partial<Record<"projectTemplateId" | "bankName", string>> = {};
  if (!projects.some((project) => project.id === projectTemplateId)) {
    errors.projectTemplateId = "اختر المشروع المسجل من القائمة.";
  }
  if (!demoOmanBanks.includes(bankName)) {
    errors.bankName = "اختر البنك المعتمد لفتح حساب الضمان.";
  }
  return errors;
}

export function getRequiredPracticeAttachments() {
  return [{ key: "municipal_license", label: "ترخيص بلدي ساري المفعول" }];
}

function addOneYearIso(date: Date): string {
  const next = new Date(date);
  next.setUTCFullYear(next.getUTCFullYear() + 1);
  return next.toISOString();
}

function makeUniqueNumber(prefix: string): string {
  const rand = Math.floor(100000 + Math.random() * 900000);
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${rand}`;
}

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function defaultState(): DeveloperPrototypeState {
  return {
    version: 1,
    requests: [],
    notifications: [],
    assets: [...demoLands],
    projects: [...demoProjectTemplates],
  };
}

function readFromStorage(): DeveloperPrototypeState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(AMLAK_PROTOTYPE_STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<DeveloperPrototypeState>;
    if (parsed && parsed.version === 1 && Array.isArray(parsed.requests) && Array.isArray(parsed.notifications)) {
      return {
        version: 1,
        requests: parsed.requests,
        notifications: parsed.notifications,
        assets: Array.isArray(parsed.assets) ? parsed.assets : [...demoLands],
        projects: Array.isArray(parsed.projects) ? parsed.projects : [...demoProjectTemplates],
      };
    }
    return defaultState();
  } catch {
    return defaultState();
  }
}

function writeToStorage(nextState: DeveloperPrototypeState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AMLAK_PROTOTYPE_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Keep state in memory if storage quota or privacy mode blocks localStorage.
  }
}

function readPrototypeNotificationToastQueue(): PrototypeNotificationToastQueue {
  if (typeof window === "undefined") {
    return { activeId: null, pendingIds: [], shownIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(PROTOTYPE_NOTIFICATION_TOAST_STORAGE_KEY);
    if (!raw) return { activeId: null, pendingIds: [], shownIds: [] };
    const parsed = JSON.parse(raw) as Partial<PrototypeNotificationToastQueue>;
    const shownIds = Array.isArray(parsed.shownIds)
      ? [...new Set(parsed.shownIds.filter((id): id is string => typeof id === "string"))]
      : [];
    const pendingIds = Array.isArray(parsed.pendingIds)
      ? parsed.pendingIds.filter((id): id is string => typeof id === "string")
      : [];
    const recoveredActiveId = typeof parsed.activeId === "string" && !shownIds.includes(parsed.activeId)
      ? [parsed.activeId]
      : [];
    return {
      activeId: null,
      pendingIds: [...new Set([...recoveredActiveId, ...pendingIds])]
        .filter((id) => !shownIds.includes(id)),
      shownIds,
    };
  } catch {
    return { activeId: null, pendingIds: [], shownIds: [] };
  }
}

function writePrototypeNotificationToastQueue(next: PrototypeNotificationToastQueue) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROTOTYPE_NOTIFICATION_TOAST_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Keep the toast queue in memory if browser storage is unavailable.
  }
}

let state: DeveloperPrototypeState = readFromStorage();
const listeners = new Set<() => void>();
let toastQueueState = readPrototypeNotificationToastQueue();
const toastQueueListeners = new Set<() => void>();
const activeTimers = new Map<string, ReturnType<typeof setTimeout>>();

function emit() {
  listeners.forEach((listener) => listener());
}

function emitToastQueue() {
  toastQueueListeners.forEach((listener) => listener());
}

function updateToastQueue(next: PrototypeNotificationToastQueue) {
  toastQueueState = next;
  writePrototypeNotificationToastQueue(toastQueueState);
  emitToastQueue();
}

function queuePrototypeNotificationToast(notificationId: string) {
  if (
    toastQueueState.activeId === notificationId
    || toastQueueState.pendingIds.includes(notificationId)
    || toastQueueState.shownIds.includes(notificationId)
  ) {
    return;
  }
  updateToastQueue({
    ...toastQueueState,
    pendingIds: [...toastQueueState.pendingIds, notificationId],
  });
}

export function usePrototypeNotificationToastQueue(): PrototypeNotificationToastQueue {
  return useSyncExternalStore(
    (listener) => {
      toastQueueListeners.add(listener);
      return () => toastQueueListeners.delete(listener);
    },
    () => toastQueueState,
    () => EMPTY_TOAST_QUEUE,
  );
}

export function getPrototypeNotificationToastQueue(): PrototypeNotificationToastQueue {
  return toastQueueState;
}

export function presentNextPrototypeNotificationToast(): string | null {
  if (toastQueueState.activeId) return toastQueueState.activeId;
  const availableIds = toastQueueState.pendingIds.filter((id) =>
    state.notifications.some((notification) => notification.id === id),
  );
  const notificationId = availableIds[0];
  if (!notificationId) {
    if (availableIds.length !== toastQueueState.pendingIds.length) {
      updateToastQueue({ ...toastQueueState, pendingIds: availableIds });
    }
    return null;
  }
  updateToastQueue({
    ...toastQueueState,
    activeId: notificationId,
    pendingIds: availableIds.slice(1),
  });
  return notificationId;
}

export function markPrototypeNotificationToastShown(notificationId: string) {
  if (toastQueueState.shownIds.includes(notificationId)) return;
  updateToastQueue({
    ...toastQueueState,
    shownIds: [...toastQueueState.shownIds, notificationId],
  });
}

export function dismissPrototypeNotificationToast(notificationId?: string) {
  const activeId = toastQueueState.activeId;
  if (!activeId || (notificationId && notificationId !== activeId)) return;
  updateToastQueue({
    ...toastQueueState,
    activeId: null,
    shownIds: toastQueueState.shownIds.includes(activeId)
      ? toastQueueState.shownIds
      : [...toastQueueState.shownIds, activeId],
  });
}

function commit(nextState: DeveloperPrototypeState) {
  const existingNotificationIds = new Set(state.notifications.map((notification) => notification.id));
  const newNotifications = nextState.notifications.filter((notification) => !existingNotificationIds.has(notification.id));
  state = nextState;
  writeToStorage(state);
  schedulePendingTimers();
  emit();
  newNotifications.forEach((notification) => queuePrototypeNotificationToast(notification.id));
}

function addNotification(
  list: PrototypeNotification[],
  input: {
    dedupeKey: string;
    title: string;
    description: string;
    requestId: string;
    requestNumber: string;
    createdAt?: string;
  },
): PrototypeNotification[] {
  if (list.some((item) => item.dedupeKey === input.dedupeKey)) {
    return list;
  }
  const notice: PrototypeNotification = {
    id: makeId("ntf"),
    dedupeKey: input.dedupeKey,
    title: input.title,
    description: input.description,
    createdAt: input.createdAt ?? new Date().toISOString(),
    read: false,
    requestId: input.requestId,
    requestNumber: input.requestNumber,
    href: `/applications/${encodeURIComponent(input.requestId)}`,
  };
  return [notice, ...list];
}

function finalizeTimerForRequest(
  req: DeveloperPrototypeRequest,
  nowIso: string,
  notifications: PrototypeNotification[],
): { request: DeveloperPrototypeRequest; notifications: PrototypeNotification[] } {
  const timer = req.pendingReview;
  if (!timer) return { request: req, notifications };

  const nowDate = new Date(nowIso);
  let nextNotifications = notifications;

  if (timer.stageKey === "practice_review") {
    const licenseNumber = req.issuedCertificate?.licenseNumber ?? makeUniqueNumber("DEV-LIC");
    const issuedAt = nowIso;
    const expiresAt = addOneYearIso(nowDate);
    const updated: DeveloperPrototypeRequest = {
      ...req,
      status: "تمت الموافقة",
      updatedAt: nowIso,
      pendingReview: null,
      issuedCertificate: {
        licenseNumber,
        issuedAt,
        expiresAt,
        qrPayload: `AMLAK-PROTOTYPE|PRACTICE|${licenseNumber}|${req.practiceData?.commercialRegister ?? ""}|${issuedAt.slice(0, 10)}`,
      },
      history: [...req.history, { status: "تمت الموافقة", at: nowIso, note: `تم إصدار شهادة الممارسة رقم ${licenseNumber}` }],
    };
    nextNotifications = addNotification(nextNotifications, {
      dedupeKey: `${req.id}:practice_approved`,
      title: "تمت الموافقة على ترخيص الممارسة",
      description: `تمت الموافقة على طلب ${req.requestNumber} وإصدار رقم الترخيص ${licenseNumber}.`,
      requestId: req.id,
      requestNumber: req.requestNumber,
      createdAt: nowIso,
    });
    nextNotifications = addNotification(nextNotifications, {
      dedupeKey: `${req.id}:practice_cert_ready`,
      title: "الشهادة متاحة للتحميل",
      description: `يمكنك الآن عرض وتحميل شهادة ترخيص ممارسة التطوير العقاري للطلب ${req.requestNumber}.`,
      requestId: req.id,
      requestNumber: req.requestNumber,
      createdAt: nowIso,
    });
    return { request: updated, notifications: nextNotifications };
  }

  if (timer.stageKey === "project_initial_review") {
    const updated: DeveloperPrototypeRequest = {
      ...req,
      status: "موافقة مبدئية",
      updatedAt: nowIso,
      pendingReview: null,
      history: [
        ...req.history,
        {
          status: "موافقة مبدئية",
          at: nowIso,
          note: "تمت الموافقة المبدئية على طلب ترخيص المشروع. يرجى سداد الرسوم لاستكمال الإجراءات.",
        },
      ],
    };
    nextNotifications = addNotification(nextNotifications, {
      dedupeKey: `${req.id}:project_initial_approved`,
      title: "تمت الموافقة المبدئية",
      description: "تمت الموافقة المبدئية على طلب ترخيص المشروع. يرجى سداد الرسوم لاستكمال الإجراءات.",
      requestId: req.id,
      requestNumber: req.requestNumber,
      createdAt: nowIso,
    });
    nextNotifications = addNotification(nextNotifications, {
      dedupeKey: `${req.id}:project_fee_due`,
      title: "يرجى دفع رسوم الترخيص",
      description: `رسوم ترخيص المشروع 200 ر.ع مستحقة للطلب ${req.requestNumber} لإصدار خطاب فتح حساب الضمان.`,
      requestId: req.id,
      requestNumber: req.requestNumber,
      createdAt: nowIso,
    });
    return { request: updated, notifications: nextNotifications };
  }

  if (timer.stageKey === "project_final_review") {
    const licenseNumber = req.issuedCertificate?.licenseNumber ?? makeUniqueNumber("PRJ-LIC");
    const issuedAt = nowIso;
    const expiresAt = addOneYearIso(nowDate);
    const updated: DeveloperPrototypeRequest = {
      ...req,
      status: "تمت الموافقة",
      updatedAt: nowIso,
      pendingReview: null,
      issuedCertificate: {
        licenseNumber,
        issuedAt,
        expiresAt,
        qrPayload: `AMLAK-PROTOTYPE|PROJECT|${licenseNumber}|${req.projectData?.surveyNumber ?? ""}|${issuedAt.slice(0, 10)}`,
      },
      history: [
        ...req.history,
        { status: "تمت الموافقة", at: nowIso, note: `تم الاعتماد النهائي وإصدار ترخيص المشروع رقم ${licenseNumber}` },
      ],
    };
    nextNotifications = addNotification(nextNotifications, {
      dedupeKey: `${req.id}:project_final_approved`,
      title: "تمت الموافقة النهائية",
      description: `تم اعتماد طلب ترخيص المشروع ${req.requestNumber} نهائيًا برقم ترخيص ${licenseNumber}.`,
      requestId: req.id,
      requestNumber: req.requestNumber,
      createdAt: nowIso,
    });
    nextNotifications = addNotification(nextNotifications, {
      dedupeKey: `${req.id}:project_license_ready`,
      title: "ترخيص المشروع متاح للتحميل",
      description: `يمكنك الآن عرض وتحميل ترخيص المشروع ${req.projectData?.projectName ?? ""} من تفاصيل الطلب.`,
      requestId: req.id,
      requestNumber: req.requestNumber,
      createdAt: nowIso,
    });
    return { request: updated, notifications: nextNotifications };
  }

  return { request: req, notifications };
}

export function reconcilePendingReviews(nowMs = Date.now()): boolean {
  let changed = false;
  let nextNotifications = state.notifications;
  const nextRequests = state.requests.map((req) => {
    if (!req.pendingReview) return req;
    const endsAtMs = Date.parse(req.pendingReview.endsAt);
    if (Number.isNaN(endsAtMs) || nowMs >= endsAtMs) {
      changed = true;
      const result = finalizeTimerForRequest(req, new Date(Math.max(nowMs, endsAtMs || nowMs)).toISOString(), nextNotifications);
      nextNotifications = result.notifications;
      return result.request;
    }
    return req;
  });

  if (changed) {
    commit({
      ...state,
      requests: nextRequests,
      notifications: nextNotifications,
    });
  } else {
    schedulePendingTimers();
  }
  return changed;
}

export function schedulePendingTimers() {
  if (typeof window === "undefined") return;
  const activeIds = new Set<string>();
  const nowMs = Date.now();

  for (const req of state.requests) {
    if (!req.pendingReview) continue;
    const timerKey = `${req.id}:${req.pendingReview.stageKey}`;
    activeIds.add(timerKey);
    if (activeTimers.has(timerKey)) continue;

    const endsAtMs = Date.parse(req.pendingReview.endsAt);
    const delay = Number.isNaN(endsAtMs) ? 0 : Math.max(0, endsAtMs - nowMs);
    const handle = setTimeout(() => {
      activeTimers.delete(timerKey);
      reconcilePendingReviews(Date.now());
    }, delay);
    activeTimers.set(timerKey, handle);
  }

  for (const [key, handle] of activeTimers.entries()) {
    if (!activeIds.has(key)) {
      clearTimeout(handle);
      activeTimers.delete(key);
    }
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === PROTOTYPE_NOTIFICATION_TOAST_STORAGE_KEY) {
      toastQueueState = readPrototypeNotificationToastQueue();
      emitToastQueue();
      return;
    }
    if (event.key === AMLAK_PROTOTYPE_STORAGE_KEY) {
      const previousNotificationIds = new Set(state.notifications.map((notification) => notification.id));
      state = readFromStorage();
      const newNotifications = state.notifications.filter((notification) => !previousNotificationIds.has(notification.id));
      reconcilePendingReviews(Date.now());
      emit();
      newNotifications.forEach((notification) => queuePrototypeNotificationToast(notification.id));
    }
  });
}

export function getDeveloperPrototypeState(): DeveloperPrototypeState {
  return state;
}

export function getCompanyAssets(commercialRegister: string): CompanyAsset[] {
  return state.assets.filter((asset) => asset.commercialRegister === commercialRegister);
}

export function getCompanyProjects(commercialRegister: string): CompanyProject[] {
  const assetIds = new Set(getCompanyAssets(commercialRegister).map((asset) => asset.id));
  return state.projects.filter((project) => assetIds.has(project.assetId));
}

export function addCompanyAsset(input: CompanyAssetInput): CompanyAsset {
  const asset: CompanyAsset = {
    ...input,
    id: makeId("asset"),
    commercialRegister: input.commercialRegister.trim(),
    assetName: input.assetName.trim(),
    surveyNumber: input.surveyNumber.trim(),
    plotNumber: input.plotNumber.trim(),
    governorate: input.governorate.trim(),
    wilayat: input.wilayat.trim(),
    areaSqm: input.areaSqm.trim(),
  };
  if (
    !asset.commercialRegister
    || !asset.assetName
    || !asset.surveyNumber
    || !asset.plotNumber
    || !asset.governorate
    || !asset.wilayat
    || !asset.areaSqm
  ) {
    throw new Error("أكمل بيانات الأصل قبل إضافته.");
  }
  const duplicate = state.assets.some((existing) =>
    existing.commercialRegister === asset.commercialRegister
    && existing.surveyNumber.toLowerCase() === asset.surveyNumber.toLowerCase()
    && existing.plotNumber.toLowerCase() === asset.plotNumber.toLowerCase(),
  );
  if (duplicate) {
    throw new Error("هذا الأصل مسجل بالفعل في حساب المؤسسة.");
  }
  commit({ ...state, assets: [asset, ...state.assets] });
  return asset;
}

export function addCompanyProject(input: CompanyProjectInput): CompanyProject {
  const name = input.name.trim();
  const description = input.description.trim();
  const asset = state.assets.find((item) => item.id === input.assetId);
  if (!asset) throw new Error("اختر أصلًا عقاريًا محفوظًا في حساب المؤسسة.");
  if (!name || !input.projectType.trim()) throw new Error("أدخل اسم المشروع ونوعه.");
  if (!Number.isInteger(input.totalPhases) || input.totalPhases < 1) {
    throw new Error("أدخل عددًا صحيحًا لمراحل المشروع.");
  }
  if (
    !Number.isInteger(input.currentPhaseNumber)
    || input.currentPhaseNumber < 1
    || input.currentPhaseNumber > input.totalPhases
  ) {
    throw new Error("رقم المرحلة الحالية يجب أن يكون ضمن مراحل المشروع.");
  }
  if (!Number.isInteger(input.phaseUnitsCount) || input.phaseUnitsCount < 1) {
    throw new Error("أدخل عدد الوحدات العقارية للمرحلة التالية.");
  }
  if (!input.startDate || !input.endDate || input.startDate > input.endDate) {
    throw new Error("أدخل جدولًا زمنيًا صحيحًا للمشروع.");
  }
  const categories = new Set(input.marketingFiles.map((file) => file.category));
  if (!categories.has("photo") || !categories.has("area") || !categories.has("brochure")) {
    throw new Error("أرفق صور المشروع ومخطط المساحات والكتيب التسويقي.");
  }
  const project: CompanyProject = {
    ...input,
    id: makeId("project"),
    name,
    projectType: input.projectType.trim(),
    description,
    marketingFiles: input.marketingFiles.map((file) => ({ ...file })),
  };
  commit({ ...state, projects: [project, ...state.projects] });
  return project;
}

export function reloadDeveloperPrototypeStateFromStorage(nowMs = Date.now()) {
  state = readFromStorage();
  toastQueueState = readPrototypeNotificationToastQueue();
  emit();
  emitToastQueue();
  reconcilePendingReviews(nowMs);
}

export function useDeveloperPrototypeState(): DeveloperPrototypeState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => defaultState(),
  );
}

export function getPrototypeRequestById(id: string): DeveloperPrototypeRequest | undefined {
  return state.requests.find((req) => req.id === id || req.requestNumber === id);
}

export function getApprovedPracticeLicense(): DeveloperPrototypeRequest | undefined {
  return state.requests.find(
    (req) => req.serviceId === "practice" && req.status === "تمت الموافقة" && Boolean(req.issuedCertificate),
  );
}

export function savePracticeDraft(data: PracticeLicenseFormData, existingDraftId?: string): DeveloperPrototypeRequest {
  const nowIso = new Date().toISOString();
  const existing = existingDraftId
    ? state.requests.find((r) => r.id === existingDraftId && r.serviceId === "practice" && r.status === "مسودة")
    : undefined;

  const id = existing?.id ?? makeId("prc");
  const requestNumber = existing?.requestNumber ?? makeUniqueNumber("PRC-DRF");
  const nextReq: DeveloperPrototypeRequest = {
    id,
    requestNumber,
    serviceId: "practice",
    serviceTitle: "ترخيص ممارسة تطوير عقاري",
    projectLabel: data.companyName || "مسودة ترخيص ممارسة",
    status: "مسودة",
    feeOmr: 0,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
    submittedAt: null,
    practiceData: data,
    pendingReview: null,
    history: existing?.history ?? [{ status: "مسودة", at: nowIso, note: "تم حفظ المسودة محليًا" }],
  };

  const nextRequests = existing
    ? state.requests.map((r) => (r.id === id ? nextReq : r))
    : [nextReq, ...state.requests];

  const nextNotifications = addNotification(state.notifications, {
    dedupeKey: `${id}:draft_saved:${nowIso.slice(0, 16)}`,
    title: "تم حفظ المسودة",
    description: `تم حفظ مسودة ترخيص ممارسة تطوير عقاري (${requestNumber}) ويمكنك استكمالها لاحقًا.`,
    requestId: id,
    requestNumber,
    createdAt: nowIso,
  });

  commit({ ...state, requests: nextRequests, notifications: nextNotifications });
  return nextReq;
}

export function submitPracticeLicenseRequest(
  data: PracticeLicenseFormData,
  existingDraftId?: string,
  nowMs = Date.now(),
): DeveloperPrototypeRequest {
  const nowIso = new Date(nowMs).toISOString();
  const endsAtIso = new Date(nowMs + REVIEW_DURATION_MS).toISOString();
  const existing = existingDraftId
    ? state.requests.find((r) => r.id === existingDraftId && r.serviceId === "practice" && r.status === "مسودة")
    : undefined;

  const id = existing?.id ?? makeId("prc");
  const requestNumber = makeUniqueNumber("PRC");
  const nextReq: DeveloperPrototypeRequest = {
    id,
    requestNumber,
    serviceId: "practice",
    serviceTitle: "ترخيص ممارسة تطوير عقاري",
    projectLabel: data.companyName,
    status: "قيد المراجعة",
    feeOmr: 0,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
    submittedAt: nowIso,
    practiceData: data,
    pendingReview: {
      startedAt: nowIso,
      endsAt: endsAtIso,
      targetStatus: "تمت الموافقة",
      stageKey: "practice_review",
    },
    history: [
      ...(existing?.history ?? []),
      { status: "قيد المراجعة", at: nowIso, note: "تم استلام الطلب وبدء المراجعة التجريبية (10 ثوانٍ)" },
    ],
  };

  const nextRequests = existing
    ? state.requests.map((r) => (r.id === id ? nextReq : r))
    : [nextReq, ...state.requests];

  let nextNotifications = addNotification(state.notifications, {
    dedupeKey: `${id}:practice_submitted`,
    title: "تم تقديم الطلب",
    description: `تم استلام طلب ترخيص ممارسة تطوير عقاري برقم ${requestNumber}.`,
    requestId: id,
    requestNumber,
    createdAt: nowIso,
  });
  nextNotifications = addNotification(nextNotifications, {
    dedupeKey: `${id}:practice_under_review`,
    title: "الطلب قيد المراجعة",
    description: `الطلب ${requestNumber} قيد المراجعة الآن وستظهر النتيجة تلقائيًا بعد 10 ثوانٍ.`,
    requestId: id,
    requestNumber,
    createdAt: nowIso,
  });

  commit({ ...state, requests: nextRequests, notifications: nextNotifications });
  return nextReq;
}

export function saveProjectDraft(data: ProjectLicenseFormData, existingDraftId?: string): DeveloperPrototypeRequest {
  const nowIso = new Date().toISOString();
  const existing = existingDraftId
    ? state.requests.find((r) => r.id === existingDraftId && r.serviceId === "project" && r.status === "مسودة")
    : undefined;

  const id = existing?.id ?? makeId("prj");
  const requestNumber = existing?.requestNumber ?? makeUniqueNumber("PRJ-DRF");
  const nextReq: DeveloperPrototypeRequest = {
    id,
    requestNumber,
    serviceId: "project",
    serviceTitle: "ترخيص مشروع تطوير عقاري مع وجود إباحة البناء",
    projectLabel: data.projectName || "مسودة ترخيص مشروع",
    status: "مسودة",
    feeOmr: 200,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
    submittedAt: null,
    projectData: data,
    pendingReview: null,
    history: existing?.history ?? [{ status: "مسودة", at: nowIso, note: "تم حفظ المسودة محليًا" }],
  };

  const nextRequests = existing
    ? state.requests.map((r) => (r.id === id ? nextReq : r))
    : [nextReq, ...state.requests];

  const nextNotifications = addNotification(state.notifications, {
    dedupeKey: `${id}:draft_saved:${nowIso.slice(0, 16)}`,
    title: "تم حفظ المسودة",
    description: `تم حفظ مسودة ترخيص مشروع تطوير عقاري (${requestNumber}) ويمكنك استكمالها لاحقًا.`,
    requestId: id,
    requestNumber,
    createdAt: nowIso,
  });

  commit({ ...state, requests: nextRequests, notifications: nextNotifications });
  return nextReq;
}

export function submitProjectLicenseRequest(
  data: ProjectLicenseFormData,
  existingDraftId?: string,
  nowMs = Date.now(),
): DeveloperPrototypeRequest {
  const nowIso = new Date(nowMs).toISOString();
  const endsAtIso = new Date(nowMs + REVIEW_DURATION_MS).toISOString();
  const existing = existingDraftId
    ? state.requests.find((r) => r.id === existingDraftId && r.serviceId === "project" && r.status === "مسودة")
    : undefined;

  const id = existing?.id ?? makeId("prj");
  const requestNumber = makeUniqueNumber("PRJ");
  const nextReq: DeveloperPrototypeRequest = {
    id,
    requestNumber,
    serviceId: "project",
    serviceTitle: "ترخيص مشروع تطوير عقاري مع وجود إباحة البناء",
    projectLabel: data.projectName,
    status: "قيد المراجعة",
    feeOmr: 200,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
    submittedAt: nowIso,
    projectData: data,
    pendingReview: {
      startedAt: nowIso,
      endsAt: endsAtIso,
      targetStatus: "موافقة مبدئية",
      stageKey: "project_initial_review",
    },
    history: [
      ...(existing?.history ?? []),
      { status: "قيد المراجعة", at: nowIso, note: "تم استلام طلب ترخيص المشروع وبدء المراجعة المبدئية (10 ثوانٍ)" },
    ],
  };

  const nextRequests = existing
    ? state.requests.map((r) => (r.id === id ? nextReq : r))
    : [nextReq, ...state.requests];

  const nextNotifications = addNotification(state.notifications, {
    dedupeKey: `${id}:project_submitted`,
    title: "تم تقديم طلب ترخيص المشروع",
    description: `تم استلام طلب ترخيص المشروع «${data.projectName}» برقم ${requestNumber} وهو الآن قيد المراجعة.`,
    requestId: id,
    requestNumber,
    createdAt: nowIso,
  });

  commit({ ...state, requests: nextRequests, notifications: nextNotifications });
  return nextReq;
}

export function completeProjectSimulatedPayment(
  requestId: string,
  method: "apple-pay" | "visa" = "visa",
): DeveloperPrototypeRequest | null {
  const req = state.requests.find((r) => r.id === requestId && r.serviceId === "project");
  if (!req) return null;
  if (req.payment && req.status !== "موافقة مبدئية" && req.status !== "بانتظار دفع الرسوم") return req;

  const nowIso = new Date().toISOString();
  const paymentRef = makeUniqueNumber("PAY");
  const updated: DeveloperPrototypeRequest = {
    ...req,
    status: "بانتظار فتح حساب الضمان",
    updatedAt: nowIso,
    payment: {
      amountOmr: 200,
      method,
      paidAt: nowIso,
      reference: paymentRef,
    },
    history: [
      ...req.history,
      {
        status: "بانتظار فتح حساب الضمان",
        at: nowIso,
        note: `تم الدفع التجريبي (200 ر.ع · مرجع ${paymentRef}) وأصبح خطاب فتح حساب الضمان متاحًا.`,
      },
    ],
  };

  let nextNotifications = addNotification(state.notifications, {
    dedupeKey: `${req.id}:payment_succeeded`,
    title: "تم الدفع بنجاح",
    description: `تم تسجيل الدفع التجريبي بقيمة 200 ر.ع للطلب ${req.requestNumber} (مرجع ${paymentRef}).`,
    requestId: req.id,
    requestNumber: req.requestNumber,
    createdAt: nowIso,
  });
  nextNotifications = addNotification(nextNotifications, {
    dedupeKey: `${req.id}:bank_letter_ready`,
    title: "خطاب البنك متاح للتحميل",
    description: `يمكنك الآن تحميل خطاب فتح حساب الضمان الموجّه إلى ${req.projectData?.bankName ?? "البنك المختار"}.`,
    requestId: req.id,
    requestNumber: req.requestNumber,
    createdAt: nowIso,
  });

  commit({
    ...state,
    requests: state.requests.map((r) => (r.id === req.id ? updated : r)),
    notifications: nextNotifications,
  });
  return updated;
}

export function markEscrowLetterDownloaded(requestId: string): DeveloperPrototypeRequest | null {
  const req = state.requests.find((r) => r.id === requestId && r.serviceId === "project");
  if (!req) return null;
  if (req.escrowLetterDownloadedAt) return req;

  const nowIso = new Date().toISOString();
  const updated: DeveloperPrototypeRequest = {
    ...req,
    escrowLetterDownloadedAt: nowIso,
    updatedAt: nowIso,
  };
  commit({
    ...state,
    requests: state.requests.map((r) => (r.id === req.id ? updated : r)),
    notifications: state.notifications,
  });
  return updated;
}

export function submitEscrowAccountDetails(
  requestId: string,
  escrow: Omit<EscrowAccountData, "submittedAt">,
  nowMs = Date.now(),
): DeveloperPrototypeRequest | null {
  const req = state.requests.find((r) => r.id === requestId && r.serviceId === "project");
  if (!req) return null;

  const nowIso = new Date(nowMs).toISOString();
  const endsAtIso = new Date(nowMs + REVIEW_DURATION_MS).toISOString();
  const updated: DeveloperPrototypeRequest = {
    ...req,
    status: "قيد الاعتماد النهائي",
    updatedAt: nowIso,
    escrowData: {
      ...escrow,
      submittedAt: nowIso,
    },
    pendingReview: {
      startedAt: nowIso,
      endsAt: endsAtIso,
      targetStatus: "تمت الموافقة",
      stageKey: "project_final_review",
    },
    history: [
      ...req.history,
      {
        status: "قيد الاعتماد النهائي",
        at: nowIso,
        note: `تم استلام بيانات حساب الضمان (${escrow.accountNumber}) وبدء المراجعة النهائية (10 ثوانٍ).`,
      },
    ],
  };

  let nextNotifications = addNotification(state.notifications, {
    dedupeKey: `${req.id}:escrow_received`,
    title: "تم استلام بيانات حساب الضمان",
    description: `تم استلام رقم حساب الضمان (${escrow.accountNumber}) ورسالة البنك للطلب ${req.requestNumber}.`,
    requestId: req.id,
    requestNumber: req.requestNumber,
    createdAt: nowIso,
  });
  nextNotifications = addNotification(nextNotifications, {
    dedupeKey: `${req.id}:project_final_review`,
    title: "الطلب قيد الاعتماد النهائي",
    description: `الطلب ${req.requestNumber} قيد الاعتماد النهائي وسيتم إصدار الترخيص بعد 10 ثوانٍ.`,
    requestId: req.id,
    requestNumber: req.requestNumber,
    createdAt: nowIso,
  });

  commit({
    ...state,
    requests: state.requests.map((r) => (r.id === req.id ? updated : r)),
    notifications: nextNotifications,
  });
  return updated;
}

export function markPrototypeNotificationRead(notificationId: string) {
  const target = state.notifications.find((n) => n.id === notificationId);
  if (!target || target.read) return;
  commit({
    ...state,
    notifications: state.notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
  });
}

export function markAllPrototypeNotificationsRead() {
  if (!state.notifications.some((n) => !n.read)) return;
  commit({
    ...state,
    notifications: state.notifications.map((n) => ({ ...n, read: true })),
  });
}

export function clearDeveloperPrototypeTimersForTests() {
  for (const handle of activeTimers.values()) clearTimeout(handle);
  activeTimers.clear();
}
