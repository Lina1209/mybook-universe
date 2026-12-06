"use client";
import { useState } from "react";
import { register } from "../../lib/auth";

export default function Register() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const data = new FormData(e.currentTarget);
    try {
      const result = await register(
        String(data.get("name") || ""),
        String(data.get("email") || ""),
        String(data.get("pass") || ""),
      );
      setMsg(result);
    } catch (error) {
      setMsg(error instanceof Error ? error.message : "Не удалось зарегистрироваться.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-16 flex items-center justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-sm border border-[#c4a574]/40 p-8 space-y-4">
        <h1 className="text-3xl text-[#c4a574]">Регистрация</h1>
        <p className="text-sm text-[#a39886]">Создайте читательский аккаунт. После подтверждения почты владелец сможет открыть вам кабинет автора.</p>
        <input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Имя" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="Email" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <input name="pass" type="password" required minLength={12} maxLength={128} autoComplete="new-password" placeholder="Пароль — не менее 12 символов" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <button disabled={busy} className="w-full py-2 bg-[#c4a574] text-[#12110e] disabled:opacity-50">{busy ? "Создаём аккаунт…" : "Зарегистрироваться"}</button>
        {msg && <p role="status" className="text-sm text-[#a39886]">{msg}</p>}
        <p className="text-xs text-[#a39886]">Уже зарегистрированы? <a className="underline text-[#d5b77f]" href="/mybook-universe/login">Войти</a></p>
      </form>
    </main>
  );
}
