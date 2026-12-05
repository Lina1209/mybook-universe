"use client";
import { useState } from "react";

export default function Register() {
  const [msg, setMsg] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("Заявка принята. Роль автора появится после одобрения владельцем. Владелец входит отдельно.");
  }

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-16 flex items-center justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-sm border border-[#c4a574]/40 p-8 space-y-4">
        <h1 className="text-3xl text-[#c4a574]">Регистрация</h1>
        <input name="name" placeholder="Имя" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <input name="email" type="email" placeholder="Email" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <input name="pass" type="password" placeholder="Пароль" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <button className="w-full py-2 bg-[#c4a574] text-[#12110e]">Зарегистрироваться</button>
        {msg && <p className="text-sm text-[#a39886]">{msg}</p>}
        <p className="text-xs text-[#a39886]">Владелец уже закреплён. Обычные аккаунты получают роль после проверки.</p>
      </form>
    </main>
  );
}
