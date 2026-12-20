"use client";
import { useEffect, useState } from "react";
import StudioWorkspace from "./StudioWorkspace";
import { API_BASE, getToken, getUser, login, type User } from "../lib/creator-auth";
import type { WorkKind } from "../lib/studio-store";

type Mode = "library" | "editor" | "blog" | "audio" | "publications" | "reader";

export default function StudioGate({ mode }: { mode: Mode }) {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("mila997@yandex.ru");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (getToken()) setUser(getUser());
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const signedIn = await login(email, password);
      setUser(signedIn);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Не удалось войти.");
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
      {!API_BASE ? <p className="mb-4 text-sm text-[#e3b878]">Сервер авторской студии пока не подключён к этой сборке. Сначала нужно настроить отдельный тестовый Worker.</p> : null}
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm">Электронная почта
          <input className="mt-1 w-full border border-[#c4a574]/40 bg-[#12110e] px-3 py-2" type="email" autoComplete="username" value={email} onChange={event=>setEmail(event.target.value)} required />
        </label>
        <label className="block text-sm">Пароль
          <input className="mt-1 w-full border border-[#c4a574]/40 bg-[#12110e] px-3 py-2" type="password" autoComplete="current-password" value={password} onChange={event=>setPassword(event.target.value)} required />
        </label>
        <button disabled={busy || !API_BASE} className="w-full bg-[#c4a574] px-4 py-2 font-medium text-[#12110e] disabled:opacity-50">{busy ? "Входим…" : "Войти в студию"}</button>
      </form>
      {message && <p role="alert" className="mt-4 text-sm text-[#e3b878]">{message}</p>}
      <p className="mt-5 text-xs text-[#a39886]">Вход проверяется сервером. Пароль не сохраняется в локальном хранилище сайта.</p>
      <a className="mt-5 inline-block text-sm text-[#d5b77f] underline" href="/mybook-universe/">Вернуться на главную</a>
    </section>
  </main>;
}
