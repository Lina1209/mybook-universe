"use client";
import { useEffect, useState } from "react";
import { getUser, logout, type User } from "../lib/auth";

const base = "/mybook-universe";

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const [user, setU] = useState<User | null>(null);

  useEffect(() => {
    setU(getUser());
  }, []);

  const publicLinks = [
    { href: `${base}/`, label: "Главная" },
    { href: `${base}/library`, label: "Полка" },
    { href: `${base}/reader`, label: "Читалка" },
    { href: `${base}/audiobooks`, label: "Аудиокниги" },
    { href: `${base}/publications`, label: "Публикации" },
    { href: `${base}/authors/lina`, label: "Авторы" },
    { href: `${base}/blog`, label: "Блог" },
  ];

  const authLinks = user
    ? user.role === "owner" || user.role === "author"
      ? [{ href: `${base}/account`, label: "Кабинет автора" }, { href: `${base}/editor`, label: "Редактор" }]
      : [{ href: `${base}/account`, label: "Кабинет читателя" }]
    : [
        { href: `${base}/login`, label: "Вход" },
        { href: `${base}/register`, label: "Регистрация" },
      ];

  const links = [...publicLinks, ...authLinks];

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 md:hidden px-3 py-2 border border-[#c4a574] text-[#c4a574] bg-[#12110e]"
      >
        Меню
      </button>
      <aside className={`fixed top-0 left-0 h-full w-64 bg-[#1a1814] border-r border-[#c4a574]/30 p-6 z-40 transform transition-transform ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
        <h2 className="text-xl text-[#c4a574] mb-8 tracking-wider">MyBook</h2>
        <nav className="space-y-3">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="block text-[#efe6d6] hover:text-[#c4a574] py-1">
              {l.label}
            </a>
          ))}
        </nav>
        {user ? (
          <div className="mt-10 text-xs text-[#a39886]">
            <p>{user.name} · {user.role}</p>
            <button
              onClick={() => {
                logout();
                window.location.href = `${base}/`;
              }}
              className="mt-2 text-[#c4a574]"
            >
              Выйти
            </button>
          </div>
        ) : (
          <p className="mt-10 text-xs text-[#a39886]">Гость</p>
        )}
      </aside>
    </>
  );
}
