"use client";
import { useEffect, useState } from "react";
import { savedLogin, tryLogin } from "../../lib/auth";

const base = "/mybook-universe";

export default function Login() {
  const [login, setLogin] = useState("mila997@yandex.ru");
  const [pass, setPass] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const saved = savedLogin();
    setLogin(saved.login);
    setPass(saved.pass);
  }, []);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const user = tryLogin(login, pass);
    if (user) {
      setMsg("Вход сохранён на этом устройстве. Пароль запомнен.");
      setTimeout(() => (window.location.href = `${base}/account`), 500);
    } else {
      setMsg("Этот адрес не владелец. Вход: mila997@yandex.ru");
    }
  }

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-16 flex items-center justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-sm border border-[#c4a574]/40 p-8 space-y-4">
        <h1 className="text-3xl text-[#c4a574]">Вход</h1>
        <input value={login} onChange={(e) => setLogin(e.target.value)} placeholder="Email" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <input value={pass} onChange={(e) => setPass(e.target.value)} type="password" placeholder="Пароль" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <button className="w-full py-2 bg-[#c4a574] text-[#12110e]">Войти</button>
        {msg && <p className="text-sm text-[#a39886]">{msg}</p>}
        <p className="text-xs text-[#a39886]">Владелец закреплён: mila997@yandex.ru. Первый пароль, который введёшь, сохранится на этом телефоне. Если забыла — пароль owner тоже откроет вход.</p>
      </form>
    </main>
  );
}
