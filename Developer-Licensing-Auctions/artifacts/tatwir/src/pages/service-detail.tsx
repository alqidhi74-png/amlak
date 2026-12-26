import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link, Redirect, useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Plus, AlertTriangle } from "lucide-react";
import {
  useListServices, getListServicesQueryKey, useListApplications, useSubmitApplication, useRequestDocumentUpload, useCompleteDocumentUpload,
  getListApplicationsQueryKey, getGetApplicationQueryKey, type LicenseService, type Company, type DocumentInputContentType,
} from "@workspace/api-client-react";
import { Screen, BackLine, ErrorBox, Skeletons, SealIcon } from "@/components/shell";
import { ServiceFeeCheckout } from "@/components/service-fee-checkout";
import { ServiceAttachmentsWorkspace, type AttachmentRowSlot } from "@/components/service-attachments-workspace";
import { AdvertisingPermitWizard } from "@/components/advertising-permit-wizard";
import { LocalDisplayWizard } from "@/components/local-display-wizard";
import { PracticeLicenseWizard } from "@/components/practice-license-wizard";
import { ProjectLicenseWizard } from "@/components/project-license-wizard";
import {
  getPrototypeRequestById,
  savePracticeDraft,
  saveProjectDraft,
  submitPracticeLicenseRequest,
  submitProjectLicenseRequest,
  useDeveloperPrototypeState,
} from "@/lib/developer-prototype-store";
import type { AdvertisingPermitApplicationDetails } from "@/lib/advertising-permit-data";
import {
  getAuthorizedLocalDisplayProjects,
  getLocalDisplayCompanyRegisterByName,
  type LocalDisplayApplicationDetails,
} from "@/lib/local-display-data";
import { useAuthSession } from "@/lib/auth";
import {
  addPrototypeApplication,
  clearApplicationDraft,
  getApplicationDraft,
  saveApplicationDraft,
  updatePrototypeApplication,
  usePrototypeSession,
} from "@/lib/prototype-session";
import { CompanyGate, errorText, formatFeeBaisa, formatSize, formatDate, useSubscription } from "@/lib/tatwir";
import { getVisitorLicenseService, visitorLicenseServices } from "@/components/visitor-license-catalog";
import {
  getUnsubmittedPreviousServices,
  getPrototypeRequestSubmissionEvidence,
  type ServiceSubmissionEvidence,
} from "@/lib/service-prerequisites";
import { ServicePrerequisiteGate } from "@/components/service-prerequisite-gate";

function serviceCatalogHref(id: string) {
  const service = visitorLicenseServices.find((item) => item.id === id);
  if (!service) return "/services";
  return `/services?kind=${service.kind === "تصريح" ? "permit" : "license"}`;
}

function getPrototypeLicenseService(id: string): LicenseService | undefined {
  const service = getVisitorLicenseService(id);
  if (!service) return undefined;
  const publishedFeeOmr = Number(service.fee.replace(/[^\d.]/g, "")) || 0;
  return {
    id: service.id,
    title: service.title,
    kind: service.kind,
    description: service.description,
    eligibility: service.eligibility ?? "تخضع الأهلية لمتطلبات الخدمة.",
    requirements: service.requirements ?? [],
    terms: service.conditions ?? [],
    platformTerms: "بيانات وتجربة محاكاة داخلية ولا تمثل ربطًا حكوميًا مباشرًا.",
    source: "prototype-service-catalog",
    termsVersion: "prototype-2026-12",
    feeAmountBaisa: publishedFeeOmr * 1000,
    processingDuration: service.processingDuration,
  };
}

export default function ServiceDetail() {
  const { id } = useParams<{ id: string }>();
  return <Redirect to={serviceCatalogHref(id ?? "")} />;
}

export function ServiceApplicationPage() {
  const { id } = useParams<{ id: string }>();
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  if (!session.data?.user && prototypeSession) {
    return (
      <Screen tabs back={serviceCatalogHref(id ?? "")} scrollKey={`${id}-apply`} compactApplicationHeader={id === "advertising"}>
        <PrototypeApplicationBody id={id ?? ""} companyName={prototypeSession.organizationName || prototypeSession.companyDisplayName} />
      </Screen>
    );
  }
  return (
    <Screen tabs back={serviceCatalogHref(id ?? "")} scrollKey={`${id}-apply`} compactApplicationHeader={id === "advertising"}>
      <CompanyGate>{(company) => <ApplicationBody id={id ?? ""} company={company} />}</CompanyGate>
    </Screen>
  );
}

function PrototypeApplicationBody({ id, companyName }: { id: string; companyName: string }) {
  const [, setLocation] = useLocation();
  const prototypeSession = usePrototypeSession();
  const developerState = useDeveloperPrototypeState();
  const service = getPrototypeLicenseService(id);
  const saved = getApplicationDraft(id);
  const [project, setProject] = useState(saved?.project ?? "");
  const [accepted, setAccepted] = useState(saved?.accepted ?? false);
  const [files, setFiles] = useState<Record<string, File>>(saved?.files ?? {});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [draftMsg, setDraftMsg] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const pendingApplicationId = useRef<string | null>(null);
  const searchParams = new URLSearchParams(window.location.search);
  const requestedPaymentId = searchParams.get("applicationId");
  const requestedDraftId = searchParams.get("draftId") ?? undefined;
  const sourceProjectRequestId = searchParams.get("sourceProjectRequestId");
  const approvedEscrowProjectRequest = sourceProjectRequestId
    ? developerState.requests.find((request) =>
        request.id === sourceProjectRequestId
        && request.serviceId === "project"
        && request.status === "تمت الموافقة"
        && Boolean(request.issuedCertificate)
        && Boolean(request.escrowData),
      )
    : undefined;
  const activeDraftIdRef = useRef<string | undefined>(requestedDraftId);

  if (!service) return <ErrorBox message="هذه الخدمة غير موجودة." />;

  const currentRequestToResume = prototypeSession?.applications.some((application) =>
    application.id === requestedPaymentId
    && application.serviceId === service.id
    && (
      application.paymentStatus === "pending"
      || application.status.includes("مطلوب استكمال البيانات")
      || application.status.includes("معاد للتعديل")
    ),
  ) ?? false;
  const submissionEvidence: ServiceSubmissionEvidence[] = [
    ...developerState.requests.flatMap(getPrototypeRequestSubmissionEvidence),
    ...(prototypeSession?.applications ?? []).map((application) => ({
      serviceId: application.serviceId,
      submitted: true,
      status: application.status,
      requestHref: "/licenses",
    })),
  ];
  const prerequisites = getUnsubmittedPreviousServices(service.id, submissionEvidence);
  if (prerequisites.length && !currentRequestToResume) {
    const unknownService = prerequisites.find((prerequisite) => !getVisitorLicenseService(prerequisite.serviceId));
    if (unknownService) return <ErrorBox message="تعذّر تحديد الخدمات السابقة المطلوبة." />;
    return <ServicePrerequisiteGate currentServiceTitle={service.title} prerequisites={prerequisites} />;
  }

  if (service.id === "practice") {
    const existingDraft = activeDraftIdRef.current
      ? getPrototypeRequestById(activeDraftIdRef.current)
      : undefined;
    return (
      <PracticeLicenseWizard
        service={service}
        initialData={existingDraft?.serviceId === "practice" ? existingDraft.practiceData : undefined}
        onSaveDraft={(data) => {
          const savedDraft = savePracticeDraft(data, activeDraftIdRef.current);
          activeDraftIdRef.current = savedDraft.id;
        }}
        onSubmit={(data) => {
          const created = submitPracticeLicenseRequest(data, activeDraftIdRef.current);
          setLocation(`/applications/${encodeURIComponent(created.id)}`);
        }}
      />
    );
  }

  if (service.id === "project") {
    const existingDraft = activeDraftIdRef.current
      ? getPrototypeRequestById(activeDraftIdRef.current)
      : undefined;
    return (
      <ProjectLicenseWizard
        service={service}
        initialData={existingDraft?.serviceId === "project" ? existingDraft.projectData : undefined}
        onSaveDraft={(data) => {
          const savedDraft = saveProjectDraft(data, activeDraftIdRef.current);
          activeDraftIdRef.current = savedDraft.id;
        }}
        onSubmit={(data) => {
          const created = submitProjectLicenseRequest(data, activeDraftIdRef.current);
          setLocation(`/applications/${encodeURIComponent(created.id)}`);
        }}
      />
    );
  }

  const handleAttachFile = (requirement: string, file: File) => {
    const contentType = detectType(file);
    const err = !contentType
      ? "اختر ملف PDF أو JPG أو PNG."
      : file.size === 0
        ? "الملف فارغ؛ اختر ملفاً آخر."
        : file.size > MAX
          ? "حجم الملف أكبر من 10 MB."
          : "";
    if (err) {
      setRowErrors((prev) => ({ ...prev, [requirement]: err }));
      return;
    }
    setRowErrors((prev) => { const n = { ...prev }; delete n[requirement]; return n; });
    setFiles((prev) => ({ ...prev, [requirement]: file }));
    setDraftMsg("");
  };

  const handleRemoveFile = (requirement: string) => {
    setFiles((prev) => { const n = { ...prev }; delete n[requirement]; return n; });
    setRowErrors((prev) => { const n = { ...prev }; delete n[requirement]; return n; });
  };

  const handleSaveDraft = () => {
    saveApplicationDraft(id, { project, accepted, files });
    setDraftMsg("تم حفظ المسودة بنجاح. يمكنك العودة لاستكمال الطلب لاحقًا.");
  };

  const submitRequest = () => {
    if (pendingApplicationId.current) return;
    const ref = `EMR-${Date.now().toString().slice(-6)}`;
    const needsPayment = service.feeAmountBaisa > 0;
    pendingApplicationId.current = ref;
    addPrototypeApplication({
      id: ref,
      reference: ref,
      serviceId: service.id,
      title: service.title,
      project: project.trim() || service.title,
      status: needsPayment ? "بانتظار السداد التجريبي" : "قيد الإجراء داخليًا",
      feeAmountBaisa: service.feeAmountBaisa,
      paymentStatus: needsPayment ? "pending" : "not_required",
      submittedAt: new Date().toLocaleDateString("ar-OM", { year: "numeric", month: "long", day: "numeric" }),
      filesCount: Object.keys(files).length,
    });
    clearApplicationDraft(id);
    if (needsPayment) setShowCheckout(true);
    else setLocation("/licenses");
  };

  const pendingApplication = requestedPaymentId
    ? prototypeSession?.applications.find((application) =>
        application.id === requestedPaymentId
        && application.serviceId === service.id
        && application.paymentStatus === "pending",
      )
    : undefined;
  const localDisplayEditApplication = service.id === "local-display" && requestedPaymentId
    ? prototypeSession?.applications.find((application) =>
        application.id === requestedPaymentId
        && application.serviceId === "local-display"
        && (application.status.includes("مطلوب استكمال البيانات") || application.status.includes("معاد للتعديل")),
      )
    : undefined;
  const activePaymentId = pendingApplicationId.current ?? pendingApplication?.id;
  const showPaymentCheckout = service.feeAmountBaisa > 0 && (showCheckout || Boolean(pendingApplication));
  const completePrototypePayment = () => {
    if (!activePaymentId) return;
    updatePrototypeApplication(activePaymentId, {
      status: service.id === "local-display" ? "قيد المراجعة" : "قيد الإجراء داخليًا",
      paymentStatus: "simulated",
    });
    setLocation(service.id === "local-display"
      ? `/services/local-display/confirmation/${encodeURIComponent(activePaymentId)}`
      : "/licenses");
  };

  const submitAdvertisingPermit = (details: AdvertisingPermitApplicationDetails) => {
    if (pendingApplicationId.current) return;
    const ref = `EMR-${Date.now().toString().slice(-6)}`;
    pendingApplicationId.current = ref;
    addPrototypeApplication({
      id: ref,
      reference: ref,
      serviceId: service.id,
      title: service.title,
      project: details.projectName,
      status: "بانتظار السداد التجريبي",
      feeAmountBaisa: service.feeAmountBaisa,
      paymentStatus: "pending",
      submittedAt: new Date().toLocaleDateString("ar-OM", { year: "numeric", month: "long", day: "numeric" }),
      filesCount: 1,
      advertisingPermitDetails: details,
    });
    clearApplicationDraft(id);
    setShowCheckout(true);
  };

  const submitLocalDisplay = (details: LocalDisplayApplicationDetails) => {
    if (localDisplayEditApplication) {
      updatePrototypeApplication(localDisplayEditApplication.id, {
        title: service.title,
        project: details.projectName,
        status: "قيد المراجعة",
        paymentStatus: "simulated",
        submittedAt: new Date().toLocaleDateString("ar-OM", { year: "numeric", month: "long", day: "numeric" }),
        filesCount: 0,
        localDisplayDetails: details,
      });
      setLocation(`/services/local-display/confirmation/${encodeURIComponent(localDisplayEditApplication.id)}?updated=1`);
      return;
    }
    if (pendingApplicationId.current) return;
    const ref = `EMR-${Date.now().toString().slice(-6)}`;
    pendingApplicationId.current = ref;
    addPrototypeApplication({
      id: ref,
      reference: ref,
      serviceId: service.id,
      title: service.title,
      project: details.projectName,
      status: "بانتظار السداد التجريبي",
      feeAmountBaisa: service.feeAmountBaisa,
      paymentStatus: "pending",
      submittedAt: new Date().toLocaleDateString("ar-OM", { year: "numeric", month: "long", day: "numeric" }),
      filesCount: 0,
      localDisplayDetails: details,
    });
    setShowCheckout(true);
  };

  if (showPaymentCheckout) {
    return (
      <ServiceFeeCheckout
        serviceTitle={service.title}
        projectName={pendingApplication?.project || project.trim() || service.title}
        feeLabel={formatFeeBaisa(service.feeAmountBaisa)}
        requestNumber={activePaymentId}
        showFeeBreakdown={service.id === "local-display"}
        isSubmitting={false}
        submitError=""
        backLabel="العودة إلى طلباتي"
        onBack={() => setLocation("/licenses")}
        onConfirm={completePrototypePayment}
      />
    );
  }

  if (service.id === "local-display") {
    const demoCompanyRegister = prototypeSession?.commercialRegister
      || getLocalDisplayCompanyRegisterByName(companyName)
      || "";
    return (
      <LocalDisplayWizard
        service={service}
        projects={getAuthorizedLocalDisplayProjects(demoCompanyRegister)}
        initialDetails={localDisplayEditApplication?.localDisplayDetails}
        isResubmission={Boolean(localDisplayEditApplication)}
        onSubmit={submitLocalDisplay}
      />
    );
  }

  if (service.id === "advertising") {
    return (
      <AdvertisingPermitWizard
        service={service}
        initialCommercialRegister={approvedEscrowProjectRequest?.projectData?.commercialRegister}
        onSubmit={submitAdvertisingPermit}
      />
    );
  }

  const workspaceSlots: Record<string, AttachmentRowSlot> = {};
  for (const req of service.requirements) {
    if (rowErrors[req]) {
      workspaceSlots[req] = { state: "error", error: rowErrors[req] };
    } else if (files[req]) {
      workspaceSlots[req] = {
        state: "ready",
        name: files[req].name,
        size: files[req].size,
        previewUrl: URL.createObjectURL(files[req]),
      };
    } else {
      workspaceSlots[req] = { state: "idle" };
    }
  }

  return (
    <ServiceAttachmentsWorkspace
      service={service}
      companyName={companyName}
      project={project}
      onProjectChange={(value) => { setProject(value); setDraftMsg(""); }}
      accepted={accepted}
      onAcceptedChange={(value) => { setAccepted(value); setDraftMsg(""); }}
      slots={workspaceSlots}
      onAttachFile={handleAttachFile}
      onRemoveFile={handleRemoveFile}
      onSaveDraft={handleSaveDraft}
      draftSavedMessage={draftMsg}
      onConfirmSubmit={submitRequest}
    />
  );
}

function ApplicationBody({ id, company }: { id: string; company: Company }) {
  const q = useListServices({ query: { queryKey: getListServicesQueryKey(), staleTime: 5 * 60_000 } });
  const applicationsQuery = useListApplications({ query: { queryKey: getListApplicationsQueryKey(), staleTime: 30_000 } });
  const subscription = useSubscription();
  if (q.isLoading || applicationsQuery.isLoading) return <Skeletons count={4} height={120} />;
  if (q.isError) return <ErrorBox message={errorText(q.error, "تعذّر تحميل الخدمة.")} onRetry={() => q.refetch()} />;
  if (applicationsQuery.isError) {
    return <ErrorBox message={errorText(applicationsQuery.error, "تعذّر التحقق من الطلبات السابقة.")} onRetry={() => applicationsQuery.refetch()} />;
  }
  const list = Array.isArray(q.data) ? q.data : [];
  const service = list.find((s) => s.id === id);
  if (!service) return (<><BackLine href="/services" label="قائمة الخدمات" /><div className="ls-empty"><SealIcon /><h3>الخدمة غير موجودة</h3><p>ربما أزيلت هذه الخدمة من الكتالوج. اختر خدمة أخرى.</p></div></>);
  const submissionEvidence: ServiceSubmissionEvidence[] = (applicationsQuery.data ?? []).map((application) => ({
    serviceId: application.serviceId,
    submitted: true,
    status: application.status,
    requestHref: `/applications/${encodeURIComponent(application.id)}`,
  }));
  const prerequisites = getUnsubmittedPreviousServices(service.id, submissionEvidence);
  if (prerequisites.length) {
    const unknownService = prerequisites.find((prerequisite) => !getVisitorLicenseService(prerequisite.serviceId));
    if (unknownService) return <ErrorBox message="تعذّر تحديد الخدمات السابقة المطلوبة." />;
    return <ServicePrerequisiteGate currentServiceTitle={service.title} prerequisites={prerequisites} />;
  }
  return (
    <>
      <BackLine
        href={serviceCatalogHref(service.id)}
        label={service.kind === "تصريح" ? "قائمة التصاريح" : "قائمة التراخيص"}
        eyebrow={company.name}
      />
      <div className="ls-heading"><div><div className="ls-eyebrow">تقديم طلب خدمة</div><h1>{service.title}</h1><p>أرفق المستندات المطلوبة لإكمال طلب المؤسسة.</p></div></div>
      <div className="ls-new-steps"><span className="done"><i>١</i>اختيار الخدمة</span><span className="done"><i>٢</i>معرفة المتطلبات</span><span className="active"><i>٣</i>إرفاق وإرسال الطلب</span></div>
      <section className="ls-card">
        <div className="ls-card-head"><h2>المرفقات المطلوبة</h2><span>{service.requirements.length > 0 ? `${service.requirements.length} متطلبات` : "بدون مرفقات محددة"}</span></div>
        {service.requirements.length > 0 ? (
          <ul className="ls-list">{service.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ul>
        ) : (
          <p className="ls-note">{service.attachmentNote ?? "لم تحدد صفحة الخدمة مرفقات منفصلة."}</p>
        )}
        <div className="ls-service-fee">الرسم المنشور لهذه الخدمة <strong>{formatFeeBaisa(service.feeAmountBaisa)}</strong></div>
      </section>
      {/* key resets files, consent and idempotency key whenever the service changes */}
      {subscription.isLoading && <Skeletons count={2} height={80} />}
      {subscription.isError && <ErrorBox message={errorText(subscription.error, "تعذّر التحقق من الاشتراك؛ التقديم متوقف حتى نتحقق من الأهلية.")} onRetry={() => subscription.refetch()} />}
      {!subscription.isLoading && !subscription.isError && subscription.data?.subscription?.active
        ? <ApplicationForm key={service.id} service={service} companyName={company.name} />
        : !subscription.isLoading && !subscription.isError && (
          <section className="ls-card" data-testid="subscription-required">
            <div className="ls-card-head"><h2>التقديم على الخدمة</h2><span>اشتراك سنوي</span></div>
            <p className="ls-eligibility">
              {subscription.data?.subscription?.expiresAt
                ? `انتهى اشتراك المؤسسة في ${formatDate(subscription.data.subscription.expiresAt)}.`
                : "يلزم اشتراك مؤسسي سنوي نشط لإرسال الطلب ورفع المستندات."}
            </p>
            <Link href="/account" className="ls-primary" data-testid="link-subscription-from-service">إدارة الاشتراك التجريبي · 100 ر.ع</Link>
          </section>
        )}
    </>
  );
}

type Slot =
  | { state: "uploading"; name: string; size: number; token: number }
  | { state: "ready"; name: string; size: number; docId: string; token: number; previewUrl?: string }
  | { state: "error"; name?: string; error: string; token: number };

const MAX = 10 * 1024 * 1024;
function detectType(file: File, pdfOnly = false): DocumentInputContentType | null {
  const t = file.type.toLowerCase();
  if (pdfOnly) {
    if (t && t !== "application/pdf") return null;
    return /\.pdf$/i.test(file.name) ? "application/pdf" : null;
  }
  if (t === "application/pdf" || /\.pdf$/i.test(file.name)) return "application/pdf";
  if (t === "image/png" || /\.png$/i.test(file.name)) return "image/png";
  if (t === "image/jpeg" || /\.jpe?g$/i.test(file.name)) return "image/jpeg";
  return null;
}

function ApplicationForm({ service, companyName }: { service: LicenseService; companyName: string }) {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [project, setProject] = useState(service.title);
  const [accepted, setAccepted] = useState(false);
  const [simulationAccepted, setSimulationAccepted] = useState(service.feeAmountBaisa === 0);
  const [slots, setSlots] = useState<Record<string, Slot>>({});
  const [submitError, setSubmitError] = useState("");
  const tokenRef = useRef(0);
  const previewUrls = useRef(new Set<string>());
  const idemKey = useRef<string | null>(null);

  const requestUpload = useRequestDocumentUpload();
  const completeUpload = useCompleteDocumentUpload({ request: { headers: { "Content-Type": "application/json" } } });
  const submit = useSubmitApplication();

  useEffect(() => () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current.clear();
  }, []);

  const resetKey = () => { idemKey.current = null; setSubmitError(""); };

  const [draftMsg, setDraftMsg] = useState("");
  const attachFile = async (requirement: string, file: File) => {
    resetKey();
    setDraftMsg("");
    const token = ++tokenRef.current;
    const oldSlot = slots[requirement];
    if (oldSlot?.state === "ready" && oldSlot.previewUrl) {
      URL.revokeObjectURL(oldSlot.previewUrl);
      previewUrls.current.delete(oldSlot.previewUrl);
    }
    const pdfOnlyService = service.id === "advertising" || service.id === "local-display";
    const contentType = detectType(file, pdfOnlyService);
    const error = !contentType
      ? pdfOnlyService ? "ارفع المستند المطلوب بصيغة PDF فقط." : "اختر ملف PDF أو JPG أو PNG."
      : file.size === 0 ? "الملف فارغ؛ اختر ملفاً آخر."
        : file.size > MAX ? "حجم الملف أكبر من ١٠ ميجابايت."
          : file.name.length > 180 ? "اسم الملف طويل جداً." : "";
    if (error || !contentType) { setSlots((p) => ({ ...p, [requirement]: { state: "error", name: file.name, error, token } })); return; }
    const previewUrl = pdfOnlyService ? URL.createObjectURL(file) : undefined;
    if (previewUrl) previewUrls.current.add(previewUrl);
    setSlots((p) => ({ ...p, [requirement]: { state: "uploading", name: file.name, size: file.size, token } }));
    const stillCurrent = (p: Record<string, Slot>) => p[requirement]?.token === token;
    try {
      const ticket = await requestUpload.mutateAsync({ data: { serviceId: service.id, requirement, name: file.name, size: file.size, contentType } });
      const put = await fetch(ticket.uploadURL, { method: "PUT", body: file, headers: { "Content-Type": contentType } });
      if (!put.ok) throw new Error(`رفض التخزين الملف (${put.status})`);
      const doc = await completeUpload.mutateAsync({ id: ticket.id });
      setSlots((p) => stillCurrent(p) ? { ...p, [requirement]: { state: "ready", name: doc.name, size: doc.size, docId: doc.id, token, previewUrl } } : p);
    } catch (e) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrls.current.delete(previewUrl);
      }
      setSlots((p) => stillCurrent(p) ? { ...p, [requirement]: { state: "error", name: file.name, error: errorText(e, "تعذّر رفع الملف."), token } } : p);
    }
  };

  const remove = (requirement: string) => {
    resetKey();
    const oldSlot = slots[requirement];
    if (oldSlot?.state === "ready" && oldSlot.previewUrl) {
      URL.revokeObjectURL(oldSlot.previewUrl);
      previewUrls.current.delete(oldSlot.previewUrl);
    }
    setSlots((p) => { const n = { ...p }; delete n[requirement]; return n; });
  };

  const readyCount = service.requirements.filter((r) => slots[r]?.state === "ready").length;
  const uploading = service.requirements.some((r) => slots[r]?.state === "uploading");
  const projectOk = project.trim().length >= 2;
  const complete = readyCount === service.requirements.length
    && projectOk && accepted && simulationAccepted && !uploading;

  const submitApplication = () => {
    if (!complete || submit.isPending) return;
    if (!idemKey.current) idemKey.current = crypto.randomUUID();
    setSubmitError("");
    const documentIds = service.requirements.map((r) => { const s = slots[r]; return s && s.state === "ready" ? s.docId : ""; }).filter(Boolean);
    submit.mutate(
      { data: {
        serviceId: service.id, project: project.trim(), documentIds, accepted: true,
        simulationAccepted, termsVersion: service.termsVersion, idempotencyKey: idemKey.current,
      } },
      {
        onSuccess: (record) => {
          qc.setQueryData(getGetApplicationQueryKey(record.id), record);
          qc.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
          setLocation(`/applications/${record.id}`);
        },
        onError: (e) => setSubmitError(errorText(e, "تعذّر إرسال الطلب. يمكنك إعادة المحاولة بأمان دون تكرار الطلب.")),
      },
    );
  };

  const workspaceSlots: Record<string, AttachmentRowSlot> = {};
  for (const req of service.requirements) {
    const s = slots[req];
    if (!s) workspaceSlots[req] = { state: "idle" };
    else if (s.state === "uploading") workspaceSlots[req] = { state: "uploading", name: s.name, size: s.size };
    else if (s.state === "ready") workspaceSlots[req] = { state: "ready", name: s.name, size: s.size, previewUrl: s.previewUrl };
    else workspaceSlots[req] = { state: "error", name: s.name, error: s.error };
  }

  return (
    <ServiceAttachmentsWorkspace
      service={service}
      companyName={companyName}
      project={project}
      onProjectChange={(value) => { setProject(value); resetKey(); setDraftMsg(""); }}
      accepted={accepted}
      onAcceptedChange={(value) => { setAccepted(value); setSimulationAccepted(value); resetKey(); setDraftMsg(""); }}
      slots={workspaceSlots}
      onAttachFile={attachFile}
      onRemoveFile={remove}
      onSaveDraft={() => setDraftMsg("تم حفظ المسودة مؤقتًا في هذه الجلسة.")}
      draftSavedMessage={draftMsg}
      isSubmitting={submit.isPending}
      submitError={submitError}
      onConfirmSubmit={submitApplication}
    />
  );
}
