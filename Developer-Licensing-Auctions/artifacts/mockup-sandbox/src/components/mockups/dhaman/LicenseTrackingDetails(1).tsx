import { useEffect, useState } from "react";
import { PhoneShell } from "./_shared/PhoneShell";
import { TatwirAssistant } from "./_shared/TatwirAssistant";
import { CompanyPortfolio } from "./_shared/CompanyPortfolio";
import { LicenseTrackingPanel, NotificationBell, NotificationCenter, PhoneNoticeBanner } from "./_shared/LicenseFlowUI";
import { getRequest, getSelectedRequest, selectRequest, useLicenseFlow } from "./_shared/license-flow";

export function LicenseTrackingDetails({ embedded = false, requestId, onBack }: { embedded?: boolean; requestId?: string | null; onBack?: () => void } = {}) {
  const flow = useLicenseFlow();
  const [targetId, setTargetId] = useState(requestId ?? flow.selectedId);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [renewalLicenseId, setRenewalLicenseId] = useState<string | null>(null);
  const request = getRequest(targetId) ?? getSelectedRequest();
  useEffect(() => {
    if (!renewalLicenseId) return;
    const timer = window.setTimeout(() => document.getElementById(`cp-license-${renewalLicenseId}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
    return () => window.clearTimeout(timer);
  }, [renewalLicenseId]);
  const openRequest = (id: string) => {
    selectRequest(id);
    setTargetId(id);
    setNotificationsOpen(false);
  };
  const openLicense = (id: string) => {
    setNotificationsOpen(false);
    if (onBack) onBack();
    else setRenewalLicenseId(id);
  };
  if (!request) return null;

  return (
    <PhoneShell enabled={!embedded}>
      <main className="lt-screen" dir="rtl" lang="ar">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@500;600;700&display=swap');
          .lt-screen{position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-height:0;overflow:hidden;color:#172642;background:radial-gradient(ellipse at 8% 44%,rgba(220,199,159,.2),transparent 31%),linear-gradient(180deg,#f7f1e7,#fbf8f2 52%,#f5efe4);font-family:'IBM Plex Sans Arabic',sans-serif;-webkit-font-smoothing:antialiased}
          .lt-screen *{box-sizing:border-box}.lt-status{height:32px;flex:none;padding:8px 24px 0;display:flex;align-items:center;justify-content:space-between;color:#fff9ed;background:#081b3d;font-size:11px;font-weight:600}
          .lt-header{height:112px;flex:none;padding:11px 20px 15px;position:relative;overflow:hidden;color:#fffaf1;background:#0b2044}.lt-header:before{content:"";position:absolute;inset:0;background:linear-gradient(110deg,rgba(6,20,43,.66),rgba(10,31,64,.4)),url('/__mockup/images/tatwir-investment-land.jpg') center 53%/cover}
          .lt-header:after{content:"";position:absolute;width:185px;height:180px;top:-108px;left:-49px;border:1px solid rgba(224,185,100,.25);border-radius:50%;box-shadow:0 0 0 10px rgba(224,185,100,.025),0 0 0 20px rgba(224,185,100,.025);pointer-events:none}
          .lt-headrow{position:relative;z-index:1;height:48px;display:flex;align-items:center;justify-content:space-between}.lt-back{width:34px;height:34px;padding:0;display:grid;place-items:center;border:1px solid rgba(236,213,159,.46);border-radius:50%;color:#f6e3b1;background:rgba(8,27,61,.48);cursor:pointer}.lt-back svg{width:17px;height:17px}.lt-brand{text-align:center;line-height:1.1;text-shadow:0 1px 5px rgba(0,0,0,.45)}.lt-brand-name{font:700 26px 'Noto Naskh Arabic',serif}.lt-brand small{display:block;margin-top:2px;color:#fff4de;font-size:9px}
          .lt-caption{position:relative;z-index:1;margin-top:10px;display:flex;justify-content:space-between;color:#fff4de;font-size:11px;text-shadow:0 1px 4px rgba(0,0,0,.5)}.lt-caption strong{color:#f3d58f}
          .lt-main{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:15px 18px 30px}.lt-main::-webkit-scrollbar{display:none}
          .lt-footer{position:relative;z-index:3;flex:none;min-height:75px;padding:12px 20px calc(12px + env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:space-around;border-radius:22px 22px 0 0;color:#e8eaf0;background:linear-gradient(110deg,#081a39,#102951 70%,#0c2043);box-shadow:0 -7px 22px rgba(15,30,53,.14)}.lt-footer button{min-width:68px;padding:4px;border:0;color:#f1d48f;background:transparent;font:500 9px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}.lt-footer svg{display:block;width:19px;height:19px;margin:0 auto 4px}
          @media(max-width:360px){.lt-main{padding-right:14px;padding-left:14px}}
        `}</style>
        <div className="lt-status"><span>٩:٤١</span><span>مسقط، سلطنة عُمان</span></div>
        <header className="lt-header">
          <div className="lt-headrow">
            <button className="lt-back" type="button" aria-label="العودة" onClick={() => onBack ? onBack() : window.history.back()}><svg viewBox="0 0 24 24" fill="none"><path d="m14 5-7 7 7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
            <div className="lt-brand"><span className="lt-brand-name">تطوير</span><small>للتطوير والاستثمار العقاري</small></div>
            <NotificationBell onOpen={() => setNotificationsOpen(true)} />
          </div>
          <div className="lt-caption"><span>بوابة أعمال تطوير</span><strong>خدمات التراخيص</strong></div>
        </header>
        <section className="lt-main" aria-label="متابعة الطلب">
          {renewalLicenseId ? <>
            <button type="button" onClick={() => setRenewalLicenseId(null)} style={{ marginBottom: 12, padding: "8px 12px", border: "1px solid #d7c9ad", borderRadius: 10, color: "#102851", background: "#fffdf8", font: "600 11px 'IBM Plex Sans Arabic', sans-serif" }}>العودة إلى متابعة الطلب</button>
            <CompanyPortfolio variant="full" />
          </> : <LicenseTrackingPanel request={request} onBack={onBack} />}
        </section>
        <TatwirAssistant bottomOffset={78} />
        <PhoneNoticeBanner onOpenRequest={openRequest} onOpenLicense={openLicense} />
        {notificationsOpen && <NotificationCenter onClose={() => setNotificationsOpen(false)} onOpenRequest={openRequest} onOpenLicense={openLicense} />}
        <nav className="lt-footer" aria-label="التنقل الرئيسي">
          <button type="button" onClick={() => onBack ? onBack() : window.history.back()}><svg viewBox="0 0 24 24" fill="none"><path d="m3.5 10 8.5-7 8.5 7v10a1 1 0 0 1-1 1h-5.5v-6h-4v6H4.5a1 1 0 0 1-1-1V10Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>الرئيسية</button>
          <button type="button" onClick={() => document.querySelector(".lt-main")?.scrollTo({ top: 0, behavior: "smooth" })}><svg viewBox="0 0 24 24" fill="none"><path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z" stroke="currentColor" strokeWidth="1.6"/><path d="M14 4v4h4M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>التراخيص</button>
          <button type="button" onClick={() => setNotificationsOpen(true)}><svg viewBox="0 0 24 24" fill="none"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>الإشعارات</button>
        </nav>
      </main>
    </PhoneShell>
  );
}
