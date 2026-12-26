type LicenseChecklistProps = {
  serviceTitle: string;
  requirements: string[];
  attachmentNote?: string;
  fee?: string;
};

export function LicenseChecklist({ serviceTitle, requirements, attachmentNote, fee }: LicenseChecklistProps) {
  const noDocumentsMessage = attachmentNote ?? "لم تُحدّد مرفقات منفصلة لهذه الخدمة.";

  return (
    <div className="lcp-actions">
      <button className="lcp-print-button" type="button" onClick={() => window.print()}>
        طباعة قائمة المرفقات
      </button>
      <section className="lcp-print-sheet" dir="rtl" lang="ar">
        <header>
          <strong>إعمار</strong>
          <span>سما للتطوير العقاري</span>
        </header>
        <h1>قائمة تجهيز المرفقات</h1>
        <h2>{serviceTitle}</h2>
        {requirements.length > 0 ? (
          <ol>
            {requirements.map((requirement) => (
              <li key={requirement}>
                <span aria-hidden="true">□</span>
                {requirement}
              </li>
            ))}
          </ol>
        ) : (
          <p className="lcp-no-documents">{noDocumentsMessage}</p>
        )}
        {requirements.length > 0 && attachmentNote && <p className="lcp-no-documents">{attachmentNote}</p>}
        {fee && <p className="lcp-fee">رسوم الخدمة المنشورة: <strong>{fee}</strong></p>}
        <p className="lcp-footer">ضع علامة أمام كل مرفق بعد تجهيزه.</p>
      </section>
      <style>{`
        .lcp-actions{margin-top:10px}
        .lcp-print-button{width:100%;min-height:40px;padding:8px 12px;border:1px solid #d4c29b;border-radius:10px;color:#765f31;background:#fffaf0;font:600 10px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}
        .lcp-print-button:focus-visible{outline:2px solid #9b7a3e;outline-offset:2px}
        .lcp-print-sheet{display:none}
        @media print{
          @page{margin:18mm}
          html,body,#root{height:auto!important;overflow:visible!important;background:#fff!important}
          body *{visibility:hidden!important}
          .lcp-print-sheet,.lcp-print-sheet *{visibility:visible!important}
          .lcp-print-sheet{display:block!important;position:fixed;inset:0;z-index:99999;padding:4mm;color:#182943;background:#fff;font:12pt/1.8 'IBM Plex Sans Arabic',sans-serif}
          .lcp-print-sheet header{display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:2px solid #b9924c;color:#715c32;font-size:11pt}
          .lcp-print-sheet h1{margin:22px 0 6px;color:#102851;font-size:20pt}
          .lcp-print-sheet h2{margin:0 0 18px;color:#5a6472;font-size:13pt}
          .lcp-print-sheet ol{display:grid;gap:10px;margin:0;padding:0;list-style:none}
          .lcp-print-sheet li{display:flex;align-items:flex-start;gap:10px;padding:9px 0;border-bottom:1px solid #e5e2dc}
          .lcp-print-sheet li span{color:#9b7a3e;font-size:17pt;line-height:1.3}
          .lcp-print-sheet .lcp-no-documents{padding:12px;border:1px solid #ddd4c2;border-radius:8px;background:#faf8f3}
          .lcp-print-sheet .lcp-fee{margin-top:20px;padding-top:12px;border-top:1px solid #ddd4c2}
          .lcp-print-sheet .lcp-footer{position:fixed;bottom:0;color:#7a8492;font-size:9pt}
        }
      `}</style>
    </div>
  );
}
