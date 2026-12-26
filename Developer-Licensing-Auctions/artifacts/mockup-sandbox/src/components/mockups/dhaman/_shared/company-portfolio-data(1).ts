export type CompanyProject = {
  id: string;
  name: string;
  location: string;
  licenseIds: string[];
};

export type CompanyIssuedLicense = {
  id: string;
  title: string;
  projectId: string | null;
  expiresAt: string;
};

export const RENEWAL_REMINDER_DAYS = 30;
const exampleExpiry = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

export const companyProjects: CompanyProject[] = [
  {
    id: "project-oasis",
    name: "مجمع الواحة السكني",
    location: "مسقط · بوشر",
    licenseIds: ["license-oasis"],
  },
  {
    id: "project-waterfront",
    name: "واجهة الباطنة التجارية",
    location: "شمال الباطنة · صحار",
    licenseIds: ["permit-waterfront"],
  },
];

export const issuedLicenses: CompanyIssuedLicense[] = [
  { id: "license-company", title: "ترخيص ممارسة نشاط التطوير العقاري", projectId: null, expiresAt: exampleExpiry(22) },
  { id: "license-oasis", title: "ترخيص مشروع تطوير عقاري مع إباحة بناء", projectId: "project-oasis", expiresAt: exampleExpiry(120) },
  { id: "permit-waterfront", title: "تصريح الإعلان عن عقارات محلية", projectId: "project-waterfront", expiresAt: exampleExpiry(12) },
];

export function getProject(id: string) {
  return companyProjects.find(project => project.id === id);
}

export function getDaysUntilExpiry(expiresAt: string, now = Date.now()) {
  return Math.ceil((new Date(expiresAt).getTime() - now) / 86_400_000);
}

export function formatLicenseExpiry(expiresAt: string) {
  return new Intl.DateTimeFormat("ar-OM", { dateStyle: "medium" }).format(new Date(expiresAt));
}
