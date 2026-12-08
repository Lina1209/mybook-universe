"use client";
import { useMemo, useState } from "react";
import { registerAuthor } from "../../lib/auth";

const base = "/mybook-universe";

export default function Register() {
  const code = useMemo(() => String(Math.floor(1000 + Math.random() * 9000)), []);
  const [msg, setMsg] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!data.get("agree")) return setMsg("Нужно согласие на обработку данных.");
    if (String(data.get("code") || "") !== code) return setMsg("Защитный код не совпал.");
    if (String(data.get("pass")) !== String(data.get("pass2"))) return setMsg("Пароли не совпадают.");
    const error = registerAuthor({
      login: String(data.get("login") || ""),
      pass: String(data.get("pass") || ""),
      email: String(data.get("email") || ""),
      surname: String(data.get("surname") || ""),
      name: String(data.get("name") || ""),
      patronymic: String(data.get("patronymic") || ""),
      pen: String(data.get("pen") || ""),
    });
    if (error) return setMsg(error);
    window.location.href = `${base}/account`;
  }

  const field = "w-full border border-[#ccc] px-2 py-1 bg-white";

  return (
    <main className="min-h-screen bg-white text-[#222] px-4 py-8 max-w-3xl mx-auto">
      <h1 className="text-2xl mb-3">Регистрация нового автора</h1>
      <p className="text-sm mb-4">После формы откроется ваша страница автора. Почта нигде не публикуется. Владелец портала уже закреплён и заново не регистрируется.</p>
      <form onSubmit={onSubmit} className="space-y-3 text-sm">
        <h2 className="border-b pb-1">Доступ к авторскому разделу</h2>
        {[
          ["login", "Логин"],
          ["pass", "Пароль"],
          ["pass2", "Подтверждение пароля"],
          ["email", "E-mail"],
        ].map(([name, label]) => (
          <label key={name} className="grid grid-cols-[180px_1fr] items-center gap-2 max-w-xl">
            <span>{label}:</span>
            <input name={name} type={name.startsWith("pass") ? "password" : "text"} className={field} required />
          </label>
        ))}
        <p className="text-xs text-[#555]">Логин — строчные латинские буквы и цифры. E-mail не публикуется.</p>
        <h2 className="border-b pb-1 pt-2">Имя на странице</h2>
        {[
          ["surname", "Фамилия"],
          ["name", "Имя"],
          ["patronymic", "Отчество"],
          ["pen", "Имя для авторской страницы"],
        ].map(([name, label]) => (
          <label key={name} className="grid grid-cols-[180px_1fr] items-center gap-2 max-w-xl">
            <span>{label}:</span>
            <input name={name} className={field} />
          </label>
        ))}
        <p className="text-xs text-[#555]">Имя на странице может быть псевдонимом. Под ним читатели увидят ваши тексты.</p>
        <label className="flex gap-2 items-center"><input type="checkbox" name="agree" /> согласие на обработку персональных данных</label>
        <label className="flex gap-2 items-center text-sm">Введите четыре цифры <b className="tracking-widest">{code}</b>
          <input name="code" className="border px-2 py-1 w-24" required />
        </label>
        <button className="bg-[#8fce6b] px-4 py-2">Регистрация</button>
        {msg && <p>{msg}</p>}
      </form>
      <p className="text-sm mt-6">Уже есть вход? <a className="text-[#2b6f9e] underline" href={`${base}/login`}>Войти</a></p>
    </main>
  );
}
