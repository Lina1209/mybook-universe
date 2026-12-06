"use client";
import { useState } from "react";
import { login } from "../../lib/auth";

const base = "/mybook-universe";

export default function Login() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const data = new FormData(e.currentTarget);
    try {
      const user = await login(String(data.get("login") || ""), String(data.get("pass") || ""));
      setMsg(`Добро пожаловать, ${user.name}.`);
      window.location.href = `${base}/account`;
    } catch (error) {
      setMsg(error instanceof Error ? error.message : "Не удалось войти.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-16 flex items-center justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-sm border border-[#c4a574]/40 p-8 space-y-4">
        <h1 className="text-3xl text-[#c4a574]">Вход в MyBook</h1>
        <p className="text-sm text-[#a39886]">Войдите по адресу электронной почты и паролю. Доступ автора открывается после проверки владельцем.</p>
        <input name="login" type="email" required autoComplete="email" placeholder="Электронная почта" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <input name="pass" type="password" required autoComplete="current-password" placeholder="Пароль" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <button disabled={busy} className="w-full py-2 bg-[#c4a574] text-[#12110e] disabled:opacity-50">{busy ? "Входим…" : "Войти"}</button>
        {msg && <p role="status" className="text-sm text-[#a39886]">{msg}</p>}
        <p className="text-xs text-[#a39886]">Нет аккаунта? <a className="underline text-[#d5b77f]" href={`${base}/register`}>Зарегистрироваться</a></p>
      </form>
    </main>
  );
}
