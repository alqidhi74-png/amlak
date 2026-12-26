import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { Eye, EyeOff } from "lucide-react";
import { Screen } from "@/components/shell";
import { setPrototypeSession } from "@/lib/prototype-session";

function applicationReturnTo() {
  const requested = new URLSearchParams(window.location.search).get("returnTo");
  return requested && /^\/services\/[a-z0-9-]+\/apply$/.test(requested) ? requested : null;
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function isValidPhone(value: string) {
  const cleaned = value.trim().replace(/[\s\-()]/g, "");
  return /^(\+?968)?[279]\d{7}$/.test(cleaned) || /^\+\d{8,15}$/.test(cleaned);
}

export default function SignInPage() {
  const [, setLocation] = useLocation();
  const applyReturnTo = applicationReturnTo();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [identifierError, setIdentifierError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  const [recoveryIdentifier, setRecoveryIdentifier] = useState("");
  const [recoveryError, setRecoveryError] = useState("");
  const [recoverySent, setRecoverySent] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedIdentifier = identifier.trim();
    const emailMatch = isValidEmail(trimmedIdentifier);
    const phoneMatch = isValidPhone(trimmedIdentifier);

    let nextIdentifierError = "";
    let nextPasswordError = "";

    if (!trimmedIdentifier) {
      nextIdentifierError = "أدخل البريد الإلكتروني أو رقم الهاتف.";
    } else if (!emailMatch && !phoneMatch) {
      nextIdentifierError = "أدخل بريدًا إلكترونيًا صحيحًا أو رقم هاتف صحيحًا.";
    }

    if (!password) {
      nextPasswordError = "أدخل كلمة المرور.";
    } else if (password.length < 6) {
      nextPasswordError = "كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.";
    }

    setIdentifierError(nextIdentifierError);
    setPasswordError(nextPasswordError);
    if (nextIdentifierError || nextPasswordError) return;

    setPrototypeSession({
      accountType: "organization",
      registrationScope: "oman",
      companyDisplayName: "سما للتطوير العقاري",
      companyType: "مؤسسة مسجلة",
      commercialRegister: "",
      organizationName: "سما للتطوير العقاري",
      country: "سلطنة عُمان",
      companySize: "",
      email: "",
      phone: "",
      planTitle: "اشتراك سنوي للمؤسسة",
      planPrice: 100,
      paymentMethod: "visa",
      paymentReference: "",
      paymentDate: "",
    });
    setPassword("");
    setLocation(applyReturnTo ?? "/");
  }

  function submitRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRecoveryError("");
    const trimmed = recoveryIdentifier.trim();
    if (!trimmed) {
      setRecoveryError("أدخل البريد الإلكتروني أو رقم الهاتف المسجّل.");
      return;
    }
    if (!isValidEmail(trimmed) && !isValidPhone(trimmed)) {
      setRecoveryError("أدخل بريدًا إلكترونيًا صحيحًا أو رقم هاتف صحيحًا.");
      return;
    }
    setRecoverySent(true);
  }

  if (forgotMode) {
    return (
      <Screen caption="استعادة كلمة المرور" back="/sign-in">
        <div className="tw-auth" dir="rtl">
          <section className="ls-card" aria-labelledby="forgot-password-title">
            <div className="ls-eyebrow">استعادة الحساب</div>
            <h1 id="forgot-password-title">نسيت كلمة المرور</h1>
            {recoverySent ? (
              <>
                <div className="ls-draft" role="status" data-testid="status-recovery-sent">
                  تم استلام طلب استعادة كلمة المرور لـ <strong dir="ltr">{recoveryIdentifier}</strong>. عند ربط خدمة البريد والرسائل سيصلك رمز إعادة التعيين مباشرة.
                </div>
                <button
                  type="button"
                  className="ls-primary"
                  style={{ marginTop: 12 }}
                  onClick={() => {
                    setForgotMode(false);
                    setRecoverySent(false);
                    setRecoveryIdentifier("");
                    setRecoveryError("");
                  }}
                  data-testid="button-back-to-sign-in"
                >
                  العودة إلى تسجيل الدخول
                </button>
              </>
            ) : (
              <>
                <p className="ls-note">
                  أدخل البريد الإلكتروني أو رقم الهاتف المرتبط بحسابك لإرسال رمز إعادة تعيين كلمة المرور.
                </p>
                <form noValidate onSubmit={submitRecovery} autoComplete="off">
                  <label className="ls-field-label" htmlFor="recovery-identifier">
                    البريد الإلكتروني أو رقم الهاتف
                  </label>
                  <input
                    id="recovery-identifier"
                    className="ls-input"
                    type="text"
                    autoComplete="off"
                    dir={recoveryIdentifier ? "ltr" : "rtl"}
                    aria-invalid={Boolean(recoveryError)}
                    value={recoveryIdentifier}
                    onChange={event => {
                      setRecoveryIdentifier(event.target.value);
                      setRecoveryError("");
                    }}
                    placeholder="أدخل البريد الإلكتروني أو رقم الهاتف"
                    data-testid="input-recovery-identifier"
                  />
                  {recoveryError && (
                    <p className="reg-auth-error" role="alert" data-testid="error-recovery-identifier">
                      {recoveryError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="ls-primary"
                    data-testid="button-submit-recovery"
                  >
                    إرسال رمز الاستعادة
                  </button>
                  <button
                    type="button"
                    className="th-secondary-btn"
                    style={{ width: "100%", marginTop: 8 }}
                    onClick={() => {
                      setForgotMode(false);
                      setRecoveryError("");
                    }}
                  >
                    العودة إلى تسجيل الدخول
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </Screen>
    );
  }

  return (
    <Screen caption="تسجيل الدخول" back="/">
      <div className="tw-auth" dir="rtl">
        <section className="ls-card" aria-labelledby="company-sign-in-title">
          <div className="ls-eyebrow">بوابة الشركات</div>
          <h1 id="company-sign-in-title">تسجيل الدخول</h1>
          <p className="ls-note">
            {applyReturnTo
              ? "سجّل الدخول أولاً لإرفاق متطلبات الترخيص وإرسال طلب المؤسسة."
              : "أدخل البريد الإلكتروني أو رقم الهاتف وكلمة المرور للمتابعة."}
          </p>
          <form noValidate onSubmit={submit} autoComplete="off">
            <label className="ls-field-label" htmlFor="auth-identifier">
              البريد الإلكتروني أو رقم الهاتف
            </label>
            <input
              id="auth-identifier"
              className="ls-input"
              type="text"
              autoComplete="off"
              dir={identifier ? "ltr" : "rtl"}
              aria-invalid={Boolean(identifierError)}
              value={identifier}
              onChange={event => {
                setIdentifier(event.target.value);
                setIdentifierError("");
              }}
              placeholder="أدخل البريد الإلكتروني أو رقم الهاتف"
              data-testid="input-auth-identifier"
            />
            {identifierError && (
              <p className="reg-auth-error" role="alert" data-testid="error-auth-identifier">
                {identifierError}
              </p>
            )}

            <label className="ls-field-label" htmlFor="auth-password">كلمة المرور</label>
            <div className="reg-password-field">
              <input
                id="auth-password"
                className="ls-input"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                dir={password ? "ltr" : "rtl"}
                aria-invalid={Boolean(passwordError)}
                value={password}
                onChange={event => {
                  setPassword(event.target.value);
                  setPasswordError("");
                }}
                placeholder="أدخل كلمة المرور"
                data-testid="input-auth-password"
              />
              <button
                type="button"
                className="reg-password-toggle"
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword(value => !value)}
              >
                {showPassword
                  ? <EyeOff size={14} aria-hidden="true" />
                  : <Eye size={14} aria-hidden="true" />}
              </button>
            </div>
            {passwordError && (
              <p className="reg-auth-error" role="alert" data-testid="error-auth-password">
                {passwordError}
              </p>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4, marginBottom: 8 }}>
              <button
                type="button"
                className="ls-link"
                style={{ fontSize: 12, padding: 0, background: "none", border: "none", cursor: "pointer" }}
                onClick={() => {
                  setForgotMode(true);
                  setRecoveryIdentifier(identifier.trim());
                  setRecoveryError("");
                  setRecoverySent(false);
                }}
                data-testid="button-forgot-password"
              >
                نسيت كلمة المرور؟
              </button>
            </div>

            <button
              type="submit"
              className="ls-primary"
              data-testid="button-auth-sign-in"
            >
              تسجيل الدخول
            </button>
          </form>
          <p className="ls-note" style={{ textAlign: "center", marginTop: 12 }}>
            ليس لديك حساب؟ <Link href="/register">إنشاء حساب جديد</Link>
          </p>
        </section>
      </div>
    </Screen>
  );
}
