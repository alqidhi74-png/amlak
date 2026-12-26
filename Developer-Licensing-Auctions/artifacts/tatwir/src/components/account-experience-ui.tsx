import { useState, type ReactNode } from "react";
import { ArrowLeft, Building2, ChevronLeft, FileText, Headphones, MapPin, Phone, ReceiptText, ShieldCheck } from "lucide-react";
import type { Subscription, SubscriptionInvoice } from "@workspace/api-client-react";
import type { CompanyAsset } from "@/lib/developer-prototype-store";
import type { PrototypeAccountSubscription } from "@/lib/prototype-account-subscription";
import "./account-experience-ui.css";

export type AccountHomeViewProps = {
  companyName?: string;
  companyDescription?: string;
  subscriptionStatus?: string;
  commercialRegister?: string | null;
  onNavigate: (destination: "organization" | "delegate" | "subscription" | "assets" | "support") => void;
  onSignOut: () => void;
};

const settingsItems = [
  { id: "organization", title: "بيانات المؤسسة", description: "السجل التجاري وبيانات التواصل", icon: Building2 },
  { id: "delegate", title: "المفوض بالتوقيع", description: "بيانات المفوض المعتمد", icon: ShieldCheck },
  { id: "subscription", title: "الاشتراك والفواتير", description: "الاشتراك السنوي وتاريخ الانتهاء", icon: ReceiptText },
  { id: "assets", title: "الأصول العقارية", description: "إدارة الأراضي والأصول المسجلة", icon: MapPin },
  { id: "support", title: "المساعدة والتواصل", description: "", icon: Headphones },
] as const;

export function AccountHomeView({
  companyName = "سما للتطوير العقاري",
  companyDescription = "مؤسسة تطوير عقاري",
  subscriptionStatus,
  commercialRegister,
  onNavigate,
  onSignOut,
}: AccountHomeViewProps) {
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  return (
    <div className="account-experience" dir="rtl" lang="ar">
      <header className="ae-home-heading">
        <span className="ae-kicker">ملف المؤسسة</span>
        <h1>حسابي</h1>
      </header>

      <section className="ae-identity" aria-label="هوية المؤسسة">
        <span className="ae-building-mark" aria-hidden="true"><Building2 size={22} strokeWidth={1.6} /></span>
        <div className="ae-identity-copy">
          <div className="ae-identity-title">
            <h2>{companyName}</h2>
            {subscriptionStatus && <span className="ae-status">{subscriptionStatus}</span>}
          </div>
          <p>{companyDescription}</p>
          <div className="ae-register" data-testid="text-account-commercial-register">
            <strong>رقم السجل التجاري:</strong>
            <b dir="ltr">{commercialRegister || "غير متوفر"}</b>
          </div>
        </div>
      </section>

      <nav className="ae-settings-list" aria-label="إعدادات الحساب">
        {settingsItems.map(({ id, title, description, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="ae-setting-link"
            onClick={() => onNavigate(id)}
            data-testid={`account-setting-${id}`}
          >
            <span className="ae-setting-icon" aria-hidden="true"><Icon size={17} strokeWidth={1.7} /></span>
            <span className="ae-setting-copy">
              <strong>{title}</strong>
              {description && <small>{description}</small>}
            </span>
            <ChevronLeft className="ae-chevron" size={16} aria-hidden="true" />
          </button>
        ))}
      </nav>

      <button
        type="button"
        className="ae-signout"
        onClick={() => setConfirmSignOut(true)}
        data-testid="button-account-sign-out"
      >
        تسجيل الخروج
      </button>
      {confirmSignOut && (
        <div className="ae-signout-backdrop" role="presentation" onClick={() => setConfirmSignOut(false)}>
          <section
            className="ae-signout-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-signout-title"
            onClick={(event) => event.stopPropagation()}
            data-testid="dialog-account-sign-out"
          >
            <h2 id="account-signout-title">هل تريد تسجيل الخروج؟</h2>
            <div className="ae-signout-actions">
              <button
                type="button"
                className="ae-signout-cancel"
                onClick={() => setConfirmSignOut(false)}
                data-testid="button-cancel-account-sign-out"
              >
                إلغاء
              </button>
              <button
                type="button"
                className="ae-signout-confirm"
                onClick={() => {
                  setConfirmSignOut(false);
                  onSignOut();
                }}
                data-testid="button-confirm-account-sign-out"
              >
                تسجيل الخروج
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export type AccountAssetsListViewProps = {
  assets: CompanyAsset[];
  onOpenAsset: (asset: CompanyAsset) => void;
  addAssetForm?: ReactNode;
  onAddAsset?: () => void;
};

export function AccountAssetsListView({ assets, onOpenAsset, addAssetForm, onAddAsset }: AccountAssetsListViewProps) {
  return (
    <div className="account-experience ae-subpage" dir="rtl" lang="ar">
      <header className="ae-page-heading">
        <span className="ae-kicker">ملف المؤسسة</span>
        <div className="ae-heading-row"><h1>الأصول العقارية</h1><span className="ae-count">{assets.length} أصل</span></div>
        <p>الأراضي والأصول المرتبطة بالسجل التجاري.</p>
      </header>
      {assets.length > 0 ? (
        <div className="ae-asset-list" aria-label="الأصول المسجلة">
          {assets.map((asset) => (
            <button key={asset.id} type="button" className="ae-asset-row" onClick={() => onOpenAsset(asset)} data-testid={`link-asset-detail-${asset.id}`}>
              <span className="ae-asset-symbol" aria-hidden="true"><MapPin size={17} /></span>
              <span className="ae-asset-main">
                <strong>{asset.assetName}</strong>
                <small>{asset.governorate} · {asset.wilayat}</small>
              </span>
              <span className="ae-asset-number" dir="ltr">{asset.plotNumber}</span>
              <ChevronLeft size={16} className="ae-chevron" aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : (
        <div className="ae-empty" role="status">
          <span className="ae-empty-mark" aria-hidden="true"><MapPin size={20} /></span>
          <strong>لا توجد أصول مسجلة</strong>
          <p>تظهر الأصول هنا بعد إضافتها إلى ملف المؤسسة.</p>
        </div>
      )}
      {addAssetForm && <section className="ae-add-asset" aria-label="إضافة أصل">{addAssetForm}</section>}
      {!addAssetForm && onAddAsset && (
        <button type="button" className="ae-action-button" onClick={onAddAsset}>إضافة أصل جديد</button>
      )}
    </div>
  );
}

export type AccountAssetDetailViewProps = {
  asset: CompanyAsset;
  onBack?: () => void;
};

export function AccountAssetDetailView({ asset, onBack }: AccountAssetDetailViewProps) {
  return (
    <div className="account-experience ae-subpage" dir="rtl" lang="ar">
      <header className="ae-page-heading">
        {onBack && <button type="button" className="ae-back-button" onClick={onBack}><ArrowLeft size={15} /> العودة إلى الأصول</button>}
        <span className="ae-kicker">تفاصيل الأصل</span>
        <h1>{asset.assetName}</h1>
        <p>{asset.governorate} · {asset.wilayat}</p>
      </header>
      <section className="ae-detail-panel" aria-label="بيانات الأصل">
        <DetailRow label="رقم الرسم المساحي" value={asset.surveyNumber} ltr />
        <DetailRow label="رقم القطعة" value={asset.plotNumber} ltr />
        <DetailRow label="المحافظة" value={asset.governorate} />
        <DetailRow label="الولاية" value={asset.wilayat} />
        <DetailRow label="المساحة" value={`${asset.areaSqm} م²`} />
        <DetailRow label="نوع الحيازة" value={asset.tenureType} />
        <DetailRow label="رقم السجل التجاري" value={asset.commercialRegister} ltr />
      </section>
    </div>
  );
}

export type AccountDetailsViewProps = {
  mode: "organization" | "delegate";
  organization?: {
    name?: string | null;
    companyType?: string | null;
    commercialRegister?: string | null;
    crExpiryDate?: string | null;
    developmentActivity?: string | null;
    developerNumber?: string | null;
    officePhone?: string | null;
    website?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
  };
  delegate?: {
    fullNameAr?: string | null;
    civilId?: string | null;
    birthDate?: string | null;
    civilIdExpiry?: string | null;
    roleTitle?: string | null;
  };
  onEdit?: () => void;
};

export function AccountDetailsView({ mode, organization = {}, delegate = {}, onEdit }: AccountDetailsViewProps) {
  const isOrganization = mode === "organization";
  const rows: Array<{ label: string; value: string | null | undefined; ltr?: boolean; wide?: boolean }> = isOrganization
    ? [
        { label: "اسم المؤسسة", value: organization.name, wide: true },
        { label: "رقم السجل التجاري", value: organization.commercialRegister, ltr: true },
        { label: "رقم المطور التجريبي", value: organization.developerNumber, ltr: true },
        { label: "الشكل القانوني للمؤسسة", value: organization.companyType, wide: true },
        { label: "نشاط المؤسسة", value: organization.developmentActivity || "تطوير عقاري", wide: true },
        { label: "تاريخ انتهاء السجل التجاري", value: formatAccountDate(organization.crExpiryDate) },
        { label: "المقر الدائم", value: organization.address, wide: true },
        { label: "رقم الهاتف", value: organization.phone, ltr: true },
        { label: "رقم هاتف المكتب", value: organization.officePhone, ltr: true },
        { label: "البريد الإلكتروني", value: organization.email, ltr: true, wide: true },
        ...(organization.website ? [{ label: "الموقع الإلكتروني", value: organization.website, ltr: true, wide: true }] : []),
      ]
    : [
        { label: "اسم المفوض", value: delegate.fullNameAr, wide: true },
        { label: "الرقم المدني", value: delegate.civilId, ltr: true },
        { label: "صفة المفوض", value: delegate.roleTitle, wide: true },
        { label: "تاريخ الميلاد", value: formatAccountDate(delegate.birthDate) },
        { label: "تاريخ انتهاء البطاقة المدنية", value: formatAccountDate(delegate.civilIdExpiry) },
      ];
  return (
    <div className="account-experience ae-subpage" dir="rtl" lang="ar">
      <header className="ae-page-heading">
        <span className="ae-kicker">ملف المؤسسة</span>
        <h1>{isOrganization ? "بيانات المؤسسة" : "المفوض بالتوقيع"}</h1>
      </header>
      <section className="ae-detail-panel ae-detail-panel--cards" aria-label={isOrganization ? "بيانات المؤسسة" : "بيانات المفوض"}>
        {rows.map(({ label, value, ltr, wide }) => (
          <AccountDetailCell key={label} label={label} value={value || "غير متوفر"} ltr={ltr} wide={wide} />
        ))}
      </section>
      {onEdit && <button type="button" className="ae-action-button ae-secondary-action" onClick={onEdit}>تحديث البيانات</button>}
    </div>
  );
}

export type AccountSubscriptionViewProps = {
  subscription: Subscription | null;
  invoices: SubscriptionInvoice[];
  localSubscription?: PrototypeAccountSubscription;
  remainingDays?: number | null;
  renewalAvailable?: boolean;
  onOpenInvoice?: (invoice: SubscriptionInvoice) => void;
  onOpenLocalInvoice?: () => void;
  onRenew?: () => void;
};

const omaniDate = new Intl.DateTimeFormat("ar-OM", { dateStyle: "long", timeZone: "Asia/Muscat" });
function formatAccountDate(value: string | null | undefined) {
  if (!value) return "غير متوفر";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : omaniDate.format(date);
}

export function AccountSubscriptionView({
  subscription,
  invoices,
  localSubscription,
  remainingDays,
  renewalAvailable = false,
  onOpenInvoice,
  onOpenLocalInvoice,
  onRenew,
}: AccountSubscriptionViewProps) {
  const subscriptionStatus = localSubscription
    ? (remainingDays === undefined || remainingDays === null || remainingDays >= 0 ? "نشط" : "منتهي")
    : subscription
      ? (subscription.active ? "نشط" : "منتهي")
      : "غير مفعّل";
  const startsAt = localSubscription?.startsAt ?? subscription?.startsAt;
  const expiresAt = localSubscription?.expiresAt ?? subscription?.expiresAt;
  const invoiceNumber = localSubscription?.invoiceNumber ?? invoices[0]?.invoiceNumber;
  const invoiceIssuedAt = localSubscription?.invoiceIssuedAt ?? invoices[0]?.issuedAt;
  const invoiceLabel = localSubscription ? "رقم الفاتورة التجريبية" : "رقم الفاتورة";

  return (
    <div className="account-experience ae-subpage" dir="rtl" lang="ar">
      <header className="ae-page-heading">
        <span className="ae-kicker">ملف المؤسسة</span>
        <h1>الاشتراك والفواتير</h1>
      </header>
      <section className="ae-subscription-summary">
        <div className="ae-subscription-symbol" aria-hidden="true"><ReceiptText size={20} /></div>
        <div>
          <span className="ae-muted-label">حالة الاشتراك</span>
          <strong data-testid="text-subscription-status">{subscriptionStatus}</strong>
        </div>
        <span className="ae-annual">اشتراك سنوي</span>
      </section>
      <section className="ae-detail-panel ae-detail-panel--cards" aria-label="تفاصيل الاشتراك">
        <AccountDetailCell label="نوع الاشتراك" value="اشتراك مؤسسي سنوي" wide />
        <AccountDetailCell label="قيمة الاشتراك" value="100 ر.ع" />
        <AccountDetailCell label="حالة الاشتراك" value={subscriptionStatus} />
        <AccountDetailCell label="تاريخ بداية الاشتراك" value={formatAccountDate(startsAt)} />
        <AccountDetailCell label="تاريخ انتهاء الاشتراك" value={formatAccountDate(expiresAt)} />
        <AccountDetailCell label="المدة المتبقية" value={formatRemainingDays(remainingDays)} />
        <AccountDetailCell label={invoiceLabel} value={invoiceNumber || "غير متوفر"} ltr wide />
      </section>
      <section className="ae-invoices">
        <div className="ae-section-heading"><h2>الفواتير</h2><span>{localSubscription ? invoices.length + 1 : invoices.length}</span></div>
        {localSubscription && (
          <article className="ae-invoice-row" data-testid="card-prototype-subscription-invoice">
            <span className="ae-invoice-icon" aria-hidden="true"><FileText size={16} /></span>
            <span className="ae-invoice-copy">
              <strong dir="ltr">{localSubscription.invoiceNumber}</strong>
              <small>{formatAccountDate(invoiceIssuedAt)}</small>
            </span>
            <span className="ae-invoice-amount">100 ر.ع</span>
            <button
              type="button"
              className="ae-invoice-view"
              onClick={onOpenLocalInvoice}
              data-testid="button-view-prototype-invoice"
            >
              عرض الفاتورة
            </button>
          </article>
        )}
        {invoices.map((invoice) => (
          <article className="ae-invoice-row" key={invoice.id} data-testid={`card-subscription-invoice-${invoice.id}`}>
            <span className="ae-invoice-icon" aria-hidden="true"><FileText size={16} /></span>
            <span className="ae-invoice-copy">
              <strong dir="ltr">{invoice.invoiceNumber}</strong>
              <small>{formatAccountDate(invoice.issuedAt)}</small>
            </span>
            <span className="ae-invoice-amount">{invoice.amountOmr} ر.ع</span>
            <button
              type="button"
              className="ae-invoice-view"
              onClick={() => onOpenInvoice?.(invoice)}
              disabled={!onOpenInvoice}
              data-testid={`button-view-invoice-${invoice.id}`}
            >
              عرض الفاتورة
            </button>
          </article>
        ))}
        {!localSubscription && !invoices.length && (
          <div className="ae-empty ae-empty--short"><span>لا توجد فواتير مسجلة</span></div>
        )}
      </section>
      {renewalAvailable && (
        <button
          type="button"
          className="ae-action-button ae-renew-subscription"
          onClick={onRenew}
          disabled={!onRenew}
          data-testid="button-renew-subscription"
        >
          تجديد الاشتراك
        </button>
      )}
    </div>
  );
}

export type AccountSupportViewProps = {
  phone: string;
  email?: string | null;
  availability?: string;
  onCall?: () => void;
};

export function AccountSupportView({ phone, email, availability, onCall }: AccountSupportViewProps) {
  const normalizedPhone = phone.replace(/[^\d+]/g, "");
  return (
    <div className="account-experience ae-subpage" dir="rtl" lang="ar">
      <header className="ae-page-heading">
        <span className="ae-kicker">نحن هنا للمساعدة</span>
        <h1>المساعدة والتواصل</h1>
        <p>تواصل مع فريق الدعم عند الحاجة.</p>
      </header>
      <section className="ae-support-panel">
        <span className="ae-support-symbol" aria-hidden="true"><Headphones size={20} /></span>
        <div className="ae-support-copy">
          <strong>فريق دعم الشركات</strong>
          {availability && <span>{availability}</span>}
        </div>
        <span className="ae-support-phone" dir="ltr">{phone}</span>
        {email && <div className="ae-support-email">{email}</div>}
        <a className="ae-call-link" href={`tel:${normalizedPhone}`} onClick={onCall} data-testid="link-account-support-call">
          <Phone size={16} aria-hidden="true" /> اتصال بفريق الدعم
        </a>
      </section>
    </div>
  );
}

function DetailRow({ label, value, ltr = false }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div className="ae-detail-row">
      <span>{label}</span>
      <strong dir={ltr ? "ltr" : undefined}>{value}</strong>
    </div>
  );
}

function AccountDetailCell({
  label,
  value,
  ltr = false,
  wide = false,
}: {
  label: string;
  value: string;
  ltr?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={`ae-detail-row${wide ? " ae-detail-row--wide" : ""}`} data-testid={`account-detail-${label}`}>
      <span>{label}</span>
      <strong dir={ltr ? "ltr" : undefined}>{value}</strong>
    </div>
  );
}

function formatRemainingDays(days: number | null | undefined) {
  if (days === null || days === undefined) return "غير متوفر";
  const amount = new Intl.NumberFormat("ar-OM").format(Math.abs(days));
  if (days < 0) return `منتهٍ منذ ${amount} يوم`;
  if (days === 0) return "ينتهي اليوم";
  return `متبقي ${amount} يوم`;
}
