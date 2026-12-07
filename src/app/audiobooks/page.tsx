"use client";
import { useEffect, useState } from "react";
import { getUser } from "../../lib/auth";
import { copyText, deleteItem, downloadItem, fileToItem, listItems, saveItem, type ShelfItem } from "../../lib/shelf";

const base = "/mybook-universe";

export default function Audiobooks() {
  const [items, setItems] = useState<ShelfItem[]>([]);
  const [owner, setOwner] = useState(false);
  const [title, setTitle] = useState("");
  const [about, setAbout] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [cover, setCover] = useState<string | undefined>();
  const [urls, setUrls] = useState<Record<string, string>>({});

  async function refresh() {
    const all = await listItems();
    setItems(all.filter((i) => i.kind === "audio"));
  }

  useEffect(() => {
    setOwner(getUser()?.role === "owner" || getUser()?.role === "author");
    refresh();
  }, []);

  useEffect(() => {
    const next: Record<string, string> = {};
    items.forEach((i) => {
      if (i.data) next[i.id] = URL.createObjectURL(new Blob([i.data], { type: i.mime }));
    });
    setUrls(next);
    return () => Object.values(next).forEach((u) => URL.revokeObjectURL(u));
  }, [items]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    const item = await fileToItem(file, { title, author: "Лина Винтер", kind: "audio", cover, about });
    await saveItem(item);
    setTitle("");
    setAbout("");
    setFile(null);
    setCover(undefined);
    refresh();
  }

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10">
      <h1 className="text-4xl text-[#c4a574] mb-8">Аудиокниги</h1>
      {owner && (
        <form onSubmit={upload} className="border border-[#c4a574]/40 p-5 mb-8 grid md:grid-cols-2 gap-3 max-w-3xl">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название" className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
          <input value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Коротко о чём" className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" />
          <label className="text-sm text-[#a39886]">Аудио
            <input type="file" accept="audio/*" className="block mt-1" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
          <label className="text-sm text-[#a39886]">Обложка
            <input type="file" accept="image/*" className="block mt-1" onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const r = new FileReader();
              r.onload = () => setCover(String(r.result));
              r.readAsDataURL(f);
            }} />
          </label>
          <button className="px-5 py-2 bg-[#c4a574] text-[#12110e] w-fit">Загрузить аудио</button>
        </form>
      )}
      <div className="space-y-6 max-w-3xl">
        {items.length === 0 && <p className="text-[#a39886]">Пока пусто. Владелец может загрузить mp3 или другой аудиофайл.</p>}
        {items.map((b) => (
          <article key={b.id} className="border border-[#c4a574]/40 p-6 flex gap-5">
            {b.cover ? <img src={b.cover} alt="" className="w-28 h-40 object-cover" /> : <div className="w-28 h-40 bg-[#1a1814] flex items-center justify-center text-[#c4a574] text-xs">Обложка</div>}
            <div className="flex-1">
              <h2 className="text-2xl">{b.title}</h2>
              <p className="text-[#a39886]">{b.author} · {b.format}</p>
              {b.about && <p className="mt-2">{b.about}</p>}
              {urls[b.id] && <audio controls src={urls[b.id]} className="mt-4 w-full" />}
              <div className="mt-3 flex gap-2 text-sm">
                <button onClick={() => downloadItem(b)} className="px-3 py-1 border border-[#c4a574] text-[#c4a574]">Скачать</button>
                <button onClick={() => copyText(`${b.title} — ${b.author}`)} className="px-3 py-1 border border-[#c4a574]/50">Копировать</button>
                {owner && <button onClick={async () => { await deleteItem(b.id); refresh(); }} className="text-red-300">Удалить</button>}
              </div>
            </div>
          </article>
        ))}
      </div>
      <a href={`${base}/`} className="inline-block mt-10 text-[#c4a574]">← На главную</a>
    </main>
  );
}
