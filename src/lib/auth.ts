export type User = { login: string; name: string; role: "owner" | "author" | "guest"; email?: string };

const OWNER: User = {
  login: "lyudmila1209",
  name: "Лина Винтер",
  role: "owner",
  email: "haritonova-lyudm@yandex.ru",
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

export function tryLogin(loginOrEmail: string, pass: string): User | null {
  const id = loginOrEmail.trim().toLowerCase();
  if (pass === "owner" && (id === "lyudmila1209" || id === "haritonova-lyudm@yandex.ru" || id === "ludmilaharitonova721@gmail.com")) {
    setUser(OWNER);
    return OWNER;
  }
  return null;
}
