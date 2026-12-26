import { useSyncExternalStore } from "react";
import { getDaysUntilExpiry, getProject, issuedLicenses, RENEWAL_REMINDER_DAYS } from "./company-portfolio-data";

export const licenseStages = [
  { title: "تقديم الطلب", department: "منصة تطوير" },
  { title: "تدقيق المستندات", department: "قسم التراخيص" },
  { title: "المراجعة الفنية", department: "قسم المراجعة الفنية" },
  { title: "الاعتماد النهائي", department: "جهة الاعتماد" },
  { title: "إصدار الترخيص", department: "قسم إصدار التراخيص" },
] as const;

export type LicenseRequest = {
  id: string;
  reference: string;
  service: string;
  project: string;
  attachments: { requirement: string; name: string; size: number }[];
  stage: number;
  createdAt: number;
  history: { stage: number; at: number }[];
};
export type LicenseNotice = {
  id: string;
  requestId: string | null;
  licenseId?: string;
  reference: string;
  title: string;
  body: string;
  at: number;
  read: boolean;
  kind: "submitted" | "stage" | "complete" | "renewal";
};
type FlowState = { requests: LicenseRequest[]; notices: LicenseNotice[]; selectedId: string; bannerId: string | null; deviceIssue?: string };

const seedId = "DH-LIC-240184";
const earlier = Date.parse("2025-06-12T10:48:00Z");
function createRenewalNotices(): LicenseNotice[] {
  return issuedLicenses
    .map(license => ({ license, days: getDaysUntilExpiry(license.expiresAt), project: license.projectId ? getProject(license.projectId) : undefined }))
    .filter(item => item.days >= 0 && item.days <= RENEWAL_REMINDER_DAYS)
    .sort((a, b) => a.days - b.days)
    .map(({ license, days, project }) => ({
      id: `renewal-${license.id}`,
      requestId: null,
      licenseId: license.id,
      reference: "تجديد",
      title: "اقترب موعد تجديد الترخيص",
      body: `${license.title} · متبقي ${new Intl.NumberFormat("ar-OM").format(days)} يومًا · ${project?.name ?? "سما للتطوير العقاري"}`,
      at: Date.now(),
      read: false,
      kind: "renewal",
    }));
}
const initialRenewalNotices = createRenewalNotices();
let state: FlowState = {
  requests: [{
    id: seedId, reference: seedId, service: "ترخيص مشروع تطوير عقاري مع إباحة بناء",
    project: "مجمع ركاز السكني — المرحلة الأولى", attachments: [], stage: 2,
    createdAt: earlier, history: [{ stage: 0, at: earlier }, { stage: 1, at: earlier + 172_800_000 }, { stage: 2, at: earlier + 345_600_000 }],
  }],
  notices: [
    ...initialRenewalNotices,
    { id: "seed-2", requestId: seedId, reference: seedId, title: "تحديث الطلب: المراجعة الفنية", body: "مجمع ركاز السكني — المرحلة الأولى · قسم المراجعة الفنية", at: earlier + 345_600_000, read: false, kind: "stage" },
    { id: "seed-1", requestId: seedId, reference: seedId, title: "تحديث الطلب: تدقيق المستندات", body: "مجمع ركاز السكني — المرحلة الأولى · قسم التراخيص", at: earlier + 172_800_000, read: true, kind: "stage" },
    { id: "seed-0", requestId: seedId, reference: seedId, title: "تم تسجيل الطلب", body: "مجمع ركاز السكني — المرحلة الأولى · منصة تطوير", at: earlier, read: true, kind: "submitted" },
  ], selectedId: seedId, bannerId: initialRenewalNotices[0]?.id ?? null,
};
const listeners = new Set<() => void>();
let requestCounter = 1;
let noticeCounter = 1;
let deviceNotificationsEnabled = false;
let bannerTimer: ReturnType<typeof setTimeout> | undefined;
const emit = () => listeners.forEach(listener => listener());
const snapshot = () => state;
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
export function getLicenseFlowSnapshot() { return snapshot(); }
export function useLicenseFlow() { return useSyncExternalStore(subscribe, snapshot, snapshot); }

function publishNotice(request: LicenseRequest, kind: LicenseNotice["kind"]) {
  const stage = licenseStages[request.stage];
  const title = kind === "submitted" ? "تم تسجيل الطلب" : kind === "complete" ? "اكتمل إصدار الترخيص" : `تحديث الطلب: ${stage.title}`;
  const body = `${request.reference} · ${request.project}${kind === "complete" ? "" : ` · ${stage.department}`}`;
  const notice: LicenseNotice = {
    id: `notice-${noticeCounter++}`, requestId: request.id, reference: request.reference,
    title, body, at: Date.now(), read: false, kind,
  };
  state = { ...state, notices: [notice, ...state.notices], bannerId: notice.id };
  if (bannerTimer) clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { state = { ...state, bannerId: null }; emit(); }, 5600);
  if (deviceNotificationsEnabled && typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
    try { new Notification(title, { body, tag: notice.id }); }
    catch { state = { ...state, deviceIssue: "تعذّر عرض إشعار الجهاز؛ يمكنك متابعة الإشعارات داخل التطبيق." }; }
  }
  return notice;
}
export function getRequest(id?: string | null) { return state.requests.find(request => request.id === id || request.reference === id) ?? null; }
export function getSelectedRequest() { return getRequest(state.selectedId) ?? state.requests[0] ?? null; }
export function selectRequest(id: string) { if (getRequest(id)) { state = { ...state, selectedId: getRequest(id)!.id }; emit(); } }
export function submitLicenseRequest(input: { service: string; project: string; attachments: LicenseRequest["attachments"] }) {
  const serial = String(requestCounter++).padStart(4, "0");
  const request: LicenseRequest = {
    id: `TZ-LIC-${serial}`, reference: `TZ-LIC-${serial}`, service: input.service,
    project: input.project, attachments: input.attachments.map(item => ({ ...item })),
    stage: 0, createdAt: Date.now(), history: [{ stage: 0, at: Date.now() }],
  };
  state = { ...state, requests: [request, ...state.requests], selectedId: request.id };
  publishNotice(request, "submitted");
  emit();
  return request;
}
export function advanceLicenseRequest(id: string) {
  const request = getRequest(id);
  if (!request || request.stage >= licenseStages.length - 1) return null;
  const next = { ...request, stage: request.stage + 1, history: [...request.history, { stage: request.stage + 1, at: Date.now() }] };
  state = { ...state, requests: state.requests.map(item => item.id === request.id ? next : item), selectedId: next.id };
  publishNotice(next, next.stage === licenseStages.length - 1 ? "complete" : "stage");
  emit();
  return next;
}
export function markNoticeRead(id: string) {
  state = { ...state, notices: state.notices.map(notice => notice.id === id ? { ...notice, read: true } : notice) };
  emit();
}
export function markAllNoticesRead() {
  state = { ...state, notices: state.notices.map(notice => ({ ...notice, read: true })) };
  emit();
}
export function dismissBanner() { state = { ...state, bannerId: null }; emit(); }
export function resetLicenseJourney() {
  const at = Date.now();
  const renewalNotices = createRenewalNotices();
  const request: LicenseRequest = {
    id: seedId, reference: seedId, service: "ترخيص مشروع تطوير عقاري مع إباحة بناء",
    project: "مجمع ركاز السكني — المرحلة الأولى", attachments: [], stage: 0,
    createdAt: at, history: [{ stage: 0, at }],
  };
  requestCounter = 1;
  noticeCounter = 1;
  if (bannerTimer) clearTimeout(bannerTimer);
  state = { requests: [request], notices: renewalNotices, selectedId: request.id, bannerId: renewalNotices[0]?.id ?? null };
  publishNotice(request, "submitted");
  emit();
  return request;
}
export async function enableDeviceNotifications(): Promise<"enabled" | "unsupported" | "denied" | "unavailable"> {
  deviceNotificationsEnabled = false;
  if (typeof window === "undefined" || !("Notification" in window) || !window.isSecureContext) return "unsupported";
  try {
    const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
    if (permission !== "granted") return permission === "denied" ? "denied" : "unavailable";
    deviceNotificationsEnabled = true;
    return "enabled";
  } catch { return "unavailable"; }
}
