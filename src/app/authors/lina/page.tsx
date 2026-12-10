"use client";
import { useEffect, useState } from "react";
import { listHits, listPosts, type Post } from "../../../lib/posts";

const base = "/mybook-universe";

export default function AuthorCard() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState("Лина Винтер");
  const [editing, setEditing] = useState(false);
  const [works, setWorks] = useState<Post[]>([]);
  const [readers, setReaders] = useState(0);
  const [fav, setFav] = useState(false);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState("");
  const [photoMsg, setPhotoMsg] = useState("");

  useEffect(() => {
    const p = localStorage.getItem("mbu_portrait");
    if (p) setPhoto(p);
    const n = localStorage.getItem("mbu_author_name");
    if (n) setName(n);
    setFav(localStorage.getItem("mbu_fav_lina") === "1");
    const published = listPosts().filter((item) => item.status === "published" && item.place === "work");
    setWorks(published);
    setReaders(new Set(listHits().map((h) => h.reader)).size);
  }, []);

  function onPhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoMsg("Нужен файл картинки.");
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 900;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const value = canvas.toDataURL("image/jpeg", 0.86);
      setPhoto(value);
      localStorage.setItem("mbu_portrait", value);
      setPhotoMsg("Фото сохранено на этой карточке.");
      URL.revokeObjectURL(url);
    };
    img.onerror = () => setPhotoMsg("Файл не открылся. Выбери другую картинку.");
    img.src = url;
  }

  return (
    <main className="min-h-screen bg-white text-[#222] px-4 py-8 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-5 items-start">
        {photo ? (
          <img src={photo} alt="" className="w-44 h-56 object-cover border border-[#ddd]" />
        ) : (
          <div className="w-44 h-56 bg-[#eee] border border-[#ddd] flex items-center justify-center text-sm text-[#666]">Нет фото</div>
        )}
        <div className="text-sm space-y-2">
          <label className="inline-block cursor-pointer bg-[#2b6f9e] text-white px-4 py-2">
            {photo ? "Сменить фото" : "Загрузить фото"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
          </label>
          {photo && (
            <button
              className="block text-red-700"
              onClick={() => {
                setPhoto(null);
                localStorage.removeItem("mbu_portrait");
                setPhotoMsg("Фото удалено.");
              }}
            >
              удалить фото
            </button>
          )}
          <button className="block text-[#2b6f9e] underline" onClick={() => setEditing((v) => !v)}>
            {editing ? "закрыть правку имени" : "изменить имя на карточке"}
          </button>
          {photoMsg && <p className="text-[#555]">{photoMsg}</p>}
        </div>
      </div>

      {editing ? (
        <form
          className="mt-4 flex gap-2 max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            const next = name.trim() || "Лина Винтер";
            setName(next);
            localStorage.setItem("mbu_author_name", next);
            setEditing(false);
          }}
        >
          <input value={name} onChange={(e) => setName(e.target.value)} className="flex-1 border px-2 py-1" />
          <button className="bg-[#2b6f9e] text-white px-3">Сохранить</button>
        </form>
      ) : (
        <h1 className="text-3xl mt-4">{name}</h1>
      )}

      <p className="text-sm mt-2 space-x-4">
        <button className="text-[#2b6f9e] underline" onClick={() => document.getElementById("msg")?.focus()}>Написать личное сообщение</button>
        <button
          className="text-[#2b6f9e] underline"
          onClick={() => {
            const next = !fav;
            setFav(next);
            localStorage.setItem("mbu_fav_lina", next ? "1" : "0");
          }}
        >
          {fav ? "В избранном" : "Добавить в список избранных"}
        </button>
      </p>
      <p className="mt-4">Произведений: <b>{works.length}</b></p>
      <p>Читателей: <b>{readers}</b></p>
      <h2 className="text-2xl mt-6 mb-2">Произведения</h2>
      <ul className="list-disc pl-5 space-y-1">
        {works.map((w) => (
          <li key={w.id}>
            <a className="text-[#2b6f9e] hover:underline" href={`${base}/piece?id=${w.id}`}>
              {w.title}
            </a>
            <span className="text-[#666]"> — {w.rubric}, {new Date(w.created).toLocaleString("ru-RU")}</span>
          </li>
        ))}
      </ul>
      <form
        className="mt-8 max-w-md"
        onSubmit={(e) => {
          e.preventDefault();
          if (!note.trim()) return;
          const all = JSON.parse(localStorage.getItem("mbu_letters") || "[]");
          all.unshift({ id: String(Date.now()), text: note.trim() });
          localStorage.setItem("mbu_letters", JSON.stringify(all.slice(0, 50)));
          setNote("");
          setSent("Сообщение сохранено. Его увидит владелец в кабинете.");
        }}
      >
        <textarea id="msg" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Личное сообщение автору" className="w-full border p-2" />
        <button className="mt-2 border px-3 py-1">Отправить</button>
        {sent && <p className="text-sm mt-2">{sent}</p>}
      </form>
    </main>
  );
}
