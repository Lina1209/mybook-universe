"use client";
import { useState } from "react";

export default function Blog() {
  const [likes, setLikes] = useState(12);
  const [comments, setComments] = useState<string[]>(["Красивая запись."]);
  const [text, setText] = useState("");

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10 max-w-2xl mx-auto">
      <h1 className="text-4xl text-[#c4a574] mb-8">Блог владельца</h1>
      <article className="border border-[#c4a574]/40 p-6">
        <h2 className="text-2xl mb-2">Открытие портала</h2>
        <p className="text-[#a39886] text-sm mb-4">Лина Винтер · сегодня</p>
        <p>Добро пожаловать на MyBook Universe. Здесь можно читать, слушать и публиковать. Запись остаётся на стене.</p>
        <div className="mt-6 flex gap-4 text-sm">
          <button onClick={() => setLikes(likes + 1)} className="text-[#c4a574]">♡ {likes}</button>
          <span>Комментарии: {comments.length}</span>
        </div>
        <div className="mt-4 space-y-2">
          {comments.map((c, i) => <p key={i} className="text-sm border-l border-[#c4a574]/40 pl-3">{c}</p>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (text) { setComments([...comments, text]); setText(""); } }} className="mt-4 flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Комментарий" className="flex-1 bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2 text-sm" />
          <button className="px-4 bg-[#c4a574] text-[#12110e] text-sm">Отправить</button>
        </form>
      </article>
      <a href="/" className="inline-block mt-10 text-[#c4a574]">← На главную</a>
    </main>
  );
}
