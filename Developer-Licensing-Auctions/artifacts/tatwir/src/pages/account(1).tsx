import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  getGetCompanyQueryKey,
  getGetSubscriptionQueryKey,
  useGetCompany,
  useGetSubscription,
  type Company,
} from "@workspace/api-client-react";
import { Screen, ErrorBox, Skeletons } from "@/components/shell";
import { errorText } from "@/lib/tatwir";
import { changeAccountPassword, signOutFromAccount, useAuthSession, type AuthUser } from "@/lib/auth";
import { clearPrototypeSession, usePrototypeSession, type PrototypeSession } from "@/lib/prototype-session";
import {
  demoCompanies,
  getApprovedPracticeLicense,
} from "@/lib/developer-prototype-store";
import { usePrototypeAccountSubscription } from "@/lib/prototype-account-subscription";
import { AccountHomeView } from "@/components/account-experience-ui";

export default function Account() {
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  const companyQuery = useGetCompany({
    query: {
      queryKey: getGetCompanyQueryKey(),
      staleTime: 60_000,
      enabled: !prototypeSession || Boolean(session.data?.user),
    },
  });
  if (!session.data?.user && prototypeSession) {
    return (
      <Screen tabs caption="حسابي">
        <PrototypeAccountBody session={prototypeSession} />
      </Screen>
    );
  }
  return (
    <Screen tabs caption="حسابي">
      {companyQuery.isLoading || session.isLoading ? <Skeletons count={2} /> : companyQuery.data?.company
        ? <AccountBody company={companyQuery.data.company} user={session.data?.user ?? null} />
        : <UnassignedAccount user={session.data?.user ?? null} message={companyQuery.isError ? errorText(companyQuery.error, "تعذّر تحميل بيانات الشركة.") : undefined} />}
    </Screen>
  );
}

function PrototypeAccountBody({ session }: { session: PrototypeSession }) {
  const [, setLocation] = useLocation();
  const prototypeSubscription = usePrototypeAccountSubscription(session.paymentDate);
  const commercialRegister = session.commercialRegister
    || getApprovedPracticeLicense()?.practiceData?.commercialRegister
    || demoCompanies[0].commercialRegister;
  function signOut() {
    clearPrototypeSession();
    window.location.assign(import.meta.env.BASE_URL);
  }
  return (
    <AccountHomeView
      companyName={session.organizationName || session.companyDisplayName || "سما للتطوير العقاري"}
      companyDescription="مؤسسة تطوير عقاري"
      subscriptionStatus={prototypeSubscription.isActive ? "الاشتراك نشط" : "الاشتراك منتهي"}
      commercialRegister={commercialRegister}
      onNavigate={(destination) => setLocation(accountDestination(destination))}
      onSignOut={signOut}
    />
  );
}

function UnassignedAccount({ user, message }: { user: AuthUser | null; message?: string }) {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  async function signOut() {
    await signOutFromAccount();
    queryClient.clear();
    window.location.assign(import.meta.env.BASE_URL);
  }
  return (
    <>
      {message && <ErrorBox message={message} />}
      <AccountHomeView
        companyName="حساب غير مرتبط بشركة"
        companyDescription="لا توجد مؤسسة مرتبطة بهذا الحساب"
        subscriptionStatus="غير مفعّل"
        commercialRegister={user?.commercialRegister}
        onNavigate={(destination) => setLocation(accountDestination(destination))}
        onSignOut={() => void signOut()}
      />
    </>
  );
}

function AccountBody({ company, user }: { company: Company; user: AuthUser | null }) {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  async function signOut() {
    await signOutFromAccount();
    queryClient.clear();
    window.location.assign(import.meta.env.BASE_URL);
  }
  const subscriptionQuery = useGetSubscription({ query: { queryKey: getGetSubscriptionQueryKey(), staleTime: 0 } });
  const subscription = subscriptionQuery.data?.subscription ?? null;

  return (
    <AccountHomeView
      companyName={company.name}
      companyDescription="مؤسسة تطوير عقاري"
      subscriptionStatus={subscriptionQuery.isError
        ? "تعذّر التحميل"
        : subscription?.active
          ? "الاشتراك نشط"
          : subscription
            ? "الاشتراك منتهي"
            : "غير مفعّل"}
      commercialRegister={user?.commercialRegister}
      onNavigate={(destination) => setLocation(accountDestination(destination))}
      onSignOut={() => void signOut()}
    />
  );
}

function accountDestination(destination: "organization" | "delegate" | "subscription" | "assets" | "support") {
  const destinations = {
    organization: "/account/company",
    delegate: "/account/delegate",
    subscription: "/account/subscription",
    assets: "/account/assets",
    support: "/account/support",
  } as const;
  return destinations[destination];
}

export function AccountPasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (newPassword.length < 8) {
      setError("يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("كلمتا المرور الجديدتان غير متطابقتين.");
      return;
    }
    setIsSubmitting(true);
    try {
      await changeAccountPassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("تم تغيير كلمة المرور. سجّلت الجلسات الأخرى خروجها.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذّر تغيير كلمة المرور.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="ls-card" aria-labelledby="account-password-title" data-testid="card-account-password">
      <div className="ls-card-head"><h2 id="account-password-title">تغيير كلمة المرور</h2></div>
      <p className="ls-note">أدخل كلمة المرور الحالية ثم اختر كلمة جديدة من 8 أحرف على الأقل.</p>
      <form className="account-password-form" onSubmit={submit}>
        <label>
          <span className="ls-field-label">كلمة المرور الحالية</span>
          <input
            className="ls-input"
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            value={currentPassword}
            onChange={event => setCurrentPassword(event.target.value)}
            data-testid="input-current-password"
          />
        </label>
        <label>
          <span className="ls-field-label">كلمة المرور الجديدة</span>
          <input
            className="ls-input"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={newPassword}
            onChange={event => setNewPassword(event.target.value)}
            data-testid="input-new-password"
          />
        </label>
        <label>
          <span className="ls-field-label">تأكيد كلمة المرور الجديدة</span>
          <input
            className="ls-input"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={confirmPassword}
            onChange={event => setConfirmPassword(event.target.value)}
            data-testid="input-confirm-password"
          />
        </label>
        {error && <ErrorBox message={error} />}
        {success && <div className="ls-draft" role="status" data-testid="status-password-changed">{success}</div>}
        <button type="submit" className="ls-primary" disabled={isSubmitting} data-testid="button-change-password">
          {isSubmitting ? "جارٍ تغيير كلمة المرور…" : "حفظ كلمة المرور الجديدة"}
        </button>
      </form>
    </section>
  );
}
