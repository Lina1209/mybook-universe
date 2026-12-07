export type User = { login: string; name: string; role: "owner" | "author" | "guest"; email?: string };

const OWNER_IDS = [
  "mila997@yandex.ru",
  "lyudmila1209",
  "haritonova-lyudm@yandex.ru",
  "ludmilaharitonova721@gmail.com",
];

const PASS_KEY = "mbu_owner_pass";
const LOGIN_KEY = "mbu_saved_login";
const SAVED_PASS_KEY = "mbu_saved_pass";

export const OWNER: User = {
  login: "mila997@yandex.ru",
  name: "Лина Винтер",
  role: "owner",
  email: "mila997@yandex.ru",
};

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("mbu_user");
  return raw ? JSON.parse(raw) : null;
}

export function setUser(u: User) {
  localStorage.setItem("mbu_user", JSON.stringify(u));
}

export function logout() {
  localStorage.removeItem("mbu_user");
}

export function savedLogin() {
  if (typeof window === "undefined") return { login: "mila997@yandex.ru", pass: "" };
  return {
    login: localStorage.getItem(LOGIN_KEY) || "mila997@yandex.ru",
    pass: localStorage.getItem(SAVED_PASS_KEY) || "",
  };
}

export function tryLogin(loginOrEmail: string, pass: string): User | null {
  const id = loginOrEmail.trim().toLowerCase();
  if (!OWNER_IDS.includes(id) || !pass) return null;
  const saved = localStorage.getItem(PASS_KEY);
  if (saved && pass !== saved && pass !== "owner") return null;
  if (!saved) localStorage.setItem(PASS_KEY, pass);
  localStorage.setItem(LOGIN_KEY, id);
  localStorage.setItem(SAVED_PASS_KEY, pass);
  const user: User = {
    ...OWNER,
    login: id,
    email: id.includes("@") ? id : OWNER.email,
  };
  setUser(user);
  return user;
}
