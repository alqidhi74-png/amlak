import { useCallback, useEffect, useState } from "react";

export const PROTOTYPE_ACCOUNT_SUBSCRIPTION_STORAGE_KEY = "tatwir_prototype_account_subscription_v1";
const DAY_MS = 24 * 60 * 60 * 1000;
const muscatDateFormat = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Muscat",
});

export type PrototypeAccountSubscription = {
  startsAt: string;
  expiresAt: string;
  invoiceNumber: string;
  invoiceIssuedAt: string;
  renewalCount: number;
};

function toDateOnly(value: string | null | undefined, fallbackMs: number): string {
  if (value) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return muscatDateFormat.format(parsed);
  }
  return muscatDateFormat.format(new Date(fallbackMs));
}

function addOneYear(dateOnly: string): string {
  const date = new Date(`${dateOnly}T00:00:00.000Z`);
  date.setUTCFullYear(date.getUTCFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

function invoiceNumber(year: number, sequence: number): string {
  return `EAM-TEST-${year}-${String(sequence).padStart(4, "0")}`;
}

export function createPrototypeAccountSubscription(
  nowMs = Date.now(),
  startsAt?: string | null,
): PrototypeAccountSubscription {
  const startDate = toDateOnly(startsAt, nowMs);
  const startYear = Number(startDate.slice(0, 4));
  return {
    startsAt: startDate,
    expiresAt: addOneYear(startDate),
    invoiceNumber: invoiceNumber(startYear, 1),
    invoiceIssuedAt: startDate,
    renewalCount: 0,
  };
}

export function renewPrototypeAccountSubscription(
  current: PrototypeAccountSubscription,
  nowMs = Date.now(),
): PrototypeAccountSubscription {
  const today = toDateOnly(null, nowMs);
  const renewalStart = current.expiresAt >= today ? current.expiresAt : today;
  const nextRenewalCount = current.renewalCount + 1;
  const year = Number(renewalStart.slice(0, 4));
  return {
    startsAt: renewalStart,
    expiresAt: addOneYear(renewalStart),
    invoiceNumber: invoiceNumber(year, nextRenewalCount + 1),
    invoiceIssuedAt: today,
    renewalCount: nextRenewalCount,
  };
}

export function getPrototypeSubscriptionRemainingDays(expiresAt: string, nowMs = Date.now()): number {
  const expiryMs = Date.parse(`${toDateOnly(expiresAt, nowMs)}T00:00:00.000Z`);
  const todayMs = Date.parse(`${toDateOnly(null, nowMs)}T00:00:00.000Z`);
  return Math.ceil((expiryMs - todayMs) / DAY_MS);
}

export function readPrototypeAccountSubscription(): PrototypeAccountSubscription | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROTOTYPE_ACCOUNT_SUBSCRIPTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PrototypeAccountSubscription>;
    if (
      typeof parsed.startsAt !== "string"
      || typeof parsed.expiresAt !== "string"
      || typeof parsed.invoiceNumber !== "string"
      || typeof parsed.invoiceIssuedAt !== "string"
      || !Number.isInteger(parsed.renewalCount)
      || (parsed.renewalCount ?? -1) < 0
    ) {
      return null;
    }
    const startsAt = toDateOnly(parsed.startsAt, Date.now());
    const expiresAt = toDateOnly(parsed.expiresAt, Date.now());
    const invoiceIssuedAt = toDateOnly(parsed.invoiceIssuedAt, Date.now());
    if (startsAt !== parsed.startsAt || expiresAt !== parsed.expiresAt || invoiceIssuedAt !== parsed.invoiceIssuedAt) {
      return null;
    }
    return {
      startsAt,
      expiresAt,
      invoiceNumber: parsed.invoiceNumber,
      invoiceIssuedAt,
      renewalCount: parsed.renewalCount ?? 0,
    };
  } catch {
    return null;
  }
}

export function savePrototypeAccountSubscription(subscription: PrototypeAccountSubscription) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROTOTYPE_ACCOUNT_SUBSCRIPTION_STORAGE_KEY, JSON.stringify(subscription));
  } catch {
    // Keep the local simulation usable in memory when browser storage is unavailable.
  }
}

export function usePrototypeAccountSubscription(seedStartAt?: string | null) {
  const [subscription, setSubscription] = useState(
    () => readPrototypeAccountSubscription() ?? createPrototypeAccountSubscription(Date.now(), seedStartAt),
  );

  useEffect(() => {
    savePrototypeAccountSubscription(subscription);
  }, [subscription]);

  const renew = useCallback(() => {
    setSubscription((current) => renewPrototypeAccountSubscription(current));
  }, []);

  const remainingDays = getPrototypeSubscriptionRemainingDays(subscription.expiresAt);
  return {
    subscription,
    remainingDays,
    isActive: remainingDays >= 0,
    renewalAvailable: remainingDays <= 30,
    renew,
  };
}
