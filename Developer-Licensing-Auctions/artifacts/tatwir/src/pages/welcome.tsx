import { ArrowRight, Building2, LogIn, UserRoundPlus } from "lucide-react";
import { Link } from "wouter";
import { PhoneStage } from "@/components/shell";
import welcomeBuildingImg from "@/assets/images/welcome-building.png";
import "@/styles/welcome.css";

export default function Welcome() {
  return (
    <PhoneStage>
      <main className="welcome-screen" dir="rtl" lang="ar" data-testid="page-welcome">
        <div className="welcome-scroll">
          <div className="welcome-content">
            <header className="welcome-brand" data-testid="text-welcome-brand" style={{ position: "relative" }}>
              <a href="/app.html?skipSplash=1" aria-label="الرجوع إلى الخدمات الرئيسية" title="رجوع" style={{ position: "absolute", insetInlineStart: 0, top: 0, width: 40, height: 40, display: "grid", placeItems: "center", color: "#0D2540", textDecoration: "none", borderRadius: 8 }}><ArrowRight size={22} aria-hidden="true" /></a>
              <strong className="welcome-brand-name">إعمار</strong>
              <span className="welcome-brand-sub">للتطوير والاستثمار العقاري</span>
            </header>

            <section className="welcome-hero" aria-labelledby="welcome-title">
              <div className="welcome-visual">
                <img
                  src={welcomeBuildingImg}
                  alt="مبنى معماري حديث ومخطط هندسي"
                  className="welcome-building-img"
                  decoding="async"
                />
              </div>

              <div className="welcome-copy">
                <h1 id="welcome-title">مرحبًا بك في إعمار</h1>
                <p>منصة موحدة للتطوير والاستثمار العقاري وخدمات الشركات.</p>
              </div>
            </section>

            <section className="welcome-actions" aria-label="خيارات الدخول">
              <Link
                href="/sign-in"
                className="welcome-choice welcome-choice-primary"
                data-testid="link-welcome-sign-in"
                aria-label="تسجيل الدخول — لديك حساب بالفعل"
              >
                <span className="welcome-choice-icon" aria-hidden="true">
                  <LogIn size={18} strokeWidth={1.85} />
                </span>
                <span className="welcome-choice-copy">
                  <strong>تسجيل الدخول</strong>
                  <small>لديك حساب بالفعل.</small>
                </span>
              </Link>

              <Link
                href="/register"
                className="welcome-choice welcome-choice-ivory"
                data-testid="link-welcome-register"
                aria-label="إنشاء حساب — ابدأ باستخدام بوابة الشركات"
              >
                <span className="welcome-choice-icon" aria-hidden="true">
                  <UserRoundPlus size={18} strokeWidth={1.85} />
                </span>
                <span className="welcome-choice-copy">
                  <strong>إنشاء حساب</strong>
                  <small>ابدأ باستخدام بوابة الشركات.</small>
                </span>
              </Link>

              <Link
                href="/guest"
                className="welcome-choice welcome-choice-ivory"
                data-testid="link-welcome-guest"
                aria-label="الدخول كزائر — استعرض المعلومات والخدمات العامة"
              >
                <span className="welcome-choice-icon" aria-hidden="true">
                  <Building2 size={18} strokeWidth={1.85} />
                </span>
                <span className="welcome-choice-copy">
                  <strong>الدخول كزائر</strong>
                  <small>استعرض المعلومات والخدمات العامة.</small>
                </span>
              </Link>
            </section>
          </div>
        </div>
      </main>
    </PhoneStage>
  );
}
