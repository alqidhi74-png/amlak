import { AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { getVisitorLicenseService } from "@/components/visitor-license-catalog";
import type { ServicePrerequisite } from "@/lib/service-prerequisites";

type Props = {
  currentServiceTitle: string;
  prerequisites: ServicePrerequisite[];
};

export function ServicePrerequisiteGate({ currentServiceTitle, prerequisites }: Props) {
  const firstPrerequisite = prerequisites[0];
  const firstRequest = firstPrerequisite?.request;
  const actionHref = firstRequest?.requestHref
    ?? (firstRequest ? "/licenses" : `/services/${encodeURIComponent(firstPrerequisite.serviceId)}/apply`);
  const actionLabel = firstRequest?.status === "مسودة"
    ? "استكمال المسودة"
    : firstRequest?.requestHref
      ? "متابعة الطلب السابق"
      : firstRequest
        ? "عرض الطلب السابق"
        : "تقديم الخدمة السابقة";

  return (
    <div className="service-prerequisite-backdrop">
      <section
        className="service-prerequisite-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="service-prerequisite-title"
        data-testid="service-prerequisite-dialog"
        dir="rtl"
      >
        <div className="service-prerequisite-icon" aria-hidden="true"><AlertTriangle size={23} /></div>
        <p className="service-prerequisite-eyebrow">الخدمات السابقة المطلوبة</p>
        <h2 id="service-prerequisite-title">لا يمكن التقديم على هذه الخدمة بعد</h2>
        <p className="service-prerequisite-copy">
          لا يمكنك التقديم على <strong>{currentServiceTitle}</strong> قبل تقديم الطلبات السابقة التالية:
        </p>
        <ol className="service-prerequisite-list" data-testid="list-missing-prerequisites">
          {prerequisites.map((prerequisite) => {
            const previousService = getVisitorLicenseService(prerequisite.serviceId);
            return (
              <li key={prerequisite.serviceId} data-testid={`row-prerequisite-${prerequisite.serviceId}`}>
                <span>{previousService?.title ?? prerequisite.serviceId}</span>
                <small data-testid={`status-prerequisite-${prerequisite.serviceId}`}>
                  {prerequisite.request?.status === "مسودة"
                  ? "مسودة — غير مقدمة"
                  : prerequisite.request?.status ?? "لم يُقدَّم بعد"}
                </small>
              </li>
            );
          })}
        </ol>
        {firstRequest?.status && (
          <p className="service-prerequisite-status">
            ابدأ بتقديم أول خدمة غير مقدمة في القائمة.
          </p>
        )}
        <div className="service-prerequisite-actions">
          <Link
            href={actionHref}
            className="ls-primary"
            data-testid="link-prerequisite-service"
          >
            {actionLabel}
          </Link>
          <Link href="/services" className="service-prerequisite-back" data-testid="link-back-to-service-catalog">
            العودة إلى قائمة الخدمات
          </Link>
        </div>
      </section>
      <style>{`
        .service-prerequisite-backdrop{position:fixed;inset:0;z-index:1200;display:grid;place-items:center;padding:20px;background:rgba(5,18,39,.58);backdrop-filter:blur(3px)}
        .service-prerequisite-dialog{width:min(100%,430px);padding:22px 18px;border:1px solid rgba(204,171,96,.58);border-radius:22px;background:#fffdf8;box-shadow:0 24px 70px rgba(4,16,36,.3);text-align:center}
        .service-prerequisite-icon{width:52px;height:52px;margin:0 auto 10px;display:grid;place-items:center;border-radius:50%;color:#936b20;background:#f9efda;border:1px solid #e1c37d}
        .service-prerequisite-eyebrow{margin:0 0 5px;color:#9a7b42;font-size:11px;font-weight:700}
        .service-prerequisite-dialog h2{margin:0;color:#0b2044;font-size:19px;line-height:1.5}
        .service-prerequisite-copy{margin:10px 0 0;color:#526176;font-size:13px;line-height:1.85}
        .service-prerequisite-copy strong{color:#132b50}
        .service-prerequisite-list{display:grid;gap:6px;margin:12px 0 0;padding:0;list-style:none;text-align:right}
        .service-prerequisite-list li{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:8px 9px;border:1px solid #e8ddc5;border-radius:10px;background:#fbf7ed;color:#283a54;font-size:11px;line-height:1.5}
        .service-prerequisite-list li span{min-width:0}
        .service-prerequisite-list li small{flex:0 0 auto;color:#80632f;font-size:9px}
        .service-prerequisite-status{margin:9px 0 0;padding:9px;border-radius:10px;background:#f6f1e7;color:#6b7482;font-size:11px;line-height:1.7}
        .service-prerequisite-actions{display:grid;gap:9px;margin-top:18px}
        .service-prerequisite-actions .ls-primary{text-align:center;text-decoration:none}
        .service-prerequisite-back{display:block;padding:10px;border-radius:12px;color:#25456f;font-size:12px;font-weight:700;text-decoration:none}
        .service-prerequisite-back:focus-visible,.service-prerequisite-actions a:focus-visible{outline:3px solid #d2ac5b;outline-offset:3px}
      `}</style>
    </div>
  );
}
