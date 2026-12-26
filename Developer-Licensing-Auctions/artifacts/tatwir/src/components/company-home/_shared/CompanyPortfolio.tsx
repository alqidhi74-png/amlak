import {
  companyProjects as projects,
  formatLicenseExpiry,
  getDaysUntilExpiry,
  getProject,
  issuedLicenses,
  RENEWAL_REMINDER_DAYS,
} from "./company-portfolio-data";

const projectPhotos: Record<string, string> = {
  "project-oasis": "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/tatwir-oman-project.jpg",
  "project-waterfront": "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/tatwir-business-district.jpg",
};
const daysLabel = (days: number) => days === 1 ? "يوم واحد" : days === 2 ? "يومان" : `${new Intl.NumberFormat("ar-OM").format(days)} يومًا`;
const expiryLabel = (expiresAt: string) => {
  const days = getDaysUntilExpiry(expiresAt);
  return days < 0 ? `انتهى ${formatLicenseExpiry(expiresAt)}` : days === 0 ? "ينتهي اليوم" : `ينتهي ${formatLicenseExpiry(expiresAt)}`;
};
const fileIcon = <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M14 3.8V8h4M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
const renewalIcon = <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;

export function CompanyPortfolio({ variant = "summary", onOpenLicenses }: { variant?: "summary" | "full"; onOpenLicenses?: () => void }) {
  const expiringLicenses = issuedLicenses.filter(license => {
    const days = getDaysUntilExpiry(license.expiresAt);
    return days >= 0 && days <= RENEWAL_REMINDER_DAYS;
  });
  return (
    <section className={`cp-portfolio cp-${variant}`} aria-label="مشاريع الشركة والتراخيص السابقة">
      <style>{`
        .cp-portfolio{--cp-navy:#0b2044;--cp-gold:#bc9650;--cp-line:#e6dcc9;margin:23px 0 9px;font-family:'IBM Plex Sans Arabic',sans-serif}
        .cp-section-heading{display:flex;align-items:end;justify-content:space-between;gap:9px;margin:0 0 10px}
        .cp-section-heading h2{margin:3px 0 0;color:var(--cp-navy);font:700 18px/1.4 'Noto Naskh Arabic',serif}
        .cp-section-heading p{margin:2px 0 0;color:#7c8490;font-size:10px;line-height:1.7}
        .cp-eyebrow{color:#937744;font-size:9px;font-weight:600}
        .cp-projects,.cp-license-list{display:grid;gap:9px}
        .cp-project{overflow:hidden;border:1px solid var(--cp-line);border-radius:15px;background:#fffdf8;box-shadow:0 5px 15px rgba(27,42,63,.05)}
        .cp-project-photo{position:relative;height:90px;margin:0;overflow:hidden;background:#e9e0d0}
        .cp-project-photo img{display:block;width:100%;height:100%;object-fit:cover}
        .cp-project-owned{position:absolute;top:8px;right:9px;padding:4px 8px;border:1px solid rgba(241,225,188,.8);border-radius:20px;color:#173d31;background:rgba(247,250,241,.95);font-size:9px;font-weight:700}
        .cp-project-details{padding:9px 11px 11px}
        .cp-project-details h3{margin:0;color:#183152;font:700 15px/1.5 'Noto Naskh Arabic',serif}
        .cp-project-location{display:flex;align-items:center;gap:5px;margin-top:2px;color:#818692;font-size:10px}
        .cp-project-location svg{width:12px;height:12px;color:#a07e43}
        .cp-project-license{display:grid;gap:5px;margin-top:9px;padding-top:8px;border-top:1px solid #eee7da}
        .cp-field-label{color:#86724d;font-size:9px}
        .cp-license-chip{display:flex;align-items:flex-start;gap:6px;color:#45536a;font-size:11px;line-height:1.6}
        .cp-license-chip svg{width:13px;height:13px;margin-top:2px;flex:none;color:#9a783d}
        .cp-global-license{display:flex;align-items:flex-start;gap:9px;margin-top:10px;padding:11px;border:1px solid #dbc99f;border-radius:12px;color:#263c58;background:linear-gradient(110deg,#fffdf8,#f6efdf)}
        .cp-icon{width:31px;height:31px;display:grid;place-items:center;flex:none;border-radius:9px;color:#8f703b;background:#f0e7d5}
        .cp-icon svg{width:17px;height:17px}
        .cp-global-license strong{display:block;color:var(--cp-navy);font-size:12px;line-height:1.6}
        .cp-global-license span{display:block;margin-top:2px;color:#777f8a;font-size:9px;line-height:1.6}
        .cp-license-row{display:grid;grid-template-columns:31px minmax(0,1fr) auto;align-items:center;gap:9px;padding:10px;border:1px solid var(--cp-line);border-radius:12px;background:#fffdf8}
        .cp-license-row h3{margin:0;color:#1a3050;font:700 12px/1.6 'Noto Naskh Arabic',serif}
        .cp-license-row p{margin:2px 0 0;color:#78818c;font-size:10px;line-height:1.6}
        .cp-license-status{padding:4px 7px;border-radius:16px;color:#4e6c53;background:#eaf1e6;font-size:9px;font-weight:600;white-space:nowrap}
        .cp-license-status.expired{color:#855253;background:#f5e8e5}
        .cp-license-project{color:#8e703b;text-decoration:underline;text-underline-offset:2px}
        .cp-open-licenses{width:100%;min-height:42px;margin-top:10px;border:1px solid #c9a85f;border-radius:10px;color:#fff9ed;background:#122b50;font:600 11px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}
        .cp-project-summary .cp-license-row{display:none}
        .cp-project-summary .cp-global-license{margin-top:14px}
        .cp-project-full .cp-section-heading:not(:first-child){margin-top:20px}
        .cp-project-full .cp-project-photo{height:100px}
        .cp-project-full .cp-license-row{grid-template-columns:31px minmax(0,1fr) auto}
        .cp-renewals{display:grid;gap:8px;margin:11px 0 17px}
        .cp-renewal{display:grid;grid-template-columns:32px minmax(0,1fr) auto;align-items:center;gap:9px;padding:10px;border:1px solid #e4c77e;border-radius:13px;background:linear-gradient(105deg,#fff8e8,#fffdf8)}
        .cp-renewal-icon{width:31px;height:31px;display:grid;place-items:center;border-radius:9px;color:#896a33;background:#f2e4c3}
        .cp-renewal-icon svg{width:17px;height:17px}
        .cp-renewal-copy strong{display:block;color:#5f4924;font-size:11px;line-height:1.6}
        .cp-renewal-copy span{display:block;margin-top:2px;color:#727b88;font-size:9px;line-height:1.6}
        .cp-renewal-days{align-self:start;padding:4px 6px;border-radius:12px;color:#785924;background:#f2e4c3;font-size:8px;font-weight:700;white-space:nowrap}
        .cp-license-expiry{display:block;margin-top:3px;color:#7e8690;font-size:9px;line-height:1.6}
        .cp-license-expiry.soon{color:#946b27}
        .cp-portfolio :is(a,button):focus-visible{outline:2px solid #ae8949;outline-offset:2px}
        @media(max-width:350px){.cp-section-heading h2{font-size:16px}.cp-project-details h3{font-size:14px}.cp-license-row{padding:8px;gap:7px}}
      `}</style>
      <div className="cp-section-heading">
        <div><span className="cp-eyebrow">محفظة الشركة</span><h2>المشاريع المملوكة</h2><p>المشاريع المسجلة باسم الشركة وتراخيص كل مشروع.</p></div>
      </div>
      {expiringLicenses.length > 0 && <div className="cp-renewals" aria-label="تنبيهات تجديد التراخيص">
        {expiringLicenses.map(license => {
          const days = getDaysUntilExpiry(license.expiresAt);
          const project = license.projectId ? getProject(license.projectId) : null;
          return <article className="cp-renewal" key={license.id} role="status">
            <span className="cp-renewal-icon">{renewalIcon}</span>
            <div className="cp-renewal-copy"><strong>حان وقت التخطيط لتجديد الترخيص</strong><span>{license.title} · {project?.name ?? "ترخيص الشركة"} · ينتهي {formatLicenseExpiry(license.expiresAt)}</span></div>
            <span className="cp-renewal-days">متبقي {daysLabel(days)}</span>
          </article>;
        })}
      </div>}
      <div className="cp-projects">
        {projects.map(project => (
          <article className="cp-project" id={`cp-${project.id}`} key={project.id}>
            <figure className="cp-project-photo">
              <img src={projectPhotos[project.id]} alt="" loading="lazy"/>
              <span className="cp-project-owned">مملوك للشركة</span>
            </figure>
            <div className="cp-project-details">
              <h3>{project.name}</h3>
              <div className="cp-project-location"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 6.6c0 3.8-5 7.7-5 7.7S3 10.4 3 6.6a5 5 0 0 1 10 0Z" stroke="currentColor" strokeWidth="1.3"/><circle cx="8" cy="6.5" r="1.6" stroke="currentColor" strokeWidth="1.2"/></svg>{project.location}</div>
              <div className="cp-project-license"><span className="cp-field-label">التراخيص المرتبطة بالمشروع</span>{project.licenseIds.map(id => {
                const license = issuedLicenses.find(item => item.id === id);
                return license ? <span className="cp-license-chip" key={license.id}>{fileIcon}<span>{license.title}<span className={`cp-license-expiry ${getDaysUntilExpiry(license.expiresAt) >= 0 && getDaysUntilExpiry(license.expiresAt) <= RENEWAL_REMINDER_DAYS ? "soon" : getDaysUntilExpiry(license.expiresAt) < 0 ? "expired" : ""}`}>{expiryLabel(license.expiresAt)}</span></span></span> : null;
              })}</div>
            </div>
          </article>
        ))}
      </div>
      <div className="cp-project-summary">
        <div className="cp-global-license">
          <span className="cp-icon">{fileIcon}</span>
          <div><strong>{issuedLicenses[0].title}</strong><span>صادر للشركة · على مستوى النشاط · {expiryLabel(issuedLicenses[0].expiresAt)}</span></div>
        </div>
      </div>
      {variant === "full" && <>
        <div className="cp-section-heading">
          <div><span className="cp-eyebrow">سجل الشركة</span><h2>التراخيص السابقة</h2><p>تفاصيل الترخيص والجهة المرتبطة به.</p></div>
        </div>
        <div className="cp-license-list">
          {issuedLicenses.map(license => {
            const project = license.projectId ? getProject(license.projectId) : null;
            return (
              <article className="cp-license-row" id={`cp-license-${license.id}`} key={license.id}>
                <span className="cp-icon">{fileIcon}</span>
                <div><h3>{license.title}</h3>{project ? <p>المشروع: <a className="cp-license-project" href={`#cp-${project.id}`}>{project.name}</a></p> : <p>على مستوى الشركة · ترخيص النشاط</p>}<span className={`cp-license-expiry ${getDaysUntilExpiry(license.expiresAt) >= 0 && getDaysUntilExpiry(license.expiresAt) <= RENEWAL_REMINDER_DAYS ? "soon" : getDaysUntilExpiry(license.expiresAt) < 0 ? "expired" : ""}`}>{expiryLabel(license.expiresAt)}</span></div>
                <span className={`cp-license-status ${getDaysUntilExpiry(license.expiresAt) < 0 ? "expired" : ""}`}>{getDaysUntilExpiry(license.expiresAt) < 0 ? "منتهي" : "صادر"}</span>
              </article>
            );
          })}
        </div>
      </>}
      {variant === "summary" && onOpenLicenses && <button className="cp-open-licenses" type="button" onClick={onOpenLicenses}>عرض سجل التراخيص الكامل</button>}
    </section>
  );
}
