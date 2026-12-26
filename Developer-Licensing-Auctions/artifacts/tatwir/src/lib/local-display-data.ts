export type LocalDisplayUnit = {
  id: string;
  label: string;
};

export type LocalDisplayPhase = {
  id: string;
  phaseName: string;
  plotNumber: string;
  governorate: string;
  wilayat: string;
  village: string;
  projectLicenseNumber: string;
  escrowAccountNumber: string;
  escrowAccountStatus: "open" | "closed";
  bankName: string;
  developerName: string;
  developerCommercialRegister: string;
  practiceLicenseNumber: string;
  practiceLicenseExpiresAt: string;
  units: LocalDisplayUnit[];
};

export type LocalDisplayProject = {
  id: string;
  projectName: string;
  developerCommercialRegister: string;
  developerName: string;
  registered: boolean;
  projectLicenseStatus: "approved" | "pending";
  phases: LocalDisplayPhase[];
};

export type LocalDisplayCompany = {
  commercialRegister: string;
  organizationName: string;
  projects: LocalDisplayProject[];
};

export type LocalDisplayLocation = {
  governorate: string;
  wilayats: { wilayat: string; villages: string[] }[];
};

export type LocalDisplayApplicationDetails = {
  advertisingMethod: "أكشاك" | "معارض ومؤتمرات";
  organizerName: string;
  organizerCommercialRegister: string;
  chamberMembershipNumber: string;
  organizerGovernorate: string;
  organizerWilayat: string;
  organizerVillage: string;
  projectId: string;
  projectName: string;
  phaseId: string;
  phaseName: string;
  plotNumber: string;
  projectGovernorate: string;
  projectWilayat: string;
  projectVillage: string;
  projectLicenseNumber: string;
  selectedUnits: LocalDisplayUnit[];
  escrowAccountNumber: string;
  bankName: string;
  developerName: string;
  developerCommercialRegister: string;
  practiceLicenseNumber: string;
  practiceLicenseExpiresAt: string;
  marketingAttachmentName: string;
};

export type LocalDisplayIssuedPermit = {
  issuedAt: string;
  expiresAt: string;
  documentUrl?: string;
};

export const localDisplayMethods = ["أكشاك", "معارض ومؤتمرات"] as const;

export const localDisplayLocations: LocalDisplayLocation[] = [
  {
    governorate: "محافظة مسقط",
    wilayats: [
      { wilayat: "بوشر", villages: ["الأنصب", "العذيبة", "الغبرة"] },
      { wilayat: "السيب", villages: ["الخوض", "المعبيلة", "الحيل"] },
      { wilayat: "مسقط", villages: ["القرم", "مدينة السلطان قابوس"] },
    ],
  },
  {
    governorate: "محافظة ظفار",
    wilayats: [
      { wilayat: "صلالة", villages: ["عوقد", "الدهاريز", "السعادة"] },
      { wilayat: "طاقة", villages: ["طاقة", "جبرين"] },
    ],
  },
  {
    governorate: "محافظة شمال الباطنة",
    wilayats: [
      { wilayat: "صحار", villages: ["الهمبار", "فلج القبائل"] },
      { wilayat: "شناص", villages: ["شناص", "العقر"] },
    ],
  },
];

const units = (prefix: string, numbers: number[]): LocalDisplayUnit[] =>
  numbers.map((number) => ({ id: `${prefix}-${number}`, label: `الوحدة ${String(number).padStart(3, "0")}` }));

// Temporary relational fixtures; replace with authorized company/project API data when available.
export const localDisplayDemoCompanies: LocalDisplayCompany[] = [
  {
    commercialRegister: "0000001",
    organizationName: "سما للتطوير العقاري",
    projects: [
      {
        id: "sama-residences",
        projectName: "مجمع سما السكني",
        developerCommercialRegister: "0000001",
        developerName: "سما للتطوير العقاري",
        registered: true,
        projectLicenseStatus: "approved",
        phases: [
          {
            id: "sama-residences-phase-one",
            phaseName: "المرحلة الأولى",
            plotNumber: "1001/2026",
            governorate: "محافظة مسقط",
            wilayat: "بوشر",
            village: "الأنصب",
            projectLicenseNumber: "DEMO-PRJ-001",
            escrowAccountNumber: "DEMO-ESC-001",
            escrowAccountStatus: "open",
            bankName: "بنك مسقط",
            developerName: "سما للتطوير العقاري",
            developerCommercialRegister: "0000001",
            practiceLicenseNumber: "DEMO-DEV-001",
            practiceLicenseExpiresAt: "2027-12-31",
            units: units("sama-p1", [101, 102, 103, 104, 105, 106]),
          },
          {
            id: "sama-residences-phase-two",
            phaseName: "المرحلة الثانية",
            plotNumber: "1002/2026",
            governorate: "محافظة مسقط",
            wilayat: "بوشر",
            village: "العذيبة",
            projectLicenseNumber: "DEMO-PRJ-002",
            escrowAccountNumber: "DEMO-ESC-002",
            escrowAccountStatus: "open",
            bankName: "بنك مسقط",
            developerName: "سما للتطوير العقاري",
            developerCommercialRegister: "0000001",
            practiceLicenseNumber: "DEMO-DEV-001",
            practiceLicenseExpiresAt: "2027-12-31",
            units: units("sama-p2", [201, 202, 203, 204]),
          },
        ],
      },
      {
        id: "sama-business-tower",
        projectName: "برج سما للأعمال",
        developerCommercialRegister: "0000001",
        developerName: "سما للتطوير العقاري",
        registered: true,
        projectLicenseStatus: "approved",
        phases: [
          {
            id: "sama-business-phase-one",
            phaseName: "المرحلة الأولى",
            plotNumber: "1003/2026",
            governorate: "محافظة مسقط",
            wilayat: "السيب",
            village: "الخوض",
            projectLicenseNumber: "DEMO-PRJ-003",
            escrowAccountNumber: "DEMO-ESC-003",
            escrowAccountStatus: "open",
            bankName: "بنك صحار الدولي",
            developerName: "سما للتطوير العقاري",
            developerCommercialRegister: "0000001",
            practiceLicenseNumber: "DEMO-DEV-001",
            practiceLicenseExpiresAt: "2027-12-31",
            units: units("sama-office", [301, 302, 303, 304]),
          },
        ],
      },
      {
        id: "sama-pending-project",
        projectName: "مشروع قيد الاعتماد",
        developerCommercialRegister: "0000001",
        developerName: "سما للتطوير العقاري",
        registered: true,
        projectLicenseStatus: "pending",
        phases: [
          {
            id: "sama-pending-phase",
            phaseName: "المرحلة الأولى",
            plotNumber: "1099/2026",
            governorate: "محافظة مسقط",
            wilayat: "بوشر",
            village: "الغبرة",
            projectLicenseNumber: "DEMO-PENDING",
            escrowAccountNumber: "",
            escrowAccountStatus: "closed",
            bankName: "",
            developerName: "سما للتطوير العقاري",
            developerCommercialRegister: "0000001",
            practiceLicenseNumber: "DEMO-DEV-001",
            practiceLicenseExpiresAt: "2027-12-31",
            units: units("sama-pending", [901, 902]),
          },
        ],
      },
    ],
  },
  {
    commercialRegister: "0000002",
    organizationName: "الواحة للتطوير العقاري",
    projects: [
      {
        id: "oasis-bousher",
        projectName: "واحة بوشر السكنية",
        developerCommercialRegister: "0000002",
        developerName: "الواحة للتطوير العقاري",
        registered: true,
        projectLicenseStatus: "approved",
        phases: [
          {
            id: "oasis-bousher-phase-one",
            phaseName: "المرحلة الأولى",
            plotNumber: "2001/2026",
            governorate: "محافظة مسقط",
            wilayat: "بوشر",
            village: "الغبرة",
            projectLicenseNumber: "DEMO-PRJ-021",
            escrowAccountNumber: "DEMO-ESC-021",
            escrowAccountStatus: "open",
            bankName: "بنك نزوى",
            developerName: "الواحة للتطوير العقاري",
            developerCommercialRegister: "0000002",
            practiceLicenseNumber: "DEMO-DEV-021",
            practiceLicenseExpiresAt: "2027-10-15",
            units: units("oasis-p1", [401, 402, 403]),
          },
        ],
      },
    ],
  },
];

export function findLocalDisplayCompany(
  commercialRegister: string,
  companies: LocalDisplayCompany[] = localDisplayDemoCompanies,
) {
  return companies.find((company) => company.commercialRegister === commercialRegister);
}

export function getAuthorizedLocalDisplayProjects(
  commercialRegister: string,
  companies: LocalDisplayCompany[] = localDisplayDemoCompanies,
) {
  return findLocalDisplayCompany(commercialRegister, companies)?.projects.filter((project) =>
    project.registered
    && project.projectLicenseStatus === "approved"
    && project.phases.some((phase) =>
      phase.escrowAccountStatus === "open" && Boolean(phase.projectLicenseNumber.trim()),
    ),
  ) ?? [];
}

export function getLocalDisplayCompanyRegisterByName(name: string) {
  return localDisplayDemoCompanies.find((company) => company.organizationName === name)?.commercialRegister;
}
