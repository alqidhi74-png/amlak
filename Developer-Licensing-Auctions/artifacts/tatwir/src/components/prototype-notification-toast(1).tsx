import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useAuthSession } from "@/lib/auth";
import {
  dismissPrototypeNotificationToast,
  markPrototypeNotificationRead,
  markPrototypeNotificationToastShown,
  presentNextPrototypeNotificationToast,
  useDeveloperPrototypeState,
  usePrototypeNotificationToastQueue,
} from "@/lib/developer-prototype-store";
import { usePrototypeSession } from "@/lib/prototype-session";
import { PrototypeNotificationToastView } from "./prototype-notification-toast-view";

const TOAST_VISIBLE_MS = 4_500;
const TOAST_EXIT_MS = 300;

export function PrototypeNotificationToast() {
  const authSession = useAuthSession();
  const prototypeSession = usePrototypeSession();
  const isPrototypeOnly = Boolean(!authSession.data?.user && prototypeSession);
  const { notifications } = useDeveloperPrototypeState();
  const toastQueue = usePrototypeNotificationToastQueue();
  const [, setLocation] = useLocation();
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const firstQueueCheck = useRef(true);
  const notice = toastQueue.activeId
    ? notifications.find((notification) => notification.id === toastQueue.activeId)
    : undefined;

  useEffect(() => {
    if (!isPrototypeOnly) return;
    if (firstQueueCheck.current) {
      firstQueueCheck.current = false;
      if (toastQueue.activeId && toastQueue.shownIds.includes(toastQueue.activeId)) {
        dismissPrototypeNotificationToast(toastQueue.activeId);
        return;
      }
    }
    if (toastQueue.activeId) {
      if (!notice) {
        dismissPrototypeNotificationToast(toastQueue.activeId);
        return;
      }
      return;
    }
    if (toastQueue.pendingIds.length > 0) {
      presentNextPrototypeNotificationToast();
    }
  }, [isPrototypeOnly, notice?.id, toastQueue.activeId, toastQueue.pendingIds]);

  useEffect(() => {
    if (!isPrototypeOnly || !notice) return;
    markPrototypeNotificationToastShown(notice.id);
  }, [isPrototypeOnly, notice?.id]);

  useEffect(() => {
    if (!isPrototypeOnly || !notice) return;
    setLeavingId(null);
    let exitTimer: number | undefined;
    const visibleTimer = window.setTimeout(() => {
      setLeavingId(notice.id);
      exitTimer = window.setTimeout(() => {
        dismissPrototypeNotificationToast(notice.id);
      }, TOAST_EXIT_MS);
    }, TOAST_VISIBLE_MS);
    return () => {
      window.clearTimeout(visibleTimer);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, [isPrototypeOnly, notice?.id]);

  if (!isPrototypeOnly || !notice) return null;
  const activeNotice = notice;

  function openNotice() {
    markPrototypeNotificationRead(activeNotice.id);
    dismissPrototypeNotificationToast(activeNotice.id);
    setLocation(activeNotice.href);
  }

  return (
    <PrototypeNotificationToastView
      notice={activeNotice}
      isLeaving={leavingId === activeNotice.id}
      onOpen={openNotice}
      onDismiss={() => dismissPrototypeNotificationToast(activeNotice.id)}
    />
  );
}
