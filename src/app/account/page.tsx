"use client";
import { useEffect, useState } from "react";
import { getUser, type User } from "../../lib/auth";
import { deletePost, listHits, listPosts, todayStats, type Post } from "../../lib/posts";

const base = "/mybook-universe";

export default function Account() {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [letters, setLetters] = useState<{ id: string; text: string }[]>([]);
  const [stats, setStats] = useState({ readers: 0, views: 0 });

  function pull() {
    setPosts(listPosts());
    setStats(todayStats());
    setLetters(JSON.parse(localStorage.getItem("mbu_letters") || "[]"));
  }

  useEffect(() => {
    const current = getUser();
    if (!current) {
      window.location.href = `${base}/login`;
      return;
    }
    setUser(current);
    pull();
  }, []);

  if (!user) return null;
  const published = posts.filter((p) => p.status === "published");
  const readers = new Set(listHits().map((h) => h.reader)).size;
  const links = [
    ["Ваша страница", `${base}/authors/lina`],
    ["Произведения", `${base}/publications`],
    ["Опубликовать", `${base}/editor`],
    ["Запись в блог", `${base}/editor?place=blog`],
    ["Прочтения", `${base}/readings`],
    ["Полка", `${base}/library`],
    ["Аудио", `${base}/audiobooks`],
  ];

  return (
    <main className="min-h-screen bg-white text-[#222] px-3 py-6 md:px-6">
      <h1 className="text-2xl text-[#3d8f4a] mb-4">Кабинет автора {user.name}</h1>
      <div className="grid lg:grid-cols-[220px_1fr_280px] gap-4 items-start">
        <aside className="border border-[#ddd] p-3 text-sm">
          <p className="font-semibold mb-2">Схема кабинета</p>
          <ul className="space-y-1">
            {links.map(([label, href]) => (
              <li key={href}><a className="text-[#2b6f9e] hover:underline" href={href}>{label}</a></li>
            ))}
          </ul>
        </aside>
        <section className="border border-[#ddd] p-4">
          <h2 className="font-semibold mb-2">Ваша статистика</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li>Опубликовано произведений: <a className="text-[#2b6f9e]" href={`${base}/publications`}>{published.length}</a></li>
            <li>Читателей: {readers} + сегодня {stats.readers}</li>
            <li>Прочтений сегодня: {stats.views}</li>
          </ul>
          <a className="inline-block mt-3 text-[#2b6f9e] underline" href={`${base}/readings`}>Список прочтений</a>
          <h3 className="mt-6 font-semibold">Ваши тексты</h3>
          <ul className="mt-2 text-sm space-y-2">
            {posts.map((p) => (
              <li key={p.id} className="flex flex-wrap gap-2 border-b py-1">
                <a className="text-[#2b6f9e]" href={p.status === "published" ? `${base}/piece?id=${p.id}` : `${base}/editor?id=${p.id}`}>{p.title}</a>
                <span className="text-[#888]">{p.status === "draft" ? "черновик" : p.place}</span>
                <a className="text-[#2b6f9e]" href={`${base}/editor?id=${p.id}`}>править</a>
                <button className="text-red-700" onClick={() => { deletePost(p.id); pull(); }}>удалить</button>
              </li>
            ))}
          </ul>
          {user.role === "owner" && (
            <div className="mt-6">
              <h3 className="font-semibold">Сообщения</h3>
              {letters.length === 0 && <p className="text-sm text-[#777]">Пока нет.</p>}
              {letters.map((l) => (
                <p key={l.id} className="text-sm border-b py-1 flex justify-between gap-2">
                  <span>{l.text}</span>
                  <button className="text-red-700" onClick={() => {
                    const next = letters.filter((x) => x.id !== l.id);
                    localStorage.setItem("mbu_letters", JSON.stringify(next));
                    setLetters(next);
                  }}>удалить</button>
                </p>
              ))}
            </div>
          )}
        </section>
        <aside className="border border-[#ddd] p-4 text-sm">
          <h2 className="font-semibold text-[#2b6f9e] mb-2">Для автора</h2>
          <p>Новая публикация сохраняет название, текст, картинку, рубрику и подпись.</p>
          <p className="mt-2">Черновик не виден гостям. Опубликованное сразу попадает в ленту и в список на карточке.</p>
          <a className="inline-block mt-3 text-[#2b6f9e] underline" href={`${base}/editor`}>Опубликовать</a>
        </aside>
      </div>
    </main>
  );
}
