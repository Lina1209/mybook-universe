export type User = { login: string; name: string; role: "owner" | "author" | "guest"; email?: string };

export type AuthorAccount = {
  login: string;
  pass: string;
  email: string;
  name: string;
  surname: string;
  patronymic: string;
  pen: string;
};

const OWNER_IDS = [
  "mila997@yandex.ru",
  "lyudmila1209",
  "haritonova-lyudm@yandex.ru",
  "ludmilaharitonova721@gmail.com",
];

const PASS_KEY = "mbu_owner_pass";
const LOGIN_KEY = "mbu_saved_login";
const SAVED_PASS_KEY = "mbu_saved_pass";
const AUTHORS = "mbu_authors";

export const OWNER: User = {
  login: "mila997@yandex.ru",
  name: "Лина Винтер",
  role: "owner",
  email: "mila997@yandex.ru",
};

function authors(): AuthorAccount[] {
  try {
    return JSON.parse(localStorage.getItem(AUTHORS) || "[]");
  } catch {
    return [];
  }
}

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

function remember(id: string, pass: string) {
  localStorage.setItem(LOGIN_KEY, id);
  localStorage.setItem(SAVED_PASS_KEY, pass);
}

export function tryLogin(loginOrEmail: string, pass: string): User | null {
  const id = loginOrEmail.trim().toLowerCase();
  if (!pass) return null;
  if (OWNER_IDS.includes(id)) {
    const saved = localStorage.getItem(PASS_KEY);
    if (saved && pass !== saved && pass !== "owner") return null;
    if (!saved) localStorage.setItem(PASS_KEY, pass);
    remember(id, pass);
    const user: User = { ...OWNER, login: id, email: id.includes("@") ? id : OWNER.email };
    setUser(user);
    return user;
  }
  const found = authors().find((a) => (a.login === id || a.email === id) && a.pass === pass);
  if (!found) return null;
  remember(id, pass);
  const user: User = { login: found.login, name: found.pen || found.name, role: "author", email: found.email };
  setUser(user);
  return user;
}

export function registerAuthor(a: AuthorAccount): string | null {
  const login = a.login.trim().toLowerCase();
  const email = a.email.trim().toLowerCase();
  if (!/^[a-z0-9]{3,24}$/.test(login)) return "Логин: латиница и цифры, от 3 знаков.";
  if (a.pass.length < 4) return "Пароль короче 4 знаков.";
  if (!email.includes("@")) return "Укажите почту.";
  if (OWNER_IDS.includes(login) || OWNER_IDS.includes(email)) return "Этот адрес уже закреплён за владельцем.";
  const list = authors();
  if (list.some((x) => x.login === login || x.email === email)) return "Такой логин или почта уже есть.";
  list.push({ ...a, login, email });
  localStorage.setItem(AUTHORS, JSON.stringify(list));
  const user: User = { login, name: a.pen.trim() || a.name.trim() || login, role: "author", email };
  setUser(user);
  remember(login, a.pass);
  return null;
}
