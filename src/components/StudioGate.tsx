"use client";
import { useEffect, useState } from "react";
import StudioWorkspace from "./StudioWorkspace";
import { API_BASE, getToken, getUser, login, register, type User } from "../lib/creator-auth";

const homeHref = process.env.GITHUB_PAGES ? "/mybook-universe/" : "/";

type Mode = "library" | "editor" | "blog" | "audio" | "publications" | "reader";

export default function StudioGate({ mode }: { mode: Mode }) {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [registerMode, setRegisterMode] = useState(false);

  useEffect(() => {
    if (getToken()) setUser(getUser());
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (registerMode) {
        const result = await register(name, email, password);
        setMessage(result);
        setRegisterMode(false);
        setPassword("");
      } else {
        const signedIn = await login(email, password);
        if (signedIn.role === "guest") {
          setMessage("Почта подтверждена, но доступ к авторской студии ещё не выдан владельцем. Заявка ожидает назначения роли автора.");
          return;
        }
        setUser(signedIn);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Не удалось выполнить запрос.");
    } finally {
      setBusy(false);
    }
  }

  if (user && (user.role === "owner" || user.role === "author")) {
    return <StudioWorkspace mode={mode} />;
  }

  return <main className="min-h-screen bg-[#12110e] px-4 py-12 text-[#efe6d6]">
    <section className="mx-auto max-w-md border border-[#c4a574]/40 bg-[#191711] p-7">
      <p className="text-xs uppercase tracking-[.25em] text-[#a98d62]">MyBook Universe · безопасный вход</p>
      <h1 className="my-4 text-3xl text-[#d5b77f]">Авторская студия</h1>
      {!API_BASE ? <p className="mb-4 text-sm text-[#e3b878]">Тестовый сервер пока не подключён. Вход и регистрация откроются после настройки отдельного Worker.</p> : null}
      <form onSubmit={submit} className="space-y-3">
        {registerMode ? <label className="block text-sm">Ваше имя
          <input className="mt-1 w-full border border-[#c4a574]/40 bg-[#12110e] px-3 py-2" autoComplete="name" value={name} onChange={event=>setName(event.target.value)} required maxLength={100} />
        </label> : null}
        <label className="block text-sm">Электронная почта
          <input className="mt-1 w-full border border-[#c4a574]/40 bg-[#12110e] px-3 py-2" type="email" autoComplete="username" value={email} onChange={event=>setEmail(event.target.value)} required />
        </label>
        <label className="block text-sm">Пароль
          <input className="mt-1 w-full border border-[#c4a574]/40 bg-[#12110e] px-3 py-2" type="password" autoComplete={registerMode ? "new-password" : "current-password"} value={password} onChange={event=>setPassword(event.target.value)} required minLength={registerMode ? 12 : 1} maxLength={128} />
        </label>
        <button disabled={busy || !API_BASE} className="w-full bg-[#c4a574] px-4 py-2 font-medium text-[#12110e] disabled:opacity-50">{busy ? "Подождите…" : registerMode ? "Создать аккаунт" : "Войти в студию"}</button>
      </form>
      {message && <p role="status" className="mt-4 text-sm text-[#e3b878]">{message}</p>}
      <button type="button" disabled={!API_BASE || busy} onClick={()=>{setRegisterMode(!registerMode);setMessage("");}} className="mt-5 text-sm text-[#d5b77f] underline disabled:opacity-50">{registerMode ? "Уже есть аккаунт? Войти" : "Создать аккаунт читателя"}</button>
      <p className="mt-5 text-xs text-[#a39886]">Почта подтверждается письмом. Роль автора выдаёт только владелец; регистрация не даёт права публикации автоматически.</p>
      <a className="mt-5 inline-block text-sm text-[#d5b77f] underline" href={homeHref}>Вернуться на главную</a>
    </section>
  </main>;
}
