"use client";
import { useState } from "react";

export default function Audiobooks() {
  const books = [
    { title: "Ночная полка", author: "Лина Винтер", duration: "2 ч 15 мин", about: "Тихие рассказы о книгах, которые сами выбирают читателя." },
    { title: "Золотой край", author: "Гость", duration: "4 ч 40 мин", about: "Путешествие через старые карты и шёпот страниц." },
  ];
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10">
      <h1 className="text-4xl text-[#c4a574] mb-8">Аудиокниги</h1>
      <div className="space-y-6">
        {books.map((b) => (
          <div key={b.title} className="border border-[#c4a574]/40 p-6 flex gap-6">
            <div className="w-32 h-44 bg-[#1a1814] flex items-center justify-center text-[#c4a574] text-sm shrink-0">Обложка</div>
            <div>
              <h2 className="text-2xl">{b.title}</h2>
              <p className="text-[#a39886]">{b.author} · {b.duration}</p>
              <p className="mt-2">{b.about}</p>
              <button
                onClick={() => setPlaying(playing === b.title ? null : b.title)}
                className="mt-4 px-6 py-2 bg-[#c4a574] text-[#12110e]"
              >
                {playing === b.title ? "Пауза" : "Слушать"}
              </button>
              {playing === b.title && (
                <div className="mt-3 text-sm text-[#c4a574]">Голос браузера · не студийная запись</div>
              )}
            </div>
          </div>
        ))}
      </div>
      <a href="/" className="inline-block mt-10 text-[#c4a574]">← На главную</a>
    </main>
  );
}
