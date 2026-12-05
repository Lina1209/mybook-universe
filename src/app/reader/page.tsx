"use client";
import { useState } from "react";

const base = "/mybook-universe";

export default function Reader() {
  const [page, setPage] = useState(1);
  const pages = [
    "Первая страница. Тёмный лак, золотая фольга на обложке. Читатель открывает книгу и слышит тихий шорох страниц.",
    "Вторая страница. Здесь можно поставить закладку и написать заметку. Шрифт — Cormorant, бумага — тёплая или ночная.",
    "Третья страница. Конец главы. Дальше — следующая история.",
  ];

  return (
    <main className="min-h-screen bg-[#1a1814] text-[#efe6d6] px-6 py-10 max-w-3xl mx-auto">
      <h1 className="text-3xl text-[#c4a574] mb-6">Читалка</h1>
      <article className="bg-[#efe6d6] text-[#12110e] p-10 min-h-[400px] leading-relaxed text-lg">
        {pages[page - 1]}
      </article>
      <div className="mt-6 flex justify-between items-center">
        <button onClick={() => setPage(Math.max(1, page - 1))} className="px-4 py-2 border border-[#c4a574] text-[#c4a574]">←</button>
        <span>Страница {page} из {pages.length}</span>
        <button onClick={() => setPage(Math.min(pages.length, page + 1))} className="px-4 py-2 border border-[#c4a574] text-[#c4a574]">→</button>
      </div>
      <a href={`${base}/library`} className="inline-block mt-8 text-[#c4a574]">← К полке</a>
    </main>
  );
}
