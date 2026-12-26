import { Bell, X } from "lucide-react";
import type { PrototypeNotification } from "@/lib/developer-prototype-store";
import "./prototype-notification-toast-view.css";

export type PrototypeNotificationToastViewProps = {
  notice: PrototypeNotification;
  isLeaving: boolean;
  onOpen: () => void;
  onDismiss: () => void;
};

export function PrototypeNotificationToastView({
  notice,
  isLeaving,
  onOpen,
  onDismiss,
}: PrototypeNotificationToastViewProps) {
  return (
    <aside
      className={`prototype-toast${isLeaving ? " prototype-toast--leaving" : ""}`}
      dir="rtl"
      lang="ar"
      role="status"
      aria-live="polite"
      data-testid={`prototype-notification-toast-${notice.id}`}
    >
      <button
        type="button"
        className="prototype-toast__open"
        onClick={onOpen}
        aria-label={`فتح الإشعار: ${notice.title}`}
        data-testid={`button-open-prototype-notification-${notice.id}`}
      >
        <span className="prototype-toast__icon" aria-hidden="true">
          <Bell size={17} strokeWidth={1.8} />
          <span className="prototype-toast__icon-mark" />
        </span>

        <span className="prototype-toast__copy">
          <span className="prototype-toast__eyebrow">
            <strong>تطوير</strong>
            <time>الآن</time>
          </span>
          <span className="prototype-toast__title">{notice.title}</span>
          <span className="prototype-toast__description">{notice.description}</span>
        </span>
      </button>

      <button
        type="button"
        className="prototype-toast__dismiss"
        onClick={onDismiss}
        aria-label="إغلاق الإشعار"
        data-testid={`button-dismiss-prototype-notification-${notice.id}`}
      >
        <X size={15} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </aside>
  );
}
