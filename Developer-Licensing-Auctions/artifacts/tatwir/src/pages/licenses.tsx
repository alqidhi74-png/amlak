import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  AlertCircle,
  Building2,
  Check,
  CreditCard,
  Download,
  FileText,
  Pencil,
  Plus,
  Search,
  Shield,
  X,
} from "lucide-react";
import { useListApplications, getListApplicationsQueryKey } from "@workspace/api-client-react";
import { Screen, ErrorBox, Skeletons } from "@/components/shell";
import { CompanyGate, errorText, finitePoll, formatDate } from "@/lib/tatwir";
import { useAuthSession } from "@/lib/auth";
import { usePrototypeSession, type PrototypeSession } from "@/lib/prototype-session";
import {
  useDeveloperPrototypeState,
  type DeveloperPrototypeRequest,
} from "@/lib/developer-prototype-store";
import type { AdvertisingPermitApplicationDetails } from "@/lib/advertising-permit-data";
import type {
  LocalDisplayApplicationDetails,
  LocalDisplayIssuedPermit,
} from "@/lib/local-display-data";

type FilterKey = "all" | "in_progress" | "completed" | "action_required";
type StageKind = "review" | "payment" | "revision" | "done";
type PaymentState = "unknown" | "pending" | "not_required" | "simulated" | "none";

interface RequestCardItem {
  id: string;
  serviceId?: string;
  title: string;
  reference: string;
  submittedAt: string;
  project?: string;
  filesCount?: number;
  feeAmountBaisa?: number;
  paymentStatus?: PaymentState;
  statusText: string;
  stageKind: StageKind;
  completedSteps: number; // 1..4
  currentStep: number; // 1..4 (0 if all 4 done)
  detailHref?: string;
  paymentHref?: string;
  editHref?: string;
  primaryActionLabel?: string;
  primaryActionHref?: string;
  advertisingPermitDetails?: AdvertisingPermitApplicationDetails;
  localDisplayDetails?: LocalDisplayApplicationDetails;
  localDisplayIssuedPermit?: LocalDisplayIssuedPermit;
}

function classifyStatus(rawStatus: string, paymentStatus?: PaymentState, feeAmountBaisa = 0, serviceId?: string): {
  stageKind: StageKind;
  completedSteps: number;
  currentStep: number;
  bucket: Exclude<FilterKey, "all">;
  statusText: string;
} {
  const s = rawStatus.trim().toLowerCase();
  if (paymentStatus === "pending" || s.includes("بانتظار السداد التجريبي")) {
    return { stageKind: "payment", completedSteps: 1, currentStep: serviceId === "local-display" ? 2 : 3, bucket: "action_required", statusText: "بانتظار السداد التجريبي" };
  }
  if (s.includes("issued") || s.includes("license_issued") || s.includes("صدر الترخيص") || s.includes("صدر التصريح") || s.includes("تم إصدار التصريح")) {
    return {
      stageKind: "done",
      completedSteps: 4,
      currentStep: 0,
      bucket: "completed",
      statusText: serviceId === "local-display" ? "تمت الموافقة وإصدار التصريح" : "تم إصدار الترخيص",
    };
  }
  if (s.includes("تمت الموافقة وإصدار التصريح")) {
    return { stageKind: "done", completedSteps: 4, currentStep: 0, bucket: "completed", statusText: "تمت الموافقة وإصدار التصريح" };
  }
  if (s.includes("approved") || s.includes("completed") || s.includes("مكتمل") || s.includes("الاعتماد")) {
    return { stageKind: "done", completedSteps: 4, currentStep: 0, bucket: "completed", statusText: "مكتمل" };
  }
  if (s.includes("payment_required") || s.includes("awaiting_payment") || s.includes("بانتظار الدفع")) {
    return { stageKind: "payment", completedSteps: 2, currentStep: 3, bucket: "action_required", statusText: "بانتظار دفع الرسوم" };
  }
  if (s.includes("مطلوب استكمال البيانات")) {
    return {
      stageKind: "revision",
      completedSteps: serviceId === "local-display" ? 2 : 1,
      currentStep: serviceId === "local-display" ? 3 : 2,
      bucket: "action_required",
      statusText: "مطلوب استكمال البيانات",
    };
  }
  if (s.includes("revision") || s.includes("returned") || s.includes("التعديل") || s.includes("ملاحظ")) {
    return {
      stageKind: "revision",
      completedSteps: serviceId === "local-display" ? 2 : 1,
      currentStep: serviceId === "local-display" ? 3 : 2,
      bucket: "action_required",
      statusText: "معاد للتعديل",
    };
  }
  if (s.includes("in_review") || s.includes("قيد المراجعة")) {
    return {
      stageKind: "review",
      completedSteps: serviceId === "local-display" ? 2 : 1,
      currentStep: serviceId === "local-display" ? 3 : 2,
      bucket: "in_progress",
      statusText: "قيد المراجعة",
    };
  }
  if (s.includes("قيد الإجراء")) {
    return {
      stageKind: "review",
      completedSteps: serviceId === "local-display" ? 2 : 1,
      currentStep: serviceId === "local-display" ? 3 : 2,
      bucket: "in_progress",
      statusText: "قيد الإجراء داخليًا",
    };
  }
  const statusText = s.includes("received") || s.includes("submitted") || s.includes("تم الاستلام")
    ? "تم استلام الطلب"
    : rawStatus || "تم استلام الطلب";
  // The app stores an internal receipt, not government workflow updates.
  // Keep the submitted stage complete and review as the next stage only.
  void paymentStatus;
  void feeAmountBaisa;
  return {
    stageKind: "review",
    completedSteps: 1,
    currentStep: 2,
    bucket: "in_progress",
    statusText,
  };
}

function iconForTitle(title: string) {
  if (/ضمان|بنك/.test(title)) return Shield;
  if (/مشروع|تطوير عقاري/.test(title)) return Building2;
  return FileText;
}

export default function Licenses() {
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  if (!session.data?.user && prototypeSession) {
    return (
      <Screen tabs hideCaption>
        <PrototypeRequestsBody session={prototypeSession} />
      </Screen>
    );
  }
  return (
    <Screen tabs hideCaption>
      <CompanyGate>{() => <ServerRequestsBody />}</CompanyGate>
    </Screen>
  );
}

function ServerRequestsBody() {
  const apps = useListApplications({ query: { queryKey: getListApplicationsQueryKey(), refetchInterval: finitePoll } });
  const items: RequestCardItem[] = useMemo(
    () =>
      (apps.data ?? []).map((a) => {
        const meta = classifyStatus(a.status, a.paymentStatus as PaymentState, a.feeAmountBaisa, a.serviceId);
        return {
          id: a.id,
          serviceId: a.serviceId,
          title: a.title,
          reference: a.reference,
          submittedAt: formatDate(a.submittedAt),
          project: a.project,
          feeAmountBaisa: a.feeAmountBaisa,
          paymentStatus: a.paymentStatus as PaymentState,
          statusText: meta.statusText,
          stageKind: meta.stageKind,
          completedSteps: meta.completedSteps,
          currentStep: meta.currentStep,
          detailHref: `/applications/${a.id}`,
          paymentHref: a.paymentStatus === "pending" ? `/applications/${a.id}` : undefined,
        };
      }),
    [apps.data],
  );

  return (
    <RequestsView
      items={items}
      isLoading={apps.isLoading}
      errorMessage={apps.isError ? errorText(apps.error, "تعذّر تحميل الطلبات.") : undefined}
      onRetry={() => apps.refetch()}
    />
  );
}

function mapDeveloperPrototypeRequest(r: DeveloperPrototypeRequest): RequestCardItem {
  const detailHref = `/applications/${encodeURIComponent(r.id)}`;
  let stageKind: StageKind = "review";
  let completedSteps = 1;
  let currentStep = 2;
  let primaryActionLabel: string | undefined;
  let primaryActionHref: string | undefined;

  if (r.status === "مسودة") {
    stageKind = "revision";
    completedSteps = 0;
    currentStep = 1;
    primaryActionLabel = "متابعة الطلب";
    primaryActionHref = `/services/${r.serviceId}/apply?draftId=${encodeURIComponent(r.id)}`;
  } else if (r.status === "موافقة مبدئية" || r.status === "بانتظار دفع الرسوم") {
    stageKind = "payment";
    completedSteps = 2;
    currentStep = 3;
    primaryActionLabel = "دفع الرسوم";
    primaryActionHref = detailHref;
  } else if (r.status === "بانتظار فتح حساب الضمان") {
    stageKind = "revision";
    completedSteps = 3;
    currentStep = 4;
    primaryActionLabel = "استكمال بيانات حساب الضمان";
    primaryActionHref = detailHref;
  } else if (r.status === "قيد الاعتماد النهائي") {
    stageKind = "review";
    completedSteps = 3;
    currentStep = 4;
  } else if (r.status === "تمت الموافقة") {
    stageKind = "done";
    completedSteps = 4;
    currentStep = 0;
    primaryActionLabel = "تحميل الشهادة";
    primaryActionHref = detailHref;
  }

  return {
    id: r.id,
    serviceId: r.serviceId,
    title: r.serviceTitle,
    reference: r.requestNumber,
    submittedAt: r.submittedAt ? formatDate(r.submittedAt) : "مسودة",
    project: r.projectLabel,
    feeAmountBaisa: r.feeOmr * 1000,
    paymentStatus: r.payment ? "simulated" : r.feeOmr === 0 ? "not_required" : "none",
    statusText: r.status,
    stageKind,
    completedSteps,
    currentStep,
    detailHref,
    primaryActionLabel,
    primaryActionHref,
  };
}

function PrototypeRequestsBody({ session }: { session: PrototypeSession }) {
  const devProtoState = useDeveloperPrototypeState();
  const items: RequestCardItem[] = useMemo(() => {
    const devItems = devProtoState.requests.map(mapDeveloperPrototypeRequest);
    const legacyItems: RequestCardItem[] = session.applications.map((a) => {
      const meta = classifyStatus(a.status, a.paymentStatus, a.feeAmountBaisa, a.serviceId);
      return {
        id: a.id,
        serviceId: a.serviceId,
        title: a.title,
        reference: a.reference,
        submittedAt: a.submittedAt,
        project: a.project,
        filesCount: a.filesCount,
        feeAmountBaisa: a.feeAmountBaisa,
        paymentStatus: a.paymentStatus,
        advertisingPermitDetails: a.advertisingPermitDetails,
        localDisplayDetails: a.localDisplayDetails,
        localDisplayIssuedPermit: a.localDisplayIssuedPermit,
        statusText: meta.statusText,
        stageKind: meta.stageKind,
        completedSteps: meta.completedSteps,
        currentStep: meta.currentStep,
        paymentHref: a.paymentStatus === "pending"
          ? `/services/${a.serviceId}/apply?applicationId=${encodeURIComponent(a.id)}`
          : undefined,
        editHref: a.serviceId === "local-display"
          && (a.status.includes("مطلوب استكمال البيانات") || a.status.includes("معاد للتعديل"))
          ? `/services/local-display/apply?applicationId=${encodeURIComponent(a.id)}`
          : undefined,
      };
    });
    return [...devItems, ...legacyItems];
  }, [devProtoState.requests, session.applications]);

  return (
    <RequestsView
      items={items}
    />
  );
}

function RequestsView({
  items,
  isLoading = false,
  errorMessage,
  onRetry,
}: {
  items: RequestCardItem[];
  isLoading?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [selectedItem, setSelectedItem] = useState<RequestCardItem | null>(null);

  const counts = useMemo(() => {
    let inProgress = 0;
    let completed = 0;
    let actionRequired = 0;
    for (const item of items) {
      if (item.stageKind === "done") completed += 1;
      else if (item.stageKind === "payment" || item.stageKind === "revision") actionRequired += 1;
      else inProgress += 1;
    }
    return { all: items.length, in_progress: inProgress, completed, action_required: actionRequired };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => {
      if (filter === "completed") return item.stageKind === "done";
      if (filter === "action_required") return item.stageKind === "payment" || item.stageKind === "revision";
      return item.stageKind === "review";
    });
  }, [items, filter]);

  const filterTabs: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "الكل", count: counts.all },
    { key: "in_progress", label: "قيد الإجراء", count: counts.in_progress },
    { key: "completed", label: "مكتملة", count: counts.completed },
    { key: "action_required", label: "بحاجة لإجراء", count: counts.action_required },
  ];

  const showEmptyState = !isLoading && !errorMessage && filteredItems.length === 0;
  const defaultStages = ["تقديم الطلب", "المراجعة", "دفع الرسوم", "إصدار الترخيص"];

  return (
    <div className={`req-page${showEmptyState ? " is-empty" : ""}`} dir="rtl">
      <header className="req-header">
        <Link href="/services" className="req-new-btn" data-testid="link-new-request">
          <Plus size={14} aria-hidden="true" />
          <span>طلب جديد</span>
        </Link>
      </header>

      <div className="req-filters" role="tablist" aria-label="تصفية الطلبات">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            className={`req-filter-pill${filter === tab.key ? " is-active" : ""}`}
            onClick={() => setFilter(tab.key)}
            data-testid={`filter-requests-${tab.key}`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {isLoading && <Skeletons count={3} />}
      {errorMessage && <ErrorBox message={errorMessage} onRetry={onRetry} />}

      {showEmptyState && (
        <div className="ls-empty" data-testid="state-empty-apps">
          <h3>لا توجد طلبات</h3>
        </div>
      )}

      <div className="req-cards">
        {filteredItems.map((item) => {
          const CardIcon = iconForTitle(item.title);
          const stages = item.serviceId === "local-display"
            ? ["تقديم الطلب", "دفع الرسوم", "المراجعة", "إصدار التصريح"]
            : defaultStages;
          const hasPrimaryAction = item.stageKind !== "review";
          const BadgeIcon =
            item.stageKind === "done"
              ? Check
              : item.stageKind === "payment"
                ? CreditCard
                : item.stageKind === "revision"
                  ? AlertCircle
                  : Search;

          return (
            <article key={item.id} className="req-card" data-testid={`card-application-${item.id}`}>
              <div className="req-card-top">
                <div className="req-card-main">
                  <span className="req-card-icon" aria-hidden="true">
                    <CardIcon size={19} />
                  </span>
                  <div className="req-card-titles">
                    <h3>{item.title}</h3>
                    <span className="req-card-ref">
                      رقم الطلب: <strong dir="ltr">{item.reference}</strong>
                    </span>
                    {item.project && <span className="req-card-project">المشروع: {item.project}</span>}
                  </div>
                </div>
                <span className={`req-badge is-${item.stageKind}`}>
                  <BadgeIcon size={12} aria-hidden="true" />
                  <span>{item.statusText}</span>
                </span>
              </div>

              <ol className="req-track" aria-label="مراحل الطلب">
                {stages.map((label, idx) => {
                  const stepNum = idx + 1;
                  const state =
                    stepNum <= item.completedSteps
                      ? "done"
                      : stepNum === item.currentStep
                        ? "current"
                        : "upcoming";
                  return (
                    <li key={label} className={`req-track-step is-${state}`}>
                      <span className="req-track-dot" aria-hidden="true">
                        {state === "done" && <Check size={11} strokeWidth={3} />}
                      </span>
                      <span className="req-track-label">{label}</span>
                    </li>
                  );
                })}
              </ol>
              <div className="req-card-updated">
                <span>تاريخ التقديم</span>
                <time>{item.submittedAt}</time>
                {item.paymentStatus === "simulated" && item.feeAmountBaisa !== undefined && item.feeAmountBaisa > 0 && (
                  <span className="req-payment-note">محاكاة السداد مسجلة</span>
                )}
              </div>

              <div className={`req-card-actions${hasPrimaryAction ? "" : " is-single"}`}>
                {item.detailHref ? (
                  <Link href={item.detailHref} className="req-btn-outline" data-testid={`button-details-${item.id}`}>
                    عرض التفاصيل
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="req-btn-outline"
                    onClick={() => setSelectedItem(item)}
                    data-testid={`button-details-${item.id}`}
                  >
                    عرض التفاصيل
                  </button>
                )}

                {item.primaryActionLabel && item.primaryActionHref ? (
                  <Link href={item.primaryActionHref} className="req-btn-gold" data-testid={`button-primary-${item.id}`}>
                    {item.stageKind === "done" ? (
                      <Download size={14} aria-hidden="true" />
                    ) : item.stageKind === "payment" ? (
                      <CreditCard size={14} aria-hidden="true" />
                    ) : (
                      <Pencil size={14} aria-hidden="true" />
                    )}
                    <span>{item.primaryActionLabel}</span>
                  </Link>
                ) : (
                  <>
                    {item.stageKind === "done" && (
                      <button type="button" className="req-btn-gold" onClick={() => setSelectedItem(item)}>
                        <Download size={14} aria-hidden="true" />
                        <span>{item.serviceId === "local-display" ? "عرض التصريح" : "عرض الإيصال"}</span>
                      </button>
                    )}
                    {item.stageKind === "payment" && (
                      <Link href={item.paymentHref ?? item.detailHref ?? "/services"} className="req-btn-gold">
                        <CreditCard size={14} aria-hidden="true" />
                        <span>إتمام السداد التجريبي</span>
                      </Link>
                    )}
                    {item.stageKind === "revision" && (
                      <Link href={item.editHref ?? (item.serviceId ? `/services/${item.serviceId}/apply` : "/services")} className="req-btn-gold">
                        <Pencil size={14} aria-hidden="true" />
                        <span>{item.serviceId === "local-display" ? "استكمال البيانات" : "استكمال الملاحظات"}</span>
                      </Link>
                    )}
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {selectedItem && (
        <div className="th-sheet-backdrop" role="dialog" aria-modal="true" aria-label="تفاصيل الطلب" onClick={() => setSelectedItem(null)}>
          <div className="th-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="th-sheet-head">
              <strong>تفاصيل الطلب</strong>
              <button type="button" aria-label="إغلاق" onClick={() => setSelectedItem(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="reg-summary-rows">
              <div><span>الخدمة</span><strong>{selectedItem.title}</strong></div>
              <div><span>رقم الطلب</span><strong dir="ltr">{selectedItem.reference}</strong></div>
              <div><span>الحالة</span><strong>{selectedItem.statusText}</strong></div>
              <div><span>تاريخ التقديم</span><strong>{selectedItem.submittedAt}</strong></div>
              {typeof selectedItem.filesCount === "number" && (
                <div><span>المرفقات</span><strong>{selectedItem.filesCount} مرفق</strong></div>
              )}
              {selectedItem.advertisingPermitDetails && (
                <>
                  <div><span>رقم السجل التجاري</span><strong dir="ltr">{selectedItem.advertisingPermitDetails.commercialRegister}</strong></div>
                  <div><span>المؤسسة</span><strong>{selectedItem.advertisingPermitDetails.organizationName}</strong></div>
                  <div><span>طرق الإعلان</span><strong>{selectedItem.advertisingPermitDetails.advertisingMethods.join("، ")}</strong></div>
                  <div><span>الرسم المساحي</span><strong dir="ltr">{selectedItem.advertisingPermitDetails.surveyNumber}</strong></div>
                  <div><span>المشروع</span><strong>{selectedItem.advertisingPermitDetails.projectName}</strong></div>
                  <div><span>المرحلة</span><strong>{selectedItem.advertisingPermitDetails.projectPhase}</strong></div>
                  <div><span>المرفق</span><strong>{selectedItem.advertisingPermitDetails.marketingAttachmentName}</strong></div>
                  {([
                    ["عدد الفلل", selectedItem.advertisingPermitDetails.unitCounts.villas],
                    ["عدد الشقق", selectedItem.advertisingPermitDetails.unitCounts.apartments],
                    ["عدد المكاتب", selectedItem.advertisingPermitDetails.unitCounts.offices],
                    ["عدد الأراضي", selectedItem.advertisingPermitDetails.unitCounts.lands],
                    ["عدد المحلات", selectedItem.advertisingPermitDetails.unitCounts.shops],
                    ["أخرى", selectedItem.advertisingPermitDetails.unitCounts.other],
                  ] as const).map(([label, count]) => <div key={label}><span>{label}</span><strong>{count}</strong></div>)}
                </>
              )}
              {selectedItem.localDisplayDetails && (
                <>
                  <div><span>طريقة الإعلان</span><strong>{selectedItem.localDisplayDetails.advertisingMethod}</strong></div>
                  <div><span>الشركة المنظمة</span><strong>{selectedItem.localDisplayDetails.organizerName}</strong></div>
                  <div><span>سجل الشركة المنظمة</span><strong dir="ltr">{selectedItem.localDisplayDetails.organizerCommercialRegister}</strong></div>
                  <div><span>رقم الانتساب للغرفة</span><strong dir="ltr">{selectedItem.localDisplayDetails.chamberMembershipNumber}</strong></div>
                  <div><span>موقع المعرض</span><strong>{selectedItem.localDisplayDetails.organizerGovernorate}، {selectedItem.localDisplayDetails.organizerWilayat}، {selectedItem.localDisplayDetails.organizerVillage}</strong></div>
                  <div><span>المشروع والمرحلة</span><strong>{selectedItem.localDisplayDetails.projectName} · {selectedItem.localDisplayDetails.phaseName}</strong></div>
                  <div><span>رقم القطعة</span><strong dir="ltr">{selectedItem.localDisplayDetails.plotNumber}</strong></div>
                  <div><span>الوحدات العقارية</span><strong>{selectedItem.localDisplayDetails.selectedUnits.map((unit) => unit.label).join("، ")}</strong></div>
                  <div><span>رقم حساب الضمان</span><strong dir="ltr">{selectedItem.localDisplayDetails.escrowAccountNumber}</strong></div>
                  <div><span>البنك</span><strong>{selectedItem.localDisplayDetails.bankName}</strong></div>
                  <div><span>المطور العقاري</span><strong>{selectedItem.localDisplayDetails.developerName}</strong></div>
                  <div><span>ترخيص ممارسة التطوير</span><strong dir="ltr">{selectedItem.localDisplayDetails.practiceLicenseNumber}</strong></div>
                  <div><span>نسخة الإعلانات التسويقية</span><strong dir="ltr">{selectedItem.localDisplayDetails.marketingAttachmentName}</strong></div>
                </>
              )}
              {selectedItem.localDisplayIssuedPermit && (
                <>
                  <div><span>تاريخ إصدار التصريح</span><strong>{selectedItem.localDisplayIssuedPermit.issuedAt}</strong></div>
                  <div><span>تاريخ انتهاء التصريح</span><strong>{selectedItem.localDisplayIssuedPermit.expiresAt}</strong></div>
                  {selectedItem.localDisplayIssuedPermit.documentUrl ? (
                    <div className="req-permit-document-actions">
                      <span>ملف التصريح</span>
                      <strong>
                        <a href={selectedItem.localDisplayIssuedPermit.documentUrl} target="_blank" rel="noreferrer">عرض</a>
                        {" · "}
                        <a href={selectedItem.localDisplayIssuedPermit.documentUrl} download>تنزيل</a>
                      </strong>
                    </div>
                  ) : (
                    <div><span>ملف التصريح</span><strong>غير متاح</strong></div>
                  )}
                </>
              )}
              {selectedItem.paymentStatus && (
                <div>
                  <span>رسوم الخدمة</span>
                  <strong>
                    {selectedItem.paymentStatus === "simulated"
                      ? "تم تسجيل محاكاة السداد، ولم يُخصم مبلغ فعلي"
                      : selectedItem.paymentStatus === "not_required"
                        ? "لا توجد رسوم مستحقة"
                        : "حالة الرسوم غير مسجلة"}
                  </strong>
                </div>
              )}
            </div>
            <div className="th-sheet-actions">
              <button type="button" className="ls-primary" onClick={() => setSelectedItem(null)}>
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
