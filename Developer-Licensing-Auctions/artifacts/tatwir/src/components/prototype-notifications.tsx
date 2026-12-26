import { useMemo } from "react";
import { Bell } from "lucide-react";
import {
  markAllPrototypeNotificationsRead,
  markPrototypeNotificationRead,
  useDeveloperPrototypeState,
  type PrototypeNotification,
} from "@/lib/developer-prototype-store";

function formatDateTime(iso: string) {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("ar-OM", { dateStyle: "medium", timeStyle: "short" }).format(parsed);
}

export function PrototypeNotificationBell({
  onOpen,
  variant = "header",
}: {
  onOpen: () => void;
  variant?: "header" | "landing";
}) {
  const { notifications } = useDeveloperPrototypeState();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <button
      type="button"
      className={variant === "landing" ? "th-top-alert proto-bell-btn" : "lf-bell proto-bell-btn"}
      aria-label={`الإشعارات${unread ? `، ${unread} غير مقروءة` : ""}`}
      onClick={onOpen}
      data-testid="button-prototype-notifications"
    >
      <style>{`
        .proto-bell-btn{position:relative}
        .lf-bell{width:34px;height:34px;padding:0;display:grid;place-items:center;border:1px solid rgba(236,213,159,.46);border-radius:50%;color:#f6e3b1;background:rgba(8,27,61,.48);cursor:pointer;flex:none}
        .proto-bell-badge{position:absolute;top:-4px;left:-5px;min-width:16px;height:16px;padding:0 3px;display:grid;place-items:center;border:1px solid #102851;border-radius:10px;color:#132644;background:#efd17f;font:700 9px sans-serif}
      `}</style>
      <Bell size={16} aria-hidden="true" />
      {unread > 0 && (
        <span className="proto-bell-badge" data-testid="badge-unread-notifications">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </button>
  );
}

export function PrototypeNotificationCenter({
  onClose,
  onNavigate,
}: {
  onClose: () => void;
  onNavigate: (href: string) => void;
}) {
  const { notifications } = useDeveloperPrototypeState();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const newestFirst = useMemo(
    () => [...notifications].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    [notifications],
  );

  function openNotice(notice: PrototypeNotification) {
    markPrototypeNotificationRead(notice.id);
    onClose();
    onNavigate(notice.href);
  }

  return (
    <div className="lf-overlay" role="presentation" onClick={onClose} data-testid="modal-prototype-notifications">
      <style>{`
        .lf-overlay{position:absolute;inset:0;z-index:35;padding:45px 13px 16px;background:rgba(6,20,43,.52);display:flex;align-items:flex-start;justify-content:center}
        .lf-center{width:100%;max-height:calc(100% - 56px);display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(197,164,98,.45);border-radius:20px;background:#fffdf8;box-shadow:0 16px 36px rgba(8,27,61,.25)}
        .lf-center-head{padding:14px 16px;display:flex;align-items:center;justify-content:space-between;color:#fff8e8;background:linear-gradient(110deg,#091b3a,#17345e)}
        .lf-center-head span{font-size:10px;color:#e4ca87}
        .lf-center-head h2{margin:2px 0 0;font:700 18px 'Noto Naskh Arabic',serif}
        .lf-center-head button{width:30px;height:30px;border:1px solid rgba(255,255,255,.25);border-radius:9px;color:#fff;background:transparent;font-size:19px;cursor:pointer}
        .lf-center-tools{padding:11px 15px 7px;display:flex;justify-content:space-between;color:#8c7446;font-size:10px}
        .lf-center-tools button{padding:0;border:0;color:#795f2e;background:transparent;font:600 10px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}
        .lf-center-tools button:disabled{opacity:.45;cursor:not-allowed}
        .lf-notice-list{padding:0 11px 12px;overflow:auto;overscroll-behavior:contain}
        .lf-notice{width:100%;padding:11px 9px;display:flex;align-items:flex-start;gap:8px;text-align:right;border:0;border-bottom:1px solid #eee7d9;background:transparent;cursor:pointer}
        .lf-notice.unread{background:#f9f5eb}
        .lf-notice-dot{width:7px;height:7px;margin-top:6px;flex:none;border-radius:50%;background:#d3b264}
        .lf-notice:not(.unread) .lf-notice-dot{background:#d8d5cc}
        .lf-notice-copy{min-width:0;flex:1;display:grid;gap:3px}
        .lf-notice-copy strong{color:#1a2e4d;font-size:11px}
        .lf-notice-copy small{color:#6f7b8b;font-size:10px;line-height:1.55}
        .lf-notice-copy time{color:#9b8660;font-size:9px}
        .lf-notice-ref{padding-top:2px;color:#8c7446;font:600 9px ui-monospace,monospace;white-space:nowrap}
        .lf-empty{min-height:140px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#263956;text-align:center;padding:16px}
        .lf-empty strong{font:700 14px 'Noto Naskh Arabic',serif}
        .lf-empty small{font-size:10px;color:#808996}
      `}</style>
      <section className="lf-center" role="dialog" aria-modal="true" aria-labelledby="proto-notif-title" onClick={(e) => e.stopPropagation()}>
        <header className="lf-center-head">
          <div>
            <span>مركز التنبيهات</span>
            <h2 id="proto-notif-title">إشعاراتك</h2>
          </div>
          <button type="button" aria-label="إغلاق" onClick={onClose}>×</button>
        </header>
        <div className="lf-center-tools">
          <span>{unreadCount} غير مقروءة</span>
          <button type="button" onClick={markAllPrototypeNotificationsRead} disabled={unreadCount === 0}>
            تحديد الكل كمقروء
          </button>
        </div>
        <div className="lf-notice-list">
          {newestFirst.length === 0 ? (
            <div className="lf-empty">
              <strong>لا توجد إشعارات بعد</strong>
              <small>ستظهر هنا إشعارات مسودات وطلبات التراخيص والتحديثات تلقائيًا.</small>
            </div>
          ) : (
            newestFirst.map((notice) => (
              <button
                key={notice.id}
                type="button"
                className={`lf-notice${notice.read ? "" : " unread"}`}
                onClick={() => openNotice(notice)}
                data-testid={`notification-item-${notice.id}`}
              >
                <span className="lf-notice-dot" />
                <span className="lf-notice-copy">
                  <strong>{notice.title}</strong>
                  <small>{notice.description}</small>
                  <time>{formatDateTime(notice.createdAt)}</time>
                </span>
                <span className="lf-notice-ref" dir="ltr">{notice.requestNumber}</span>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
