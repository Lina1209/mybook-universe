"use client";
import { useEffect, useState } from "react";
import { getUser } from "../../../lib/auth";
import { listHits, listPosts, type Post } from "../../../lib/posts";

const base = "/mybook-universe";

export default function AuthorCard() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [owner, setOwner] = useState(false);
  const [works, setWorks] = useState<Post[]>([]);
  const [readers, setReaders] = useState(0);
  const [fav, setFav] = useState(false);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState("");

  useEffect(() => {
    setOwner(!!getUser() && (getUser()?.role === "owner" || getUser()?.role === "author"));
    const p = localStorage.getItem("mbu_portrait");
    if (p) setPhoto(p);
    setFav(localStorage.getItem("mbu_fav_lina") === "1");
    const published = listPosts().filter((p) => p.status === "published" && p.place === "work");
    setWorks(published);
    setReaders(new Set(listHits().map((h) => h.reader)).size);
  }, []);

  function onPhoto(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result);
      setPhoto(value);
      localStorage.setItem("mbu_portrait", value);
    };
    reader.readAsDataURL(file);
  }

  return (
    <main className="min-h-screen bg-white text-[#222] px-4 py-8 max-w-3xl mx-auto">
      <div className="flex gap-6 items-start">
        {photo ? <img src={photo} alt="" className="w-44 h-56 object-cover" /> : <div className="w-44 h-56 bg-[#eee] flex items-center justify-center text-sm">Портрет</div>}
        {owner && (
          <div className="text-sm space-y-2">
            <label className="text-[#2b6f9e] cursor-pointer">Загрузить портрет<input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} /></label>
            {photo && <button className="block text-red-700" onClick={() => { setPhoto(null); localStorage.removeItem("mbu_portrait"); }}>удалить портрет</button>}
          </div>
        )}
      </div>
      <h1 className="text-3xl mt-4">Лина Винтер</h1>
      <p className="text-sm mt-2 space-x-4">
        <button className="text-[#2b6f9e] underline" onClick={() => document.getElementById("msg")?.focus()}>Написать личное сообщение</button>
        <button className="text-[#2b6f9e] underline" onClick={() => { const next = !fav; setFav(next); localStorage.setItem("mbu_fav_lina", next ? "1" : "0"); }}>{fav ? "В избранном" : "Добавить в список избранных"}</button>
      </p>
      <p className="mt-4">Произведений: <b>{works.length}</b></p>
      <p>Читателей: <b>{readers}</b></p>
      <h2 className="text-2xl mt-6 mb-2">Произведения</h2>
      <ul className="list-disc pl-5 space-y-1">
        {works.map((w) => (
          <li key={w.id}>
            <a className="text-[#2b6f9e] hover:underline" href={`${base}/piece?id=${w.id}`}>{w.title}</a>
            <span className="text-[#666]"> — {w.rubric}, {new Date(w.created).toLocaleString("ru-RU")}</span>
          </li>
        ))}
      </ul>
      <form className="mt-8 max-w-md" onSubmit={(e) => {
        e.preventDefault();
        if (!note.trim()) return;
        const all = JSON.parse(localStorage.getItem("mbu_letters") || "[]");
        all.unshift({ id: String(Date.now()), text: note.trim() });
        localStorage.setItem("mbu_letters", JSON.stringify(all.slice(0, 50)));
        setNote("");
        setSent("Сообщение сохранено. Его увидит владелец в кабинете.");
      }}>
        <textarea id="msg" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Личное сообщение автору" className="w-full border p-2" />
        <button className="mt-2 border px-3 py-1">Отправить</button>
        {sent && <p className="text-sm mt-2">{sent}</p>}
      </form>
    </main>
  );
}
