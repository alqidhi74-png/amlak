import { Link } from "wouter";
import { CompanyProjectsManager } from "@/components/company-projects-manager";
import { BackLine, Screen } from "@/components/shell";
import { useAuthSession } from "@/lib/auth";
import {
  addCompanyProject,
  demoCompanies,
  getApprovedPracticeLicense,
  useDeveloperPrototypeState,
} from "@/lib/developer-prototype-store";
import { usePrototypeSession } from "@/lib/prototype-session";

export default function Projects() {
  const auth = useAuthSession();
  const prototypeSession = usePrototypeSession();
  const state = useDeveloperPrototypeState();
  const user = auth.data?.user;
  const commercialRegister = prototypeSession?.commercialRegister
    || user?.commercialRegister
    || getApprovedPracticeLicense()?.practiceData?.commercialRegister
    || demoCompanies[0].commercialRegister;
  const assets = state.assets.filter((asset) => asset.commercialRegister === commercialRegister);
  const assetIds = new Set(assets.map((asset) => asset.id));
  const projects = state.projects.filter((project) => assetIds.has(project.assetId));
  const isOrganization = prototypeSession
    ? prototypeSession.accountType === "organization"
    : Boolean(user?.commercialRegister);

  return (
    <Screen tabs caption="المشاريع" back="/">
      <BackLine href="/" label="الرئيسية" eyebrow="ملف المؤسسة" />
      <div className="ls-heading">
        <div>
          <div className="ls-eyebrow">إدارة المؤسسة</div>
          <h1>المشاريع</h1>
          <p>أضف مشروعًا جديدًا واربطه بأصل عقاري مسجل في حسابك.</p>
        </div>
      </div>

      {!isOrganization ? (
        <section className="ls-card" data-testid="notice-projects-organization-only">
          <div className="ls-alert">
            <span aria-hidden="true">ⓘ</span>
            <span>إدارة الأصول والمشاريع متاحة لحساب المؤسسة.</span>
          </div>
          <Link href="/account" className="ls-primary" data-testid="link-projects-account">
            العودة إلى حسابي
          </Link>
        </section>
      ) : (
        assets.length ? (
          <CompanyProjectsManager
            assets={assets}
            projects={projects}
            onCreateProject={addCompanyProject}
          />
        ) : (
          <section className="ls-card" data-testid="notice-projects-no-assets">
            <p className="ls-eligibility">أضف الأصل العقاري أولاً حتى تتمكن من ربط مشروعك به.</p>
            <Link href="/account" className="ls-primary" data-testid="link-projects-add-asset">
              إضافة أصل من حسابي
            </Link>
          </section>
        )
      )}
    </Screen>
  );
}
