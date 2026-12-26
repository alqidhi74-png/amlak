import { useSyncExternalStore } from "react";
import type { AdvertisingPermitApplicationDetails } from "./advertising-permit-data";
import type {
  LocalDisplayApplicationDetails,
  LocalDisplayIssuedPermit,
} from "./local-display-data";

export interface PrototypeSubmittedApp {
  id: string;
  reference: string;
  serviceId: string;
  title: string;
  project: string;
  status: string;
  submittedAt: string;
  filesCount: number;
  feeAmountBaisa?: number;
  paymentStatus?: "unknown" | "pending" | "not_required" | "simulated" | "none";
  advertisingPermitDetails?: AdvertisingPermitApplicationDetails;
  localDisplayDetails?: LocalDisplayApplicationDetails;
  localDisplayIssuedPermit?: LocalDisplayIssuedPermit;
}

export interface PrototypeSession {
  accountType: "organization" | "individual";
  registrationScope: "oman" | "outside" | null;
  companyDisplayName: string;
  companyType: string;
  commercialRegister: string;
  organizationName: string;
  country: string;
  companySize: string;
  email: string;
  phone: string;
  planTitle: string;
  planPrice: number;
  paymentMethod: "apple-pay" | "visa";
  paymentReference: string;
  paymentDate: string;
  applications: PrototypeSubmittedApp[];
}

const prototypeSessionStorageKey = "tatwir-demo-session";

function createRestoredPrototypeSession(): PrototypeSession {
  return {
    accountType: "organization",
    registrationScope: "oman",
    companyDisplayName: "سما للتطوير العقاري",
    companyType: "مؤسسة مسجلة",
    commercialRegister: "",
    organizationName: "سما للتطوير العقاري",
    country: "سلطنة عُمان",
    companySize: "",
    email: "",
    phone: "",
    planTitle: "اشتراك سنوي للمؤسسة",
    planPrice: 100,
    paymentMethod: "visa",
    paymentReference: "",
    paymentDate: "",
    applications: [],
  };
}

function restorePrototypeSession(): PrototypeSession | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(prototypeSessionStorageKey) === "active"
      ? createRestoredPrototypeSession()
      : null;
  } catch {
    return null;
  }
}

let currentSession: PrototypeSession | null = restorePrototypeSession();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== prototypeSessionStorageKey) return;
    currentSession = event.newValue === "active" ? createRestoredPrototypeSession() : null;
    notify();
  });
}

export function getPrototypeSession(): PrototypeSession | null {
  return currentSession;
}

export function setPrototypeSession(session: Omit<PrototypeSession, "applications"> & { applications?: PrototypeSubmittedApp[] }) {
  currentSession = {
    ...session,
    applications: session.applications ?? currentSession?.applications ?? [],
  };
  try {
    window.localStorage.setItem(prototypeSessionStorageKey, "active");
  } catch {
    // Keep the in-memory demo session active if browser storage is unavailable.
  }
  notify();
}

export function addPrototypeApplication(app: PrototypeSubmittedApp) {
  if (!currentSession) return;
  currentSession = {
    ...currentSession,
    applications: [app, ...currentSession.applications],
  };
  notify();
}

export function updatePrototypeApplication(
  id: string,
  updates: Partial<Omit<PrototypeSubmittedApp, "id" | "reference" | "serviceId">>,
) {
  if (!currentSession) return;
  currentSession = {
    ...currentSession,
    applications: currentSession.applications.map((app) =>
      app.id === id ? { ...app, ...updates } : app,
    ),
  };
  notify();
}

export function clearPrototypeSession() {
  currentSession = null;
  try {
    window.localStorage.removeItem(prototypeSessionStorageKey);
  } catch {
    // Clearing the in-memory session still signs out this tab.
  }
  notify();
}

export interface ApplicationDraft {
  project: string;
  accepted: boolean;
  files: Record<string, File>;
}

const drafts = new Map<string, ApplicationDraft>();

export function getApplicationDraft(serviceId: string): ApplicationDraft | null {
  return drafts.get(serviceId) ?? null;
}

export function saveApplicationDraft(serviceId: string, draft: ApplicationDraft) {
  drafts.set(serviceId, {
    project: draft.project,
    accepted: draft.accepted,
    files: { ...draft.files },
  });
}

export function clearApplicationDraft(serviceId: string) {
  drafts.delete(serviceId);
}

export function usePrototypeSession(): PrototypeSession | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => currentSession,
    () => null,
  );
}
