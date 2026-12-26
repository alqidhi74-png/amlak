import { useState } from "react";
import { CreditCard } from "lucide-react";

type PaymentMethod = "apple-pay" | "visa";

type Props = {
  serviceTitle: string;
  projectName: string;
  feeLabel: string;
  isSubmitting?: boolean;
  submitError?: string;
  backLabel?: string;
  confirmLabel?: string;
  requestNumber?: string;
  showFeeBreakdown?: boolean;
  onConfirm: (method?: PaymentMethod) => void;
  onBack: () => void;
};

export function ServiceFeeCheckout({
  serviceTitle,
  projectName,
  feeLabel,
  isSubmitting = false,
  submitError = "",
  backLabel = "العودة إلى طلباتي",
  confirmLabel = "تأكيد السداد التجريبي",
  requestNumber,
  showFeeBreakdown = false,
  onConfirm,
  onBack,
}: Props) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("apple-pay");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [paymentError, setPaymentError] = useState("");

  function clearCardFields() {
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setPaymentError("");
  }

  function handleConfirm() {
    if (isSubmitting) return;
    if (paymentMethod === "visa") {
      const cardDigits = cardNumber.replace(/\D/g, "");
      const [month] = cardExpiry.split("/").map(Number);
      const validExpiry = /^\d{2}\/\d{2}$/.test(cardExpiry) && month >= 1 && month <= 12;
      if (cardDigits.length !== 12 || !validExpiry || !/^\d{3}$/.test(cardCvv)) {
        setPaymentError("أدخل 12 رقمًا للبطاقة، وتاريخًا بصيغة MM/YY، ورمزًا من 3 أرقام.");
        return;
      }
    }
    clearCardFields();
    onConfirm(paymentMethod);
  }

  function handleBack() {
    clearCardFields();
    onBack();
  }

  return (
    <section className="reg-invoice-card reg-payment-card" data-testid="service-fee-payment-page">
      <div className="reg-head">
        <div className="ls-eyebrow">تم إرسال الطلب</div>
        <h1>سداد رسوم الطلب</h1>
        <p>اختر وسيلة الدفع لتسجيل محاكاة السداد. لا يُخصم أي مبلغ فعلي.</p>
      </div>

      <div className="reg-invoice-row">
        <span>الخدمة</span>
        <strong>{serviceTitle}</strong>
      </div>
      <div className="reg-invoice-row">
        <span>النشاط / المشروع</span>
        <strong>{projectName}</strong>
      </div>
      {requestNumber && (
        <div className="reg-invoice-row">
          <span>رقم الطلب</span>
          <strong dir="ltr">{requestNumber}</strong>
        </div>
      )}
      {showFeeBreakdown && (
        <div className="reg-invoice-row">
          <span>رسوم التصريح</span>
          <strong>{feeLabel}</strong>
        </div>
      )}
      <div className="reg-invoice-total">
        <span>{showFeeBreakdown ? "إجمالي المبلغ" : "الإجمالي"}</span>
        <strong>{feeLabel}</strong>
      </div>

      <div className="reg-payment-methods" role="radiogroup" aria-label="وسيلة الدفع">
        <button
          type="button"
          role="radio"
          aria-checked={paymentMethod === "apple-pay"}
          className={`reg-payment-method${paymentMethod === "apple-pay" ? " is-active" : ""}`}
          onClick={() => {
            setPaymentMethod("apple-pay");
            clearCardFields();
          }}
          data-testid="service-payment-method-apple-pay"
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
          data-testid="service-payment-method-visa"
        >
          <span className="reg-payment-mark reg-visa"><CreditCard size={17} aria-hidden="true" /> VISA</span>
          <span>بطاقة Visa</span>
        </button>
      </div>

      {paymentMethod === "visa" && (
        <div className="reg-card-fields" data-testid="service-visa-fields">
          <div className="reg-demo-card-note" role="note">
            أدخل بيانات اختبار غير حقيقية للتحقق من الصيغة فقط. لا تستخدم بيانات بطاقتك البنكية.
          </div>
          <label className="ls-field-label" htmlFor="svc-card-number">رقم البطاقة</label>
          <input
            id="svc-card-number"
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
            aria-describedby="svc-card-warning"
            data-testid="input-service-card-number"
          />
          <div className="reg-card-short-fields">
            <div>
              <label className="ls-field-label" htmlFor="svc-card-expiry">تاريخ الانتهاء</label>
              <input
                id="svc-card-expiry"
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
                data-testid="input-service-card-expiry"
              />
            </div>
            <div>
              <label className="ls-field-label" htmlFor="svc-card-cvv">CVV</label>
              <input
                id="svc-card-cvv"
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
                data-testid="input-service-card-cvv"
              />
            </div>
          </div>
          <span id="svc-card-warning" className="reg-payment-safety">
            تبقى هذه البيانات في الذاكرة للتحقق من الصيغة فقط، ولا تُرسل إلى الخادم أو تُحفظ.
          </span>
        </div>
      )}

      {paymentError && <p className="reg-auth-error" role="alert">{paymentError}</p>}
      {submitError && <p className="reg-auth-error" role="alert">{submitError}</p>}

      <div className="reg-connection-note">
        هذه محاكاة داخلية لا تتصل ببوابة دفع ولا تخصم مبلغًا حقيقيًا. استخدم بيانات اختبار فقط.
      </div>

      <button
        type="button"
        className="ls-primary"
        disabled={isSubmitting}
        onClick={handleConfirm}
        data-testid="button-confirm-service-payment"
      >
        {isSubmitting ? "جارٍ تسجيل السداد التجريبي…" : confirmLabel}
      </button>
      <button
        type="button"
        className="th-secondary-btn"
        disabled={isSubmitting}
        onClick={handleBack}
        data-testid="button-back-to-attachments"
      >
        {backLabel}
      </button>
    </section>
  );
}
