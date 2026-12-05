"use client";
import { useState } from "react";

const base = "/mybook-universe";

export default function Blog() {
  const [likes, setLikes] = useState(12);
  const [comments, setComments] = useState<string[]>(["Красивая запись."]);
  const [text, setText] = useState("");

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#1a1814] via-[#12110e] to-[#0e0d0b] text-[#efe6d6] px-6 py-10 max-w-2xl mx-auto">
      <header className="mb-10 text-center">
        <p className="text-xs tracking-[0.3em] text-[#c4a574] uppercase">Стена владельца</p>
        <h1 className="text-5xl font-light text-[#f4c97a] mt-2">Блог</h1>
        <p className="text-[#c4a574]/80 mt-2">Лина Винтер</p>
      </header>

      <article className="relative border border-[#c4a574]/60 bg-[#1c1a16]/80 backdrop-blur-sm p-8 shadow-[0_0_40px_rgba(196,165,116,0.12)]">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#f4c97a] to-transparent" />
        <h2 className="text-3xl text-[#f4c97a] mb-1">Открытие портала</h2>
        <p className="text-[#c4a574] text-sm mb-6">сегодня</p>
        <p className="text-lg leading-relaxed text-[#efe6d6]">
          Добро пожаловать на MyBook Universe. Здесь можно читать, слушать и публиковать. Запись остаётся на стене.
        </p>

        <div className="mt-8 flex gap-6 text-sm">
          <button
            onClick={() => setLikes(likes + 1)}
            className="text-[#f4c97a] hover:text-white transition"
          >
            ♡ {likes}
          </button>
          <span className="text-[#c4a574]">Комментарии: {comments.length}</span>
        </div>

        <div className="mt-6 space-y-3">
          {comments.map((c, i) => (
            <p key={i} className="text-sm border-l-2 border-[#f4c97a] pl-4 text-[#efe6d6]/90">
              {c}
            </p>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) {
              setComments([...comments, text.trim()]);
              setText("");
            }
          }}
          className="mt-6 flex gap-2"
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Написать комментарий"
            className="flex-1 bg-[#12110e] border border-[#c4a574]/50 px-3 py-2 text-sm focus:border-[#f4c97a] outline-none"
          />
          <button className="px-5 py-2 bg-[#f4c97a] text-[#12110e] text-sm font-medium hover:opacity-90">
            Отправить
          </button>
        </form>
      </article>

      <a href={`${base}/`} className="inline-block mt-10 text-[#c4a574] hover:text-[#f4c97a]">
        ← На главную
      </a>
    </main>
  );
}
