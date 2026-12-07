"use client";
import { useEffect, useState } from "react";
import { getUser } from "../../lib/auth";
import { copyText, deleteItem, downloadItem, ensureSeeds, fileToItem, listItems, type ShelfItem } from "../../lib/shelf";

const base = "/mybook-universe";

export default function Library() {
  const [items, setItems] = useState<ShelfItem[]>([]);
  const [owner, setOwner] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("Лина Винтер");
  const [file, setFile] = useState<File | null>(null);
  const [cover, setCover] = useState<string | undefined>();
  const [msg, setMsg] = useState("");

  async function refresh() {
    setItems(await ensureSeeds());
  }

  useEffect(() => {
    const u = getUser();
    setOwner(!!u && (u.role === "owner" || u.role === "author"));
    refresh();
  }, []);

  async function onCover(f: File | undefined) {
    if (!f) return setCover(undefined);
    const reader = new FileReader();
    reader.onload = () => setCover(String(reader.result));
    reader.readAsDataURL(f);
  }

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return setMsg("Выберите файл книги.");
    const item = await fileToItem(file, { title, author, kind: "book", cover });
    await (await import("../../lib/shelf")).saveItem(item);
    setTitle("");
    setFile(null);
    setCover(undefined);
    setMsg("Книга на полке.");
    refresh();
  }

  const books = items.filter((i) => i.kind === "book");

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10">
      <h1 className="text-4xl text-[#c4a574] mb-2">Полка</h1>
      <p className="text-sm text-[#a39886] mb-8">txt, fb2, html, pdf, epub, doc и любой другой файл. Текстовые открываются в читалке, остальные — скачиваются.</p>

      {owner && (
        <form onSubmit={upload} className="border border-[#c4a574]/40 p-5 mb-8 grid md:grid-cols-2 gap-3 max-w-3xl">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название" className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
          <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Автор" className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
          <label className="text-sm text-[#a39886]">Файл книги
            <input type="file" className="block mt-1 text-[#efe6d6]" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
          <label className="text-sm text-[#a39886]">Обложка
            <input type="file" accept="image/*" className="block mt-1" onChange={(e) => onCover(e.target.files?.[0])} />
          </label>
          <button className="md:col-span-2 px-5 py-2 bg-[#c4a574] text-[#12110e] w-fit">Загрузить на полку</button>
          {msg && <p className="text-sm text-[#c4a574]">{msg}</p>}
        </form>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {books.map((b) => (
          <article key={b.id} className="border border-[#c4a574]/40 p-5">
            {b.cover ? (
              <img src={b.cover} alt="" className="h-44 w-full object-cover mb-4" />
            ) : (
              <div className="h-44 bg-[#1a1814] mb-4 flex items-center justify-center text-[#c4a574] text-sm">{b.format.toUpperCase()}</div>
            )}
            <h2 className="text-xl">{b.title}</h2>
            <p className="text-sm text-[#a39886]">{b.author} · {b.format}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <a href={`${base}/reader?id=${b.id}`} className="px-3 py-1 bg-[#c4a574] text-[#12110e]">Читать</a>
              <button onClick={() => downloadItem(b)} className="px-3 py-1 border border-[#c4a574] text-[#c4a574]">Скачать</button>
              <button onClick={() => copyText(`${b.title}\n${b.author}\n${b.text || ""}`)} className="px-3 py-1 border border-[#c4a574]/50">Копировать</button>
              {owner && (
                <button onClick={async () => { await deleteItem(b.id); refresh(); }} className="px-3 py-1 text-red-300">Удалить</button>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
