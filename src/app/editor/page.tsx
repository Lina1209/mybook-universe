"use client";
import { useEffect, useState } from "react";
import { getUser } from "../../lib/auth";

const base = "/mybook-universe";

export default function Editor() {
  const [ok, setOk] = useState(false);
  const [text, setText] = useState("Начни писать…");

  useEffect(() => {
    if (!getUser()) window.location.href = `${base}/login`;
    else setOk(true);
  }, []);

  if (!ok) return null;

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10 max-w-3xl mx-auto">
      <h1 className="text-3xl text-[#c4a574] mb-6">Редактор</h1>
      <input placeholder="Название" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2 mb-4" />
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        className="w-full bg-[#efe6d6] text-[#12110e] p-4 font-serif text-lg"
      />
      <div className="mt-4 flex gap-3">
        <button className="px-6 py-2 bg-[#c4a574] text-[#12110e]">Сохранить черновик</button>
        <button className="px-6 py-2 border border-[#c4a574] text-[#c4a574]">Опубликовать</button>
      </div>
      <p className="mt-4 text-sm text-[#a39886]">Жанр выбирается при публикации. Картинки и цитаты — в следующей версии.</p>
    </main>
  );
}
