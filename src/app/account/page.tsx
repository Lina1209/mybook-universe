"use client";
import { useEffect, useState } from "react";
import { getUser, type User } from "../../lib/auth";

const base = "/mybook-universe";

export default function Account() {
  const [user, setU] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      window.location.href = `${base}/login`;
      return;
    }
    setU(u);
  }, []);

  if (!user) return <main className="min-h-screen bg-[#12110e] text-[#efe6d6] p-10">Загрузка…</main>;

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10 max-w-2xl mx-auto">
      <h1 className="text-4xl text-[#c4a574] mb-2">Кабинет</h1>
      <p className="text-[#a39886] mb-8">{user.name} · {user.role}</p>

      {user.role === "owner" && (
        <div className="border border-[#c4a574]/40 p-6 mb-6">
          <h2 className="text-2xl mb-2">Владелец</h2>
          <p>Логин: <span className="text-[#c4a574]">{user.login}</span></p>
          <p>Email: {user.email}</p>
          <p className="text-sm text-[#a39886] mt-2">Блог, заявки авторов, аналитика.</p>
          <a href={`${base}/blog`} className="inline-block mt-4 text-[#c4a574]">К блогу →</a>
        </div>
      )}

      <div className="border border-[#c4a574]/40 p-6">
        <h2 className="text-2xl mb-2">Автор</h2>
        <p>Твои произведения и черновики.</p>
        <a href={`${base}/editor`} className="inline-block mt-4 mr-4 text-[#c4a574]">Открыть редактор →</a>
        <a href={`${base}/authors/lina`} className="inline-block mt-4 text-[#c4a574]">Карточка автора →</a>
      </div>
    </main>
  );
}
