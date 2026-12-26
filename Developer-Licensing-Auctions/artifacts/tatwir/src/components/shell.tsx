import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, ClipboardList, Home, Phone, User } from "lucide-react";
import { useAuthSession } from "@/lib/auth";
import { usePrototypeSession } from "@/lib/prototype-session";
import { NotificationBell, NotificationCenter } from "./company-home/_shared/LicenseFlowUI";
import { PrototypeNotificationBell, PrototypeNotificationCenter } from "./prototype-notifications";
import { PrototypeNotificationToast } from "./prototype-notification-toast";
import { PrototypeAutoFill } from "./prototype-auto-fill";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export function PhoneStage({ children }: { children: ReactNode }) {
  return (
    <div className="tw-stage">
      <div className="tatwir-phone-shell" aria-label="بوابة التطوير العقاري">
        <span className="tatwir-phone-speaker" aria-hidden="true" />
        <div className="tatwir-phone-viewport">
          {children}
          <PrototypeNotificationToast />
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="ls-status" aria-hidden="true">
      <span>٩:٤١</span>
      <div className="ls-status-icons">
        <svg viewBox="0 0 16 16" fill="none"><path d="M2 12V9m4 3V6m4 6V3m4 9V1.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
        <svg viewBox="0 0 22 14" fill="none"><rect x="1" y="2" width="17" height="10" rx="2" stroke="currentColor" strokeWidth="1.4" /><path d="M20 5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><rect x="3" y="4" width="11" height="6" rx="1" fill="currentColor" /></svg>
      </div>
    </div>
  );
}

export function BrandMark() {
  return <img src="/assets/moh-logo-white.png" alt="وزارة الإسكان والتخطيط العمراني" style={{ width: 152, maxWidth: "100%", height: 38, objectFit: "contain", display: "block" }} />;
}

export function Screen({
  children, back, tabs = true, scrollKey, overlay, compactApplicationHeader = false,
}: { children: ReactNode; back?: string; caption?: string; hideCaption?: boolean; tabs?: boolean; scrollKey?: string; overlay?: ReactNode; compactApplicationHeader?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const headerBack = back ?? (location !== "/" ? "/" : undefined);
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  const isPrototypeOnly = Boolean(!session.data?.user && prototypeSession);
  const isSignedIn = Boolean(session.data?.user || prototypeSession);
  useEffect(() => { ref.current?.scrollTo({ top: 0 }); }, [location, scrollKey]);
  return (
    <PhoneStage>
      <main className={`ls-screen${compactApplicationHeader ? " ls-screen--compact-application" : ""}`} dir="rtl" lang="ar">
        <StatusBar />
        <header className="ls-header">
          <img className="ls-header-photo" src={`${basePath}/images/tatwir-muscat-residences.jpg`} alt="" />
          <span className="ls-header-scrim" aria-hidden="true" />
          <span className="ls-ribbon" aria-hidden="true" />
          <div className="ls-headrow">
            {headerBack ? (
              <Link href={headerBack} className="ls-header-back" aria-label="العودة" data-testid="button-header-back">
                <ArrowRight aria-hidden="true" style={{ transform: "none" }} />
              </Link>
            ) : <span className="ls-header-placeholder" aria-hidden="true" />}
            <Link href="/" className="ls-brand" aria-label="التطوير العقاري" data-testid="link-brand">
              <BrandMark />
            </Link>
            {isSignedIn
              ? (isPrototypeOnly
                ? <PrototypeNotificationBell onOpen={() => setNotificationOpen(true)} />
                : <NotificationBell onOpen={() => setNotificationOpen(true)} />)
              : <span className="ls-header-placeholder" aria-hidden="true" />}
          </div>
        </header>
        <section ref={ref} className="ls-main" key={location}>{children}</section>
        {isPrototypeOnly && /^\/services\/[^/]+\/apply$/.test(location) && <PrototypeAutoFill contentRef={ref} location={location} />}
        {tabs && <TabBar />}
        {overlay}
        {isSignedIn && notificationOpen && (isPrototypeOnly ? (
          <PrototypeNotificationCenter
            onClose={() => setNotificationOpen(false)}
            onNavigate={(href) => setLocation(href)}
          />
        ) : (
          <NotificationCenter
            onClose={() => setNotificationOpen(false)}
            onOpenRequest={(id) => setLocation(`/applications/${id}`)}
            onOpenLicense={() => setLocation("/licenses")}
          />
        ))}
      </main>
    </PhoneStage>
  );
}

function TabBar() {
  const [location] = useLocation();
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  const isSignedIn = Boolean(session.data?.user || prototypeSession);
  const homeHref = "/";
  const accountHref = isSignedIn ? "/account" : "/sign-in";
  const isHome = location === "/" || location.startsWith("/explore") || location.startsWith("/company-home") || location.startsWith("/services");
  const isRequests = location.startsWith("/licenses") || location.startsWith("/applications");
  const isContact = location.startsWith("/contact");
  const isAccount = location.startsWith("/account") || location.startsWith("/sign-in") || location.startsWith("/register");
  return (
    <nav className="th-bottom-nav" aria-label="التنقل الرئيسي">
      <Link href={homeHref} className={isHome ? "active" : ""} data-testid="tab-home">
        <Home size={18} aria-hidden="true" /><span>الرئيسية</span>
      </Link>
      {isSignedIn ? (
        <Link href="/licenses" className={isRequests ? "active" : ""} data-testid="tab-requests">
          <ClipboardList size={18} aria-hidden="true" /><span>الطلبات</span>
        </Link>
      ) : (
        <Link href="/contact" className={isContact ? "active" : ""} data-testid="tab-contact">
          <Phone size={18} aria-hidden="true" /><span>تواصل معنا</span>
        </Link>
      )}
      <Link href={accountHref} className={isAccount ? "active" : ""} data-testid="tab-account">
        <User size={18} aria-hidden="true" /><span>حسابي</span>
      </Link>
    </nav>
  );
}

export function BackLine({ href, label, eyebrow }: { href: string; label: string; eyebrow?: ReactNode }) {
  return (
    <div className="ls-backline">
      <Link href={href} className="ls-back" data-testid="link-back">
        <svg viewBox="0 0 20 20" fill="none"><path d="m12 4-6 6 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {label}
      </Link>
      {eyebrow && <span className="ls-eyebrow">{eyebrow}</span>}
    </div>
  );
}

export function InfoIcon() {
  return <svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.2" stroke="currentColor" strokeWidth="1.4" /><path d="M10 9v4M10 6.5h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
}

export function SealIcon() {
  return <div className="ls-seal" aria-hidden="true"><svg viewBox="0 0 28 28" fill="none"><path d="M5 22V11l9-6 9 6v11M3 22h22M9 22v-6h10v6M11 12h.01M17 12h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></div>;
}

export function ExternalIcon() {
  return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3h7v7M13 3 6 10M11 9v4H3V5h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="ls-alert danger" role="alert">
      <InfoIcon />
      <div style={{ flex: 1 }}>
        <span>{message}</span>
        {onRetry && <button type="button" className="ls-save" style={{ minHeight: 34, marginTop: 8 }} onClick={onRetry} data-testid="button-retry">إعادة المحاولة</button>}
      </div>
    </div>
  );
}

export function Skeletons({ count = 3, height = 92 }: { count?: number; height?: number }) {
  return <div style={{ display: "grid", gap: 10 }}>{Array.from({ length: count }, (_, i) => <div key={i} className="ls-skel" style={{ height }} />)}</div>;
}
