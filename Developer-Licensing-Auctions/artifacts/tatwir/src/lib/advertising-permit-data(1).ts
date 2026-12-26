export type AdvertisingUnitCounts = {
  villas: number;
  apartments: number;
  offices: number;
  lands: number;
  shops: number;
  other: number;
};

export type EditableAdvertisingUnitCounts = Record<keyof AdvertisingUnitCounts, number | "">;

export type AdvertisingPermitCompanyRecord = {
  commercialRegister: string;
  organizationName: string;
  projects: AdvertisingPermitProjectRecord[];
};

export type AdvertisingPermitProjectRecord = {
  id: string;
  surveyNumber: string;
  projectName: string;
  phaseName: string;
  developmentLicenseStatus: "approved" | "pending";
  buildingPermitStatus: "approved" | "pending";
  escrowAccountStatus: "open" | "closed";
  licensedUnitCounts: AdvertisingUnitCounts;
};

export type AdvertisingPermitApplicationDetails = {
  commercialRegister: string;
  organizationName: string;
  advertisingMethods: string[];
  surveyNumber: string;
  projectId: string;
  projectName: string;
  projectPhase: string;
  unitCounts: AdvertisingUnitCounts;
  marketingAttachmentName: string;
};

export const advertisingPermitMethods = [
  "الصحف والمجلات",
  "اللوحات الإعلانية",
  "وسائل التواصل الاجتماعي",
] as const;

// Replace this fixture with the company/project API response when that API is available.
export const advertisingPermitDemoCompanies: AdvertisingPermitCompanyRecord[] = [
  {
    commercialRegister: "0000001",
    organizationName: "سما للتطوير العقاري",
    projects: [
      {
        id: "sama-phase-one",
        surveyNumber: "1001/2026",
        projectName: "مجمع سما السكني — المرحلة الأولى",
        phaseName: "المرحلة الأولى",
        developmentLicenseStatus: "approved",
        buildingPermitStatus: "approved",
        escrowAccountStatus: "open",
        licensedUnitCounts: { villas: 12, apartments: 48, offices: 0, lands: 0, shops: 6, other: 0 },
      },
      {
        id: "sama-phase-two",
        surveyNumber: "1001/2026",
        projectName: "مجمع سما السكني — المرحلة الثانية",
        phaseName: "المرحلة الثانية",
        developmentLicenseStatus: "approved",
        buildingPermitStatus: "approved",
        escrowAccountStatus: "open",
        licensedUnitCounts: { villas: 8, apartments: 32, offices: 0, lands: 0, shops: 4, other: 0 },
      },
      {
        id: "sama-business-tower",
        surveyNumber: "1002/2026",
        projectName: "برج سما للأعمال",
        phaseName: "المرحلة الأولى",
        developmentLicenseStatus: "approved",
        buildingPermitStatus: "approved",
        escrowAccountStatus: "open",
        licensedUnitCounts: { villas: 0, apartments: 0, offices: 24, lands: 0, shops: 10, other: 0 },
      },
      {
        id: "sama-pending-project",
        surveyNumber: "1003/2026",
        projectName: "مشروع قيد الاعتماد",
        phaseName: "المرحلة الأولى",
        developmentLicenseStatus: "pending",
        buildingPermitStatus: "pending",
        escrowAccountStatus: "closed",
        licensedUnitCounts: { villas: 0, apartments: 16, offices: 0, lands: 0, shops: 0, other: 0 },
      },
    ],
  },
  {
    commercialRegister: "0000002",
    organizationName: "الواحة للتطوير العقاري",
    projects: [
      {
        id: "oasis-residences",
        surveyNumber: "2001/2026",
        projectName: "واحة بوشر السكنية",
        phaseName: "المرحلة الأولى",
        developmentLicenseStatus: "approved",
        buildingPermitStatus: "approved",
        escrowAccountStatus: "open",
        licensedUnitCounts: { villas: 20, apartments: 0, offices: 0, lands: 5, shops: 2, other: 0 },
      },
      {
        id: "oasis-unapproved",
        surveyNumber: "2002/2026",
        projectName: "مشروع غير مؤهل للإعلان",
        phaseName: "المرحلة الأولى",
        developmentLicenseStatus: "approved",
        buildingPermitStatus: "pending",
        escrowAccountStatus: "closed",
        licensedUnitCounts: { villas: 0, apartments: 24, offices: 0, lands: 0, shops: 0, other: 0 },
      },
    ],
  },
];

export function getAdvertisingPermitCompany(
  commercialRegister: string,
  companies: AdvertisingPermitCompanyRecord[] = advertisingPermitDemoCompanies,
) {
  return companies.find((company) => company.commercialRegister === commercialRegister);
}

export function getEligibleAdvertisingProjects(
  commercialRegister: string,
  companies: AdvertisingPermitCompanyRecord[] = advertisingPermitDemoCompanies,
) {
  return getAdvertisingPermitCompany(commercialRegister, companies)?.projects.filter((project) =>
    project.developmentLicenseStatus === "approved"
    && project.buildingPermitStatus === "approved"
    && project.escrowAccountStatus === "open",
  ) ?? [];
}

export function getAdvertisingSurveyNumbers(
  commercialRegister: string,
  companies: AdvertisingPermitCompanyRecord[] = advertisingPermitDemoCompanies,
) {
  return Array.from(new Set(getEligibleAdvertisingProjects(commercialRegister, companies).map((project) => project.surveyNumber)));
}

export function validateAdvertisingUnitCounts(
  counts: EditableAdvertisingUnitCounts,
  licensedCounts?: AdvertisingUnitCounts,
) {
  const errors: Partial<Record<keyof AdvertisingUnitCounts, string>> = {};
  if (!licensedCounts) return errors;
  for (const key of Object.keys(licensedCounts) as (keyof AdvertisingUnitCounts)[]) {
    const value = counts[key];
    if (value === "" || !Number.isInteger(value) || value < 0 || value !== licensedCounts[key]) {
      errors[key] = "يجب أن يطابق العدد ترخيص المشروع للمرحلة المحددة";
    }
  }
  return errors;
}
