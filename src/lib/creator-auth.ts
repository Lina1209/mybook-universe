export type User = { login: string; name: string; role: "owner" | "author" | "guest"; email?: string };

// Never silently route a preview or an unconfigured build to production.
export const API_BASE = process.env.NEXT_PUBLIC_CREATOR_API_URL || "";

const TOKEN_KEY = "mbu_api_token";
const USER_KEY = "mbu_user";

export function getToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

function saveSession(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

async function post<T>(path: string, body: unknown): Promise<T> {
  if (!API_BASE) throw new Error("Сервер проекта не настроен для этой сборки. Укажите NEXT_PUBLIC_CREATOR_API_URL.");
  const response = await fetch(API_BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || data.message || "Не удалось связаться с сервером.");
  return data as T;
}

export async function login(loginOrEmail: string, password: string): Promise<User> {
  const email = loginOrEmail.trim().toLowerCase();
  if (!email.includes("@")) throw new Error("Для входа укажите адрес электронной почты.");
  try {
    const reader = await post<{ token: string; user: { id: string; email: string; displayName: string; roles: string[] } }>("/api/auth/reader-login", { email, password });
    const role = reader.user.roles.includes("author") ? "author" : "guest";
    const user: User = { login: reader.user.id, name: reader.user.displayName, role, email: reader.user.email };
    saveSession(reader.token, user);
    return user;
  } catch {
    const owner = await post<{ token: string; user?: { name?: string; email?: string } }>("/api/auth/login", { email, password });
    const user: User = { login: email, name: owner.user?.name || "Лина", role: "owner", email };
    saveSession(owner.token, user);
    return user;
  }
}
export async function register(name: string, email: string, password: string): Promise<string> {
  const result = await post<{ message?: string }>("/api/auth/register", {
    displayName: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    returnUrl: typeof window !== "undefined" ? window.location.origin + (window.location.pathname.startsWith("/mybook-universe") ? "/mybook-universe" : "") + "/studio/verify/" : "",
  });
  return result.message || "Регистрация принята. Проверьте электронную почту.";
}

export function logout() {
  const token = getToken();
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
  if (token) {
    void fetch(API_BASE + "/api/auth/logout", {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
    }).catch(() => undefined);
  }
}

export async function verifyEmail(token: string): Promise<string> {
  const result = await post<{ message?: string }>("/api/auth/verify-email", { token });
  return result.message || "Адрес электронной почты подтверждён. Теперь можно войти.";
}
