"use client";
import { useEffect, useState } from "react";
import { getUser } from "../../lib/auth";

const base = "/mybook-universe";

export default function Editor() {
  const [ok, setOk] = useState(false);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [genre, setGenre] = useState("эссе");
  const [sign, setSign] = useState("Л.В.");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!getUser()) window.location.href = `${base}/login`;
    else setOk(true);
  }, []);

  if (!ok) return null;

  function act(kind: string) {
    setMsg(kind === "draft" ? "Черновик сохранён локально." : kind === "preview" ? "Предпросмотр: открой карточку автора." : "Опубликовано. Появится в списке после перезагрузки.");
  }

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-8 max-w-4xl mx-auto">
      <h1 className="text-3xl text-[#c4a574] mb-6">Добавить публикацию</h1>

      <div className="space-y-4">
        <div>
          <label className="text-sm text-[#a39886]">Название</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        </div>

        <div>
          <label className="text-sm text-[#a39886]">Содержание</label>
          <div className="mt-1 flex gap-1 text-xs text-[#c4a574] mb-1">
            <span className="px-2 py-1 border border-[#c4a574]/30">B</span>
            <span className="px-2 py-1 border border-[#c4a574]/30">I</span>
            <span className="px-2 py-1 border border-[#c4a574]/30">«цитата»</span>
            <span className="px-2 py-1 border border-[#c4a574]/30">картинка</span>
            <span className="px-2 py-1 border border-[#c4a574]/30">ссылка</span>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={14}
            placeholder="Текст произведения или записи блога…"
            className="w-full bg-[#efe6d6] text-[#12110e] p-4 font-serif text-lg"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-[#a39886]">Жанр / рубрика</label>
            <select value={genre} onChange={(e) => setGenre(e.target.value)} className="mt-1 w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2">
              <option value="эссе">Эссе</option>
              <option value="рассказ">Рассказ</option>
              <option value="поэзия">Поэзия</option>
              <option value="мистика">Мистика</option>
              <option value="блог">Блог</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-[#a39886]">Подпись</label>
            <input value={sign} onChange={(e) => setSign(e.target.value)} className="mt-1 w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
          </div>
        </div>

        <div>
          <label className="text-sm text-[#a39886]">Обложка / изображение</label>
          <input type="file" accept="image/*" className="mt-1 block text-sm" />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button onClick={() => act("preview")} className="px-5 py-2 border border-[#c4a574] text-[#c4a574]">Предпросмотр</button>
          <button onClick={() => act("draft")} className="px-5 py-2 border border-[#c4a574]/60">Сохранить черновик</button>
          <button onClick={() => act("publish")} className="px-5 py-2 bg-[#c4a574] text-[#12110e]">Опубликовать</button>
        </div>
        {msg && <p className="text-sm text-[#c4a574]">{msg}</p>}
      </div>
    </main>
  );
}
