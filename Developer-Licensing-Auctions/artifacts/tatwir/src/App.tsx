import { useEffect, type ComponentType, type ReactNode } from "react";
import { ClerkProvider } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route, Redirect, useLocation, Router as WouterRouter } from "wouter";
import { ErrorBoundary } from "@/components/error-boundary";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Landing, { ContactPage } from "@/pages/landing";
import WelcomePage from "@/pages/welcome";
import Register from "@/pages/register";
import SignInPage from "@/pages/sign-in";
import Licenses from "@/pages/licenses";
import Services from "@/pages/services";
import ServiceDetail, { ServiceApplicationPage } from "@/pages/service-detail";
import LocalDisplayConfirmation from "@/pages/local-display-confirmation";
import ApplicationDetail from "@/pages/application-detail";
import Account from "@/pages/account";
import {
  AccountAssetCreatePage,
  AccountAssetDetailPage,
  AccountAssetsPage,
  AccountDelegatePage,
  AccountOrganizationPage,
  AccountSubscriptionPage,
  AccountSupportPage,
} from "@/pages/account-subpages";
import Projects from "@/pages/projects";
import { Screen } from "@/components/shell";
import { useAuthSession } from "@/lib/auth";
import { usePrototypeSession } from "@/lib/prototype-session";
import { reconcilePendingReviews } from "@/lib/developer-prototype-store";

const queryClient = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: true, retry: 1 } } });

const isLocalPrototypeHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const clerkPubKey = isLocalPrototypeHost
  ? undefined
  : publishableKeyFromHost(
      window.location.hostname,
      import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
    );

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!isLocalPrototypeHost && !clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

const navy = "#081b3d";
const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: navy,
    colorForeground: "#172642",
    colorMutedForeground: "#5f6a7c",
    colorDanger: "#a24636",
    colorBackground: "#fffdf8",
    colorInput: "#fffdf8",
    colorInputForeground: "#172642",
    colorNeutral: "#172642",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    borderRadius: "10px",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#fffdf8] rounded-2xl w-[340px] max-w-full overflow-hidden border border-[#d9c79f] shadow-[0_8px_20px_rgba(8,27,61,.1)]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: { color: navy, fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontWeight: 600 },
    headerSubtitle: { color: "#5f6a7c" },
    socialButtonsBlockButtonText: { color: "#172642" },
    formFieldLabel: { color: "#34435a" },
    footerActionLink: { color: "#866b37", fontWeight: 600 },
    footerActionText: { color: "#5f6a7c" },
    dividerText: { color: "#7a8492" },
    identityPreviewEditButton: { color: "#866b37" },
    formFieldSuccessText: { color: "#2f5a3e" },
    alertText: { color: "#7f3a2e" },
    logoBox: "justify-center",
    logoImage: "h-12 w-12",
    socialButtonsBlockButton: { border: "1px solid #d4c29b", background: "#fffaf0" },
    formButtonPrimary: { background: "linear-gradient(110deg,#f2d891,#d5ad58)", color: navy, fontWeight: 700, border: "1px solid #d8b45e" },
    formFieldInput: { border: "1px solid rgba(190,155,84,.5)", background: "#fffdf8" },
    footerAction: { justifyContent: "center" },
    dividerLine: { background: "#e4d7bd" },
    alert: { background: "#fbefe9", border: "1px solid rgba(162,70,54,.3)" },
    otpCodeFieldInput: { border: "1px solid rgba(190,155,84,.5)" },
    formFieldRow: "",
    main: "",
  },
};

function CompanyHomePage() {
  return <Redirect to="/" />;
}

function SignUpPage() {
  return <Redirect to="/register" />;
}

function ContactRoute() {
  return (
    <Screen caption="تواصل معنا" back="/">
      <ContactPage />
    </Screen>
  );
}

function WelcomeRoute() {
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  if (session.isLoading && !prototypeSession) return null;
  if (session.data?.user || prototypeSession) return <Landing authenticated />;
  return <WelcomePage />;
}

function GuestRoute() {
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  if (session.isLoading && !prototypeSession) return null;
  return <Landing authenticated={Boolean(session.data?.user || prototypeSession)} />;
}

function AuthenticatedExplorePage() {
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  if (session.isLoading && !prototypeSession) return null;
  if (!session.data?.user && !prototypeSession) return <Redirect to="/" />;
  return <Landing authenticated />;
}

function protect(Page: ComponentType, redirectToSignIn = false) {
  return function Protected() {
    const session = useAuthSession();
    const prototypeSession = usePrototypeSession();
    const [location] = useLocation();
    if (session.isLoading && !prototypeSession) return null;
    if (!session.data?.user && !prototypeSession) {
      return redirectToSignIn
        ? <Redirect to={`/sign-in?returnTo=${encodeURIComponent(location)}`} />
        : <Redirect to="/" />;
    }
    return <Page />;
  };
}

const LicensesRoute = protect(Licenses);
const ServicesRoute = Services;
const ServiceDetailRoute = ServiceDetail;
const ServiceApplicationRoute = protect(ServiceApplicationPage, true);
const LocalDisplayConfirmationRoute = protect(LocalDisplayConfirmation, true);
const ApplicationRoute = protect(ApplicationDetail);
const CompanyHomeRoute = protect(CompanyHomePage);
const AccountRoute = protect(Account);
const AccountAssetsRoute = protect(AccountAssetsPage);
const AccountAssetCreateRoute = protect(AccountAssetCreatePage);
const AccountAssetDetailRoute = protect(AccountAssetDetailPage);
const AccountOrganizationRoute = protect(AccountOrganizationPage);
const AccountDelegateRoute = protect(AccountDelegatePage);
const AccountSubscriptionRoute = protect(AccountSubscriptionPage);
const AccountSupportRoute = protect(AccountSupportPage);
const ProjectsRoute = protect(Projects, true);
const ExploreRoute = protect(AuthenticatedExplorePage);

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function ApplicationRoutes() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RoutedErrorBoundary>
          <Switch>
            <Route path="/" component={WelcomeRoute} />
            <Route path="/guest" component={GuestRoute} />
            <Route path="/contact" component={ContactRoute} />
            <Route path="/register" component={Register} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route path="/company-home" component={CompanyHomeRoute} />
            <Route path="/explore" component={ExploreRoute} />
            <Route path="/licenses" component={LicensesRoute} />
            <Route path="/services" component={ServicesRoute} />
            <Route path="/services/local-display/confirmation/:id" component={LocalDisplayConfirmationRoute} />
            <Route path="/services/:id/apply" component={ServiceApplicationRoute} />
            <Route path="/services/:id" component={ServiceDetailRoute} />
            <Route path="/applications/:id" component={ApplicationRoute} />
            <Route path="/account/assets/new" component={AccountAssetCreateRoute} />
            <Route path="/account/assets/:assetId" component={AccountAssetDetailRoute} />
            <Route path="/account/assets" component={AccountAssetsRoute} />
            <Route path="/account/company" component={AccountOrganizationRoute} />
            <Route path="/account/delegate" component={AccountDelegateRoute} />
            <Route path="/account/subscription" component={AccountSubscriptionRoute} />
            <Route path="/account/support" component={AccountSupportRoute} />
            <Route path="/account" component={AccountRoute} />
            <Route path="/projects" component={ProjectsRoute} />
            <Route component={NotFound} />
          </Switch>
        </RoutedErrorBoundary>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  if (isLocalPrototypeHost) {
    return <ApplicationRoutes />;
  }

  return (
    <ClerkProvider
      publishableKey={clerkPubKey!}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        locale: "ar-OM",
        socialButtonsBlockButton: "المتابعة باستخدام {{provider}}",
        dividerText: "أو",
        formFieldLabel__emailAddress: "البريد الإلكتروني",
        formFieldLabel__password: "كلمة المرور",
        formFieldInputPlaceholder__emailAddress: "أدخل البريد الإلكتروني",
        formFieldInputPlaceholder__signUpPassword: "أنشئ كلمة مرور",
        formFieldAction__showPassword: "إظهار كلمة المرور",
        formFieldAction__hidePassword: "إخفاء كلمة المرور",
        formButtonPrimary: "متابعة",
        signIn: { start: {
          title: "أهلاً بعودتك إلى إعمار",
          subtitle: "سجّل الدخول لمتابعة ملفات تراخيص شركتك",
          actionText: "ليس لديك حساب؟",
          actionLink: "إنشاء حساب",
        } },
        signUp: { start: {
          title: "إنشاء حساب إعمار",
          subtitle: "أنشئ حسابًا للوصول إلى بوابة الشركة",
          actionText: "لديك حساب بالفعل؟",
          actionLink: "تسجيل الدخول",
        } },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <ApplicationRoutes />
    </ClerkProvider>
  );
}

function App() {
  useEffect(() => {
    reconcilePendingReviews(Date.now());
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        reconcilePendingReviews(Date.now());
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, []);

  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
