"use client";
import { useState } from "react";
import { tryLogin } from "../../lib/auth";

const base = "/mybook-universe";

export default function Login() {
  const [msg, setMsg] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const login = String(data.get("login") || "");
    const pass = String(data.get("pass") || "");
    const user = tryLogin(login, pass);
    if (user) {
      setMsg(`Добро пожаловать, ${user.name}.`);
      setTimeout(() => (window.location.href = `${base}/account`), 600);
    } else {
      setMsg("Неверный логин или пароль. Владелец: lyudmila1209 или твой email / пароль owner");
    }
  }

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-16 flex items-center justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-sm border border-[#c4a574]/40 p-8 space-y-4">
        <h1 className="text-3xl text-[#c4a574]">Вход</h1>
        <input name="login" placeholder="Логин или email" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <input name="pass" type="password" placeholder="Пароль" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <button className="w-full py-2 bg-[#c4a574] text-[#12110e]">Войти</button>
        {msg && <p className="text-sm text-[#a39886]">{msg}</p>}
        <p className="text-xs text-[#a39886]">Заново регистрироваться не нужно. Владелец уже закреплён.</p>
      </form>
    </main>
  );
}
