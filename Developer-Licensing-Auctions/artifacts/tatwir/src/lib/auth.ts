import { useQuery } from "@tanstack/react-query";
import { basePath } from "@/lib/tatwir";

export type AuthUser = {
  id: string;
  email: string;
  commercialRegister: string | null;
  phone: string | null;
};

export type AuthSession = { user: AuthUser | null };
export const authSessionQueryKey = ["auth", "session"] as const;
const prototypeAuthMode = !import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

async function readResponse(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof body.error === "string" ? body.error : "تعذّر إتمام العملية.");
  }
  return body;
}

export async function fetchAuthSession(): Promise<AuthSession> {
  const response = await fetch(`${basePath}/api/auth/session`, { credentials: "same-origin" });
  if (response.status === 401) return { user: null };
  return readResponse(response);
}

export function useAuthSession() {
  return useQuery<AuthSession>({
    queryKey: authSessionQueryKey,
    queryFn: fetchAuthSession,
    enabled: !prototypeAuthMode,
    initialData: prototypeAuthMode ? { user: null } : undefined,
    staleTime: 60_000,
    retry: false,
  });
}

export async function signInWithCredentials(identifier: string, password: string): Promise<AuthSession> {
  const response = await fetch(`${basePath}/api/auth/sign-in`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });
  return readResponse(response);
}

export async function createAccountFromVerifiedEmail(input: {
  email: string;
  commercialRegister?: string;
  phone?: string;
  password: string;
  accountType: "organization" | "individual";
  registrationScope: "oman" | "outside" | null;
}): Promise<AuthSession> {
  const response = await fetch(`${basePath}/api/auth/register`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readResponse(response);
}

export async function signOutFromAccount() {
  const response = await fetch(`${basePath}/api/auth/sign-out`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  if (!response.ok) await readResponse(response);
}

export async function changeAccountPassword(currentPassword: string, newPassword: string) {
  const response = await fetch(`${basePath}/api/auth/change-password`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (!response.ok) await readResponse(response);
}
