import { useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "wouter";
import { AlertTriangle, BadgeCheck, Check, ChevronLeft, ChevronRight, FileText, Plus, Save, Trash2, Upload, X } from "lucide-react";
import type { LicenseService } from "@workspace/api-client-react";
import {
  demoOmanBanks,
  addCompanyAsset,
  getProjectSelectionErrors,
  getLinkedProjectDocumentRecords,
  getRequiredProjectAttachments,
  useDeveloperPrototypeState,
  type AttachmentMetadata,
  type CompanyAsset,
  type ProjectExecutionPhase,
  type ProjectLicenseFormData,
} from "@/lib/developer-prototype-store";
import { AccountAssetsManager } from "@/components/account-assets-manager";
import { formatSize } from "@/lib/tatwir";
import "../styles/project-license-wizard.css";

type Props = {
  service: LicenseService;
  initialData?: ProjectLicenseFormData;
  onSaveDraft: (data: ProjectLicenseFormData) => void;
  onSubmit: (data: ProjectLicenseFormData) => void;
};

const stepLabels = [
  "المؤسسة",
  "المفوض",
  "الأصل",
  "تفاصيل المشروع",
  "المرفقات",
  "المراجعة",
];

function formatShortDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().slice(0, 10);
}

function isValidPdfFile(file: File): string {
  const isPdfName = /\.pdf$/i.test(file.name);
  const isPdfType = !file.type || file.type === "application/pdf";
  if (!isPdfName || !isPdfType) return "يرجى إرفاق ملف بصيغة PDF فقط.";
  if (file.size === 0) return "الملف فارغ؛ يرجى اختيار ملف آخر.";
  if (file.size > 10 * 1024 * 1024) return "الحد الأقصى لحجم الملف هو 10 ميجابايت.";
  return "";
}

function makeExecutionPhases(count: number, existing: ProjectExecutionPhase[] = []): ProjectExecutionPhase[] {
  const safeCount = Math.min(Math.max(1, count), 100);
  const completionIndex = existing.findIndex((phase) => isCompletionPhaseName(phase.phaseName));
  const phases = Array.from({ length: safeCount }, (_, index) => {
    const saved = existing[index];
    const shouldMoveCompletion = completionIndex >= 0 && safeCount > existing.length && completionIndex === index;
    return {
      phaseNumber: index + 1,
      phaseName: shouldMoveCompletion ? "" : saved?.phaseName ?? "",
      startDate: shouldMoveCompletion ? "" : saved?.startDate ?? "",
      endDate: shouldMoveCompletion ? "" : saved?.endDate ?? "",
      costOmr: shouldMoveCompletion ? "" : saved?.costOmr ?? "",
    };
  });
  if (completionIndex >= 0 && safeCount > existing.length) {
    phases[safeCount - 1] = {
      ...existing[completionIndex],
      phaseNumber: safeCount,
      phaseName: "إتمام البناء",
    };
  }
  return phases;
}

function isCompletionPhaseName(name: string) {
  return name.trim().replace(/[إأآ]/g, "ا").replace(/\s+/g, " ") === "اتمام البناء";
}

function ProjectDataField({
  label,
  children,
  wide = false,
  direction,
  testId,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
  direction?: "ltr" | "rtl" | "auto";
  testId: string;
}) {
  return (
    <div className={`project-data-field${wide ? " project-data-field--wide" : ""}`} data-testid={testId}>
      <span>{label}</span>
      <strong dir={direction}>{children}</strong>
    </div>
  );
}

export function ProjectLicenseWizard({
  service,
  initialData,
  onSaveDraft,
  onSubmit,
}: Props) {
  const prototypeState = useDeveloperPrototypeState();
  const submittedPracticeRequests = useMemo(() => {
    return prototypeState.requests.filter((request) =>
      request.serviceId === "practice"
      && request.status !== "مسودة"
      && Boolean(request.practiceData?.commercialRegister)
      && Boolean(request.practiceData?.developerNumber),
    );
  }, [prototypeState.requests]);
  const [commercialRegister, setCommercialRegister] = useState(initialData?.commercialRegister ?? "");
  const [developerNumber, setDeveloperNumber] = useState(initialData?.developerNumber ?? "");
  const [practiceRequestId, setPracticeRequestId] = useState(initialData?.practiceRequestId ?? "");
  const selectedPractice = useMemo(
    () => submittedPracticeRequests.find((request) =>
      request.id === practiceRequestId
      && request.practiceData?.commercialRegister === commercialRegister
      && request.practiceData?.developerNumber === developerNumber,
    ) ?? submittedPracticeRequests.find((request) =>
      request.practiceData?.commercialRegister === commercialRegister
      && request.practiceData?.developerNumber === developerNumber,
    ),
    [submittedPracticeRequests, practiceRequestId, commercialRegister, developerNumber],
  );
  const companyChoices = useMemo(() => {
    const seen = new Set<string>();
    return submittedPracticeRequests.filter((request) => {
      const register = request.practiceData?.commercialRegister;
      if (!register || seen.has(register)) return false;
      seen.add(register);
      return true;
    });
  }, [submittedPracticeRequests]);
  const developerChoices = useMemo(() => {
    const seen = new Set<string>();
    return submittedPracticeRequests.filter((request) => {
      const number = request.practiceData?.developerNumber;
      if (
        (commercialRegister && request.practiceData?.commercialRegister !== commercialRegister)
        || !number
        || seen.has(number)
      ) return false;
      seen.add(number);
      return true;
    });
  }, [submittedPracticeRequests, commercialRegister]);
  const availableLands = useMemo(
    () => prototypeState.assets.filter((land) => land.commercialRegister === commercialRegister),
    [prototypeState.assets, commercialRegister],
  );
  const [step, setStep] = useState(1);
  const [landId, setLandId] = useState(initialData?.landId ?? "");
  const [projectTemplateId, setProjectTemplateId] = useState(() => (
    initialData?.projectTemplateId
    || prototypeState.projects.find((project) => project.name === initialData?.projectName)?.id
    || ""
  ));
  const [projectType, setProjectType] = useState(initialData?.projectType ?? "");
  const initialPhaseCount = 1;
  const [totalPhases, setTotalPhases] = useState(initialPhaseCount);
  const [executionPhases, setExecutionPhases] = useState(() =>
    makeExecutionPhases(initialPhaseCount),
  );
  const [currentPhaseNumber, setCurrentPhaseNumber] = useState(initialData?.currentPhaseNumber ?? 1);
  const [phaseUnitsCount, setPhaseUnitsCount] = useState(initialData?.phaseUnitsCount ?? 0);
  const [bankName, setBankName] = useState(initialData?.bankName ?? "");
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [attachments, setAttachments] = useState<Record<string, AttachmentMetadata>>(initialData?.attachments ?? {});
  const [acceptedDeclaration, setAcceptedDeclaration] = useState(initialData?.acceptedDeclaration ?? false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [draftNotice, setDraftNotice] = useState("");
  const phaseNameInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const phaseStartDateRefs = useRef<Array<HTMLInputElement | null>>([]);

  const selectedLand = useMemo(() => availableLands.find((land) => land.id === landId), [availableLands, landId]);
  const availableProjects = useMemo(
    () => prototypeState.projects.filter((project) =>
      project.assetId === landId
      || (landId === initialData?.landId && project.id === initialData?.projectTemplateId),
    ),
    [prototypeState.projects, landId, initialData?.projectTemplateId],
  );
  const selectedProject = useMemo(
    () => availableProjects.find((project) => project.id === projectTemplateId),
    [availableProjects, projectTemplateId],
  );
  const projectTypeChoices = useMemo(
    () => [...new Set(prototypeState.projects.map((project) => project.projectType).filter(Boolean))],
    [prototypeState.projects],
  );
  const linkedDocs = useMemo(
    () => (selectedLand ? getLinkedProjectDocumentRecords(selectedLand, selectedProject) : []),
    [selectedLand, selectedProject],
  );
  const uploadOnlyDocs = useMemo(
    () => (selectedLand ? getRequiredProjectAttachments(selectedLand.tenureType) : []),
    [selectedLand],
  );
  const requiredDocs = useMemo(
    () => [
      ...linkedDocs.filter((document) => !document.record).map(({ key, label }) => ({ key, label })),
      ...uploadOnlyDocs,
    ],
    [linkedDocs, uploadOnlyDocs],
  );

  function selectLand(nextLandId: string) {
    const linkedProjects = prototypeState.projects.filter((project) => project.assetId === nextLandId);
    const project = linkedProjects.length === 1 ? linkedProjects[0] : undefined;
    setLandId(nextLandId);
    setProjectTemplateId(project?.id ?? "");
    setProjectType(project?.projectType ?? "");
    setTotalPhases(1);
    setExecutionPhases(makeExecutionPhases(1));
    setCurrentPhaseNumber(1);
    setPhaseUnitsCount(project?.phaseUnitsCount ?? 0);
    setBankName("");
    setAttachments({});
    setFieldErrors({});
    setFormError("");
    setDraftNotice("");
  }

  function handleAssetAdded(asset: CompanyAsset) {
    selectLand(asset.id);
    setShowAddAsset(false);
  }

  if (!submittedPracticeRequests.length) {
    return (
      <div className="att-workspace dev-wizard project-license-wizard" dir="rtl" data-testid="project-practice-gate">
        <section className="att-panel dev-gate-card">
          <div className="dev-gate-icon" aria-hidden="true"><AlertTriangle size={24} /></div>
          <h2>شرط مسبق لتقديم طلب ترخيص المشروع</h2>
          <p className="dev-gate-text">
            يجب تقديم طلب ترخيص ممارسة تطوير عقاري قبل تقديم طلب ترخيص المشروع.
          </p>
          <Link href="/services/practice/apply" className="ls-primary" style={{ textAlign: "center", textDecoration: "none" }} data-testid="link-go-to-practice-license">
            الانتقال إلى ترخيص الممارسة
          </Link>
        </section>
        <style>{`
          .dev-gate-card{text-align:center;gap:12px;padding:22px 16px !important;align-items:center}
          .dev-gate-icon{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:#fdf3dc;border:1px solid #e1c074;color:#9a7123}
          .dev-gate-card h2{margin:0;color:#0b2044;font-size:16px}
          .dev-gate-text{margin:0;color:#526176;font-size:12px;line-height:1.8}
        `}</style>
      </div>
    );
  }

  const activePractice = selectedPractice ?? submittedPracticeRequests[0]!;
  const pData = activePractice.practiceData!;
  const pCert = activePractice.issuedCertificate;

  function buildFormData(): ProjectLicenseFormData {
    const filteredAttachments: Record<string, AttachmentMetadata> = {};
    for (const req of requiredDocs) {
      if (attachments[req.key]?.attached) {
        filteredAttachments[req.key] = attachments[req.key];
      }
    }
    return {
      practiceRequestId: activePractice.id,
      companyName: pData.companyName,
      commercialRegister: pData.commercialRegister,
      developerNumber: pData.developerNumber,
      practiceLicenseNumber: pCert?.licenseNumber ?? "",
      practiceIssuedAt: pCert ? formatShortDate(pCert.issuedAt) : "",
      practiceExpiresAt: pCert ? formatShortDate(pCert.expiresAt) : "",
      delegate: pData.delegate,
      landId: selectedLand?.id ?? "",
      assetName: selectedLand?.assetName ?? "",
      surveyNumber: selectedLand?.surveyNumber ?? "",
      plotNumber: selectedLand?.plotNumber ?? "",
      governorate: selectedLand?.governorate ?? "",
      wilayat: selectedLand?.wilayat ?? "",
      areaSqm: selectedLand?.areaSqm ?? "",
      tenureType: selectedLand?.tenureType ?? "ملكية",
      projectTemplateId: selectedProject?.id ?? "",
      projectName: selectedProject?.name ?? "",
      projectType,
      totalPhases,
      currentPhaseNumber,
      phaseUnitsCount,
      bankName,
      executionPhases,
      linkedDocuments: linkedDocs.flatMap((document) => document.record ? [document.record] : []),
      attachments: filteredAttachments,
      acceptedDeclaration,
    };
  }

  function validateStep(targetStep: number): boolean {
    setFormError("");
    const errs: Record<string, string> = {};

    if (targetStep === 3) {
      if (!selectedLand) errs.landId = "اختر الأصل العقاري المسجل من القائمة.";
    } else if (targetStep === 4) {
      Object.assign(errs, getProjectSelectionErrors(projectTemplateId, bankName, availableProjects));
      if (!projectType.trim()) errs.projectType = "اختر نوع المشروع.";
      if (!Number.isInteger(totalPhases) || totalPhases < 1 || totalPhases > 100 || executionPhases.length !== totalPhases) {
        errs.totalPhases = "أضف مرحلة واحدة على الأقل، وبحد أقصى 100 مرحلة.";
      }
      if (!Number.isInteger(currentPhaseNumber) || currentPhaseNumber < 1 || currentPhaseNumber > totalPhases) {
        errs.currentPhaseNumber = "اختر مرحلة حالية ضمن عدد المراحل.";
      }
      if (!Number.isInteger(phaseUnitsCount) || phaseUnitsCount < 1) {
        errs.phaseUnitsCount = "أدخل عدد وحدات المرحلة التالية.";
      }
      const completionIndex = executionPhases.findIndex((phase) => isCompletionPhaseName(phase.phaseName));
      if (completionIndex !== executionPhases.length - 1) {
        errs.executionCompletion = "اكتب «إتمام البناء» في اسم المرحلة الأخيرة لإنهاء الجدول.";
      }
      if (completionIndex >= 0 && completionIndex < executionPhases.length - 1) {
        errs[`executionPhase_${completionIndex + 1}_name`] = "يجب أن تكون «إتمام البناء» آخر مرحلة.";
      }
      for (const phase of executionPhases) {
        const prefix = `executionPhase_${phase.phaseNumber}`;
        if (!phase.phaseName.trim()) errs[`${prefix}_name`] = "أدخل اسم المرحلة.";
        if (!phase.startDate) errs[`${prefix}_startDate`] = "أدخل موعد بدء المرحلة.";
        if (!phase.endDate) errs[`${prefix}_endDate`] = "أدخل موعد انتهاء المرحلة.";
        else if (phase.startDate && phase.endDate < phase.startDate) {
          errs[`${prefix}_endDate`] = "يجب أن يكون موعد الانتهاء بعد موعد البدء.";
        }
        if (phase.costOmr === "" || !Number.isFinite(Number(phase.costOmr)) || Number(phase.costOmr) < 0) {
          errs[`${prefix}_costOmr`] = "أدخل تكلفة صحيحة لا تقل عن صفر.";
        }
      }
    } else if (targetStep === 5) {
      for (const req of requiredDocs) {
        if (!attachments[req.key]?.attached) {
          errs[`doc_${req.key}`] = `يرجى إرفاق «${req.label}» بصيغة PDF.`;
        }
      }
    } else if (targetStep === 6) {
      if (!acceptedDeclaration) errs.acceptedDeclaration = "يرجى الإقرار بصحة البيانات والمرفقات قبل تقديم الطلب.";
    }
    if (targetStep === 1) {
      if (!commercialRegister) errs.commercialRegister = "اختر رقم السجل التجاري.";
      if (!developerNumber || !selectedPractice) errs.developerNumber = "اختر رقم المطور المرتبط بطلب ترخيص ممارسة مقدم.";
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setFormError("يرجى استكمال جميع المتطلبات الإلزامية قبل المتابعة.");
      return false;
    }
    return true;
  }

  function handleNext() {
    if (!validateStep(step)) return;
    setStep((prev) => Math.min(6, prev + 1));
  }

  function handleFileChange(requirementKey: string, label: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const error = isValidPdfFile(file);
    if (error) {
      setFieldErrors((prev) => ({ ...prev, [`doc_${requirementKey}`]: error }));
      return;
    }
    setAttachments((prev) => ({
      ...prev,
      [requirementKey]: {
        requirementKey,
        label,
        name: file.name,
        type: file.type || "application/pdf",
        size: file.size,
        attached: true,
      },
    }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`doc_${requirementKey}`];
      return next;
    });
    setFormError("");
    setDraftNotice("");
  }

  function handleRemoveFile(requirementKey: string) {
    setAttachments((prev) => {
      const next = { ...prev };
      delete next[requirementKey];
      return next;
    });
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`doc_${requirementKey}`];
      return next;
    });
  }

  function updateExecutionPhase(
    index: number,
    field: keyof Omit<ProjectExecutionPhase, "phaseNumber">,
    value: string,
  ) {
    const phaseNumber = index + 1;
    setExecutionPhases((previous) => previous.map((phase, phaseIndex) => (
      phaseIndex === index ? { ...phase, [field]: value } : phase
    )));
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next[`executionPhase_${phaseNumber}_${field === "phaseName" ? "name" : field}`];
      if (field === "phaseName") delete next.executionCompletion;
      return next;
    });
    setFormError("");
    setDraftNotice("");
  }

  function handleExecutionPhaseKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const phase = executionPhases[index];
    const name = phase?.phaseName.trim() ?? "";
    const errorKey = `executionPhase_${index + 1}_name`;
    if (!name) {
      setFieldErrors((previous) => ({ ...previous, [errorKey]: "اكتب اسم المرحلة قبل المتابعة." }));
      return;
    }
    if (isCompletionPhaseName(name)) {
      if (index !== executionPhases.length - 1) {
        setFieldErrors((previous) => ({ ...previous, [errorKey]: "يجب أن تكون «إتمام البناء» آخر مرحلة." }));
        return;
      }
      updateExecutionPhase(index, "phaseName", "إتمام البناء");
      window.requestAnimationFrame(() => phaseStartDateRefs.current[index]?.focus());
      return;
    }
    if (index < executionPhases.length - 1) {
      phaseNameInputRefs.current[index + 1]?.focus();
      return;
    }
    if (executionPhases.length >= 100) {
      setFieldErrors((previous) => ({ ...previous, executionCompletion: "وصلت إلى الحد الأقصى وهو 100 مرحلة." }));
      return;
    }
    const nextCount = executionPhases.length + 1;
    setExecutionPhases((previous) => [
      ...previous,
      { phaseNumber: nextCount, phaseName: "", startDate: "", endDate: "", costOmr: "" },
    ]);
    setTotalPhases(nextCount);
    setCurrentPhaseNumber((previous) => Math.min(Math.max(previous, 1), nextCount));
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next.executionCompletion;
      return next;
    });
    window.requestAnimationFrame(() => phaseNameInputRefs.current[index + 1]?.focus());
  }

  function handleDraftClick() {
    onSaveDraft(buildFormData());
    setDraftNotice("تم حفظ مسودة ترخيص المشروع محليًا. يمكنك استكمالها من «طلباتي».");
  }

  function handleSubmitClick() {
    if (!validateStep(3) || !validateStep(4) || !validateStep(5) || !validateStep(6)) return;
    onSubmit(buildFormData());
  }

  const attachedCount = requiredDocs.filter((d) => attachments[d.key]?.attached).length;

  return (
    <div className="att-workspace dev-wizard project-license-wizard" dir="rtl" data-testid="project-license-wizard">
      <header className="att-page-head">
        <h1>تقديم طلب ترخيص</h1>
        <div className="att-service-banner">
          <span className="att-service-banner-icon" aria-hidden="true"><FileText size={20} /></span>
          <div className="att-service-banner-copy">
            <strong>{service.title}</strong>
            <span>الرسوم: 200 ر.ع (تُدفع بعد الموافقة المبدئية)</span>
          </div>
        </div>
      </header>

      <ol className="att-stepper dev-stepper-6" aria-label="خطوات ترخيص مشروع تطوير عقاري">
        {stepLabels.map((label, index) => {
          const num = index + 1;
          const state = num < step ? "done" : num === step ? "current" : "upcoming";
          return (
            <li key={label} className={`att-step is-${state}`} aria-current={num === step ? "step" : undefined}>
              <span className="att-step-circle" aria-hidden="true">
                {state === "done" ? <Check size={11} strokeWidth={3} /> : num}
              </span>
              <span className="att-step-label">{label}</span>
            </li>
          );
        })}
      </ol>

      <section className="att-panel" aria-labelledby="project-step-heading">
        <div className="att-docs-head" style={{ marginTop: 0 }}>
          <div className="att-docs-title">
            <span className="att-progress-count">الخطوة {step} من 6</span>
            <h2 id="project-step-heading">{stepLabels[step - 1]}</h2>
          </div>
        </div>

        {step === 1 && (
          <div key="project-step-1" className="dev-form-stack" data-testid="project-company-picker">
            <div className="project-company-selects" data-testid="project-company-fields">
              <div className="project-company-select">
                <label className="ls-field-label" htmlFor="project-company-register-select">رقم السجل التجاري</label>
                <select
                  id="project-company-register-select"
                  className="ls-input"
                  value={commercialRegister}
                  onChange={(event) => {
                    setCommercialRegister(event.target.value);
                    setDeveloperNumber("");
                    setPracticeRequestId("");
                    setLandId("");
                    setProjectTemplateId("");
                    setBankName("");
                    setAttachments({});
                    setFieldErrors({});
                    setFormError("");
                  }}
                  data-testid="select-project-company-register"
                >
                  <option value="">اختر رقم السجل التجاري *</option>
                  {companyChoices.map((request) => (
                    <option key={request.id} value={request.practiceData!.commercialRegister}>
                      {request.practiceData!.commercialRegister}
                    </option>
                  ))}
                </select>
                {fieldErrors.commercialRegister && <p className="att-row-error" role="alert">{fieldErrors.commercialRegister}</p>}
              </div>
              <div className="project-company-select">
                <label className="ls-field-label" htmlFor="project-developer-number-select">رقم المطور</label>
                <select
                  id="project-developer-number-select"
                  className="ls-input"
                  value={developerNumber}
                  onChange={(event) => {
                    const nextDeveloperNumber = event.target.value;
                    const matchingPractice = submittedPracticeRequests.find((request) =>
                      (!commercialRegister || request.practiceData?.commercialRegister === commercialRegister)
                      && request.practiceData?.developerNumber === nextDeveloperNumber,
                    );
                    if (!commercialRegister && matchingPractice?.practiceData?.commercialRegister) {
                      setCommercialRegister(matchingPractice.practiceData.commercialRegister);
                    }
                    setDeveloperNumber(nextDeveloperNumber);
                    setPracticeRequestId(matchingPractice?.id ?? "");
                    setLandId("");
                    setProjectTemplateId("");
                    setBankName("");
                    setAttachments({});
                    setFieldErrors({});
                    setFormError("");
                  }}
                  data-testid="select-project-developer-number"
                >
                  <option value="">اختر رقم المطور *</option>
                  {developerChoices.map((request) => (
                    <option key={request.id} value={request.practiceData!.developerNumber}>
                      {request.practiceData!.developerNumber}
                    </option>
                  ))}
                </select>
                {fieldErrors.developerNumber && <p className="att-row-error" role="alert">{fieldErrors.developerNumber}</p>}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div key="project-step-2" className="dev-readonly-card" data-testid="project-delegate-readonly">
            <p className="dev-sim-note">بيانات المفوض بالتوقيع جُلبت تلقائيًا من ملف المؤسسة المحلي.</p>
            <div className="project-data-grid" data-testid="project-delegate-fields">
              <ProjectDataField label="الرقم المدني" direction="ltr" testId="project-delegate-civil-id">{pData.delegate.civilId}</ProjectDataField>
              <ProjectDataField label="الاسم" wide testId="project-delegate-name">{pData.delegate.fullNameAr}</ProjectDataField>
              <ProjectDataField label="تاريخ الميلاد" direction="ltr" testId="project-delegate-birth-date">{formatShortDate(pData.delegate.birthDate)}</ProjectDataField>
              <ProjectDataField label="تاريخ انتهاء البطاقة المدنية" direction="ltr" testId="project-delegate-civil-id-expiry">{formatShortDate(pData.delegate.civilIdExpiry)}</ProjectDataField>
            </div>
          </div>
        )}

        {step === 3 && (
          <div key="project-step-3" className="dev-form-stack">
            <div className="project-land-picker">
              <div className="project-company-select">
                <label className="ls-field-label" htmlFor="project-land-select">الأصل العقاري</label>
                <select
                  id="project-land-select"
                  className="ls-input"
                  value={landId}
                  onChange={(event) => selectLand(event.target.value)}
                  data-testid="select-project-land"
                >
                  <option value="">اختر الأصل العقاري *</option>
                  {availableLands.map((land) => (
                    <option key={land.id} value={land.id}>{land.assetName}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className="project-add-asset"
                onClick={() => setShowAddAsset(true)}
                data-testid="button-add-project-asset"
              >
                <Plus size={16} aria-hidden="true" />
                <span>إضافة أصل</span>
              </button>
              {!availableLands.length && (
                <div className="att-format-note project-land-empty" data-testid="notice-project-no-assets">
                  لا توجد أصول محفوظة للمؤسسة. أضف أصلًا جديدًا للمتابعة.
                </div>
              )}
              {fieldErrors.landId && <p className="att-row-error project-land-empty" role="alert">{fieldErrors.landId}</p>}
              {selectedLand && selectedProject && (
                <div className="dev-readonly-card project-land-preview" data-testid="project-auto-details">
                  <p className="dev-sim-note">تفاصيل المشروع المرتبط بالأصل</p>
                  <div className="project-data-grid">
                    <ProjectDataField label="اسم المشروع" wide testId="project-auto-name">{selectedProject.name}</ProjectDataField>
                    <ProjectDataField label="نوع المشروع" testId="project-auto-type">{selectedProject.projectType}</ProjectDataField>
                    <ProjectDataField label="عدد المراحل" testId="project-auto-phases">{selectedProject.totalPhases}</ProjectDataField>
                    <ProjectDataField label="المرحلة الحالية" testId="project-auto-current-phase">{selectedProject.currentPhaseNumber}</ProjectDataField>
                    <ProjectDataField label="وحدات المرحلة" wide testId="project-auto-phase-units">{selectedProject.phaseUnitsCount}</ProjectDataField>
                  </div>
                </div>
              )}
              {selectedLand && availableProjects.length > 1 && (
                <div className="att-format-note project-land-empty" data-testid="notice-project-select-project">
                  يرتبط بهذا الأصل أكثر من مشروع؛ اختر المشروع المطلوب في الخطوة التالية.
                </div>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div key="project-step-4" className="dev-form-stack">
            <div className="project-details-grid" data-testid="project-template-fields">
              <div className="project-company-select">
                <label className="ls-field-label" htmlFor="project-template-select">اسم المشروع</label>
                <select
                  id="project-template-select"
                  className="ls-input"
                  value={projectTemplateId}
                  onChange={(event) => {
                    const project = availableProjects.find((item) => item.id === event.target.value);
                    setProjectTemplateId(event.target.value);
                    setProjectType(project?.projectType ?? "");
                    setTotalPhases(1);
                    setExecutionPhases(makeExecutionPhases(1));
                    setCurrentPhaseNumber(1);
                    setPhaseUnitsCount(project?.phaseUnitsCount ?? 0);
                    setAttachments({});
                    setFieldErrors({});
                    setFormError("");
                    setDraftNotice("");
                  }}
                  data-testid="select-project-template"
                >
                  <option value="">اختر اسم المشروع *</option>
                  {availableProjects.map((project) => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
                {fieldErrors.projectTemplateId && <p className="att-row-error" role="alert">{fieldErrors.projectTemplateId}</p>}
                {landId && !availableProjects.length && (
                  <div className="att-format-note" data-testid="notice-project-no-registered-project">
                    لا توجد مشاريع مرتبطة بهذا الأصل. <Link href="/projects">أضف المشروع من قسم المشاريع</Link> ثم عد إلى الطلب.
                  </div>
                )}
              </div>

              <div className="project-company-select">
                <span className="ls-field-label">عدد مراحل خطة التنفيذ</span>
                <strong className="project-phase-count" data-testid="text-project-total-phases">{totalPhases}</strong>
              </div>

              <div className="project-company-select">
                <label className="ls-field-label" htmlFor="project-current-phase">رقم المرحلة الحالية</label>
                <select
                  id="project-current-phase"
                  className="ls-input"
                  value={currentPhaseNumber || ""}
                  disabled={!totalPhases}
                  onChange={(event) => {
                    setCurrentPhaseNumber(Number(event.target.value) || 0);
                    setFieldErrors((previous) => ({ ...previous, currentPhaseNumber: "" }));
                  }}
                  data-testid="select-project-current-phase"
                >
                  <option value="">اختر المرحلة الحالية *</option>
                  {Array.from({ length: Math.min(totalPhases, 100) }, (_, index) => index + 1).map((phase) => (
                    <option key={phase} value={phase}>{phase}</option>
                  ))}
                </select>
                {fieldErrors.currentPhaseNumber && <p className="att-row-error" role="alert">{fieldErrors.currentPhaseNumber}</p>}
              </div>

              <div className="project-company-select">
                <label className="ls-field-label" htmlFor="project-phase-units">عدد الوحدات العقارية في المرحلة التالية</label>
                <input
                  id="project-phase-units"
                  className="ls-input"
                  type="number"
                  min={1}
                  step={1}
                  value={phaseUnitsCount || ""}
                  placeholder="عدد الوحدات العقارية في المرحلة التالية *"
                  onChange={(event) => {
                    setPhaseUnitsCount(Number(event.target.value) || 0);
                    setFieldErrors((previous) => ({ ...previous, phaseUnitsCount: "" }));
                  }}
                  data-testid="input-project-phase-units"
                />
                {fieldErrors.phaseUnitsCount && <p className="att-row-error" role="alert">{fieldErrors.phaseUnitsCount}</p>}
              </div>

              <div className="project-company-select">
                <label className="ls-field-label" htmlFor="project-type-select">نوع المشروع</label>
                <select
                  id="project-type-select"
                  className="ls-input"
                  value={projectType}
                  onChange={(event) => {
                    setProjectType(event.target.value);
                    setFieldErrors((previous) => ({ ...previous, projectType: "" }));
                  }}
                  data-testid="select-project-type"
                >
                  <option value="">اختر نوع المشروع *</option>
                  {projectTypeChoices.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
                {fieldErrors.projectType && <p className="att-row-error" role="alert">{fieldErrors.projectType}</p>}
              </div>

              <div className="project-company-select">
                <label className="ls-field-label" htmlFor="project-bank-select">اسم البنك</label>
                <select
                  id="project-bank-select"
                  className="ls-input"
                  value={bankName}
                  onChange={(event) => {
                    setBankName(event.target.value);
                    setFieldErrors((previous) => ({ ...previous, bankName: "" }));
                    setFormError("");
                    setDraftNotice("");
                  }}
                  data-testid="select-project-bank"
                >
                  <option value="">اختر اسم البنك *</option>
                  {demoOmanBanks.map((bank) => <option key={bank} value={bank}>{bank}</option>)}
                </select>
                {fieldErrors.bankName && <p className="att-row-error" role="alert">{fieldErrors.bankName}</p>}
              </div>
            </div>

            <section className="project-execution-plan" data-testid="project-execution-plan">
              <div className="project-execution-plan-head">
                <h3>خطة تنفيذ المشروع</h3>
                <p>ابدأ بصف واحد. اكتب اسم المرحلة واضغط Enter لإضافة صف؛ عند كتابة «إتمام البناء» يتوقف الجدول. أدخل موعد وتكلفة كل مرحلة.</p>
                {fieldErrors.totalPhases && <p className="att-row-error" role="alert">{fieldErrors.totalPhases}</p>}
              </div>
              <div className="project-execution-table-wrap">
                <table className="project-execution-table">
                  <thead>
                    <tr>
                      <th scope="col">المرحلة</th>
                      <th scope="col">تاريخ البدء</th>
                      <th scope="col">تاريخ الانتهاء</th>
                      <th scope="col">التكلفة (ر.ع)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {executionPhases.map((phase, index) => {
                      const errorPrefix = `executionPhase_${phase.phaseNumber}`;
                      return (
                        <tr key={phase.phaseNumber} data-testid={`project-execution-phase-${phase.phaseNumber}`}>
                          <th scope="row">
                            <input
                              ref={(element) => { phaseNameInputRefs.current[index] = element; }}
                              className="ls-input"
                              type="text"
                              value={phase.phaseName}
                              placeholder={`المرحلة ${phase.phaseNumber}`}
                              readOnly={isCompletionPhaseName(phase.phaseName)}
                              onChange={(event) => updateExecutionPhase(index, "phaseName", event.target.value)}
                              onKeyDown={(event) => handleExecutionPhaseKeyDown(event, index)}
                              aria-label={`اسم المرحلة ${phase.phaseNumber}`}
                              data-testid={`input-project-phase-name-${phase.phaseNumber}`}
                            />
                            {fieldErrors[`${errorPrefix}_name`] && <p className="att-row-error" role="alert">{fieldErrors[`${errorPrefix}_name`]}</p>}
                          </th>
                          <td>
                            <input
                              ref={(element) => { phaseStartDateRefs.current[index] = element; }}
                              className="ls-input"
                              type="date"
                              value={phase.startDate}
                              onChange={(event) => updateExecutionPhase(index, "startDate", event.target.value)}
                              onKeyDown={(event) => handleExecutionPhaseKeyDown(event, index)}
                              aria-label={`تاريخ بدء المرحلة ${phase.phaseNumber}`}
                              data-testid={`input-project-phase-start-${phase.phaseNumber}`}
                            />
                            {fieldErrors[`${errorPrefix}_startDate`] && <p className="att-row-error" role="alert">{fieldErrors[`${errorPrefix}_startDate`]}</p>}
                          </td>
                          <td>
                            <input
                              className="ls-input"
                              type="date"
                              value={phase.endDate}
                              onChange={(event) => updateExecutionPhase(index, "endDate", event.target.value)}
                              onKeyDown={(event) => handleExecutionPhaseKeyDown(event, index)}
                              aria-label={`تاريخ انتهاء المرحلة ${phase.phaseNumber}`}
                              data-testid={`input-project-phase-end-${phase.phaseNumber}`}
                            />
                            {fieldErrors[`${errorPrefix}_endDate`] && <p className="att-row-error" role="alert">{fieldErrors[`${errorPrefix}_endDate`]}</p>}
                          </td>
                          <td>
                            <input
                              className="ls-input"
                              type="number"
                              min={0}
                              step="0.001"
                              inputMode="decimal"
                              value={phase.costOmr}
                              onChange={(event) => updateExecutionPhase(index, "costOmr", event.target.value)}
                              onKeyDown={(event) => handleExecutionPhaseKeyDown(event, index)}
                              aria-label={`تكلفة المرحلة ${phase.phaseNumber} بالريال العماني`}
                              data-testid={`input-project-phase-cost-${phase.phaseNumber}`}
                            />
                            {fieldErrors[`${errorPrefix}_costOmr`] && <p className="att-row-error" role="alert">{fieldErrors[`${errorPrefix}_costOmr`]}</p>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {fieldErrors.executionCompletion && <p className="att-row-error" role="alert" data-testid="error-project-execution-completion">{fieldErrors.executionCompletion}</p>}

            </section>
          </div>
        )}

        {step === 5 && selectedLand && (
          <div className="dev-form-stack">
            <div className="att-format-note">
              أرفق المستندات المطلوبة أدناه بصيغة PDF فقط.
            </div>

            <section className="dev-readonly-card" aria-label="المستندات المرتبطة بالأصل أو المشروع" data-testid="project-linked-attachments">
              <div className="project-linked-section-head">
                <div>
                  <p className="dev-sim-note">المستندات المرتبطة بالأصل أو المشروع</p>
                  <small>تظهر هنا المستندات المسجلة للأصل والمشروع المحددين.</small>
                </div>
              </div>
              <div className="project-linked-records">
                {linkedDocs.map((doc) => (
                  <article key={doc.key} className={`project-linked-record${doc.record ? " is-fetched" : " is-missing"}`} data-testid={`project-linked-attachment-${doc.key}`}>
                    <div className="project-linked-record-head">
                      <div>
                        <span>{doc.label}</span>
                        <small>{doc.scope === "project" ? "مرتبط بملف المشروع" : "مرتبط بالأصل"}</small>
                      </div>
                      <strong>{doc.record ? <><BadgeCheck size={12} aria-hidden="true" /> {doc.record.status}</> : "غير متاح"}</strong>
                    </div>
                    {doc.record ? (
                      <dl className="project-linked-details">
                        <div><dt>الجهة</dt><dd>{doc.record.authority}</dd></div>
                        <div><dt>رقم المرجع</dt><dd dir="ltr">{doc.record.referenceNumber}</dd></div>
                        <div><dt>تاريخ الإصدار</dt><dd dir="ltr">{doc.record.issuedAt}</dd></div>
                        {doc.record.expiresAt && <div><dt>تاريخ الانتهاء</dt><dd dir="ltr">{doc.record.expiresAt}</dd></div>}
                      </dl>
                    ) : (
                      <p className="project-linked-missing">لم تُرجع الجهة المختصة بيانات لهذا المستند؛ يرجى إرفاقه أدناه.</p>
                    )}
                  </article>
                ))}
              </div>
            </section>

            <div className="att-list" role="list">
              {requiredDocs.map((doc) => {
                const meta = attachments[doc.key];
                const err = fieldErrors[`doc_${doc.key}`];
                return (
                  <div key={doc.key} className={`att-row${meta?.attached ? " is-ready" : ""}${err ? " is-error" : ""}`} role="listitem">
                    <span className="att-row-icon" aria-hidden="true"><FileText size={18} /></span>
                    <div className="att-row-body">
                      <div className="att-row-title">
                        <span>{doc.label}</span>
                        <span className="att-req-star" aria-label="إلزامي">*</span>
                      </div>
                      {meta?.attached && <div className="att-row-meta" dir="ltr">{meta.name} ({formatSize(meta.size)})</div>}
                      {err && <div className="att-row-error" role="alert">{err}</div>}
                    </div>
                    <input
                      id={`project-file-${doc.key}`}
                      type="file"
                      accept=".pdf,application/pdf"
                      hidden
                      onChange={(e) => handleFileChange(doc.key, doc.label, e)}
                      data-testid={`input-project-file-${doc.key}`}
                    />
                    <div className="att-row-actions">
                      {meta?.attached ? (
                        <div className="dev-file-btns">
                          <button type="button" className="att-upload-btn" onClick={() => document.getElementById(`project-file-${doc.key}`)?.click()}>
                            استبدال
                          </button>
                          <button type="button" className="dev-remove-btn" aria-label={`حذف ${doc.label}`} onClick={() => handleRemoveFile(doc.key)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="att-upload-btn"
                          onClick={() => document.getElementById(`project-file-${doc.key}`)?.click()}
                          data-testid={`button-upload-project-${doc.key}`}
                        >
                          <Upload size={13} aria-hidden="true" />
                          <span>إرفاق PDF</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 6 && selectedLand && (
          <div className="dev-review-stack" data-testid="section-project-review">
            <div className="dev-review-block">
              <div className="dev-review-head"><strong>بيانات المؤسسة</strong><button type="button" onClick={() => setStep(1)}>عرض</button></div>
              <div className="project-data-grid">
                <ProjectDataField label="اسم المؤسسة" wide testId="project-review-company-name">{pData.companyName}</ProjectDataField>
                <ProjectDataField label="رقم السجل التجاري" direction="ltr" testId="project-review-company-register">{pData.commercialRegister}</ProjectDataField>
                <ProjectDataField label="رقم المطور التجريبي" direction="ltr" testId="project-review-developer-number">{pData.developerNumber}</ProjectDataField>
                {pCert ? (
                  <>
                    <ProjectDataField label="رقم ترخيص ممارسة التطوير العقاري" direction="ltr" wide testId="project-review-practice-license">{pCert.licenseNumber}</ProjectDataField>
                    <ProjectDataField label="تاريخ إصدار الترخيص" direction="ltr" testId="project-review-license-issued">{formatShortDate(pCert.issuedAt)}</ProjectDataField>
                    <ProjectDataField label="تاريخ انتهاء الترخيص" direction="ltr" testId="project-review-license-expires">{formatShortDate(pCert.expiresAt)}</ProjectDataField>
                  </>
                ) : (
                  <>
                    <ProjectDataField label="رقم طلب ترخيص الممارسة" direction="ltr" wide testId="project-review-practice-request">{activePractice.requestNumber}</ProjectDataField>
                    <ProjectDataField label="حالة طلب الممارسة" testId="project-review-practice-status">{activePractice.status}</ProjectDataField>
                  </>
                )}
              </div>
            </div>

            <div className="dev-review-block">
              <div className="dev-review-head"><strong>بيانات المفوض</strong><button type="button" onClick={() => setStep(2)}>عرض</button></div>
              <div className="project-data-grid">
                <ProjectDataField label="الرقم المدني" direction="ltr" testId="project-review-delegate-civil-id">{pData.delegate.civilId}</ProjectDataField>
                <ProjectDataField label="الاسم" wide testId="project-review-delegate-name">{pData.delegate.fullNameAr}</ProjectDataField>
                <ProjectDataField label="تاريخ الميلاد" direction="ltr" testId="project-review-delegate-birth-date">{formatShortDate(pData.delegate.birthDate)}</ProjectDataField>
                <ProjectDataField label="تاريخ انتهاء البطاقة المدنية" direction="ltr" testId="project-review-delegate-card-expires">{formatShortDate(pData.delegate.civilIdExpiry)}</ProjectDataField>
              </div>
            </div>

            <div className="dev-review-block">
              <div className="dev-review-head"><strong>تفاصيل الأصل</strong><button type="button" onClick={() => setStep(3)}>تعديل</button></div>
              <div className="project-data-grid">
                <ProjectDataField label="اسم الأصل" wide testId="project-review-land-name">{selectedLand.assetName}</ProjectDataField>
                <ProjectDataField label="رقم الرسم المساحي" direction="ltr" testId="project-review-survey-number">{selectedLand.surveyNumber}</ProjectDataField>
                <ProjectDataField label="رقم القطعة" direction="ltr" testId="project-review-plot-number">{selectedLand.plotNumber}</ProjectDataField>
                <ProjectDataField label="المحافظة" testId="project-review-governorate">{selectedLand.governorate}</ProjectDataField>
                <ProjectDataField label="الولاية" testId="project-review-wilayat">{selectedLand.wilayat}</ProjectDataField>
                <ProjectDataField label="مساحة الأصل" testId="project-review-land-area">{selectedLand.areaSqm}</ProjectDataField>
                <ProjectDataField label="نوع حيازة الأصل" wide testId="project-review-tenure">{selectedLand.tenureType}</ProjectDataField>
              </div>
            </div>

            <div className="dev-review-block">
              <div className="dev-review-head"><strong>تفاصيل المشروع</strong><button type="button" onClick={() => setStep(4)}>تعديل</button></div>
              <div className="project-data-grid">
                <ProjectDataField label="اسم المشروع" wide testId="project-review-project-name">{selectedProject?.name ?? "—"}</ProjectDataField>
                <ProjectDataField label="نوع المشروع" wide testId="project-review-project-type">{projectType || "—"}</ProjectDataField>
                <ProjectDataField label="عدد مراحل المشروع" testId="project-review-total-phases">{totalPhases || "—"}</ProjectDataField>
                <ProjectDataField label="رقم المرحلة الحالية" testId="project-review-current-phase">{currentPhaseNumber || "—"}</ProjectDataField>
                <ProjectDataField label="عدد الوحدات العقارية في المرحلة التالية" wide testId="project-review-next-phase-units">{phaseUnitsCount || "—"}</ProjectDataField>
                <ProjectDataField label="اسم البنك المختار لفتح حساب الضمان" wide testId="project-review-bank-name">{bankName}</ProjectDataField>
              </div>
            </div>

            <div className="dev-review-block" data-testid="project-review-execution-plan">
              <div className="dev-review-head"><strong>خطة تنفيذ المشروع</strong><button type="button" onClick={() => setStep(4)}>تعديل</button></div>
              <div className="project-execution-table-wrap">
                <table className="project-execution-table project-execution-table--review">
                  <thead>
                    <tr>
                      <th scope="col">المرحلة</th>
                      <th scope="col">تاريخ البدء</th>
                      <th scope="col">تاريخ الانتهاء</th>
                      <th scope="col">التكلفة (ر.ع)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {executionPhases.map((phase) => (
                      <tr key={phase.phaseNumber}>
                        <th scope="row">{phase.phaseName || `المرحلة ${phase.phaseNumber}`}</th>
                        <td>{phase.startDate || "—"}</td>
                        <td>{phase.endDate || "—"}</td>
                        <td>{phase.costOmr ? `${phase.costOmr} ر.ع` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="dev-review-block">
              <div className="dev-review-head"><strong>المرفقات</strong><button type="button" onClick={() => setStep(5)}>تعديل</button></div>
              <div className="project-data-grid">
                {linkedDocs.map((doc) => (
                  <ProjectDataField
                    key={doc.key}
                    label={doc.label}
                    wide
                    testId={`project-review-linked-attachment-${doc.key}`}
                    >
                    {doc.record
                      ? `${doc.record.authority} · ${doc.record.referenceNumber} · ${doc.record.status}`
                      : attachments[doc.key]?.name ?? "غير متاح — بانتظار الإرفاق"}
                  </ProjectDataField>
                ))}
                {uploadOnlyDocs.map((doc) => (
                  <ProjectDataField
                    key={doc.key}
                    label={doc.label}
                    direction="auto"
                    testId={`project-review-attachment-${doc.key}`}
                  >
                    {attachments[doc.key]?.name ?? "—"}
                  </ProjectDataField>
                ))}
              </div>
            </div>

            <div className="dev-review-block" data-testid="project-review-fees">
              <div className="dev-review-head"><strong>الرسوم</strong></div>
              <div className="project-data-grid">
                <ProjectDataField label="رسوم ترخيص المشروع" testId="project-review-fee-amount">200 ر.ع</ProjectDataField>
                <ProjectDataField label="حالة الدفع" wide testId="project-review-payment-status">تُدفع بعد الموافقة المبدئية</ProjectDataField>
              </div>
            </div>

            <label className="att-consent">
              <input
                type="checkbox"
                checked={acceptedDeclaration}
                onChange={(e) => { setAcceptedDeclaration(e.target.checked); setFieldErrors((p) => ({ ...p, acceptedDeclaration: "" })); setFormError(""); }}
                data-testid="checkbox-project-declaration"
              />
              <span>أقر بصحة البيانات والمستندات المرفقة والموافقة على إجراءات المحاكاة.</span>
            </label>
            {fieldErrors.acceptedDeclaration && <p className="att-row-error" role="alert">{fieldErrors.acceptedDeclaration}</p>}
          </div>
        )}

        {draftNotice && <div className="ls-draft" role="status" data-testid="status-project-draft-saved">{draftNotice}</div>}
        {formError && <p className="att-row-error" role="alert">{formError}</p>}

        {showAddAsset && (
          <div className="th-sheet-backdrop project-asset-backdrop" role="presentation" onClick={() => setShowAddAsset(false)}>
            <div
              className="th-sheet project-asset-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-asset-sheet-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="th-sheet-head">
                <strong id="project-asset-sheet-title">إضافة أصل جديد</strong>
                <button type="button" className="project-asset-close" aria-label="إغلاق نافذة إضافة الأصل" onClick={() => setShowAddAsset(false)}><X size={15} /></button>
              </div>
              <div className="project-asset-sheet-content">
                <AccountAssetsManager
                  assets={availableLands}
                  commercialRegister={commercialRegister}
                  onAddAsset={addCompanyAsset}
                  mode="form"
                  onAdded={handleAssetAdded}
                />
              </div>
            </div>
          </div>
        )}

        <div className={`att-footer-actions dev-static-footer${step === 1 ? " is-single-action" : ""}`}>
          {step > 1 && step < 6 && (
            <button type="button" className="att-btn-draft" onClick={() => { setFormError(""); setStep((s) => s - 1); }}>
              <ChevronRight size={15} aria-hidden="true" />
              <span>السابق</span>
            </button>
          )}
          {step < 6 ? (
            <button type="button" className="att-btn-review" onClick={handleNext} data-testid={`button-project-next-${step}`}>
              <span>{step === 5 ? "مراجعة الطلب" : "التالي"}</span>
              <ChevronLeft size={15} aria-hidden="true" />
            </button>
          ) : (
            <>
              <button type="button" className="att-btn-draft" onClick={handleDraftClick} data-testid="button-project-save-draft">
                <Save size={15} aria-hidden="true" />
                <span>حفظ كمسودة</span>
              </button>
              <button type="button" className="att-btn-review" onClick={handleSubmitClick} data-testid="button-project-submit">
                <span>تقديم الطلب</span>
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </section>

      <style>{`
        .dev-wizard.att-workspace{gap:8px;padding-bottom:20px}
        .dev-stepper-6{grid-template-columns:repeat(6,minmax(0,1fr));gap:1px;margin:0}
        .dev-stepper-6::before{right:8%;left:8%}
        .dev-wizard .att-step-circle{width:22px;height:22px;font-size:10px}
        .dev-wizard .att-step-label{max-width:54px;font-size:8px;line-height:1.2}
        .dev-wizard .dev-static-footer{position:static;inset:auto;z-index:auto;margin-inline:0;margin-bottom:0;padding:10px 0 0;box-shadow:none}
        .dev-wizard .dev-static-footer.is-single-action{grid-template-columns:1fr}
        .dev-readonly-card{padding:11px;border:1px solid #e6dbc4;border-radius:12px;background:#faf5eb}
        .dev-sim-note{margin:0 0 9px;color:#826733;font-size:10px;font-weight:600}
        .project-company-selects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .project-land-picker{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:8px}
        .project-add-asset{display:flex;align-items:center;justify-content:center;gap:5px;min-height:42px;padding:0 10px;border:1px solid #b49a5d;border-radius:10px;background:#fffaf0;color:#725b25;font:inherit;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap}
        .project-land-empty{grid-column:1/-1}
        .project-land-preview{grid-column:1/-1}
        .project-asset-backdrop{z-index:1000;align-items:center;padding:12px}
        .project-asset-sheet{display:flex;flex-direction:column;width:90%;max-width:370px;max-height:calc(100% - 24px);overflow:visible;padding:9px}
        .project-asset-sheet .th-sheet-head{flex:0 0 auto;z-index:3;margin:-9px -9px 4px;padding:4px 9px 6px;background:#fffdf8;border-bottom:1px solid #eee6d5}
        .project-asset-sheet .project-asset-close{width:30px;height:30px;flex:0 0 30px;border-color:#c5a462;background:#faf2e2}
        .project-asset-sheet-content{min-height:0;overflow:visible;padding-top:4px}
        .project-asset-sheet .asset-manager{padding:0}
        .project-asset-sheet .am-form-panel{gap:5px;padding:8px}
        .project-asset-sheet .am-section-title{gap:5px;padding-inline-end:0}
        .project-asset-sheet .am-section-icon{width:26px;height:26px}
        .project-asset-sheet .am-section-title p{font-size:10px;line-height:1.3}
        .project-asset-sheet .am-section-title h3{display:none}
        .project-asset-sheet .am-note{gap:5px;padding:5px 7px;font-size:9px;line-height:1.3}
        .project-asset-sheet .am-fields{gap:4px 6px}
        .project-asset-sheet .am-field{gap:2px}
        .project-asset-sheet .am-field > span:first-child{font-size:9px}
        .project-asset-sheet .am-field input,
        .project-asset-sheet .am-field select,
        .project-asset-sheet .am-input-icon{min-height:33px;font-size:10px}
        .project-asset-sheet .am-field input,
        .project-asset-sheet .am-field select{padding-inline:8px}
        .project-asset-sheet .am-input-icon{gap:4px;padding-inline:7px}
        .project-asset-sheet .am-input-icon input{min-height:31px}
        .project-asset-sheet .am-actions{gap:6px;margin-top:14px;padding-top:0}
        .project-asset-sheet .am-actions button{min-height:34px;padding:5px 7px;font-size:10px}
        .project-asset-sheet .am-actions svg{width:14px;height:14px}
        .project-details-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .project-company-select{display:grid;align-content:start;gap:6px;min-width:0}
        .project-license-wizard .project-details-grid{gap:7px}
        .project-license-wizard .project-details-grid .project-company-select{gap:4px}
        .project-license-wizard .project-details-grid .ls-field-label{font-size:10px;line-height:1.3}
        .project-license-wizard .project-details-grid .ls-input{min-height:36px;padding:6px 8px;font-size:10.5px}
        .dev-form-stack{display:grid;gap:10px}
        @media(max-width:360px){.project-company-selects,.project-details-grid{grid-template-columns:1fr}.project-land-picker{grid-template-columns:minmax(0,1fr) auto}.project-add-asset{padding:0 7px;font-size:10px}}
        .dev-file-btns{display:flex;align-items:center;gap:5px}
        .dev-remove-btn{display:grid;place-items:center;width:30px;height:30px;border:1px solid #e6c9c4;border-radius:8px;background:#fff6f5;color:#a0443c;cursor:pointer}
        .dev-review-stack{display:grid;gap:10px}
        .dev-review-block{padding:10px;border:1px solid #e8decb;border-radius:12px;background:#fffdf8}
        .dev-review-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;color:#132a46}
        .dev-review-head button{border:0;background:transparent;color:#866b37;font:inherit;font-size:10px;text-decoration:underline;cursor:pointer}
        .dev-fee-box{display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;background:#f7f1e5;color:#233952;font-size:12px}
        .dev-fee-box strong{color:#0b2044;font-size:14px}
      `}</style>
    </div>
  );
}
