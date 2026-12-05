"use client";
import { useState } from "react";

export default function Login() {
  const [msg, setMsg] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const login = String(data.get("login") || "");
    const pass = String(data.get("pass") || "");
    if (login === "lyudmila1209" && pass === "owner") {
      setMsg("Добро пожаловать, владелец. Кабинет открыт.");
      setTimeout(() => (window.location.href = "/mybook-universe/account"), 800);
    } else {
      setMsg("Неверный логин или пароль. Для владельца: lyudmila1209 / owner");
    }
  }

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-16 flex items-center justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-sm border border-[#c4a574]/40 p-8 space-y-4">
        <h1 className="text-3xl text-[#c4a574]">Вход</h1>
        <input name="login" placeholder="Логин" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <input name="pass" type="password" placeholder="Пароль" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <button className="w-full py-2 bg-[#c4a574] text-[#12110e]">Войти</button>
        {msg && <p className="text-sm text-[#a39886]">{msg}</p>}
        <p className="text-xs text-[#a39886]">Владелец уже закреплён: lyudmila1209</p>
      </form>
    </main>
  );
}
