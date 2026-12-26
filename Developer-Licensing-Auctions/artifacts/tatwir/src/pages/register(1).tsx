import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { Screen } from "@/components/shell";
import { setPrototypeSession } from "@/lib/prototype-session";

type AccountType = "organization" | "individual";
type PlanId = "annual-100" | "single-39";
type PaymentMethod = "apple-pay" | "visa";
type IdentityDemoState = "idle" | "checking" | "verified";
type Step =
  | "accountType"
  | "plan"
  | "organization"
  | "foreignDetails"
  | "companySize"
  | "email"
  | "payment"
  | "paymentSuccess"
  | "activation"
  | "details"
  | "summary";

const omanOrganizationStages: { step: Step; label: string }[] = [
  { step: "organization", label: "بيانات المؤسسة" },
  { step: "email", label: "تعيين تفاصيل الحساب" },
  { step: "plan", label: "الباقة" },
  { step: "payment", label: "الدفع" },
  { step: "paymentSuccess", label: "تأكيد الدفع" },
  { step: "activation", label: "إنشاء الحساب" },
];

const outsideOrganizationStages: { step: Step; label: string }[] = [
  { step: "foreignDetails", label: "تفاصيل الشركة" },
  { step: "companySize", label: "تفاصيل الحساب" },
  { step: "plan", label: "الباقة" },
  { step: "payment", label: "الدفع" },
  { step: "paymentSuccess", label: "تأكيد الدفع" },
  { step: "activation", label: "إنشاء الحساب" },
];

const omanCompanyTypes = [
  "البنوك",
  "شركة استشارية",
  "شركة التثمين",
  "وسيط",
  "مؤسسة مالية",
  "شركة بناء",
  "شركة التدقيق",
  "مطور",
  "أخرى",
];

const countryOptions = [
  "الإمارات العربية المتحدة",
  "المملكة العربية السعودية",
  "قطر",
  "الكويت",
  "البحرين",
  "الأردن",
  "مصر",
  "لبنان",
  "المغرب",
  "تونس",
  "المملكة المتحدة",
  "الولايات المتحدة الأمريكية",
  "ألمانيا",
  "فرنسا",
  "إيطاليا",
  "إسبانيا",
  "سويسرا",
  "هولندا",
  "تركيا",
  "الهند",
  "الصين",
  "سنغافورة",
  "ماليزيا",
  "اليابان",
  "كوريا الجنوبية",
  "كندا",
  "أستراليا",
  "دولة أخرى",
];

const companySizeOptions = [
  { value: "صغرى (1 – 10 موظفين)", label: "مؤسسة صغرى", hint: "1 – 10 موظفين" },
  { value: "صغيرة (11 – 50 موظفاً)", label: "مؤسسة صغيرة", hint: "11 – 50 موظفاً" },
  { value: "متوسطة (51 – 250 موظفاً)", label: "مؤسسة متوسطة", hint: "51 – 250 موظفاً" },
  { value: "كبيرة (أكثر من 250 موظفاً)", label: "مؤسسة كبيرة", hint: "أكثر من 250 موظفاً" },
];

const orgAnnualFeatures = {
  included: [
    "مشاركات غير محدودة في خدمات حق الانتفاع (المزادات، الفرص الاستثمارية، اختر واستثمر، اقترح مشروعك)",
    "تعيين مقدمي الخدمة لإدارة الأصول (المطورين، الوسطاء، المستشارين)",
    "تصاريح التطوير العقاري",
    "إدارة المشاريع",
    "إدارة الأصول",
  ],
  excluded: [] as string[],
};

const individualAnnualFeatures = {
  included: [
    "مشاركات غير محدودة في مزادات البيع",
    "مشاركة غير محدودة في مزادات الانتفاع",
    "إدارة الأصول العقارية",
    "تعيين مقدمي الخدمة لإدارة أصولك (المطورين، الوسطاء، المستشارين)",
  ],
  excluded: [
    "يجب أن تكون مؤسسة للمشاركة في اختر واستثمر / الفرص الاستثمارية / اقترح مشروعك",
    "هذه الباقة لا تشمل إدارة المشاريع",
  ],
};

const orgSingleFeatures = {
  included: ["المشاركة لمرة واحدة في إحدى خدمات حق الانتفاع"],
  excluded: [
    "مشاركات غير محدودة في خدمات حق الانتفاع (المزادات، الفرص الاستثمارية، اختر واستثمر، اقترح مشروعك)",
    "تعيين مقدمي الخدمة لإدارة الأصول (المطورين، الوسطاء، المستشارين)",
    "تصاريح التطوير العقاري",
    "إدارة المشاريع",
    "إدارة الأصول",
  ],
};

const individualSingleFeatures = {
  included: ["مشاركة واحدة في مزادات أراضي حق الانتفاع"],
  excluded: [
    "مشاركات غير محدودة في مزادات البيع ومزادات الانتفاع",
    "إدارة الأصول العقارية أو إدارة المشاريع",
    "تعيين مقدمي الخدمة لإدارة أصولك",
  ],
};

export default function Register() {
  const [, setLocation] = useLocation();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const clearFieldError = (key: string) =>
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));
  const [accountType, setAccountType] = useState<AccountType | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("annual-100");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("apple-pay");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [formError, setFormError] = useState("");
  const [step, setStep] = useState<Step>("accountType");

  function validateCommercialRegister(value: string) {
    return /^\d{7}$/.test(value.trim());
  }
  function validateCivilId(value: string) {
    return /^\d{8,9}$/.test(value.trim());
  }
  function validateEmail(value: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }
  function validatePhone(value: string) {
    const cleaned = value.trim().replace(/[\s\-()]/g, "");
    return /^(\+?968)?[279]\d{7}$/.test(cleaned) || /^\+\d{8,15}$/.test(cleaned);
  }
  function validateBirthDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const birth = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(birth.getTime())) return false;
    const now = new Date();
    const minAgeDate = new Date(Date.UTC(now.getUTCFullYear() - 18, now.getUTCMonth(), now.getUTCDate()));
    return birth <= minAgeDate && birth.getUTCFullYear() >= 1900;
  }
  const [singleConfirmOpen, setSingleConfirmOpen] = useState(false);

  const [registrationScope, setRegistrationScope] = useState<"oman" | "outside" | null>(null);
  const [commercialRegister, setCommercialRegister] = useState("");
  const [companyType, setCompanyType] = useState("");
  const [country, setCountry] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [foreignEmail, setForeignEmail] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [civilId, setCivilId] = useState("");
  const [identityDemoState, setIdentityDemoState] = useState<IdentityDemoState>("idle");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const isOrganizationFlow = accountType === "organization";
  const organizationFlowStages =
    registrationScope === "outside"
      ? outsideOrganizationStages
      : omanOrganizationStages;
  const organizationStageIndex = Math.max(
    0,
    organizationFlowStages.findIndex((stage) => stage.step === step),
  );
  const planPrice = selectedPlan === "annual-100" ? 100 : 39;
  const planTitle =
    selectedPlan === "annual-100"
      ? "اشتراك سنوي للمؤسسة"
      : "مشاركة واحدة في خدمات حق الانتفاع";

  const annualFeatures =
    accountType === "organization" ? orgAnnualFeatures : individualAnnualFeatures;

  const singleFeatures =
    accountType === "organization" ? orgSingleFeatures : individualSingleFeatures;

  const activeFeatures =
    selectedPlan === "annual-100" ? annualFeatures : singleFeatures;
  const signUpEmail = accountType === "organization" && registrationScope === "outside" ? foreignEmail : email;

  function passwordField(id = "reg-password") {
    return (
      <>
        <label className="ls-field-label" htmlFor={id}>كلمة المرور</label>
        <div className="reg-password-field">
          <input
            id={id}
            className="ls-input"
            type={showPassword ? "text" : "password"}
            dir="ltr"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="أنشئ كلمة مرور"
            data-testid="input-register-password"
          />
          <button
            type="button"
            className="reg-password-toggle"
            aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
            data-testid="button-toggle-register-password"
          >
            {showPassword ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
          </button>
        </div>
        {fieldErrors.password && <p className="reg-auth-error" role="alert">{fieldErrors.password}</p>}
        <label className="ls-field-label" htmlFor={`${id}-confirm`}>أعد كتابة كلمة المرور</label>
        <div className="reg-password-field">
          <input
            id={`${id}-confirm`}
            className="ls-input"
            type={showConfirmPassword ? "text" : "password"}
            dir="ltr"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="أعد كتابة كلمة المرور"
            aria-invalid={confirmPassword.length > 0 && password !== confirmPassword}
            data-testid="input-register-password-confirm"
          />
          <button
            type="button"
            className="reg-password-toggle"
            aria-label={showConfirmPassword ? "إخفاء تأكيد كلمة المرور" : "إظهار تأكيد كلمة المرور"}
            aria-pressed={showConfirmPassword}
            onClick={() => setShowConfirmPassword((visible) => !visible)}
            data-testid="button-toggle-register-password-confirm"
          >
            {showConfirmPassword ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
          </button>
        </div>
        {((confirmPassword.length > 0 && password !== confirmPassword) || fieldErrors.confirmPassword) && (
          <p className="reg-auth-error" role="alert">{fieldErrors.confirmPassword || "كلمتا المرور غير متطابقتين."}</p>
        )}
      </>
    );
  }

  function completePrototypeAccount() {
    setPrototypeSession({
      accountType: accountType ?? "organization",
      registrationScope,
      companyDisplayName: organizationName || companyType || "سما للتطوير العقاري",
      companyType: companyType || "مؤسسة مسجلة",
      commercialRegister,
      organizationName,
      country: country || "سلطنة عُمان",
      companySize,
      email: signUpEmail,
      phone: phone.trim(),
      planTitle,
      planPrice,
      paymentMethod,
      paymentReference: "",
      paymentDate: "",
    });
    setPassword("");
    setConfirmPassword("");
    setLocation("/");
  }

  function handleSelectPlan(plan: PlanId) {
    if (plan === "single-39" && selectedPlan !== "single-39") {
      setSingleConfirmOpen(true);
      return;
    }
    setSelectedPlan(plan);
  }

  function handleDetailsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errs: Record<string, string> = {};
    if (accountType === "organization") {
      if (!registrationScope) errs.scope = "اختر نطاق تسجيل المؤسسة.";
      if (!validateCommercialRegister(commercialRegister)) errs.commercialRegister = "رقم السجل التجاري يجب أن يتكون من 7 أرقام.";
      if (!companyType.trim()) errs.companyType = "أدخل نوع الشركة.";
    } else {
      if (!validateCivilId(civilId)) errs.civilId = "رقم البطاقة المدنية يجب أن يتكون من 8 إلى 9 أرقام.";
      if (!validateBirthDate(birthDate)) errs.birthDate = "أدخل تاريخ ميلاد صحيحًا (العمر 18 سنة فأكثر).";
    }
    if (!validateEmail(email)) errs.email = "أدخل بريدًا إلكترونيًا صحيحًا.";
    if (!validatePhone(phone)) errs.phone = "أدخل رقم هاتف صحيحًا (8 أرقام لعُمان أو بصيغة دولية صحيحة).";
    if (password.length < 8) errs.password = "كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.";
    if (password !== confirmPassword) errs.confirmPassword = "كلمتا المرور غير متطابقتين.";
    setFieldErrors(errs);
    setFormError("");
    if (Object.keys(errs).length > 0) return;
    setStep("plan");
  }

  function handlePlanContinue() {
    setStep("payment");
  }

  function simulateRegistrationPayment() {
    if (paymentMethod === "visa") {
      const cardDigits = cardNumber.replace(/\D/g, "");
      const [month] = cardExpiry.split("/").map(Number);
      const validExpiry = /^\d{2}\/\d{2}$/.test(cardExpiry) && month >= 1 && month <= 12;
      if (cardDigits.length !== 12 || !validExpiry || !/^\d{3}$/.test(cardCvv)) {
        setPaymentError("أدخل 12 رقمًا للبطاقة، وتاريخًا بصيغة MM/YY، ورمزًا من 3 أرقام.");
        return;
      }
    }
    const ref = `EMR-${Date.now().toString().slice(-6)}`;
    const dateLabel = new Date().toLocaleDateString("ar-OM", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    setPaymentError("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setPaymentReference(ref);
    setPaymentDate(dateLabel);
    setPrototypeSession({
      accountType: accountType ?? "organization",
      registrationScope,
      companyDisplayName: organizationName || companyType || "مؤسسة مسجلة",
      companyType: companyType || "مؤسسة مسجلة",
      commercialRegister,
      organizationName,
      country: country || "سلطنة عُمان",
      companySize,
      email: signUpEmail,
      phone,
      planTitle,
      planPrice,
      paymentMethod,
      paymentReference: ref,
      paymentDate: dateLabel,
    });
    setStep("paymentSuccess");
  }

  function advanceTo(event: FormEvent<HTMLFormElement>, nextStep: Step) {
    event.preventDefault();
    const errs: Record<string, string> = {};
    if (step === "organization") {
      if (!validateCommercialRegister(commercialRegister)) errs.commercialRegister = "رقم السجل التجاري يجب أن يتكون من 7 أرقام.";
      if (!companyType) errs.companyType = "اختر نوع الشركة.";
      if (!validateCivilId(civilId)) errs.civilId = "الرقم المدني يجب أن يتكون من 8 إلى 9 أرقام.";
    } else if (step === "foreignDetails") {
      if (!country) errs.country = "اختر الدولة.";
      if (organizationName.trim().length < 2) errs.organizationName = "أدخل اسم المؤسسة (حرفين على الأقل).";
    } else if (step === "companySize") {
      if (!companySize) errs.companySize = "اختر حجم الشركة.";
      if (!validateEmail(foreignEmail)) errs.foreignEmail = "أدخل بريدًا إلكترونيًا صحيحًا للمؤسسة.";
      if (!validatePhone(phone)) errs.phone = "أدخل رقم هاتف صحيحًا.";
      if (password.length < 8) errs.password = "كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.";
      if (password !== confirmPassword) errs.confirmPassword = "كلمتا المرور غير متطابقتين.";
    } else if (step === "email") {
      if (!validateEmail(email)) errs.email = "أدخل بريدًا إلكترونيًا صحيحًا.";
      if (!validatePhone(phone)) errs.phone = "أدخل رقم هاتف صحيحًا (8 أرقام لعُمان أو بصيغة دولية صحيحة).";
      if (password.length < 8) errs.password = "كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.";
      if (password !== confirmPassword) errs.confirmPassword = "كلمتا المرور غير متطابقتين.";
    }
    setFieldErrors(errs);
    setFormError("");
    if (Object.keys(errs).length > 0) return;
    setStep(nextStep);
  }

  function handleIdentityDemoCheck() {
    if (!civilId.trim() || identityDemoState === "checking" || identityDemoState === "verified") return;
    setIdentityDemoState("checking");
    window.setTimeout(() => setIdentityDemoState("verified"), 1000);
  }

  const singlePlanModal = singleConfirmOpen ? (
    <div
      className="reg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reg-single-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) setSingleConfirmOpen(false);
      }}
      data-testid="modal-single-39"
    >
      <div className="reg-modal">
        <button
          type="button"
          className="reg-modal-close"
          aria-label="إغلاق"
          onClick={() => setSingleConfirmOpen(false)}
          data-testid="button-close-single-39"
        >
          <X size={15} />
        </button>

        <div className="reg-modal-head">
          <span className="reg-modal-lock" aria-hidden="true">
            <Lock size={19} />
          </span>
          <h2 id="reg-single-modal-title">المشاركة لمرة واحدة</h2>
        </div>

        <div className="reg-modal-warning" role="note">
          <AlertTriangle size={15} aria-hidden="true" />
          <span>تنبيه مهم: المشاركة محدودة</span>
        </div>

        <p className="reg-modal-body">
          بتحديد باقة 39 ريالًا، ستتمتع بخدمات حق الانتفاع للمشاركة لمرة واحدة فقط.
        </p>
        <p className="reg-modal-question">هل أنت متأكد أنك ترغب في المتابعة؟</p>

        <div className="reg-modal-actions">
          <button
            type="button"
            className="ls-primary"
            onClick={() => {
              setSelectedPlan("single-39");
              setSingleConfirmOpen(false);
            }}
            data-testid="button-confirm-single-39"
          >
            التالي
          </button>
          <button
            type="button"
            className="th-secondary-btn"
            onClick={() => setSingleConfirmOpen(false)}
            data-testid="button-cancel-single-39"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <Screen caption="تسجيل" back="/" overlay={singlePlanModal}>
      <div className="reg-wrap">
        {step === "accountType" ? null : isOrganizationFlow && organizationFlowStages.some((stage) => stage.step === step) ? (
          <div className="reg-progress" aria-label="مراحل تسجيل المؤسسة">
            <div className="reg-progress-copy reg-flow-labels">
              {organizationFlowStages.map((stage, index) => (
                <span
                  key={stage.step}
                  className={index === organizationStageIndex ? "active" : index < organizationStageIndex ? "done" : ""}
                  aria-current={index === organizationStageIndex ? "step" : undefined}
                >
                  {index < organizationStageIndex && <Check size={10} aria-hidden="true" />}
                  {stage.label}
                </span>
              ))}
            </div>
            <div
              className="reg-progress-track"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={organizationFlowStages.length}
              aria-valuenow={organizationStageIndex + 1}
            >
              <i style={{ width: `${((organizationStageIndex + 1) / organizationFlowStages.length) * 100}%` }} />
            </div>
          </div>
        ) : !isOrganizationFlow ? (
          <div className="ls-new-steps" aria-label="مراحل التسجيل">
            <span className={step === "details" ? "active" : ["plan", "payment", "paymentSuccess", "summary"].includes(step) ? "done" : ""}>
              بيانات الفرد
            </span>
            <span className={step === "plan" ? "active" : ["payment", "paymentSuccess", "summary"].includes(step) ? "done" : ""}>
              اختيار الباقة
            </span>
            <span className={step === "payment" ? "active" : ["paymentSuccess", "summary"].includes(step) ? "done" : ""}>
              الدفع
            </span>
            <span className={step === "summary" ? "active" : ""}>
              إنشاء الحساب
            </span>
          </div>
        ) : null}

        {step === "accountType" && (
          <>
            <div className="reg-head">
              <div className="ls-eyebrow">مستخدم جديد</div>
              <h1>اختر نوع الحساب</h1>
              <p>حدد إذا كنت تسجل كمؤسسة أو كفرد للانتقال إلى البيانات المطلوبة.</p>
            </div>
            <div className="reg-account-choices">
              <button
                type="button"
                className="reg-account-choice"
                onClick={() => {
                  setAccountType("organization");
                  setRegistrationScope("oman");
                  setStep("organization");
                }}
                data-testid="choose-account-organization"
              >
                <span className="reg-account-choice-icon"><Building2 size={20} aria-hidden="true" /></span>
                <span><strong>مؤسسة</strong><small>للمطورين والشركات العقارية</small></span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="reg-account-choice"
                onClick={() => {
                  setAccountType("individual");
                  setRegistrationScope(null);
                  setStep("details");
                }}
                data-testid="choose-account-individual"
              >
                <span className="reg-account-choice-icon"><User size={20} aria-hidden="true" /></span>
                <span><strong>فرد</strong><small>للحسابات الشخصية</small></span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
            <p className="reg-login-link">
              لديك حساب بالفعل؟ <Link href="/sign-in">تسجيل الدخول</Link>
            </p>
          </>
        )}

        {step === "plan" && (
          <>
            <div className="reg-head">
              <div className="ls-eyebrow">اختيار الاشتراك</div>
              <h1>اختر الباقة المناسبة</h1>
              <p>نوع الحساب: {accountType === "organization" ? "مؤسسة" : "فرد"}. راجع مزايا الباقة قبل المتابعة.</p>
            </div>

            <div className="reg-plans" role="radiogroup" aria-label="حزم الاشتراك">
              <button
                type="button"
                role="radio"
                aria-checked={selectedPlan === "annual-100"}
                className={`reg-plan-card reg-plan-featured${selectedPlan === "annual-100" ? " is-selected" : ""}`}
                onClick={() => handleSelectPlan("annual-100")}
                data-testid="plan-annual-100"
              >
                <div className="reg-plan-top">
                  <div>
                    <span className="reg-plan-tag">
                      {accountType === "organization" ? "الأنسب للمؤسسات" : "الأكثر شمولاً"}
                    </span>
                    <h2>اشتراك سنوي</h2>
                  </div>
                  <div className="reg-price">
                    <strong>100</strong>
                    <span>ريال عماني</span>
                    <small>سنوياً</small>
                  </div>
                </div>
                <p className="reg-plan-desc">
                  {accountType === "organization"
                    ? "مصمم للشركات والمؤسسات للوصول غير المحدود إلى خدمات حق الانتفاع مع تسهيل الموافقات على التصاريح."
                    : "مصمم للأفراد الباحثين عن مشاركة غير محدودة في المزادات وإدارة الأصول الشاملة."}
                </p>
                <div className="reg-plan-check">
                  <span>{selectedPlan === "annual-100" ? "الحزمة المختارة" : "اختيار هذه الحزمة"}</span>
                  <span className="reg-radio-dot" aria-hidden="true">
                    {selectedPlan === "annual-100" && <Check size={12} />}
                  </span>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={selectedPlan === "single-39"}
                className={`reg-plan-card${selectedPlan === "single-39" ? " is-selected" : ""}`}
                onClick={() => handleSelectPlan("single-39")}
                data-testid="plan-single-39"
              >
                <div className="reg-plan-top">
                  <div>
                    <span className="reg-plan-tag subtle">لمرة واحدة</span>
                    <h2>
                      {accountType === "organization"
                        ? "مشاركة واحدة في خدمات حق الانتفاع"
                        : "مشاركة واحدة في مزادات أراضي حق الانتفاع"}
                    </h2>
                  </div>
                  <div className="reg-price">
                    <strong>39</strong>
                    <span>ريال عماني</span>
                    <small>مشاركة واحدة</small>
                  </div>
                </div>
                <p className="reg-plan-desc">
                  تتيح مشاركة واحدة فقط في مزادات أراضي حق الانتفاع دون اشتراك سنوي متكرر.
                </p>
                <div className="reg-plan-check">
                  <span>{selectedPlan === "single-39" ? "الحزمة المختارة" : "اختيار هذه الحزمة"}</span>
                  <span className="reg-radio-dot" aria-hidden="true">
                    {selectedPlan === "single-39" && <Check size={12} />}
                  </span>
                </div>
              </button>
            </div>

            <section className="ls-card reg-details-card" aria-label="تفاصيل الحزمة المختارة">
              <div className="ls-card-head">
                <h2>تفاصيل الباقة</h2>
                <span>{selectedPlan === "annual-100" ? "100 ر.ع · سنوياً" : "39 ر.ع · لمرة واحدة"}</span>
              </div>

              <ul className="reg-feature-list">
                {activeFeatures.included.map((item) => (
                  <li key={item} className="is-included">
                    <span className="reg-feat-mark" aria-hidden="true">
                      <Check size={11} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
                {activeFeatures.excluded.map((item) => (
                  <li key={item} className="is-excluded">
                    <span className="reg-feat-mark" aria-hidden="true">
                      <X size={11} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <button
              type="button"
              className="ls-primary"
              onClick={handlePlanContinue}
              data-testid="button-register-continue"
            >
              استمرار
            </button>

            <p className="reg-login-link">
              لديك حساب بالفعل؟ <Link href="/sign-in">تسجيل الدخول</Link>
            </p>
          </>
        )}

        {step === "organization" && isOrganizationFlow && (
          <form
            className="reg-form-card"
            noValidate
            onSubmit={(event) => advanceTo(event, "email")}
          >
            <button
              type="button"
              className="tw-company-login-back"
              onClick={() => setStep("accountType")}
            >
              <ArrowRight size={14} aria-hidden="true" /> العودة لاختيار نوع الحساب
            </button>

            <div className="reg-head">
              <div className="ls-eyebrow">بيانات المؤسسة</div>
              <h1>تسجيل المؤسسة</h1>
              <p>أدخل بيانات السجل التجاري وممثل المؤسسة كما تظهر في المستندات الرسمية.</p>
            </div>

            <label className="ls-field-label" htmlFor="reg-cr">رقم السجل التجاري (7 أرقام)</label>
            <input
              id="reg-cr"
              className="ls-input"
              type="text"
              inputMode="numeric"
              maxLength={7}
              dir="ltr"
              required
              placeholder="مثال: 1234567"
              value={commercialRegister}
              onChange={(event) => {
                setCommercialRegister(event.target.value.replace(/\D/g, "").slice(0, 7));
                setFormError("");
              }}
              data-testid="input-register-commercial"
            />
            {((commercialRegister.length > 0 && !validateCommercialRegister(commercialRegister)) || fieldErrors.commercialRegister) && (
              <p className="reg-auth-error" role="alert">{fieldErrors.commercialRegister || "رقم السجل التجاري يجب أن يتكون من 7 أرقام."}</p>
            )}

            <label className="ls-field-label" htmlFor="reg-company-type">نوع الشركة</label>
            <select
              id="reg-company-type"
              className="ls-input"
              required
              value={companyType}
              onChange={(event) => {
                setCompanyType(event.target.value);
                clearFieldError("companyType");
                setFormError("");
              }}
              data-testid="input-register-company-type"
            >
              <option value="" disabled>حدد النوع</option>
              {omanCompanyTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            {fieldErrors.companyType && <p className="reg-auth-error" role="alert">{fieldErrors.companyType}</p>}

            <label className="ls-field-label" htmlFor="reg-civil-id-company">الرقم المدني (8 إلى 9 أرقام)</label>
            <input
              id="reg-civil-id-company"
              className="ls-input"
              type="text"
              inputMode="numeric"
              maxLength={9}
              autoComplete="off"
              dir="ltr"
              required
              placeholder="مثال: 12345678"
              value={civilId}
              onChange={(event) => {
                setCivilId(event.target.value.replace(/\D/g, "").slice(0, 9));
                clearFieldError("civilId");
                setFormError("");
              }}
              data-testid="input-register-civil-id"
            />
            {((civilId.length > 0 && !validateCivilId(civilId)) || fieldErrors.civilId) && (
              <p className="reg-auth-error" role="alert">{fieldErrors.civilId || "الرقم المدني يجب أن يتكون من 8 إلى 9 أرقام."}</p>
            )}

            {formError && <p className="reg-auth-error" role="alert">{formError}</p>}

            <button
              type="submit"
              className="ls-primary"
              data-testid="button-register-organization-next"
            >
              تابع
            </button>
            <button
              type="button"
              className="reg-outside-link"
              onClick={() => {
                setRegistrationScope("outside");
                setStep("foreignDetails");
              }}
            >
              المؤسسة غير مسجلة في السلطنة؟
            </button>
          </form>
        )}

        {step === "foreignDetails" && isOrganizationFlow && (
          <form
            className="reg-form-card"
            noValidate
            onSubmit={(event) => advanceTo(event, "companySize")}
          >
            <button
              type="button"
              className="tw-company-login-back"
              onClick={() => setStep("accountType")}
            >
              <ArrowRight size={14} aria-hidden="true" /> العودة لاختيار نوع الحساب
            </button>

            <div className="reg-head">
              <div className="ls-eyebrow">تفاصيل الشركة</div>
              <h1>الرجاء إدخال تفاصيل الشركة</h1>
              <p>أدخل بيانات المؤسسة المسجلة خارج سلطنة عُمان لمتابعة التسجيل.</p>
            </div>

            <label className="ls-field-label" htmlFor="reg-country">
              اختر الدولة *
            </label>
            <select
              id="reg-country"
              className="ls-input"
              required
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              data-testid="select-register-country"
            >
              <option value="" disabled>
                اختر الدولة
              </option>
              {countryOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {fieldErrors.country && <p className="reg-auth-error" role="alert">{fieldErrors.country}</p>}

            <label className="ls-field-label" htmlFor="reg-org-name">
              اسم المؤسسة *
            </label>
            <input
              id="reg-org-name"
              className="ls-input"
              type="text"
              required
              placeholder="أدخل اسم المؤسسة"
              value={organizationName}
              onChange={(event) => { setOrganizationName(event.target.value); clearFieldError("organizationName"); }}
              data-testid="input-register-org-name"
            />
            {fieldErrors.organizationName && <p className="reg-auth-error" role="alert">{fieldErrors.organizationName}</p>}

            {formError && <p className="reg-auth-error" role="alert">{formError}</p>}

            <button
              type="submit"
              className="ls-primary"
              data-testid="button-register-foreign-details-next"
            >
              استمرار
            </button>
          </form>
        )}

        {step === "companySize" && isOrganizationFlow && (
          <form
            className="reg-form-card"
            noValidate
            onSubmit={(event) => advanceTo(event, "plan")}
          >
            <button
              type="button"
              className="tw-company-login-back"
              onClick={() => setStep("foreignDetails")}
            >
              <ArrowRight size={14} aria-hidden="true" /> العودة لتفاصيل الشركة
            </button>

            <div className="reg-head">
              <div className="ls-eyebrow">تفاصيل الحساب</div>
              <h1>حجم الشركة وبيانات الحساب</h1>
              <p>اختر حجم المؤسسة وأدخل بريد الحساب ورقم الهاتف وكلمة المرور.</p>
            </div>

            <div className="reg-size-list" role="radiogroup" aria-label="حجم الشركة">
              {companySizeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={companySize === option.value}
                  className={`reg-size-card${companySize === option.value ? " is-active" : ""}`}
                  onClick={() => setCompanySize(option.value)}
                  data-testid={`radio-company-size-${option.label}`}
                >
                  <div>
                    <strong>{option.label}</strong>
                    <span>{option.hint}</span>
                  </div>
                  <span className="reg-radio-dot" aria-hidden="true">
                    {companySize === option.value && <Check size={12} />}
                  </span>
                </button>
              ))}
            </div>

            <label className="ls-field-label" htmlFor="reg-foreign-email">
              البريد الإلكتروني للمؤسسة *
            </label>
            <input
              id="reg-foreign-email"
              className="ls-input"
              type="email"
              dir="ltr"
              autoComplete="email"
              required
              placeholder="name@company.com"
              value={foreignEmail}
              onChange={(event) => { setForeignEmail(event.target.value); clearFieldError("foreignEmail"); }}
              data-testid="input-register-foreign-email"
            />
            {fieldErrors.foreignEmail && <p className="reg-auth-error" role="alert">{fieldErrors.foreignEmail}</p>}

            <label className="ls-field-label" htmlFor="reg-phone-foreign">رقم الهاتف *</label>
            <input
              id="reg-phone-foreign"
              className="ls-input"
              type="tel"
              dir="ltr"
              autoComplete="tel"
              required
              placeholder="+968 9XXX XXXX"
              value={phone}
              onChange={(event) => { setPhone(event.target.value); clearFieldError("phone"); }}
              data-testid="input-register-company-phone"
            />
            {fieldErrors.phone && <p className="reg-auth-error" role="alert">{fieldErrors.phone}</p>}
            {passwordField("reg-password-foreign")}

            {formError && <p className="reg-auth-error" role="alert">{formError}</p>}

            <button
              type="submit"
              className="ls-primary"
              data-testid="button-register-company-size-next"
            >
              استمرار
            </button>
          </form>
        )}

        {step === "email" && isOrganizationFlow && (
          <form
            className="reg-form-card"
            noValidate
            onSubmit={(event) => advanceTo(event, "plan")}
          >
            <button
              type="button"
              className="tw-company-login-back"
              onClick={() => setStep("organization")}
            >
              <ArrowRight size={14} aria-hidden="true" /> العودة لبيانات المؤسسة
            </button>

            <div className="reg-head">
              <div className="ls-eyebrow">تعيين تفاصيل الحساب</div>
              <h1>بيانات الحساب</h1>
              <p>أدخل البريد الإلكتروني ورقم الهاتف المرتبطين بحساب المؤسسة.</p>
            </div>

            <label className="ls-field-label" htmlFor="reg-email-company">
              البريد الإلكتروني
            </label>
            <input
              id="reg-email-company"
              className="ls-input"
              type="email"
              dir="ltr"
              autoComplete="email"
              required
              placeholder="name@company.om"
              value={email}
              onChange={(event) => { setEmail(event.target.value); clearFieldError("email"); }}
              data-testid="input-register-email"
            />
            {fieldErrors.email && <p className="reg-auth-error" role="alert">{fieldErrors.email}</p>}

            <label className="ls-field-label" htmlFor="reg-phone-company">رقم الهاتف</label>
            <input
              id="reg-phone-company"
              className="ls-input"
              type="tel"
              dir="ltr"
              autoComplete="tel"
              required
              placeholder="+968 9XXX XXXX"
              value={phone}
              onChange={(event) => { setPhone(event.target.value); clearFieldError("phone"); }}
              data-testid="input-register-company-phone"
            />
            {fieldErrors.phone && <p className="reg-auth-error" role="alert">{fieldErrors.phone}</p>}

            {passwordField("reg-password-company")}

            {formError && <p className="reg-auth-error" role="alert">{formError}</p>}

            <button type="submit" className="ls-primary" data-testid="button-register-email-next">
              متابعة
            </button>
          </form>
        )}

        {step === "payment" && (
          <section className="reg-invoice-card reg-payment-card" data-testid="registration-payment">
            <div className="reg-head">
              <div className="ls-eyebrow">الدفع الإلكتروني</div>
              <h1>اختر وسيلة الدفع</h1>
              <p>اختر Apple Pay أو Visa. لا يتم الخصم من هذه الصفحة.</p>
            </div>
            <div className="reg-invoice-row">
              <span>{planTitle}</span>
              <strong>{planPrice} ريال عماني</strong>
            </div>
            <div className="reg-invoice-total">
              <span>الإجمالي</span>
              <strong>{planPrice} <small>ر.ع</small></strong>
            </div>
            <div className="reg-payment-methods" role="radiogroup" aria-label="وسيلة الدفع">
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === "apple-pay"}
                className={`reg-payment-method${paymentMethod === "apple-pay" ? " is-active" : ""}`}
                onClick={() => {
                  setPaymentMethod("apple-pay");
                  setPaymentError("");
                  setCardNumber("");
                  setCardExpiry("");
                  setCardCvv("");
                }}
                data-testid="payment-method-apple-pay"
              >
                <span className="reg-payment-mark reg-apple-pay">Apple Pay</span>
                <span>Apple Pay</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === "visa"}
                className={`reg-payment-method${paymentMethod === "visa" ? " is-active" : ""}`}
                onClick={() => {
                  setPaymentMethod("visa");
                  setPaymentError("");
                }}
                data-testid="payment-method-visa"
              >
                <span className="reg-payment-mark reg-visa"><CreditCard size={17} aria-hidden="true" /> VISA</span>
                <span>بطاقة Visa</span>
              </button>
            </div>
            {paymentMethod === "visa" && (
              <div className="reg-card-fields" data-testid="visa-demo-fields">
                <div className="reg-demo-card-note" role="note">
                  أدخل 12 رقمًا، وتاريخ الانتهاء بالشهر والسنة، ورمز CVV من 3 أرقام. لا تدخل بياناتك البنكية.
                </div>
                <label className="ls-field-label" htmlFor="reg-demo-card-number">رقم البطاقة</label>
                <input
                  id="reg-demo-card-number"
                  className="ls-input"
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={14}
                  required
                  value={cardNumber}
                  onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, "");
                    if (digits.length > 12) {
                      setPaymentError("رقم البطاقة يجب أن يتكون من 12 رقمًا.");
                      return;
                    }
                    setCardNumber(digits.match(/.{1,4}/g)?.join(" ") ?? "");
                    setPaymentError("");
                  }}
                  placeholder="0000 0000 0000"
                  aria-describedby="reg-demo-card-warning"
                  data-testid="input-demo-card-number"
                />
                <div className="reg-card-short-fields">
                  <div>
                    <label className="ls-field-label" htmlFor="reg-demo-card-expiry">تاريخ الانتهاء</label>
                    <input
                      id="reg-demo-card-expiry"
                      className="ls-input"
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={5}
                      required
                      value={cardExpiry}
                      onChange={(event) => {
                        const digits = event.target.value.replace(/\D/g, "");
                        if (digits.length > 4) {
                          setPaymentError("اكتب تاريخ الانتهاء بالشهر والسنة.");
                          return;
                        }
                        setCardExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
                        setPaymentError("");
                      }}
                      placeholder="MM/YY"
                      data-testid="input-demo-card-expiry"
                    />
                  </div>
                  <div>
                    <label className="ls-field-label" htmlFor="reg-demo-card-cvv">CVV</label>
                    <input
                      id="reg-demo-card-cvv"
                      className="ls-input"
                      type="password"
                      dir="ltr"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={3}
                      required
                      value={cardCvv}
                      onChange={(event) => {
                        const digits = event.target.value.replace(/\D/g, "");
                        if (digits.length > 3) {
                          setPaymentError("رمز CVV يجب أن يتكون من 3 أرقام.");
                          return;
                        }
                        setCardCvv(digits);
                        setPaymentError("");
                      }}
                      placeholder="123"
                      data-testid="input-demo-card-cvv"
                    />
                  </div>
                </div>
              </div>
            )}
            {paymentMethod === "visa" && (
              <span id="reg-demo-card-warning" className="reg-payment-safety">
                لا تُرسل هذه البيانات إلى خادم أو تُحفظ في قاعدة بيانات. لا يتم الخصم من هذه الصفحة.
              </span>
            )}
            {paymentError && <p className="reg-auth-error" role="alert">{paymentError}</p>}
            <div className="reg-connection-note">
              لا تتصل هذه الصفحة ببوابة دفع ولا يتم الخصم منها. لا تدخل بياناتك البنكية.
            </div>
            <button
              type="button"
              className="ls-primary"
              onClick={simulateRegistrationPayment}
              data-testid="button-simulate-registration-payment"
            >
              محاكاة الدفع وإنشاء الحساب
            </button>
            <button
              type="button"
              className="th-secondary-btn"
              onClick={() => setStep("plan")}
            >
              العودة لاختيار الباقة
            </button>
          </section>
        )}

        {step === "paymentSuccess" && (
          <section className="reg-summary-card" data-testid="registration-payment-success">
            <div className="reg-summary-icon" aria-hidden="true">
              <CheckCircle2 size={26} />
            </div>
            <div className="ls-eyebrow reg-activation-eyebrow">تفاصيل الدفع</div>
            <h2>اكتملت محاكاة الدفع</h2>
            <p>تفاصيل تجريبية للباقة المختارة. لم يتم خصم مبلغ أو إرسال بيانات البطاقة.</p>
            <div className="reg-summary-rows">
              <div><span>الحالة</span><strong>محاكاة مكتملة</strong></div>
              <div><span>نوع الحساب</span><strong>{isOrganizationFlow ? "مؤسسة" : "فرد"}</strong></div>
              <div><span>الباقة</span><strong>{planTitle}</strong></div>
              <div><span>وسيلة الدفع</span><strong>{paymentMethod === "apple-pay" ? "Apple Pay" : "Visa"}</strong></div>
              <div><span>المبلغ</span><strong>{planPrice} ريال عماني</strong></div>
              {paymentReference && <div><span>رقم المرجع</span><strong dir="ltr">{paymentReference}</strong></div>}
              {paymentDate && <div><span>التاريخ</span><strong>{paymentDate}</strong></div>}
            </div>
            <div className="reg-connection-note">
              لا تنشئ هذه المحاكاة فاتورة مدفوعة أو اشتراكًا نشطًا.
            </div>
            <button
              type="button"
              className="ls-primary"
              onClick={() => setLocation("/")}
              data-testid="button-continue-after-registration-payment"
            >
              الانتقال إلى الصفحة الرئيسية
            </button>
            <button type="button" className="th-secondary-btn" onClick={() => setStep("payment")}>
              تغيير وسيلة الدفع
            </button>
          </section>
        )}

        {step === "activation" && isOrganizationFlow && (
          <section className="reg-summary-card">
            <div className="reg-summary-icon reg-pending-icon" aria-hidden="true">
              <ShieldCheck size={24} />
            </div>
            <div className="ls-eyebrow reg-activation-eyebrow">الحساب التجريبي</div>
            <h2>أكمل إعداد الحساب التجريبي</h2>
            <p>
              هذه محاكاة لا تنشئ حسابًا فعليًا أو عضوية شركة أو اشتراكًا نشطًا.
            </p>
            <div className="reg-pending-status">بيانات تسجيل محلية فقط</div>
            <div className="reg-summary-rows">
              {registrationScope === "outside" ? (
                <>
                  <div><span>الدولة</span><strong>{country || "—"}</strong></div>
                  <div><span>اسم المؤسسة</span><strong>{organizationName || "—"}</strong></div>
                  <div><span>حجم الشركة</span><strong>{companySize || "—"}</strong></div>
                  <div><span>البريد الإلكتروني</span><strong dir="ltr">{foreignEmail || "—"}</strong></div>
                </>
              ) : (
                <>
                  <div><span>المؤسسة</span><strong>{companyType || "لم يُحدد النوع"}</strong></div>
                  <div><span>رقم السجل التجاري</span><strong dir="ltr">{commercialRegister || "—"}</strong></div>
                  <div><span>البريد الإلكتروني</span><strong dir="ltr">{email || "—"}</strong></div>
                </>
              )}
              <div>
                <span>الباقة</span>
                <strong>
                  {selectedPlan === "annual-100"
                    ? "سنوي · 100 ريال عماني"
                    : "مشاركة واحدة · 39 ريال عماني"}
                </strong>
              </div>
            </div>
            <button
              type="button"
              className="th-secondary-btn"
              onClick={() => setStep("payment")}
            >
              العودة إلى الدفع
            </button>
            <button
              type="button"
              className="ls-primary"
              onClick={completePrototypeAccount}
              data-testid="button-register-to-sign-up"
            >
              الدخول إلى الحساب التجريبي
            </button>
          </section>
        )}

        {step === "details" && (
          <form className="reg-form-card" noValidate onSubmit={handleDetailsSubmit}>
            <button
              type="button"
              className="tw-company-login-back"
              onClick={() => setStep("accountType")}
            >
              <ArrowRight size={14} aria-hidden="true" /> العودة لاختيار نوع الحساب
            </button>

            <div className="reg-head">
              <div className="ls-eyebrow">بيانات الفرد</div>
              <h1>{accountType === "organization" ? "بيانات المؤسسة" : "بيانات الفرد"}</h1>
              <p>أدخل بياناتك لإكمال التسجيل، ثم اختر الباقة المناسبة.</p>
            </div>

            {accountType === "organization" ? (
              <>
                <div className="reg-scope-group" role="radiogroup" aria-label="نطاق تسجيل المؤسسة">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={registrationScope === "oman"}
                    className={`reg-scope-btn${registrationScope === "oman" ? " is-active" : ""}`}
                    onClick={() => setRegistrationScope("oman")}
                  >
                    مسجلة في السلطنة
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={registrationScope === "outside"}
                    className={`reg-scope-btn${registrationScope === "outside" ? " is-active" : ""}`}
                    onClick={() => setRegistrationScope("outside")}
                  >
                    غير مسجلة في السلطنة
                  </button>
                </div>

                {registrationScope && (
                  <>
                    <label className="ls-field-label" htmlFor="reg-cr">رقم السجل التجاري (7 أرقام)</label>
                    <input
                      id="reg-cr"
                      className="ls-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={7}
                      dir="ltr"
                      required
                      placeholder="مثال: 1234567"
                      value={commercialRegister}
                      onChange={(event) => {
                        setCommercialRegister(event.target.value.replace(/\D/g, "").slice(0, 7));
                        setFormError("");
                      }}
                    />

                    <label className="ls-field-label" htmlFor="reg-company-type">نوع الشركة</label>
                    <input
                      id="reg-company-type"
                      className="ls-input"
                      type="text"
                      required
                      placeholder="أدخل نوع الشركة"
                      value={companyType}
                      onChange={(event) => {
                        setCompanyType(event.target.value);
                        setFormError("");
                      }}
                    />
                  </>
                )}
              </>
            ) : (
              <>
                <label className="ls-field-label" htmlFor="reg-civil-id">رقم البطاقة المدنية (8 إلى 9 أرقام)</label>
                <input
                  id="reg-civil-id"
                  className="ls-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={9}
                  dir="ltr"
                  required
                  placeholder="مثال: 12345678"
                  value={civilId}
                  onChange={(event) => {
                    setCivilId(event.target.value.replace(/\D/g, "").slice(0, 9));
                    setFormError("");
                  }}
                />
                {((civilId.length > 0 && !validateCivilId(civilId)) || fieldErrors.civilId) && (
                  <p className="reg-auth-error" role="alert">{fieldErrors.civilId || "رقم البطاقة المدنية يجب أن يتكون من 8 إلى 9 أرقام."}</p>
                )}

                <label className="ls-field-label" htmlFor="reg-birth">تاريخ الميلاد</label>
                <input
                  id="reg-birth"
                  className="ls-input"
                  type="date"
                  dir="ltr"
                  required
                  value={birthDate}
                  onChange={(event) => { setBirthDate(event.target.value); clearFieldError("birthDate"); }}
                />
                {fieldErrors.birthDate && <p className="reg-auth-error" role="alert">{fieldErrors.birthDate}</p>}
              </>
            )}

            <label className="ls-field-label" htmlFor="reg-email">البريد الإلكتروني</label>
            <input
              id="reg-email"
              className="ls-input"
              type="email"
              dir="ltr"
              required
              placeholder="name@company.om"
              value={email}
              onChange={(event) => { setEmail(event.target.value); clearFieldError("email"); }}
            />
            {fieldErrors.email && <p className="reg-auth-error" role="alert">{fieldErrors.email}</p>}

            <label className="ls-field-label" htmlFor="reg-phone">رقم الهاتف</label>
            <input
              id="reg-phone"
              className="ls-input"
              type="tel"
              dir="ltr"
              required
              placeholder="+968 9XXX XXXX"
              value={phone}
              onChange={(event) => { setPhone(event.target.value); clearFieldError("phone"); }}
            />
            {fieldErrors.phone && <p className="reg-auth-error" role="alert">{fieldErrors.phone}</p>}

            {passwordField("reg-password-individual")}

            {formError && <p className="reg-auth-error" role="alert">{formError}</p>}

            <button
              type="submit"
              className="ls-primary"
              disabled={accountType === "organization" && !registrationScope}
              data-testid="button-register-next"
            >
              متابعة إلى الملخص
            </button>
          </form>
        )}

        {step === "summary" && (
          <section className="reg-summary-card" aria-label="ملخص التسجيل">
            <div className="reg-summary-icon" aria-hidden="true">
              <CheckCircle2 size={26} />
            </div>
            <h2>تم تجهيز بيانات الحساب التجريبي</h2>
            <p>هذه محاكاة محلية؛ لن تُرسل البيانات أو تنشئ حسابًا فعليًا أو عضوية شركة.</p>

            <div className="reg-summary-rows">
              <div>
                <span>نوع الحساب</span>
                <strong>{accountType === "organization" ? "مؤسسة" : "فرد"}</strong>
              </div>
              <div>
                <span>الحزمة</span>
                <strong>
                  {selectedPlan === "annual-100"
                    ? "اشتراك سنوي · 100 ريال عماني"
                    : "مشاركة واحدة · 39 ريال عماني"}
                </strong>
              </div>
              {accountType === "organization" ? (
                <>
                  <div>
                    <span>نطاق التسجيل</span>
                    <strong>{registrationScope === "oman" ? "مسجلة في السلطنة" : "غير مسجلة في السلطنة"}</strong>
                  </div>
                  <div>
                    <span>رقم السجل التجاري</span>
                    <strong dir="ltr">{commercialRegister}</strong>
                  </div>
                  <div>
                    <span>نوع الشركة</span>
                    <strong>{companyType}</strong>
                  </div>
                </>
              ) : (
                <div>
                  <span>رقم البطاقة المدنية</span>
                  <strong dir="ltr">{civilId}</strong>
                </div>
              )}
              <div>
                <span>البريد الإلكتروني</span>
                <strong dir="ltr">{email}</strong>
              </div>
              <div>
                <span>رقم الهاتف</span>
                <strong dir="ltr">{phone}</strong>
              </div>
            </div>

            <div className="reg-summary-note">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>لا يتم الخصم أو إنشاء اشتراك فعلي من هذه المحاكاة.</span>
            </div>

            <button
              type="button"
              className="ls-primary"
              onClick={completePrototypeAccount}
              data-testid="button-register-to-sign-up"
            >
              الدخول إلى الحساب التجريبي
            </button>
            <button
              type="button"
              className="th-secondary-btn"
              style={{ marginTop: 8 }}
              onClick={() => setStep("details")}
            >
              تعديل البيانات
            </button>
          </section>
        )}
      </div>
    </Screen>
  );
}
