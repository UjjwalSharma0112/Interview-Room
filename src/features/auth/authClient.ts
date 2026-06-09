// Provider-agnostic auth client.
//
// The rest of the app talks ONLY to the AuthClient interface below, so a real
// provider can be dropped in later (see the clearly-marked seam at the bottom)
// without touching any UI. Today it resolves to an in-memory MOCK provider
// (NEXT_PUBLIC_USE_MOCK_AUTH, default on) that runs with no backend.

export type AccountType = "candidate" | "institution" | "recruiter";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  accountType: AccountType;
  // Institution/company name for institution & recruiter accounts.
  organizationName?: string;
  // Role/title for institution & recruiter accounts.
  title?: string;
}

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
  accountType: AccountType;
  organizationName?: string;
  title?: string;
}

// Stable error codes the UI can branch on without parsing messages.
export type AuthErrorCode =
  | "email_in_use"
  | "invalid_credentials"
  | "weak_password"
  | "unknown";

export class AuthError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.name = "AuthError";
    this.code = code;
  }
}

export interface AuthClient {
  signUp(input: SignUpInput): Promise<AuthUser>;
  signIn(email: string, password: string): Promise<AuthUser>;
  signInWithGoogle(): Promise<AuthUser>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<AuthUser | null>;
}

// Where each account type lands after authenticating.
export function surfaceForAccountType(type: AccountType): string {
  switch (type) {
    case "candidate":
      return "/practice";
    case "institution":
      return "/cohort";
    case "recruiter":
      return "/screen";
  }
}

// ---------------------------------------------------------------------------
// MOCK provider
//
// Simulates a real auth backend with in-memory state and realistic async
// delays + error cases. It is intentionally NOT secure: it is for local demos
// only. Passwords live in module memory and are NEVER persisted; only a fake
// session (token + public profile, no password) is stored so a reload keeps
// you signed in.
// ---------------------------------------------------------------------------

const SESSION_KEY = "interview_room.session";

interface StoredSession {
  token: string;
  user: AuthUser;
}

interface Account {
  user: AuthUser;
  password: string; // in memory only — never written to storage
}

// Survives client-side navigation; resets on a full reload (mock-only).
const accounts = new Map<string, Account>();

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `u_${Math.abs(Math.floor(performance.now() * 1000)).toString(36)}`;
}

function persistSession(user: AuthUser): void {
  if (typeof window === "undefined") return;
  const session: StoredSession = { token: `mock.${makeId()}`, user };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function readSession(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return (JSON.parse(raw) as StoredSession).user ?? null;
  } catch {
    return null;
  }
}

function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
}

function createMockAuthClient(): AuthClient {
  return {
    async signUp(input) {
      await delay(750);
      const email = input.email.trim().toLowerCase();
      if (accounts.has(email)) {
        throw new AuthError("email_in_use", "That email is already registered.");
      }
      if (input.password.length < 8) {
        throw new AuthError(
          "weak_password",
          "Password must be at least 8 characters.",
        );
      }
      const user: AuthUser = {
        id: makeId(),
        email,
        fullName: input.fullName.trim(),
        accountType: input.accountType,
        organizationName: input.organizationName?.trim() || undefined,
        title: input.title?.trim() || undefined,
      };
      accounts.set(email, { user, password: input.password });
      persistSession(user);
      return user;
    },

    async signIn(email, password) {
      await delay(700);
      const key = email.trim().toLowerCase();
      const account = accounts.get(key);
      if (!account || account.password !== password) {
        throw new AuthError(
          "invalid_credentials",
          "Email or password is incorrect.",
        );
      }
      persistSession(account.user);
      return account.user;
    },

    async signInWithGoogle() {
      await delay(900);
      // A demo identity stands in for an OAuth round-trip. Defaults to a
      // candidate account (the most common case).
      const email = "demo.candidate@example.com";
      let account = accounts.get(email);
      if (!account) {
        const user: AuthUser = {
          id: makeId(),
          email,
          fullName: "Demo Candidate",
          accountType: "candidate",
        };
        account = { user, password: "" };
        accounts.set(email, account);
      }
      persistSession(account.user);
      return account.user;
    },

    async signOut() {
      await delay(200);
      clearSession();
    },

    async getCurrentUser() {
      await delay(150);
      return readSession();
    },
  };
}

// ---------------------------------------------------------------------------
// SEAM — real provider (Supabase Auth) goes here later.
//
// Implement createSupabaseAuthClient() against the SAME AuthClient interface
// above (map Supabase's user/session onto AuthUser, store accountType in user
// metadata, wire signInWithGoogle to supabase.auth.signInWithOAuth, etc.), then
// have getAuthClient() return it when NEXT_PUBLIC_USE_MOCK_AUTH === "false".
// No UI changes are required when this lands.
//
//   function createSupabaseAuthClient(): AuthClient { ...not implemented yet... }
// ---------------------------------------------------------------------------

function useMockAuth(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK_AUTH !== "false";
}

let client: AuthClient | null = null;

export function getAuthClient(): AuthClient {
  if (client) return client;
  if (useMockAuth()) {
    client = createMockAuthClient();
  } else {
    // Real provider not implemented yet — fail loudly rather than silently
    // pretending to authenticate.
    throw new Error(
      "Real auth provider is not implemented. Set NEXT_PUBLIC_USE_MOCK_AUTH=true.",
    );
  }
  return client;
}
