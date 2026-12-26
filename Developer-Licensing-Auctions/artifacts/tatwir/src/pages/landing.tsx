import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  ArrowLeft,
  AtSign,
  Building2,
  Bell,
  BriefcaseBusiness,
  ClipboardList,
  Gavel,
  Home,
  Landmark,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  X,
  Scale,
  BadgeCheck,
} from "lucide-react";
import { PhoneStage } from "@/components/shell";
import { PrototypeNotificationBell, PrototypeNotificationCenter } from "@/components/prototype-notifications";
import { img } from "@/lib/tatwir";
import { VisitorLicenseCatalog } from "@/components/visitor-license-catalog";
import "@/styles/visitor-license-catalog.css";

const platformServices = [
  {
    key: "licenses",
    title: "التراخيص والتصاريح",
    icon: ShieldCheck,
    destination: "licenses",
    tone: "gold",
  },
  {
    key: "projects",
    title: "المشاريع",
    icon: Building2,
    destination: "projects",
    tone: "navy",
  },
  {
    key: "offplan",
    title: "البيع على الخارطة",
    icon: ClipboardList,
    destination: "offplan",
    tone: "sage",
  },
  {
    key: "auctions",
    title: "المزادات (البيع وحق الانتفاع)",
    icon: Gavel,
    destination: "auctions",
    tone: "sage",
  },
  {
    key: "choose-invest",
    title: "اختر واستثمر",
    icon: Landmark,
    destination: "official-investment",
    tone: "gold",
  },
  {
    key: "opportunities",
    title: "الفرص الاستثمارية",
    icon: BriefcaseBusiness,
    destination: "official-opportunity",
    tone: "navy",
  },
  {
    key: "suggest-project",
    title: "اقترح مشروعك",
    icon: Sparkles,
    destination: "gate",
    tone: "sage",
  },
];

type ProjectUnit = {
  title: string;
  details: string;
  price: string;
};

type FeaturedProject = {
  id: string;
  title: string;
  location: string;
  status: string;
  images: string[];
  summary: string;
  description?: string;
  developer?: string;
  developerPhone: string;
  developerEmail: string;
  escrowAccount?: string;
  bank?: string;
  units?: ProjectUnit[];
};

const featuredProjects: FeaturedProject[] = [
  {
    id: "souwar",
    title: "مجمّع البركات",
    location: "الخوض والحيل · محافظة مسقط",
    status: "مشروع مرخّص",
    images: [
      img("souwar-project.jpg"),
      img("tatwir-business-district.jpg"),
      img("company-investment-urban.jpg"),
    ],
    summary: "نموذج عمراني لمجتمع الأعمال، في موقع حيوي بين الخوض والحيل.",
    description: "مجمّع البركات .. نموذج عمراني لمجتمع الأعمال.\nيتفرد مشروع مجمّع البركات بموقع حيوي يتوسط مدينتي الخوض والحيل المزدهرتين بالإعمار والأعمال على شارع البركات الحيوي.\nمجمّع البركات مشروع سكني تجاري يتكون من 9 طوابق و 9 محلات تجارية و 28 وحدة سكنية ومكتبية.",
    developer: "أسوار للتطوير العقاري",
    developerPhone: "+968 0000 0001",
    developerEmail: "contact.souwar@example.com",
    escrowAccount: "70101001140903",
    bank: "صحار الإسلامي",
  },
  {
    id: "nawa",
    title: "مدى الخوض",
    location: "الخوض · محافظة مسقط",
    status: "مشروع مرخّص",
    images: [
      img("nawa-residences.jpg"),
      img("tatwir-muscat-residences.jpg"),
      img("company-investment-urban.jpg"),
    ],
    summary: "مشروع سكني وتجاري يضم ٥٤ شقة و٦ محلات تجارية، مع مرافق سكنية وترفيهية وموقع قريب من جامعة السلطان قابوس.",
    description: "مشروع «مدى الخوض» من شركة وطن للتطوير العقاري، مشروع سكني وتجاري يقع في الخوض بمحافظة مسقط، ويضم ٥٤ شقة سكنية موزعة على ٩ طوابق، بواقع ٦ شقق في كل طابق، بالإضافة إلى ٦ محلات تجارية في الطابق الأرضي.\n\nتتميز الشقق بتصميم عصري ومساحات متنوعة وتوزيع عملي وشرفات أنيقة، فيما توفر المحلات خيارات متعددة للأنشطة التجارية والخدمية.\n\nويضم المشروع مرافق تشمل مسبحاً وصالة رياضية وملعب بادل وجلسات على السطح وحديقة للشواء ومواقف خارجية، لتوفير تجربة سكنية تجمع بين الراحة والترفيه.\n\nويمتاز موقع المشروع بقربه من جامعة السلطان قابوس، ولولو البندر، وبرج الصحوة، مع سهولة الوصول إلى مطار مسقط الدولي.",
    developer: "وطن للتطوير العقاري",
    developerPhone: "+968 0000 0002",
    developerEmail: "contact.nawa@example.com",
    escrowAccount: "01616141997004",
    bank: "Dhofar Islamic Bank",
    units: [{
      title: "شقة سكنية — غرفة واحدة",
      details: "٥٥٫٤ م² · غرفة نوم · صالة معيشة · مطبخ · دورتا مياه · شرفة",
      price: "OMR 25500",
    }],
  },
  {
    id: "muscat-oasis",
    title: "رُبى بوشر",
    location: "مسقط · بوشر",
    status: "مشروع مرخّص",
    images: [
      img("tatwir-muscat-residences.jpg"),
      img("tatwir-business-district.jpg"),
      img("company-license-villas.jpg"),
    ],
    summary: "مجمع سكني متكامل مع مرافق خدمية ومساحات خضراء.",
    developerPhone: "+968 0000 0003",
    developerEmail: "contact.ruba-bousher@example.com",
  },
  {
    id: "batina-front",
    title: "مرافئ بركاء",
    location: "جنوب الباطنة · بركاء",
    status: "مشروع مرخّص",
    images: [
      img("tatwir-oman-project.jpg"),
      img("company-investment-coast.jpg"),
      img("company-license-city.jpg"),
    ],
    summary: "مشروع تطوير متعدد الاستخدامات يجمع الوحدات التجارية والسكنية بإطلالة ساحلية.",
    developerPhone: "+968 0000 0004",
    developerEmail: "contact.marafi-barka@example.com",
  },
  {
    id: "qurum-heights",
    title: "جمان القرم",
    location: "مسقط · القرم",
    status: "مشروع مرخّص",
    images: [
      img("company-license-villas.jpg"),
      img("company-license-residential.jpg"),
      img("company-investment-urban.jpg"),
    ],
    summary: "فلل سكنية حديثة مصممة وفق معايير البناء والاستدامة في سلطنة عُمان.",
    developerPhone: "+968 0000 0005",
    developerEmail: "contact.juman-qurum@example.com",
  },
];

function ProjectDetailOverlay({
  project,
  onBack,
  onRequest,
}: {
  project: FeaturedProject;
  onBack: () => void;
  onRequest: () => void;
}) {
  const [tab, setTab] = useState<"description" | "location" | "photos" | "contact">("description");
  const [photoIndex, setPhotoIndex] = useState(0);
  const activePhoto = project.images[photoIndex] ?? project.images[0];
  const locationQuery = project.id === "nawa"
    ? "الخوض، مسقط، سلطنة عمان"
    : `${project.location}، سلطنة عمان`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(locationQuery)}&z=14&output=embed`;
  const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationQuery)}`;

  return (
    <section className="th-project-detail" dir="rtl" role="dialog" aria-modal="true" aria-label={`تفاصيل ${project.title}`}>
      <header className="th-project-detail-header">
        <button type="button" onClick={onBack} aria-label="العودة إلى المشاريع">
          <ArrowRight size={20} />
        </button>
        <strong>{project.title}</strong>
        <span aria-hidden="true" />
      </header>

      <div className="th-project-detail-scroll">
        <div className="th-project-detail-cover">
          <img src={activePhoto} alt={`صورة مشروع ${project.title}`} />
          <span className="th-project-status">{project.status}</span>
        </div>

        <div className="th-project-detail-tabs" role="tablist" aria-label="معلومات المشروع">
          <button type="button" role="tab" aria-selected={tab === "description"} className={tab === "description" ? "active" : ""} onClick={() => setTab("description")}>الوصف</button>
          <button type="button" role="tab" aria-selected={tab === "location"} className={tab === "location" ? "active" : ""} onClick={() => setTab("location")}>الموقع</button>
          <button type="button" role="tab" aria-selected={tab === "photos"} className={tab === "photos" ? "active" : ""} onClick={() => setTab("photos")}>الصور</button>
          <button type="button" role="tab" aria-selected={tab === "contact"} className={tab === "contact" ? "active" : ""} onClick={() => setTab("contact")}>التواصل</button>
        </div>

        {tab === "description" && (
          <div className="th-project-detail-content" role="tabpanel">
            <article className="th-project-info-card">
              <h2>{project.title}</h2>
              <p className="th-project-long-description">{project.description ?? project.summary}</p>
            </article>

            {(project.developer || project.escrowAccount || project.bank) && (
              <div className="th-project-facts">
                {project.escrowAccount && <article className="th-project-info-card"><strong>رقم حساب الضمان</strong><span dir="ltr">{project.escrowAccount}</span></article>}
                {project.bank && <article className="th-project-info-card"><strong>اسم البنك</strong><span dir="ltr">{project.bank}</span></article>}
                {project.developer && <article className="th-project-info-card"><strong>اسم المطور</strong><span>{project.developer}</span></article>}
              </div>
            )}

            {project.units?.map((unit) => (
              <article className="th-project-unit-card" key={unit.title}>
                <img src={project.images[0]} alt="" />
                <div className="th-project-unit-copy">
                  <span>وحدة متاحة</span>
                  <h3>{unit.title}</h3>
                  <p>{unit.details}</p>
                  <strong>{unit.price}</strong>
                  <button type="button" className="ls-primary" onClick={onRequest}>التقديم على الوحدة</button>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "location" && (
          <div className="th-project-detail-content" role="tabpanel">
            <article className="th-project-location-card">
              <MapPin size={22} aria-hidden="true" />
              <div><strong>موقع المشروع</strong><p>{project.location}</p></div>
            </article>
            <article className="th-project-info-card">
              <h2>عن المنطقة</h2>
              <p>{project.id === "nawa" ? "يقع المشروع في الخوض بمحافظة مسقط، بالقرب من جامعة السلطان قابوس وبرج الصحوة." : project.location}</p>
            </article>
            <div className="th-project-map">
              <iframe
                src={mapEmbedUrl}
                title={`خريطة موقع ${project.title}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <p className="th-project-map-note">الخريطة تعرض المنطقة المذكورة، وقد لا تحدد قطعة المشروع بدقة.</p>
            <a className="th-project-map-link" href={mapOpenUrl} target="_blank" rel="noreferrer">
              فتح الموقع في الخرائط
            </a>
          </div>
        )}

        {tab === "photos" && (
          <div className="th-project-detail-content" role="tabpanel">
            <div className="th-project-gallery">
              {project.images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  className={photoIndex === index ? "active" : ""}
                  aria-label={`عرض الصورة ${index + 1}`}
                  aria-pressed={photoIndex === index}
                  onClick={() => setPhotoIndex(index)}
                >
                  <img src={image} alt="" />
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === "contact" && (
          <div className="th-project-detail-content" role="tabpanel" aria-label={`التواصل حول ${project.title}`}>
            <article className="th-project-info-card th-project-contact-heading">
              <Building2 size={20} aria-hidden="true" />
              <div>
                <strong>{project.developer ?? `المطور العقاري لمشروع ${project.title}`}</strong>
                <span>تواصل بخصوص المشروع</span>
              </div>
            </article>
            <a className="th-project-contact-link" href={`tel:${project.developerPhone.replace(/[^\d+]/g, "")}`}>
              <Phone size={18} aria-hidden="true" />
              <span><small>رقم المطور العقاري</small><b dir="ltr">{project.developerPhone}</b></span>
            </a>
            <a className="th-project-contact-link" href={`mailto:${project.developerEmail}`}>
              <Mail size={18} aria-hidden="true" />
              <span><small>بريد شركة التطوير العقاري</small><b dir="ltr">{project.developerEmail}</b></span>
            </a>
            <p className="th-project-contact-demo-note">بيانات افتراضية للعرض فقط، وليست بيانات تواصل حقيقية.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function ContactPage() {
  const [submitMessage, setSubmitMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitMessage("لم يُرسل النموذج إلكترونيًا بعد. يرجى الاتصال بنا على +968 80000099.");
  }

  return (
    <section className="th-contact-page" dir="rtl" aria-label="تواصل معنا">
      <div className="th-contact-group">
        <h2>اتصل بنا</h2>
        <a className="th-contact-card" href="tel:+96880000099">
          <Phone size={19} aria-hidden="true" />
          <span dir="ltr">+968 80000099</span>
        </a>
      </div>

      <div className="th-contact-group">
        <h2>تابعنا</h2>
        <a className="th-contact-card" href="https://x.com/housingoman" target="_blank" rel="noreferrer">
          <AtSign size={19} aria-hidden="true" />
          <span dir="ltr">@housingoman</span>
        </a>
      </div>

      <form className="th-contact-form" onSubmit={handleSubmit}>
        <h2>زودنا بمعلوماتك:</h2>
        <label>
          <span>الاسم بالكامل*</span>
          <input className="th-contact-input" name="fullName" autoComplete="name" placeholder="أدخل الاسم الكامل" required />
        </label>
        <label>
          <span>البريد الإلكتروني*</span>
          <input className="th-contact-input" name="email" type="email" autoComplete="email" placeholder="أدخل البريد الإلكتروني" required />
        </label>
        <label>
          <span>الهاتف*</span>
          <input className="th-contact-input" name="phone" type="tel" autoComplete="tel" placeholder="أدخل رقم الهاتف" required />
        </label>
        <label>
          <span>استفسارك*</span>
          <textarea className="th-contact-input th-contact-message" name="message" required />
        </label>
        <button className="ls-primary th-contact-submit" type="submit">إرسال</button>
        {submitMessage && <p className="th-contact-submit-note" role="status">{submitMessage}</p>}
      </form>
    </section>
  );
}

export default function Landing({ authenticated = false }: { authenticated?: boolean } = {}) {
  const [, setLocation] = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);
  const projectSetRef = useRef<HTMLDivElement>(null);
  const projectTrackRef = useRef<HTMLDivElement>(null);
  const projectCycleWidthRef = useRef(0);
  const projectSlideIndexRef = useRef(0);
  const [projectCycleWidth, setProjectCycleWidth] = useState(0);
  const [projectSlideIndex, setProjectSlideIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<FeaturedProject | null>(null);
  const [guestTab, setGuestTab] = useState("home");
  const [guestCategory, setGuestCategory] = useState<"home" | "licenses" | "auctions" | "projects">("home");
  const [selectedLicenseServiceId, setSelectedLicenseServiceId] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [infoSheet, setInfoSheet] = useState<{
    title: string;
    body: string;
    showLogin?: boolean;
    showRegister?: boolean;
    showServiceCatalog?: boolean;
    officialHref?: string;
  } | null>(null);

  useEffect(() => {
    if (selectedProject || guestCategory !== "home" || guestTab !== "home") return;
    const element = projectsRef.current;
    if (!element) return;
    const update = () => {
      const cards = Array.from(element.querySelectorAll<HTMLElement>(".th-project-card"));
      if (!cards.length) return;
      const edge = element.getBoundingClientRect().right;
      const index = cards.reduce((nearest, card, candidate) => {
        const nearestDistance = Math.abs(cards[nearest].getBoundingClientRect().right - edge);
        const candidateDistance = Math.abs(card.getBoundingClientRect().right - edge);
        return candidateDistance < nearestDistance ? candidate : nearest;
      }, 0);
      const activeIndex = Number(cards[index].dataset.projectIndex) % featuredProjects.length;
      if (projectSlideIndexRef.current !== activeIndex) {
        projectSlideIndexRef.current = activeIndex;
        setProjectSlideIndex(activeIndex);
      }
    };
    element.addEventListener("scroll", update, { passive: true });
    return () => element.removeEventListener("scroll", update);
  }, [guestCategory, guestTab, selectedProject]);

  useEffect(() => {
    if (guestCategory !== "home" || guestTab !== "home") return;
    const viewport = projectsRef.current;
    const firstSet = projectSetRef.current;
    const track = projectTrackRef.current;
    if (!viewport || !firstSet || !track) return;

    const updateCycleWidth = () => {
      const setWidth = firstSet.getBoundingClientRect().width;
      const trackGap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
      const nextCycleWidth = setWidth + trackGap;
      if (!nextCycleWidth) return;

      const previousCycleWidth = projectCycleWidthRef.current;
      projectCycleWidthRef.current = nextCycleWidth;
      setProjectCycleWidth(nextCycleWidth);
      viewport.scrollLeft = previousCycleWidth
        ? nextCycleWidth + (viewport.scrollLeft - previousCycleWidth)
        : nextCycleWidth;
    };

    updateCycleWidth();
    const observer = new ResizeObserver(updateCycleWidth);
    observer.observe(viewport);
    observer.observe(firstSet);
    return () => observer.disconnect();
  }, [guestCategory, guestTab]);

  useEffect(() => {
    if (selectedProject || guestCategory !== "home" || guestTab !== "home" || projectCycleWidth <= 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const viewport = projectsRef.current;
    if (!viewport) return;

    let frameId = 0;
    let previousTime = 0;
    let pointerIsDown = false;
    const speedPixelsPerSecond = 34;
    const advance = (time: number) => {
      if (previousTime && !pointerIsDown) {
        const elapsedSeconds = Math.min((time - previousTime) / 1000, 0.05);
        const nextScrollLeft = viewport.scrollLeft - speedPixelsPerSecond * elapsedSeconds;
        viewport.scrollLeft = nextScrollLeft <= 0
          ? projectCycleWidth + nextScrollLeft
          : nextScrollLeft;
      }
      previousTime = time;
      frameId = window.requestAnimationFrame(advance);
    };
    const handlePointerDown = () => { pointerIsDown = true; };
    const handlePointerUp = () => { pointerIsDown = false; previousTime = 0; };
    viewport.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    frameId = window.requestAnimationFrame(advance);

    return () => {
      window.cancelAnimationFrame(frameId);
      viewport.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [guestCategory, guestTab, projectCycleWidth, selectedProject]);

  const renderProjectCards = (duplicate: boolean) => featuredProjects.map((project, index) => {
    const imageIndex = 0;
    return (
      <button
        key={`${duplicate ? "duplicate-" : ""}${project.id}`}
        type="button"
        className="th-project-card"
        data-project-index={index}
        data-testid={duplicate ? undefined : `card-project-${project.id}`}
        tabIndex={duplicate ? -1 : undefined}
        aria-label={`تفاصيل مشروع ${project.title}`}
        onClick={() => {
          setGuestTab("home");
          setSelectedProject(project);
        }}
      >
        <div className="th-project-media">
          <img
            key={`${project.id}-${imageIndex}`}
            className="th-project-image"
            src={project.images[imageIndex]}
            alt=""
          />
          <span className="th-project-status"><BadgeCheck size={12} aria-hidden="true" />مشروع مرخص</span>
          <div className="th-project-overlay">
            <strong>{project.title}</strong>
            <span><MapPin size={12} aria-hidden="true" />{project.location}</span>
          </div>
        </div>
      </button>
    );
  });

  function openGate(title: string, body?: string) {
    if (authenticated) {
      setInfoSheet({
        title,
        body: body ?? `راجع متطلبات ${title} ثم تابع من كتالوج خدمات المؤسسة.`,
        showServiceCatalog: true,
      });
      return;
    }
    setInfoSheet({
      title,
      body: body ?? `للتقديم على ${title}، يلزم تسجيل الدخول وإسناد الحساب إلى مؤسسة باشتراك سنوي نشط.`,
      showLogin: true,
      showRegister: true,
    });
  }

  function openCategory(category: "licenses" | "auctions" | "projects") {
    setGuestCategory(category);
    setSelectedLicenseServiceId(null);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleHeaderBack() {
    if (guestTab === "home" && guestCategory === "home") {
      if (authenticated) window.location.assign("/app.html?skipSplash=1");
      else setLocation("/");
      return;
    }
    if (guestTab !== "home") {
      setGuestTab("home");
    } else if (guestCategory === "licenses" && selectedLicenseServiceId) {
      setSelectedLicenseServiceId(null);
    } else {
      setGuestCategory("home");
      setSelectedLicenseServiceId(null);
    }
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <PhoneStage>
      <main className={`ls-screen th-screen${guestCategory === "projects" && guestTab === "home" ? " th-project-list-screen" : ""}`} dir="rtl" lang="ar">
        <div className="ls-status" aria-hidden="true">
          <span>٩:٤١</span>
          <div className="ls-status-icons">
            <svg viewBox="0 0 16 16" fill="none">
              <path d="M2 12V9m4 3V6m4 6V3m4 9V1.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <svg viewBox="0 0 22 14" fill="none">
              <rect x="1" y="2" width="17" height="10" rx="2" stroke="currentColor" strokeWidth="1.4" />
              <path d="M20 5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="3" y="4" width="11" height="6" rx="1" fill="currentColor" />
            </svg>
          </div>
        </div>

        <header className="th-topbar">
          <div className="th-topbar-row">
            {guestTab === "contact" ? (
              <strong className="th-contact-page-title">تواصل معنا</strong>
            ) : guestCategory === "projects" ? (
              <h1 className="th-project-list-title">المشاريع</h1>
            ) : (
              <Link href="/" className="th-brand" aria-label="التطوير العقاري" onClick={() => { setGuestCategory("home"); setSelectedLicenseServiceId(null); }}>
                <img src="/assets/moh-logo-white.png" alt="وزارة الإسكان والتخطيط العمراني" style={{ width: 152, maxWidth: "100%", height: 38, objectFit: "contain", display: "block" }} />
              </Link>
            )}
            <button type="button" className="th-top-back" aria-label="العودة" onClick={handleHeaderBack} data-testid="button-header-back">
              <ArrowRight size={20} aria-hidden="true" />
            </button>
            <div className="th-top-actions">
              {authenticated ? (
                <PrototypeNotificationBell variant="landing" onOpen={() => setNotifOpen(true)} />
              ) : (
                <button
                  type="button"
                  className="th-top-alert"
                  aria-label="الإشعارات"
                  data-testid="button-notifications"
                  onClick={() => setInfoSheet({
                    title: "الإشعارات",
                    body: "لا توجد إشعارات",
                  })}
                >
                  <Bell size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </header>

        <div ref={scrollRef} className="th-scroll">
          {guestTab === "contact" ? <ContactPage /> : (
            <>
          {guestCategory !== "home" ? (
            guestCategory === "projects" ? (
              <section className="th-licensed-list" aria-label="المشاريع المرخصة للبيع على الخارطة" data-testid="view-category-projects">
                <p className="th-licensed-list-intro">المشاريع المرخّصة للبيع على الخارطة.</p>
                <div className="th-licensed-list-cards">
                  {featuredProjects.map((project) => (
                    <button key={project.id} type="button" className="th-licensed-list-card" data-testid={`list-project-${project.id}`} aria-label={`تفاصيل مشروع ${project.title}`} onClick={() => setSelectedProject(project)}>
                      <img src={project.images[0]} alt="" loading="lazy" />
                      <span className="th-licensed-list-copy">
                        <strong>{project.title}</strong>
                        <span className="th-licensed-list-location"><MapPin size={13} aria-hidden="true" />{project.location}</span>
                        <span className="th-licensed-list-summary">{project.summary}</span>
                      </span>
                    </button>
                  ))}
                </div>
                {authenticated && <button type="button" className="ls-primary th-licensed-manage" onClick={() => setLocation("/projects")}>إدارة مشاريع المؤسسة</button>}
              </section>
            ) : guestCategory === "licenses" ? (
              <VisitorLicenseCatalog
                selectedServiceId={selectedLicenseServiceId}
                onSelectedServiceIdChange={setSelectedLicenseServiceId}
                onApply={(serviceId) =>
                  setLocation(
                    authenticated
                      ? `/services/${serviceId}/apply`
                      : `/sign-in?returnTo=${encodeURIComponent(`/services/${serviceId}/apply`)}`,
                  )
                }
                applyLabel={authenticated ? "ابدأ الخدمة" : "تسجيل الدخول للتقديم"}
              />
            ) : (
              <section className="th-category-view" data-testid={`view-category-${guestCategory}`}>
                <div className="th-category-kicker">خدمات إعمار</div>
                <h1>المزادات</h1>
                <p className="th-category-intro">يمكنك استعراض المعلومات الرسمية دون تسجيل دخول. لا تعرض إعمار إعلانات مزادات مباشرة ولا تستقبل طلبات مشاركة حكومية.</p>
                <div className="th-category-options">
                  <button className="th-category-item" type="button" onClick={() => setInfoSheet({
                    title: "مزادات البيع",
                    body: "تصفّح الإعلانات والشروط المنشورة عبر البوابة الحكومية. لا تُرسل هذه المنصة عروض مزايدة.",
                    officialHref: "https://gov.om/ar",
                  })} data-testid="button-auction-sale">
                    <span className="th-category-item-icon"><Gavel size={20} /></span>
                    <span><strong>مزادات البيع</strong><small>عرض المعلومات الرسمية</small></span>
                    <ArrowLeft size={17} aria-hidden="true" />
                  </button>
                  <button className="th-category-item" type="button" onClick={() => setInfoSheet({
                    title: "مزادات حق الانتفاع",
                    body: "تصفّح وصف الخدمة وشروطها من المصدر الحكومي. لا تُرسل هذه المنصة طلبات المشاركة.",
                    officialHref: "https://gov.om/w/request-for-granting-the-right-of-use-contract-for-the-tatweer-platform-tender-",
                  })} data-testid="button-auction-usufruct">
                    <span className="th-category-item-icon"><Scale size={20} /></span>
                    <span><strong>مزادات حق الانتفاع</strong><small>عرض المعلومات الرسمية</small></span>
                    <ArrowLeft size={17} aria-hidden="true" />
                  </button>
                </div>
              </section>
            )
          ) : (
            <>
          <section id="landing-projects" className="th-section">
            <div className="ls-section-head th-section-head th-project-heading">
              <div>
                <h2>المشاريع المرخصة للبيع على الخارطة</h2>
              </div>
            </div>

            <div className="th-projects-list" ref={projectsRef} data-testid="carousel-projects" aria-label="المشاريع المرخصة">
              <div className="th-projects-track" ref={projectTrackRef}>
                <div className="th-projects-set" ref={projectSetRef}>
                  {renderProjectCards(false)}
                </div>
                <div className="th-projects-set" aria-hidden="true">
                  {renderProjectCards(true)}
                </div>
              </div>
            </div>
            <div className="th-project-indicators" role="group" aria-label="التنقل بين المشاريع">
              {featuredProjects.map((project, index) => (
                <button type="button" key={project.id} className={projectSlideIndex === index ? "active" : ""}
                  aria-label={`عرض ${project.title}`} aria-current={projectSlideIndex === index ? "true" : undefined}
                  data-testid={`button-project-indicator-${project.id}`}
                  onClick={() => {
                    const viewport = projectsRef.current;
                    const firstSet = projectSetRef.current;
                    const firstCard = firstSet?.querySelector<HTMLElement>(".th-project-card");
                    const targetCard = firstSet?.querySelectorAll<HTMLElement>(".th-project-card")[index];
                    if (viewport && firstCard && targetCard) {
                      viewport.scrollLeft = targetCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left;
                    }
                    projectSlideIndexRef.current = index;
                    setProjectSlideIndex(index);
                  }} />
              ))}
            </div>
          </section>

          <section id="landing-services" className="th-section">
            <div className="ls-section-head th-section-head">
              <div>
                <h2>الخدمات العقارية</h2>
              </div>
            </div>

            <div className="th-service-grid">
              {platformServices.map((service) => {
                const Icon = service.icon;
                const unavailable = !["licenses", "projects"].includes(service.key);
                return (
                  <button
                    key={service.key}
                    type="button"
                    className={`th-service-card th-service-card--${service.tone}${service.key === "suggest-project" ? " th-service-card-suggest" : ""}`}
                    data-testid={`button-service-${service.key}`}
                    disabled={unavailable}
                    style={unavailable ? { filter: "grayscale(1)", opacity: 0.78, cursor: "not-allowed" } : undefined}
                    onClick={() => {
                      if (unavailable) return;
                      if (service.destination === "projects") {
                        openCategory("projects");
                        return;
                      }
                      if (service.destination === "licenses" || service.destination === "auctions") {
                        openCategory(service.destination);
                      } else if (service.destination === "official-investment") {
                        setInfoSheet({ title: service.title, body: "راجع وصف الخدمة والاشتراطات المنشورة في البوابة الحكومية. لا تُرسل إعمار طلبات مشاركة في هذه الخدمة.", officialHref: "https://gov.om/w/request-a-usufruct-contract-in-tatweer-platform-" });
                      } else if (service.destination === "official-opportunity") {
                        setInfoSheet({ title: service.title, body: "راجع وصف الفرصة والاشتراطات المنشورة في البوابة الحكومية. لا تُرسل إعمار طلبات مشاركة في هذه الخدمة.", officialHref: "https://gov.om/w/get-a-usufruct-contract-for-investment-opportunities" });
                      } else {
                        setInfoSheet({ title: service.title, body: "راجع الدليل الرسمي للوزارة لمعرفة الشروط والإجراءات. لا تستقبل إعمار مقترحات مشاريع عبر هذا العرض.", officialHref: "https://gov.om/ar" });
                      }
                    }}
                    aria-label={unavailable ? `${service.title} — قيد التطوير` : service.title}
                  >
                    <span className="th-service-icon" aria-hidden="true"><Icon size={18} /></span>
                    <span className="th-service-copy"><strong>{service.title}</strong>{unavailable && <span style={{ color: "inherit", lineHeight: 1.3 }}>قيد التطوير</span>}</span>
                    {!unavailable && <span className="th-service-arrow" aria-hidden="true"><ArrowLeft size={13} /></span>}
                  </button>
                );
              })}
            </div>
          </section>

              </>
          )}
            </>
          )}
        </div>

        {selectedProject && (
          <ProjectDetailOverlay
            project={selectedProject}
            onBack={() => setSelectedProject(null)}
            onRequest={() => authenticated
              ? setInfoSheet({ title: "التقديم على وحدة", body: "لا يستقبل هذا العرض طلبات حجز أو شراء وحدات إلكترونيًا." })
              : openGate("التقديم على وحدة", "سجّل الدخول أو أنشئ حساباً لمتابعة إجراءات التقديم على الوحدة.")}
          />
        )}

        {authenticated ? (
          <nav className="th-bottom-nav" aria-label="التنقل الرئيسي">
            <button
              type="button"
              className="active"
              onClick={() => {
                setGuestTab("home");
                setGuestCategory("home");
                setSelectedLicenseServiceId(null);
                setSelectedProject(null);
                scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
              }}
              data-testid="button-nav-home"
            >
              <Home size={18} aria-hidden="true" /><span>الرئيسية</span>
            </button>
            <button type="button" onClick={() => setLocation("/licenses")} data-testid="button-nav-requests">
              <ClipboardList size={18} aria-hidden="true" /><span>الطلبات</span>
            </button>
            <button type="button" onClick={() => setLocation("/account")} data-testid="button-nav-account">
              <User size={18} aria-hidden="true" /><span>حسابي</span>
            </button>
          </nav>
        ) : <nav className="th-bottom-nav" aria-label="التنقل الرئيسي">
          <button
            type="button"
            className={guestTab === "home" ? "active" : ""}
            data-testid="button-nav-home"
            onClick={() => {
              setGuestTab("home");
              setGuestCategory("home");
              setSelectedLicenseServiceId(null);
              setSelectedProject(null);
              scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <Home size={18} aria-hidden="true" /><span>الرئيسية</span>
          </button>
          <button
            type="button"
            className={guestTab === "contact" ? "active" : ""}
            data-testid="button-nav-contact"
            onClick={() => {
              setGuestTab("contact");
              setGuestCategory("home");
              setSelectedLicenseServiceId(null);
              setSelectedProject(null);
              scrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
            }}
          >
            <Phone size={18} aria-hidden="true" /><span>تواصل معنا</span>
          </button>
          <button
            type="button"
            className={guestTab === "account" ? "active" : ""}
            data-testid="button-nav-account"
            onClick={() => {
              setGuestTab("account");
              setGuestCategory("home");
              setSelectedLicenseServiceId(null);
              setInfoSheet({
                title: "حسابك في إعمار",
                body: "سجّل الدخول أو أنشئ حساباً للوصول إلى ملفك وخدمات المنصة.",
                showLogin: true,
                showRegister: true,
              });
            }}
          >
            <User size={18} aria-hidden="true" /><span>حسابي</span>
          </button>
        </nav>}

        {infoSheet && (
          <div className="th-sheet-backdrop" role="dialog" aria-modal="true" aria-label={infoSheet.title} data-testid="sheet-visitor">
            <div className="th-sheet">
              <div className="th-sheet-head">
                <strong>{infoSheet.title}</strong>
                <button type="button" aria-label="إغلاق" data-testid="button-close-sheet" onClick={() => setInfoSheet(null)}>
                  <X size={16} />
                </button>
              </div>
              <p>{infoSheet.body}</p>
              <div className="th-sheet-actions">
                {infoSheet.showLogin && (
                  <Link href="/sign-in" className="ls-primary" onClick={() => setInfoSheet(null)}>
                    تسجيل الدخول
                  </Link>
                )}
                {infoSheet.showRegister && (
                  <Link href="/register" className="th-secondary-btn" onClick={() => setInfoSheet(null)}>
                    إنشاء حساب جديد
                  </Link>
                )}
                {infoSheet.showServiceCatalog && (
                  <Link href="/services" className="ls-primary" onClick={() => setInfoSheet(null)}>
                    استعراض خدمات المؤسسة
                  </Link>
                )}
                {infoSheet.officialHref && (
                  <a href={infoSheet.officialHref} className="ls-primary" target="_blank" rel="noreferrer" onClick={() => setInfoSheet(null)}>
                    فتح المصدر الرسمي ↗
                  </a>
                )}
                <button type="button" className="th-secondary-btn" onClick={() => setInfoSheet(null)}>
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        )}
        {authenticated && notifOpen && (
          <PrototypeNotificationCenter
            onClose={() => setNotifOpen(false)}
            onNavigate={(href) => setLocation(href)}
          />
        )}
      </main>
    </PhoneStage>
  );
}
