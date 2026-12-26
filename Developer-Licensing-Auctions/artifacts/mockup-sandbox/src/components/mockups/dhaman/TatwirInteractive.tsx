import { useState } from "react";
import { CompanyLicenses } from "./CompanyLicenses";
import { LicenseServices } from "./LicenseServices";
import { LicenseTrackingDetails } from "./LicenseTrackingDetails";
import { InvestmentOpportunities } from "./InvestmentOpportunities";
import { advanceLicenseRequest, resetLicenseJourney, useLicenseFlow } from "./_shared/license-flow";

export function TatwirInteractive() {
  const [page, setPage] = useState(0);
  const flow = useLicenseFlow();
  const journeyRequest = flow.requests.find(request => request.id === flow.selectedId) ?? null;
  const moveForward = () => {
    if (!journeyRequest) return;
    advanceLicenseRequest(journeyRequest.id);
  };
  const resetJourney = () => resetLicenseJourney();
  const names = ["١ · صفحة الشركة", "٢ · التراخيص و الطلبات", "٣ · متابعة الطلب", "٤ · الفرص الاستثمارية"];
  return (
    <div className="tatwir-export" dir="rtl" lang="ar">
      <header className="tatwir-export-header">
        <strong>تطوير</strong>
        <p>اختر الصفحة، ثم مرّر داخل شاشة الهاتف لمشاهدة كامل المحتوى.</p>
        <nav aria-label="صفحات التصميم">
          {names.map((name, index) => <button key={name} type="button" aria-current={page === index ? "page" : undefined} onClick={() => setPage(index)}>{name}</button>)}
        </nav>
        {page !== 3 && <div className="tatwir-presenter-controls" aria-label="استعراض مراحل الطلب">
          <span>استعراض مراحل الطلب</span>
          <button type="button" onClick={moveForward} disabled={!journeyRequest || journeyRequest.stage >= 4}>المرحلة التالية</button>
          <button type="button" onClick={resetJourney}>إعادة الرحلة</button>
        </div>}
      </header>
      <div className="tatwir-export-phone" key={page}>
        {page === 0 ? <CompanyLicenses /> : page === 1 ? <LicenseServices onBack={() => setPage(0)} /> : page === 2 ? <LicenseTrackingDetails /> : <InvestmentOpportunities />}
      </div>
      <style>{`
        html,body,#root{margin:0;min-height:100%;width:100%;background:#eee9df}
        *,*::before,*::after{box-sizing:border-box}
        .tatwir-export{min-height:100dvh;padding:16px 8px 12px;background:radial-gradient(ellipse at top,#fbf8f0,#e5e0d7);color:#142746;font-family:'IBM Plex Sans Arabic',sans-serif}
        .tatwir-export-header{max-width:520px;margin:0 auto 12px;text-align:center}
        .tatwir-export-header>strong{font-size:22px}
        .tatwir-export-header p{font-size:11px;margin:6px 0 10px;color:#6b7481;line-height:1.7}
        .tatwir-export-header nav{display:flex;gap:5px;justify-content:center;flex-wrap:wrap}
        .tatwir-export-header button{min-height:38px;border:1px solid #d5c5a1;border-radius:10px;padding:6px 10px;background:#fffaf0;color:#172d4b;font:600 10px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}
        .tatwir-export-header button[aria-current=page]{background:#10284a;color:#f5d899;border-color:#10284a}
        .tatwir-export-header button:focus-visible{outline:3px solid #b38b40;outline-offset:2px}
         .tatwir-presenter-controls{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:9px;flex-wrap:wrap}
         .tatwir-presenter-controls>span{font-size:10px;color:#74613d;margin-left:4px}
         .tatwir-presenter-controls button{min-height:34px;padding:5px 10px;border:1px solid #d1bd8e;border-radius:9px;color:#173052;background:#f8f1e1;font:600 10px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}
         .tatwir-presenter-controls button:disabled{opacity:.48;cursor:not-allowed}
        .tatwir-export-phone{max-width:390px;margin:auto}
        .tatwir-export .tatwir-phone-shell{height:min(844px,calc(100dvh - 154px));min-height:390px}
        @media(max-width:420px){.tatwir-export{padding:8px 4px}.tatwir-export-header{margin-bottom:8px}.tatwir-export-header>strong{font-size:18px}.tatwir-export-header p{font-size:10px}.tatwir-export-header button{padding:5px 8px}.tatwir-export .tatwir-phone-shell{height:calc(100dvh - 148px)}}
      `}</style>
    </div>
  );
}
