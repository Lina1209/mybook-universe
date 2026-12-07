"use client";
import { useEffect, useState } from "react";
import { getUser } from "../../lib/auth";
import { copyText } from "../../lib/shelf";

const base = "/mybook-universe";
type C = { id: string; text: string };

export default function Blog() {
  const [likes, setLikes] = useState(12);
  const [comments, setComments] = useState<C[]>([{ id: "1", text: "Красивая запись." }]);
  const [text, setText] = useState("");
  const [cover, setCover] = useState<string | null>(null);
  const [owner, setOwner] = useState(false);

  useEffect(() => {
    setOwner(getUser()?.role === "owner");
    const saved = localStorage.getItem("mbu_blog_cover");
    if (saved) setCover(saved);
    const cs = localStorage.getItem("mbu_blog_comments");
    if (cs) setComments(JSON.parse(cs));
  }, []);

  function persist(next: C[]) {
    setComments(next);
    localStorage.setItem("mbu_blog_comments", JSON.stringify(next));
  }

  function onCover(f?: File) {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const v = String(r.result);
      setCover(v);
      localStorage.setItem("mbu_blog_cover", v);
    };
    r.readAsDataURL(f);
  }

  const body = "Добро пожаловать на MyBook Universe. Здесь можно читать, слушать и публиковать. Запись остаётся на стене.";

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#1a1814] via-[#12110e] to-[#0e0d0b] text-[#efe6d6] px-6 py-10 max-w-2xl mx-auto">
      <header className="mb-10 text-center">
        <p className="text-xs tracking-[0.3em] text-[#c4a574] uppercase">Стена владельца</p>
        <h1 className="text-5xl font-light text-[#f4c97a] mt-2">Блог</h1>
        <p className="text-[#c4a574]/80 mt-2">Лина Винтер</p>
      </header>

      <article className="relative border border-[#c4a574]/60 bg-[#1c1a16]/80 p-8">
        {cover && <img src={cover} alt="" className="w-full max-h-72 object-cover mb-6" />}
        {owner && (
          <div className="mb-4 flex gap-3 text-sm">
            <label className="text-[#f4c97a] cursor-pointer">Картинка
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onCover(e.target.files?.[0])} />
            </label>
            {cover && (
              <button onClick={() => { setCover(null); localStorage.removeItem("mbu_blog_cover"); }} className="text-red-300">убрать картинку</button>
            )}
          </div>
        )}
        <h2 className="text-3xl text-[#f4c97a] mb-1">Открытие портала</h2>
        <p className="text-[#c4a574] text-sm mb-6">сегодня</p>
        <p className="text-lg leading-relaxed">{body}</p>
        <div className="mt-6 flex gap-4 text-sm">
          <button onClick={() => setLikes(likes + 1)} className="text-[#f4c97a]">♡ {likes}</button>
          <button onClick={() => copyText(body)} className="text-[#c4a574]">Копировать</button>
        </div>
        <div className="mt-6 space-y-3">
          {comments.map((c) => (
            <p key={c.id} className="text-sm border-l-2 border-[#f4c97a] pl-4 flex justify-between gap-3">
              <span>{c.text}</span>
              {owner && <button onClick={() => persist(comments.filter((x) => x.id !== c.id))} className="text-red-300 shrink-0">удалить</button>}
            </p>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            persist([...comments, { id: String(Date.now()), text: text.trim() }]);
            setText("");
          }}
          className="mt-6 flex gap-2"
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Написать комментарий" className="flex-1 bg-[#12110e] border border-[#c4a574]/50 px-3 py-2 text-sm outline-none" />
          <button className="px-5 py-2 bg-[#f4c97a] text-[#12110e] text-sm">Отправить</button>
        </form>
        {!owner && <p className="text-xs text-[#a39886] mt-3">Комментарии удаляет только владелец.</p>}
      </article>
      <a href={`${base}/`} className="inline-block mt-10 text-[#c4a574]">← На главную</a>
    </main>
  );
}
