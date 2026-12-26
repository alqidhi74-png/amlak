import { useState } from "react";
import { ArrowRight, Building2, LogIn, UserRoundPlus } from "lucide-react";
import { Link } from "wouter";
import { PhoneStage } from "@/components/shell";
import welcomeBuildingImg from "@/assets/images/welcome-building.png";
import "@/styles/welcome.css";

export default function Welcome() {
  const [english, setEnglish] = useState(false);
  const actions = [
    { href: "/sign-in", id: "sign-in", primary: true, Icon: LogIn, title: english ? "Sign in" : "تسجيل الدخول", detail: english ? "Already have an account." : "لديك حساب بالفعل." },
    { href: "/register", id: "register", primary: false, Icon: UserRoundPlus, title: english ? "Create account" : "إنشاء حساب", detail: english ? "Get started with the company portal." : "ابدأ باستخدام بوابة الشركات." },
    { href: "/guest", id: "guest", primary: false, Icon: Building2, title: english ? "Continue as guest" : "الدخول كزائر", detail: english ? "Browse public information and services." : "استعرض المعلومات والخدمات العامة." },
  ];
  return (
    <PhoneStage>
      <main className="welcome-screen" dir={english ? "ltr" : "rtl"} lang={english ? "en" : "ar"} data-testid="page-welcome">
        <div className="welcome-scroll">
          <div className="welcome-content">
            <header className="welcome-brand" data-testid="text-welcome-brand" dir="rtl">
              <div className="welcome-header-row">
                <img className="welcome-ministry-logo" src="/assets/moh-logo.png" alt="وزارة الإسكان والتخطيط العمراني" />
                <div className="welcome-language" dir="ltr" role="group" aria-label="Language">
                  <button type="button" aria-pressed={!english} onClick={() => setEnglish(false)}>عربي</button>
                  <button type="button" aria-pressed={english} onClick={() => setEnglish(true)}>EN</button>
                </div>
              </div>
              <a className="welcome-back" href="/app.html?skipSplash=1" aria-label={english ? "Back to services" : "الرجوع إلى الخدمات الرئيسية"}><ArrowRight size={20} aria-hidden="true" /></a>
            </header>
            <section className="welcome-hero" aria-labelledby="welcome-title">
              <div className="welcome-visual">
                <img src={welcomeBuildingImg} alt={english ? "Modern building and architectural plan" : "مبنى معماري حديث ومخطط هندسي"} className="welcome-building-img" decoding="async" />
              </div>
              <div className="welcome-copy"><h1 id="welcome-title">{english ? "Welcome to Real Estate Development" : "مرحبًا بك في التطوير العقاري"}</h1></div>
            </section>
            <section className="welcome-actions" aria-label={english ? "Sign-in options" : "خيارات الدخول"}>
              {actions.map(({ href, id, primary, Icon, title, detail }) => (
                <Link key={id} href={href} className={`welcome-choice ${primary ? "welcome-choice-primary" : "welcome-choice-ivory"}`} data-testid={`link-welcome-${id}`} aria-label={`${title} — ${detail}`}>
                  <span className="welcome-choice-icon" aria-hidden="true"><Icon size={18} strokeWidth={1.85} /></span>
                  <span className="welcome-choice-copy"><strong>{title}</strong><small>{detail}</small></span>
                </Link>
              ))}
            </section>
          </div>
        </div>
      </main>
    </PhoneStage>
  );
}
