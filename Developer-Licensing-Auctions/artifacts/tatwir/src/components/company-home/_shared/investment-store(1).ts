export type InvestmentService = "auction" | "opportunity" | "choose";
export type InvestmentParticipation = {
  id: string;
  listingId: string;
  title: string;
  service: InvestmentService;
  createdAt: string;
  offer?: number;
  status: string;
  stage: number;
  files: string[];
};

const listeners = new Set<() => void>();
// Keep the interactive file usable even when file:// storage is unavailable.
// Session records survive module navigation without storing company data on disk.
let snapshot: InvestmentParticipation[] = [];
const emit = () => {
  listeners.forEach(listener => listener());
};
export function getInvestmentParticipations() { return snapshot; }
export function subscribeInvestmentParticipations(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function addInvestmentParticipation(item: InvestmentParticipation) {
  const current = snapshot;
  if (current.some(record => record.id === item.id)) return false;
  snapshot = [item, ...current];
  emit();
  return true;
}
export function advanceInvestmentParticipation(id: string) {
  const current = snapshot;
  const limits: Record<InvestmentService, number> = { auction: 7, opportunity: 2, choose: 2 };
  const stages = current.map(item => item.id === id ? { ...item, stage: Math.min(item.stage + 1, limits[item.service]) } : item);
  snapshot = stages;
  emit();
}

export function participationError(input: {
  service: InvestmentService; member: boolean; crValid: boolean; partners: boolean;
  ownership: boolean; consent: boolean; fileCount: number; offer: string;
}) {
  if (!input.member || !input.crValid || !input.consent || (input.service === "auction" && !input.partners)) return "أكملوا الإقرارات المطلوبة قبل المتابعة.";
  if (input.service === "opportunity" && !input.ownership) return "أقرّوا باستيفاء شرط المساهمة المنطبق على موقع الفرصة.";
  if (input.service === "choose" && !input.fileCount) return "أرفقوا دراسة الجدوى المطلوبة.";
  if (input.service === "auction" && (!Number.isFinite(Number(input.offer)) || Number(input.offer) <= 0 || !/^\d+(\.\d{1,3})?$/.test(input.offer))) return "أدخلوا عرضاً مالياً موجباً وبحد أقصى ثلاث منازل عشرية.";
  return "";
}
