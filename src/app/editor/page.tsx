"use client";
import { useEffect, useState } from "react";
import { getUser } from "../../lib/auth";
import { saveItem } from "../../lib/shelf";

const base = "/mybook-universe";

export default function Editor() {
  const [ok, setOk] = useState(false);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [genre, setGenre] = useState("эссе");
  const [sign, setSign] = useState("Л.В.");
  const [cover, setCover] = useState<string | undefined>();
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!getUser()) window.location.href = `${base}/login`;
    else setOk(true);
  }, []);

  if (!ok) return null;

  function onCover(f?: File) {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setCover(String(r.result));
    r.readAsDataURL(f);
  }

  async function publish() {
    const user = getUser();
    await saveItem({
      id: String(Date.now()),
      kind: "book",
      title: title || "Без названия",
      author: user?.name || "Лина Винтер",
      format: "txt",
      mime: "text/plain",
      cover,
      text: sign ? text + "\n\n" + sign : text,
      about: genre,
      comments: [],
      created: Date.now(),
    });
    setMsg("Сохранено на полку. Картинку и текст можно удалить там же.");
  }

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-8 max-w-4xl mx-auto">
      <h1 className="text-3xl text-[#c4a574] mb-6">Добавить публикацию</h1>
      <div className="space-y-4">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название" className="w-full bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} placeholder="Текст" className="w-full bg-[#efe6d6] text-[#12110e] p-4 font-serif text-lg" />
        <div className="grid md:grid-cols-2 gap-4">
          <select value={genre} onChange={(e) => setGenre(e.target.value)} className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2">
            <option value="эссе">Эссе</option>
            <option value="рассказ">Рассказ</option>
            <option value="поэзия">Поэзия</option>
            <option value="мистика">Мистика</option>
            <option value="блог">Блог</option>
          </select>
          <input value={sign} onChange={(e) => setSign(e.target.value)} placeholder="Подпись" className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
        </div>
        {cover && <img src={cover} alt="" className="h-40 object-cover" />}
        <div className="flex gap-3 text-sm">
          <label className="px-3 py-2 border border-[#c4a574] text-[#c4a574] cursor-pointer">
            {cover ? "Сменить картинку" : "Загрузить картинку"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onCover(e.target.files?.[0])} />
          </label>
          {cover && <button type="button" onClick={() => setCover(undefined)} className="text-red-300">удалить картинку</button>}
        </div>
        <button onClick={publish} className="px-5 py-2 bg-[#c4a574] text-[#12110e]">Сохранить на полку</button>
        {msg && <p className="text-sm text-[#c4a574]">{msg}</p>}
      </div>
    </main>
  );
}
