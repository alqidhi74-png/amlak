import type { ReactNode } from "react";
import {
  useGetCompany, getGetCompanyQueryKey, useGetSubscription, getGetSubscriptionQueryKey,
  type Company,
} from "@workspace/api-client-react";
import { ErrorBox, InfoIcon, SealIcon, Skeletons } from "@/components/shell";

export const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
export const img = (name: string) => `${basePath}/images/${name}`;

const photos = ["tatwir-business-district.jpg", "tatwir-oman-project.jpg", "tatwir-muscat-residences.jpg", "tatwir-investment-land.jpg"];
const servicePhotoMap: Record<string, string> = {
  practice: "company-license-city.jpg",
  "electricity-approval": "company-license-city.jpg",
  project: "company-license-villas.jpg",
  "escrow-license": "tatwir-business-district.jpg",
  "international-display": "tatwir-investment-land.jpg",
  "local-display": "company-license-residential.jpg",
  advertising: "company-investment-urban.jpg",
  "international-no-sale": "company-investment-coast.jpg",
};
export function servicePhoto(id: string, index = 0) {
  if (servicePhotoMap[id]) return img(servicePhotoMap[id]);
  if (/practice|activity/i.test(id)) return img(photos[0]);
  if (/project/i.test(id)) return img(photos[1]);
  if (/advert/i.test(id)) return img(photos[2]);
  return img(photos[index % photos.length]);
}

export function errorText(error: unknown, fallback = "تعذّر الاتصال بالخادم.") {
  if (error && typeof error === "object" && "status" in error) {
    const status = (error as { status: number }).status;
    if (status === 401) return "انتهت الجلسة. سجّل الدخول مجدداً.";
    if (status === 403) return "لا تملك صلاحية الوصول إلى هذه البيانات.";
    if (status === 402) return "يلزم اشتراك مؤسسي سنوي نشط لإرسال الطلبات ورفع المستندات.";
    if (status === 404) return "العنصر المطلوب غير موجود أو لا يتبع لشركتك.";
  }
  if (error instanceof Error && error.message) return `${fallback} (${error.message})`;
  return fallback;
}

const arDate = new Intl.DateTimeFormat("ar-OM", { dateStyle: "medium", timeStyle: "short" });
export function formatDate(value: string) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : arDate.format(d);
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ك.ب`;
  return `${(bytes / 1024 / 1024).toFixed(2)} م.ب`;
}

const omrFeeFormat = new Intl.NumberFormat("ar-OM", { maximumFractionDigits: 3 });
export function formatFeeBaisa(amountBaisa: number) {
  return `${omrFeeFormat.format(amountBaisa / 1000)} ر.ع`;
}

export function statusLabel(status: string) {
  const map: Record<string, string> = {
    received: "تم الاستلام داخلياً",
    submitted: "تم الاستلام داخلياً",
    pending: "بانتظار المعالجة الداخلية",
    in_review: "قيد المراجعة الداخلية",
    "قيد الإجراء داخليًا": "قيد الإجراء داخليًا",
    "قيد الإجراء داخلياً": "قيد الإجراء داخليًا",
  };
  return map[status] ?? status;
}

/** Finite polling: refresh every 30s, at most ~20 times per mounted query. */
export const finitePoll = (query: { state: { dataUpdateCount: number } }) =>
  query.state.dataUpdateCount < 20 ? 30_000 : false;

export function VerifiedBadge() {
  return (
    <span className="ls-badge" data-testid="badge-verified">
      <svg viewBox="0 0 16 16" fill="none"><path d="m4 8.5 2.5 2.5L12 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      حساب موثّق
    </span>
  );
}

export function useCompany() {
  return useGetCompany({ query: { queryKey: getGetCompanyQueryKey(), staleTime: 60_000 } });
}

export function useSubscription() {
  return useGetSubscription({ query: { queryKey: getGetSubscriptionQueryKey(), staleTime: 0 } });
}

/** Renders children only when the signed-in user is assigned to a company. */
export function CompanyGate({ children }: { children: (company: Company) => ReactNode }) {
  const q = useCompany();
  if (q.isLoading) return <Skeletons count={3} />;
  if (q.isError) return <ErrorBox message={errorText(q.error, "تعذّر تحميل بيانات الشركة.")} onRetry={() => q.refetch()} />;
  const company = q.data?.company ?? null;
  if (!company) return <Unassigned />;
  return <>{children(company)}</>;
}

function Unassigned() {
  return (
    <div data-testid="state-unassigned">
      <div className="ls-heading"><div><div className="ls-eyebrow">الحساب</div><h1>حسابك غير مرتبط بشركة</h1><p>تم تسجيل دخولك بنجاح، لكن لم يُسند حسابك بعد إلى شركة تطوير عقاري.</p></div><SealIcon /></div>
      <div className="ls-alert"><InfoIcon /><span>لا يمكن للمستخدم ربط نفسه بشركة. تواصل مع مسؤول الحسابات في شركتك أو مع إدارة منصة تطوير ليقوم بإسناد حسابك، ثم أعد تحميل الصفحة.</span></div>
      <section className="ls-muted-card"><h3>لماذا هذه الخطوة؟</h3><p>ملفات التراخيص سرّية وتخص الشركة. لذلك يتم ربط الحسابات بالشركات من قِبل المسؤول فقط، ولا تظهر أي بيانات شركة قبل اكتمال الإسناد.</p></section>
    </div>
  );
}
