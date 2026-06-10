export type AccountType = "candidate" | "institution" | "recruiter";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  accountType: AccountType;
}

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
  accountType: AccountType;
}

const API_BASE = "http://localhost:8080/api";
const SESSION_KEY = "interview_room.session";

export class AuthError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export interface AuthClient {
  signUp(input: SignUpInput): Promise<AuthUser>;
  signIn(email: string, password: string): Promise<AuthUser>;
  signInWithGoogle(): Promise<AuthUser>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<AuthUser | null>;
  getToken(): string | null;
}

function persistToken(token: string, email: string, fullName: string, accountType: AccountType): AuthUser {
  const user = { id: email, email, fullName, accountType };
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token, user }));
  return user;
}

export const authClient: AuthClient = {
  async signUp(input) {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: input.fullName,
        email: input.email,
        password: input.password,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new AuthError("signup_failed", data.message || "Signup failed");
    return persistToken(data.token, input.email, input.fullName, input.accountType);
  },

  async signIn(email, password) {
    const res = await fetch(`${API_BASE}/auth/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new AuthError("invalid_credentials", data.message || "Invalid credentials");
    // Note: Backend signin doesn't return fullName or accountType in the success response example, 
    // but a real app would need it. For now, I'll use placeholders or just what I have.
    return persistToken(data.token, email, "User", "candidate");
  },

  async signInWithGoogle() {
    throw new Error("Google sign-in is not implemented yet.");
  },

  async signOut() {
    localStorage.removeItem(SESSION_KEY);
  },

  async getCurrentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw).user : null;
  },

  getToken() {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw).token : null;
  },
};

export function getAuthClient() {
  return authClient;
}

export function surfaceForAccountType(type: AccountType): string {
  return type === "candidate" ? "/practice" : type === "institution" ? "/cohort" : "/screen";
}
