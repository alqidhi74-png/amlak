import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Download, FileText } from "lucide-react";
import {
  useGetApplication, getGetApplicationQueryKey, useDownloadDocument, getDownloadDocumentQueryKey,
  getListApplicationsQueryKey, useSimulateApplicationPayment, type Document,
} from "@workspace/api-client-react";
import { Screen, BackLine, ErrorBox, Skeletons, SealIcon, InfoIcon } from "@/components/shell";
import { ServiceFeeCheckout } from "@/components/service-fee-checkout";
import { PrototypeRequestDetail } from "@/components/prototype-request-detail";
import { useAuthSession } from "@/lib/auth";
import { usePrototypeSession } from "@/lib/prototype-session";
import { CompanyGate, errorText, finitePoll, formatDate, formatFeeBaisa, formatSize, img, statusLabel } from "@/lib/tatwir";

export default function ApplicationDetail() {
  const { id } = useParams<{ id: string }>();
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  if (!session.data?.user && prototypeSession) {
    return (
      <Screen tabs back="/licenses" scrollKey={id}>
        <PrototypeRequestDetail requestId={id ?? ""} />
      </Screen>
    );
  }
  return (
    <Screen tabs back="/licenses" scrollKey={id}>
      <CompanyGate>{(company) => <Body id={id ?? ""} companyName={company.name} />}</CompanyGate>
    </Screen>
  );
}

function Body({ id, companyName }: { id: string; companyName: string }) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [paymentError, setPaymentError] = useState("");
  const q = useGetApplication(id, { query: { enabled: !!id, queryKey: getGetApplicationQueryKey(id), refetchInterval: finitePoll } });
  const payment = useSimulateApplicationPayment();
  if (q.isLoading) return <Skeletons count={4} height={110} />;
  if (q.isError) return (<><BackLine href="/licenses" label="كل التراخيص" /><ErrorBox message={errorText(q.error, "تعذّر تحميل الطلب.")} onRetry={() => q.refetch()} /></>);
  const a = q.data;
  if (!a) return null;
  const confirmSimulatedPayment = () => {
    setPaymentError("");
    payment.mutate(
      { id, data: { accepted: true } },
      {
        onSuccess: (updated) => {
          queryClient.setQueryData(getGetApplicationQueryKey(id), updated);
          queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
        },
        onError: (error) => setPaymentError(errorText(error, "تعذّر تسجيل السداد التجريبي.")),
      },
    );
  };
  return (
    <>
      <BackLine href="/licenses" label="كل التراخيص" eyebrow={companyName} />
      <div className="ls-heading"><div><div className="ls-eyebrow">متابعة الطلب</div><h1>تفاصيل الطلب</h1><p>{a.title}</p></div><SealIcon /></div>
      <div className="ls-track" data-testid="application-status-summary">
        <small>الحالة الحالية</small>
        <h2 data-testid="text-status">{statusLabel(a.status)}</h2>
        <p data-testid="text-project">{a.project}</p>
        <figure className="ls-project-photo"><img src={img("tatwir-investment-land.jpg")} alt="صورة توضيحية لأرض تطوير في عُمان" /><figcaption>صور توضيحية</figcaption></figure>
        <div className="ls-track-row"><span>الرقم المرجعي</span><strong data-testid="text-reference">{a.reference}</strong></div>
        <div className="ls-track-row"><span>آخر تحديث</span><strong data-testid="text-application-last-updated">{formatDate(a.paymentRecordedAt ?? a.submittedAt)}</strong></div>
      </div>
      {a.paymentStatus === "pending" && (
        <>
          <section className="ls-muted-card" data-testid="application-required-action">
            <h3>الإجراء المطلوب</h3>
            <p>دفع رسوم الخدمة لإكمال الطلب. استخدم زر إتمام السداد أدناه.</p>
          </section>
          <ServiceFeeCheckout
            serviceTitle={a.title}
            projectName={a.project}
            feeLabel={formatFeeBaisa(a.feeAmountBaisa)}
            isSubmitting={payment.isPending}
            submitError={paymentError}
            backLabel="العودة إلى طلباتي"
            onConfirm={confirmSimulatedPayment}
            onBack={() => setLocation("/licenses")}
          />
        </>
      )}
      {a.paymentStatus !== "pending" && (
        <section className="ls-muted-card" data-testid="application-required-action">
          <h3>الإجراء المطلوب</h3>
          <p>لا يوجد إجراء مطلوب حاليًا.</p>
        </section>
      )}
      <section className="ls-muted-card">
        <h3>السجل</h3>
        <p>أُرسل في: {formatDate(a.submittedAt)}<br />تمت الموافقة على الشروط في: {formatDate(a.acceptedAt)}<br />إصدار الشروط: <span dir="ltr">{a.termsVersion}</span></p>
      </section>
      <section className="ls-muted-card" data-testid="card-application-payment">
        <h3>رسوم الخدمة</h3>
        <p>
          المبلغ: {a.paymentStatus === "unknown" ? "غير مسجل لهذا الطلب القديم" : formatFeeBaisa(a.feeAmountBaisa)}<br />
          الحالة: {a.paymentStatus === "simulated" ? "تم تسجيل محاكاة سداد الرسوم — لم يُخصم مبلغ فعلي" : a.paymentStatus === "pending" ? "بانتظار محاكاة السداد" : a.paymentStatus === "not_required" ? "لا توجد رسوم مستحقة" : "لا توجد بيانات دفع مسجلة"}
          {a.paymentRecordedAt && <><br />وقت التسجيل: {formatDate(a.paymentRecordedAt)}</>}
        </p>
      </section>
      <section className="ls-muted-card">
        <h3>المستندات المرفقة ({a.documents.length})</h3>
        <p style={{ marginBottom: 8 }}>ملفات خاصة بشركتك. التنزيل متاح لحسابات الشركة فقط.</p>
        <div style={{ display: "grid", gap: 8 }}>{a.documents.map((d) => <DocRow key={d.id} doc={d} />)}</div>
      </section>
      <section className="ls-muted-card">
        <h3>نسخة الشروط التي وافقت عليها</h3>
        <p style={{ whiteSpace: "pre-line" }} data-testid="text-terms-snapshot">{a.termsSnapshot}</p>
      </section>
      <div className="ls-alert" style={{ marginTop: 14 }}><InfoIcon /><span>هذا إيصال استلام داخلي لدى تطوير، وليس ترخيصاً صادراً ولا يعني بدء مراجعة حكومية. لا ترتبط المنصة بأي نظام حكومي معتمد.</span></div>
    </>
  );
}

function DocRow({ doc }: { doc: Document }) {
  const [err, setErr] = useState("");
  const dl = useDownloadDocument(doc.id, {
    query: { enabled: false, queryKey: getDownloadDocumentQueryKey(doc.id), gcTime: 0, retry: false },
    request: { responseType: "blob" },
  });
  const download = async () => {
    setErr("");
    const r = await dl.refetch();
    if (r.error || !(r.data instanceof Blob)) { setErr(errorText(r.error, "تعذّر تنزيل الملف.")); return; }
    const url = URL.createObjectURL(r.data);
    const link = document.createElement("a");
    link.href = url; link.download = doc.name;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  return (
    <div className="la-upload attached" style={{ padding: 10 }} data-testid={`row-document-${doc.id}`}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span className="la-file-icon"><FileText /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <strong style={{ display: "block", color: "#233952", fontSize: 11 }}>{doc.requirement}</strong>
          <span dir="auto" style={{ fontSize: 10, color: "#4b6455", overflowWrap: "anywhere" }}>{doc.name} — {formatSize(doc.size)}</span>
        </div>
        <button type="button" className="ls-icon" style={{ color: "#0b2044", background: "#fffdf6", borderColor: "#d4c29b" }} onClick={download} disabled={dl.isFetching} aria-label={`تنزيل ${doc.name}`} data-testid={`button-download-${doc.id}`}><Download /></button>
      </div>
      {err && <p className="la-error">{err}</p>}
    </div>
  );
}
