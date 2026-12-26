import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import {
  getGetCompanyQueryKey,
  getGetSubscriptionQueryKey,
  useGetCompany,
  useGetSubscription,
  type SubscriptionInvoice,
} from "@workspace/api-client-react";
import {
  AccountAssetDetailView,
  AccountAssetsListView,
  AccountDetailsView,
  AccountSubscriptionView,
  AccountSupportView,
} from "@/components/account-experience-ui";
import { AccountAssetsManager } from "@/components/account-assets-manager";
import { ErrorBox, Screen, Skeletons } from "@/components/shell";
import {
  addCompanyAsset,
  demoCompanies,
  getApprovedPracticeLicense,
  useDeveloperPrototypeState,
} from "@/lib/developer-prototype-store";
import { useAuthSession } from "@/lib/auth";
import { usePrototypeSession } from "@/lib/prototype-session";
import { errorText, formatDate } from "@/lib/tatwir";
import {
  getPrototypeSubscriptionRemainingDays,
  renewPrototypeAccountSubscription,
  usePrototypeAccountSubscription,
  type PrototypeAccountSubscription,
} from "@/lib/prototype-account-subscription";
import { AccountPasswordForm } from "./account";

const dateOnly = new Intl.DateTimeFormat("ar-OM", { dateStyle: "long", timeZone: "Asia/Muscat" });
const formatSubscriptionDate = (value: string) => dateOnly.format(new Date(value));
const SUPPORT_PHONE = "+968 80000099";

function useAccountContext() {
  const auth = useAuthSession();
  const prototypeSession = usePrototypeSession();
  const isPrototype = Boolean(!auth.data?.user && prototypeSession);
  const companyQuery = useGetCompany({
    query: {
      queryKey: getGetCompanyQueryKey(),
      staleTime: 60_000,
      enabled: !isPrototype,
    },
  });
  const prototypeState = useDeveloperPrototypeState();
  const approvedRequest = getApprovedPracticeLicense();
  const commercialRegister = isPrototype
    ? prototypeSession?.commercialRegister
      || approvedRequest?.practiceData?.commercialRegister
      || demoCompanies[0].commercialRegister
    : auth.data?.user?.commercialRegister || "";
  const practiceData = approvedRequest?.practiceData?.commercialRegister === commercialRegister
    ? approvedRequest.practiceData
    : undefined;
  const prototypeCompany = isPrototype
    ? demoCompanies.find((company) => company.commercialRegister === commercialRegister)
    : undefined;

  return {
    authUser: auth.data?.user ?? null,
    prototypeSession,
    isPrototype,
    company: companyQuery.data?.company ?? null,
    companyLoadError: !isPrototype && companyQuery.isError
      ? errorText(companyQuery.error, "تعذّر تحميل بيانات الشركة.")
      : null,
    commercialRegister,
    assets: prototypeState.assets.filter((asset) => asset.commercialRegister === commercialRegister),
    practiceData,
    prototypeCompany,
  };
}

export function AccountAssetsPage() {
  const { assets } = useAccountContext();
  const [, setLocation] = useLocation();
  return (
    <Screen tabs back="/account" caption="الأصول العقارية">
      <AccountAssetsListView
        assets={assets}
        onOpenAsset={(asset) => setLocation(`/account/assets/${encodeURIComponent(asset.id)}`)}
        onAddAsset={() => setLocation("/account/assets/new")}
      />
    </Screen>
  );
}

export function AccountAssetCreatePage() {
  const { assets, commercialRegister } = useAccountContext();
  const [, setLocation] = useLocation();
  return (
    <Screen tabs back="/account/assets" caption="إضافة أصل">
      <AccountAssetsManager
        assets={assets}
        commercialRegister={commercialRegister}
        onAddAsset={addCompanyAsset}
        mode="form"
        onAdded={() => setLocation("/account/assets")}
        onCancel={() => setLocation("/account/assets")}
      />
    </Screen>
  );
}

export function AccountAssetDetailPage() {
  const { assets } = useAccountContext();
  const [, params] = useRoute("/account/assets/:assetId");
  const asset = assets.find((entry) => entry.id === params?.assetId);
  return (
    <Screen tabs back="/account/assets" caption="تفاصيل الأصل">
      {asset
        ? <AccountAssetDetailView asset={asset} />
        : <div className="ls-card" role="status">
            <div className="ls-card-head"><h2>لم يتم العثور على الأصل</h2></div>
            <p className="ls-note">تحقق من قائمة الأصول المسجلة في حساب المؤسسة.</p>
          </div>}
    </Screen>
  );
}

export function AccountOrganizationPage() {
  const { authUser, prototypeSession, company, companyLoadError, commercialRegister, practiceData, prototypeCompany, isPrototype } = useAccountContext();
  const organization = {
    name: practiceData?.companyName
      || prototypeCompany?.name
      || company?.name
      || prototypeSession?.organizationName
      || prototypeSession?.companyDisplayName,
    companyType: practiceData?.companyType
      || prototypeCompany?.companyType
      || ((company || isPrototype) ? "مؤسسة تطوير عقاري" : null),
    commercialRegister: commercialRegister || null,
    crExpiryDate: practiceData?.crExpiryDate || prototypeCompany?.crExpiryDate,
    developmentActivity: practiceData?.developmentActivity || prototypeCompany?.developmentActivity,
    developerNumber: practiceData?.developerNumber || prototypeCompany?.developerNumber,
    email: practiceData?.email || authUser?.email || prototypeSession?.email,
    phone: practiceData?.phone || authUser?.phone || prototypeSession?.phone,
    officePhone: practiceData?.officePhone,
    website: practiceData?.website,
    address: practiceData?.permanentAddress,
  };
  return (
    <Screen tabs back="/account" caption="بيانات المؤسسة">
      {companyLoadError && <ErrorBox message={companyLoadError} />}
      <AccountDetailsView mode="organization" organization={organization} />
      {!isPrototype && authUser && <AccountPasswordForm />}
    </Screen>
  );
}

export function AccountDelegatePage() {
  const { practiceData, prototypeCompany } = useAccountContext();
  const delegate = practiceData?.delegate || prototypeCompany?.delegate;
  return (
    <Screen tabs back="/account" caption="المفوض بالتوقيع">
      <AccountDetailsView mode="delegate" delegate={delegate} />
    </Screen>
  );
}

export function AccountSupportPage() {
  return (
    <Screen tabs back="/account" caption="المساعدة والتواصل">
      <AccountSupportView phone={SUPPORT_PHONE} />
    </Screen>
  );
}

export function AccountSubscriptionPage() {
  const auth = useAuthSession();
  const prototypeSession = usePrototypeSession();
  const isPrototype = Boolean(!auth.data?.user && prototypeSession);
  return isPrototype && prototypeSession
    ? <PrototypeSubscriptionPage paymentDate={prototypeSession.paymentDate} />
    : <ServerSubscriptionPage />;
}

function PrototypeSubscriptionPage({ paymentDate }: { paymentDate: string }) {
  const prototypeSubscription = usePrototypeAccountSubscription(paymentDate);
  const [showInvoice, setShowInvoice] = useState(false);
  const [showRenewalNotice, setShowRenewalNotice] = useState(false);

  return (
    <Screen tabs back="/account" caption="الاشتراك والفواتير">
      <AccountSubscriptionView
        subscription={null}
        invoices={[]}
        localSubscription={prototypeSubscription.subscription}
        remainingDays={prototypeSubscription.remainingDays}
        renewalAvailable={prototypeSubscription.renewalAvailable}
        onRenew={() => {
          prototypeSubscription.renew();
          setShowRenewalNotice(true);
        }}
        onOpenLocalInvoice={() => setShowInvoice(true)}
      />
      {showRenewalNotice && (
        <p className="ae-local-simulation-note" role="status" data-testid="status-local-subscription-renewal">
          تمت محاكاة التجديد محليًا فقط، دون إرسال طلب إلى الخادم أو تغيير صلاحية الحساب.
        </p>
      )}
      {showInvoice && (
        <LocalSubscriptionInvoiceDialog
          subscription={prototypeSubscription.subscription}
          onClose={() => setShowInvoice(false)}
        />
      )}
    </Screen>
  );
}

function ServerSubscriptionPage() {
  const subscriptionQuery = useGetSubscription({ query: { queryKey: getGetSubscriptionQueryKey(), staleTime: 0 } });
  const [selectedInvoice, setSelectedInvoice] = useState<SubscriptionInvoice | null>(null);
  const [localRenewal, setLocalRenewal] = useState<PrototypeAccountSubscription | null>(null);
  const [showLocalInvoice, setShowLocalInvoice] = useState(false);
  const [showRenewalNotice, setShowRenewalNotice] = useState(false);
  const subscription = subscriptionQuery.data?.subscription ?? null;
  const invoices = subscriptionQuery.data?.invoices ?? [];
  const actualRemainingDays = subscription?.expiresAt
    ? getPrototypeSubscriptionRemainingDays(subscription.expiresAt)
    : null;
  const displayedRemainingDays = localRenewal
    ? getPrototypeSubscriptionRemainingDays(localRenewal.expiresAt)
    : actualRemainingDays;
  const renewalAvailable = Boolean(subscription && displayedRemainingDays !== null && displayedRemainingDays <= 30);

  function simulateLocalRenewal() {
    if (!subscription) return;
    const now = Date.now();
    const today = new Date(now).toISOString().slice(0, 10);
    const baseline = localRenewal ?? {
      startsAt: toDateOnly(subscription.startsAt) || today,
      expiresAt: toDateOnly(subscription.expiresAt) || today,
      invoiceNumber: invoices[0]?.invoiceNumber || `EAM-TEST-${today.slice(0, 4)}-${String(subscription.renewalCount + 1).padStart(4, "0")}`,
      invoiceIssuedAt: toDateOnly(invoices[0]?.issuedAt) || today,
      renewalCount: subscription.renewalCount,
    };
    setLocalRenewal(renewPrototypeAccountSubscription(baseline, now));
    setShowRenewalNotice(true);
  }

  return (
    <Screen tabs back="/account" caption="الاشتراك والفواتير">
      {subscriptionQuery.isLoading && <Skeletons count={2} height={72} />}
      {subscriptionQuery.isError && (
        <ErrorBox
          message={errorText(subscriptionQuery.error, "تعذّر تحميل بيانات الاشتراك.")}
          onRetry={() => void subscriptionQuery.refetch()}
        />
      )}
      <AccountSubscriptionView
        subscription={subscription}
        invoices={invoices}
        localSubscription={localRenewal ?? undefined}
        remainingDays={displayedRemainingDays}
        renewalAvailable={renewalAvailable}
        onOpenInvoice={setSelectedInvoice}
        onOpenLocalInvoice={() => setShowLocalInvoice(true)}
        onRenew={simulateLocalRenewal}
      />
      {showRenewalNotice && (
        <p className="ae-local-simulation-note" role="status" data-testid="status-local-subscription-renewal">
          تمت محاكاة التجديد محليًا فقط؛ لم يُرسل أي طلب دفع ولم يتغير الاشتراك الفعلي أو صلاحية الحساب.
        </p>
      )}
      {selectedInvoice && (
        <div className="th-sheet-backdrop" role="presentation" onClick={() => setSelectedInvoice(null)}>
          <section
            className="th-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="invoice-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="th-sheet-head">
              <strong id="invoice-title">فاتورة اشتراك تجريبية</strong>
              <button type="button" aria-label="إغلاق" onClick={() => setSelectedInvoice(null)}>×</button>
            </div>
            <div className="ls-muted-card">
              <h3 dir="ltr">{selectedInvoice.invoiceNumber}</h3>
              <p>اشتراك مؤسسي سنوي · {selectedInvoice.isRenewal ? "تجديد" : "اشتراك جديد"}</p>
              <p>المبلغ: {selectedInvoice.amountOmr} ريال عماني — محاكاة.</p>
              <p>تاريخ الإصدار: {formatDate(selectedInvoice.issuedAt)}</p>
              <p>فترة الاشتراك: {formatSubscriptionDate(selectedInvoice.periodStart)} – {formatSubscriptionDate(selectedInvoice.periodEnd)}</p>
            </div>
            <button type="button" className="ls-primary" onClick={() => window.print()}>طباعة الفاتورة</button>
            <button type="button" className="th-secondary-btn" style={{ width: "100%", marginTop: 8 }} onClick={() => setSelectedInvoice(null)}>إغلاق</button>
          </section>
        </div>
      )}
      {showLocalInvoice && localRenewal && (
        <LocalSubscriptionInvoiceDialog
          subscription={localRenewal}
          onClose={() => setShowLocalInvoice(false)}
        />
      )}
    </Screen>
  );
}

function toDateOnly(value: string | null | undefined) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
}

function LocalSubscriptionInvoiceDialog({
  subscription,
  onClose,
}: {
  subscription: PrototypeAccountSubscription;
  onClose: () => void;
}) {
  return (
    <div className="th-sheet-backdrop" role="presentation" onClick={onClose}>
      <section
        className="th-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="local-invoice-title"
        onClick={(event) => event.stopPropagation()}
        data-testid="dialog-local-subscription-invoice"
      >
        <div className="th-sheet-head">
          <strong id="local-invoice-title">فاتورة اشتراك تجريبية</strong>
          <button type="button" aria-label="إغلاق" onClick={onClose}>×</button>
        </div>
        <div className="ls-muted-card">
          <h3 dir="ltr">{subscription.invoiceNumber}</h3>
          <p>اشتراك مؤسسي سنوي · محاكاة محلية</p>
          <p>المبلغ: 100 ريال عماني — لا يتم تحصيل أي مبلغ.</p>
          <p>تاريخ الإصدار: {formatDate(subscription.invoiceIssuedAt)}</p>
          <p>فترة الاشتراك: {formatSubscriptionDate(subscription.startsAt)} – {formatSubscriptionDate(subscription.expiresAt)}</p>
        </div>
        <button type="button" className="ls-primary" onClick={() => window.print()}>طباعة الفاتورة</button>
        <button type="button" className="th-secondary-btn" style={{ width: "100%", marginTop: 8 }} onClick={onClose}>إغلاق</button>
      </section>
    </div>
  );
}

