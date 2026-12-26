import { useEffect, useState } from "react";
import {
  advanceLicenseRequest, dismissBanner, enableDeviceNotifications, getRequest,
  licenseStages, markAllNoticesRead, markNoticeRead, selectRequest, useLicenseFlow,
  type LicenseRequest,
  type LicenseNotice,
} from "./license-flow";

const dateLabel = (at: number) => new Intl.DateTimeFormat("ar-OM", { dateStyle: "medium", timeStyle: "short" }).format(new Date(at));

export function NotificationBell({ onOpen }: { onOpen: () => void }) {
  const flow = useLicenseFlow();
  const unread = flow.notices.filter(notice => !notice.read).length;
  return <button type="button" className="lf-bell" aria-label={`الإشعارات${unread ? `، ${unread} غير مقروءة` : ""}`} onClick={onOpen}>
    <style>{`.lf-bell{position:relative;width:34px;height:34px;padding:0;display:grid;place-items:center;border:1px solid rgba(236,213,159,.46);border-radius:50%;color:#f6e3b1;background:rgba(8,27,61,.48);cursor:pointer;flex:none}.lf-bell svg{width:17px;height:17px}.lf-badge{position:absolute;top:-4px;left:-5px;min-width:16px;height:16px;padding:0 3px;display:grid;place-items:center;border:1px solid #102851;border-radius:10px;color:#132644;background:#efd17f;font:700 8px sans-serif}`}</style>
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
    {unread > 0 && <span className="lf-badge">{unread > 9 ? "٩+" : unread}</span>}
  </button>;
}

export function NotificationCenter({ onClose, onOpenRequest, onOpenLicense }: { onClose: () => void; onOpenRequest: (id: string) => void; onOpenLicense?: (id: string) => void }) {
  const flow = useLicenseFlow();
  const [deviceMessage, setDeviceMessage] = useState("");
  const openNotice = (notice: LicenseNotice) => {
    markNoticeRead(notice.id);
    onClose();
    if (notice.kind === "renewal" && notice.licenseId) {
      onOpenLicense?.(notice.licenseId);
      return;
    }
    if (notice.requestId) {
      selectRequest(notice.requestId);
      onOpenRequest(notice.requestId);
    }
  };
  const enableDevice = async () => {
    const result = await enableDeviceNotifications();
    setDeviceMessage(result === "enabled" ? "تم تفعيل إشعارات هذا المتصفح." : result === "denied" ? "الإذن مرفوض. غيّره من إعدادات المتصفح لإعادة التفعيل." : result === "unsupported" ? "إشعارات الجهاز غير متاحة في هذا المتصفح أو السياق." : "تعذّر تفعيل الإشعارات؛ ستظل إشعارات الطلب داخل التطبيق متاحة.");
  };
  return <div className="lf-overlay" role="presentation" onClick={onClose}>
    <style>{`.lf-overlay{position:absolute;inset:0;z-index:30;padding:45px 13px 16px;background:rgba(6,20,43,.48);display:flex;align-items:flex-start;justify-content:center;animation:lf-fade .18s ease both}.lf-center{width:100%;max-height:calc(100% - 56px);display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(197,164,98,.45);border-radius:20px;background:#fffdf8;box-shadow:0 16px 36px rgba(8,27,61,.25);animation:lf-up .22s ease both}.lf-center-head{padding:15px 16px;display:flex;align-items:center;justify-content:space-between;color:#fff8e8;background:linear-gradient(110deg,#091b3a,#17345e)}.lf-center-head span{font-size:9px;color:#e4ca87}.lf-center-head h2{margin:3px 0 0;font:700 18px 'Noto Naskh Arabic',serif}.lf-center-head button{width:30px;height:30px;border:1px solid rgba(255,255,255,.25);border-radius:9px;color:white;background:transparent;font-size:20px;cursor:pointer}.lf-device-optin{margin:12px 13px 0;padding:11px;display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid #e0d3b7;border-radius:12px;background:#f8f3e8}.lf-device-optin div{display:grid;gap:3px}.lf-device-optin strong{font-size:10px;color:#203451}.lf-device-optin small{font-size:8px;line-height:1.6;color:#78808b}.lf-device-optin button{flex:none;padding:7px 10px;border:1px solid #c7a556;border-radius:8px;color:#fff8e9;background:#11294d;font:600 9px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}.lf-device-message{margin:7px 14px 0;color:#745c31;font-size:9px;line-height:1.7}.lf-center-tools{padding:12px 15px 7px;display:flex;justify-content:space-between;color:#8c7446;font-size:9px}.lf-center-tools button{padding:0;border:0;color:#795f2e;background:transparent;font:600 9px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}.lf-center-tools button:disabled{opacity:.45;cursor:not-allowed}.lf-notice-list{padding:0 11px 12px;overflow:auto;overscroll-behavior:contain}.lf-notice{width:100%;padding:11px 9px;display:flex;align-items:flex-start;gap:8px;text-align:right;border:0;border-bottom:1px solid #eee7d9;background:transparent;cursor:pointer}.lf-notice.unread{background:#f9f5eb}.lf-notice-dot{width:7px;height:7px;margin-top:5px;flex:none;border-radius:50%;background:#d3b264}.lf-notice:not(.unread) .lf-notice-dot{background:#d8d5cc}.lf-notice-copy{min-width:0;flex:1;display:grid;gap:3px}.lf-notice-copy strong{color:#1a2e4d;font-size:10px}.lf-notice-copy small{color:#6f7b8b;font-size:9px;line-height:1.6}.lf-notice-copy time{color:#9b8660;font-size:8px}.lf-notice-ref{padding-top:2px;color:#8c7446;font:600 8px ui-monospace,monospace}.lf-empty{min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#263956}.lf-empty-mark{width:34px;height:34px;display:grid;place-items:center;border:1px solid #d7c499;border-radius:50%;color:#9b7c3f}.lf-empty strong{font:700 14px 'Noto Naskh Arabic',serif}.lf-empty small{font-size:9px;color:#808996}@keyframes lf-fade{from{opacity:0}to{opacity:1}}@keyframes lf-up{from{opacity:.6;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}`}</style>
    <section className="lf-center" role="dialog" aria-modal="true" aria-labelledby="lf-center-title" onClick={event => event.stopPropagation()}>
       <header className="lf-center-head"><div><span>مركز التنبيهات</span><h2 id="lf-center-title">إشعاراتك</h2></div><button type="button" aria-label="إغلاق" onClick={onClose}>×</button></header>
      <div className="lf-device-optin"><div><strong>إشعارات هذا الجهاز</strong><small>تصل عند فتح النموذج في هذا المتصفح وبعد منح الإذن.</small></div><button type="button" onClick={enableDevice}>تفعيل</button></div>
      {deviceMessage && <p className="lf-device-message" role="status">{deviceMessage}</p>}
      {flow.deviceIssue && <p className="lf-device-message" role="status">{flow.deviceIssue}</p>}
      <div className="lf-center-tools"><span>{flow.notices.filter(item => !item.read).length} غير مقروءة</span><button type="button" onClick={markAllNoticesRead} disabled={!flow.notices.some(item => !item.read)}>قراءة الكل</button></div>
      <div className="lf-notice-list">
        {flow.notices.length === 0 ? <div className="lf-empty"><span className="lf-empty-mark">—</span><strong>لا توجد إشعارات بعد</strong><small>ستظهر هنا تحديثات الطلبات وتنبيهات التجديد.</small></div> :
          flow.notices.map(notice => <button type="button" className={`lf-notice ${notice.read ? "" : "unread"}`} key={notice.id} onClick={() => openNotice(notice)}>
            <span className="lf-notice-dot" /><span className="lf-notice-copy"><strong>{notice.title}</strong><small>{notice.body}</small><time>{dateLabel(notice.at)}</time></span><span className="lf-notice-ref" dir={notice.kind === "renewal" ? "rtl" : "ltr"}>{notice.reference}</span>
          </button>)}
      </div>
    </section>
  </div>;
}

export function PhoneNoticeBanner({ onOpenRequest, onOpenLicense }: { onOpenRequest: (id: string) => void; onOpenLicense?: (id: string) => void }) {
  const flow = useLicenseFlow();
  const notice = flow.notices.find(item => item.id === flow.bannerId);
  useEffect(() => {
    if (notice?.kind !== "renewal") return;
    const timer = window.setTimeout(dismissBanner, 5600);
    return () => window.clearTimeout(timer);
  }, [notice?.id, notice?.kind]);
  if (!notice) return null;
  return <button type="button" className="lf-banner" onClick={() => {
    dismissBanner();
    if (notice.kind === "renewal" && notice.licenseId) {
      markNoticeRead(notice.id);
      onOpenLicense?.(notice.licenseId);
      return;
    }
    if (notice.requestId) {
      selectRequest(notice.requestId);
      onOpenRequest(notice.requestId);
    }
  }}>
     <style>{`.lf-banner{position:absolute;z-index:25;top:39px;left:12px;right:12px;width:calc(100% - 24px);padding:10px 11px;display:flex;align-items:center;gap:9px;text-align:right;border:1px solid #d7bb72;border-radius:14px;color:#fff8e8;background:linear-gradient(110deg,#091b3a,#19365f);box-shadow:0 8px 20px rgba(8,27,61,.24);animation:lf-up .22s ease both;cursor:pointer}.lf-banner-mark{width:32px;height:32px;flex:none;display:grid;place-items:center;border:1px solid rgba(240,211,139,.45);border-radius:10px;color:#f0d48e}.lf-banner-mark svg{width:18px;height:18px}.lf-banner>span:nth-of-type(2){display:grid;gap:2px;flex:1;min-width:0}.lf-banner strong{font-size:10px}.lf-banner small{display:-webkit-box;overflow:hidden;color:#e3d9c1;font-size:9px;line-height:1.45;-webkit-line-clamp:2;-webkit-box-orient:vertical}.lf-banner-close{width:22px;height:22px;display:grid;place-items:center;color:#f4e6c0;font-size:18px;cursor:pointer}@keyframes lf-up{from{opacity:.6;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}`}</style>
    <span className="lf-banner-mark" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M15 7a5 5 0 0 0-10 0c0 6-2.5 6-2.5 7.5h15C17.5 13 15 13 15 7ZM8.3 17h3.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg></span>
     <span><strong>{notice.title}</strong><small>{notice.kind === "renewal" ? notice.body : `${notice.reference} · اضغط لعرض التفاصيل`}</small></span>
    <span className="lf-banner-close" onClick={event => { event.stopPropagation(); dismissBanner(); }} aria-label="إغلاق">×</span>
  </button>;
}

export function LicenseTrackingPanel({ request, onBack }: { request: LicenseRequest; onBack?: () => void }) {
  const activeStage = licenseStages[request.stage];
  const complete = request.stage === licenseStages.length - 1;
  const downloadSummary = () => {
    const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]!));
    const rows = [
      ["رقم الطلب", request.reference], ["نوع الخدمة", request.service], ["اسم المشروع", request.project],
      ["الحالة", complete ? "اكتمل إصدار الترخيص" : licenseStages[request.stage].title],
      ["القسم الحالي", complete ? "اكتمل" : activeStage.department], ["تاريخ التقديم", dateLabel(request.createdAt)],
    ];
    const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>ملخص الطلب ${escape(request.reference)}</title><body style="font:16px Arial,sans-serif;color:#142746;padding:32px"><h1>ملخص طلب الترخيص</h1>${rows.map(([label, value]) => `<p><strong>${escape(label)}:</strong> ${escape(value)}</p>`).join("")}<p>تطوير — تفاصيل متابعة الطلب</p></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${request.reference}-summary.html`; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <div className="lf-tracking">
    <style>{`.lf-tracking{color:#172642}.lf-tracking-title{display:flex;align-items:center;justify-content:space-between;margin:1px 0 13px}.lf-tracking-title>div>span{color:#927747;font-size:10px;font-weight:600}.lf-tracking-title h2{margin:3px 0;color:#081b3d;font:700 22px/1.35 'Noto Naskh Arabic',serif}.lf-tracking-title p{margin:0;color:#778193;font-size:9px}.lf-current{padding:14px 15px;border:1px solid rgba(221,194,132,.6);border-radius:16px;color:#fffaf0;background:linear-gradient(116deg,#091b3a,#122e59 78%,#0e254a);box-shadow:0 8px 20px rgba(8,27,61,.13)}.lf-current.complete{background:linear-gradient(116deg,#184d3e,#246650 78%,#1c5848);border-color:#96b89c}.lf-current-top{display:flex;align-items:center;justify-content:space-between;color:#d9dfeb;font-size:9px}.lf-progress-count{color:#f2d58e}.lf-current>strong{display:block;margin-top:8px;color:#fff8e8;font:700 17px/1.5 'Noto Naskh Arabic',serif}.lf-current>p{margin:2px 0 0;color:rgba(245,239,224,.75);font-size:10px}.lf-progress-track{height:4px;margin:13px 0 0;overflow:hidden;border-radius:4px;background:rgba(255,255,255,.16)}.lf-progress-track span{height:100%;display:block;border-radius:inherit;background:#e5c56e;transition:width .3s}.lf-current-foot{margin-top:11px;padding-top:9px;display:flex;justify-content:space-between;border-top:1px solid rgba(245,231,191,.16);color:#d9dfeb;font-size:9px}.lf-current-foot b{color:#f5dda0;font:600 10px ui-monospace,monospace}.lf-timeline,.lf-request-info{margin-top:12px;padding:13px 14px;border:1px solid rgba(197,164,98,.3);border-radius:15px;background:rgba(255,253,248,.88);box-shadow:0 5px 14px rgba(27,42,63,.035)}.lf-timeline-head,.lf-info-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:13px}.lf-timeline-head h3,.lf-info-heading h3{margin:0;color:#081b3d;font:700 15px 'Noto Naskh Arabic',serif}.lf-timeline-head span{color:#927747;font-size:8px}.lf-stage{position:relative;display:flex;gap:10px;min-height:58px}.lf-stage:not(:last-child):before{content:'';position:absolute;top:21px;right:12px;bottom:-1px;width:1px;background:#e1d7c2}.lf-stage-marker{position:relative;z-index:1;width:25px;height:25px;flex:none;display:grid;place-items:center;border:1px solid #dfd5c0;border-radius:50%;color:#a39a88;background:#faf8f2;font:600 8px ui-monospace,monospace}.lf-stage.done .lf-stage-marker{border-color:#829d7f;color:white;background:#607d62}.lf-stage.current .lf-stage-marker{border:2px solid #d4b663;color:#10294c;background:#f5df9c}.lf-stage-copy{min-width:0;flex:1;padding-bottom:10px}.lf-stage-copy>div{display:flex;align-items:center;justify-content:space-between;gap:5px}.lf-stage-copy strong{color:#253750;font-size:10px}.lf-stage.current .lf-stage-copy strong{color:#10294c}.lf-stage-copy small{display:block;margin-top:3px;color:#7e8793;font-size:8px}.lf-stage-copy time{display:block;margin-top:3px;color:#9a8660;font-size:8px}.lf-stage-state{color:#9a927f;font-size:7px;white-space:nowrap}.lf-stage.current .lf-stage-state{color:#8b6d31}.lf-stage.done .lf-stage-state{color:#557659}.lf-info-heading{display:block;margin-bottom:10px}.lf-info-heading span{display:block;margin-top:3px;color:#34445c;font-size:10px}.lf-info-row{display:flex;justify-content:space-between;gap:9px;padding:7px 0;border-top:1px solid #eee7db;font-size:9px}.lf-info-row span{color:#818a96}.lf-info-row strong{text-align:left;color:#263750;font-weight:600}.lf-request-info ul{margin:4px 0;padding-right:17px;color:#556276;font-size:9px;line-height:1.8}.lf-completion{margin-top:12px;padding:13px;display:grid;grid-template-columns:36px 1fr;align-items:center;gap:9px;border:1px solid #b4c8ad;border-radius:14px;background:#eef4e9}.lf-completion>span{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:white;background:#587b5c}.lf-completion div{display:grid;gap:3px}.lf-completion strong{color:#31513a;font-size:11px}.lf-completion small{color:#697b68;font-size:8px}.lf-completion button{grid-column:1/-1;min-height:39px;border:1px solid #9eae8f;border-radius:9px;color:#fff8e9;background:#1d4d3b;font:600 10px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}.lf-back{width:100%;min-height:40px;margin-top:11px;border:1px solid #d2bd8e;border-radius:10px;color:#785f32;background:#fbf6eb;font:600 10px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}`}</style>
    <div className="lf-tracking-title"><div><span>متابعة الطلب</span><h2>{complete ? "اكتمل إصدار الترخيص" : "طلبك قيد الإجراء"}</h2><p>{request.service}</p></div></div>
    <section className={`lf-current ${complete ? "complete" : ""}`}>
      <div className="lf-current-top"><span>القسم الحالي</span><span className="lf-progress-count">{complete ? "مكتمل" : `${request.stage + 1} من ${licenseStages.length}`}</span></div>
      <strong>{complete ? "اكتمل إصدار الترخيص" : activeStage.department}</strong>
      <p>{complete ? "اكتملت جميع مراحل الطلب." : `الخطوة التالية: ${licenseStages[request.stage + 1].department}`}</p>
      <div className="lf-progress-track" aria-label={`المرحلة ${request.stage + 1} من ${licenseStages.length}`}><span style={{ width: `${((request.stage + 1) / licenseStages.length) * 100}%` }} /></div>
      <div className="lf-current-foot"><span>رقم الطلب</span><b dir="ltr">{request.reference}</b></div>
    </section>
    <section className="lf-timeline"><div className="lf-timeline-head"><h3>مراحل الطلب</h3><span>{request.history.length} من {licenseStages.length} مراحل</span></div>
      {licenseStages.map((stage, index) => {
        const entry = request.history.find(item => item.stage === index);
        const status = index < request.stage || complete ? "done" : index === request.stage ? "current" : "pending";
        return <div className={`lf-stage ${status}`} key={stage.title}>
          <span className="lf-stage-marker">{status === "done" ? "✓" : String(index + 1).padStart(2, "0")}</span>
          <div className="lf-stage-copy"><div><strong>{stage.title}</strong><span className="lf-stage-state">{status === "done" ? "مكتملة" : status === "current" ? "الحالة الحالية" : "بانتظار الإحالة"}</span></div>
            <small>{stage.department}</small>{entry && <time>{dateLabel(entry.at)}</time>}
          </div>
        </div>;
      })}
    </section>
    <section className="lf-request-info"><div className="lf-info-heading"><h3>بيانات الطلب</h3><span>{request.project}</span></div>
      <div className="lf-info-row"><span>الخدمة</span><strong>{request.service}</strong></div>
      <div className="lf-info-row"><span>تاريخ التقديم</span><strong>{dateLabel(request.createdAt)}</strong></div>
      <div className="lf-info-row"><span>المرفقات</span><strong>{request.attachments.length} مستند</strong></div>
      {request.attachments.length > 0 && <ul>{request.attachments.map(item => <li key={item.requirement}>{item.requirement}: <span dir="auto">{item.name}</span></li>)}</ul>}
    </section>
    {complete && <section className="lf-completion"><span aria-hidden="true">✓</span><div><strong>اكتملت جميع المراحل</strong><small>تم إصدار الترخيص للطلب {request.reference}.</small></div><button type="button" onClick={downloadSummary}>تنزيل ملخص الترخيص</button></section>}
    {onBack && <button type="button" className="lf-back" onClick={onBack}>العودة إلى الطلبات</button>}
  </div>;
}

export function getTrackedRequest(id?: string | null) { return getRequest(id); }
