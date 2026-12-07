"use client";
import { useEffect, useMemo, useState } from "react";
import { getUser } from "../../lib/auth";
import { copyText, downloadItem, getItem, saveItem, type ShelfItem } from "../../lib/shelf";

const base = "/mybook-universe";
const THEMES = {
  paper: { bg: "#efe6d6", fg: "#1a1814" },
  sepia: { bg: "#f3e6c8", fg: "#3a2a16" },
  night: { bg: "#141210", fg: "#efe6d6" },
};

type Theme = keyof typeof THEMES;

function pagesOf(text: string, size: number) {
  const chunk = size < 18 ? 1400 : size < 22 ? 1000 : 700;
  const parts: string[] = [];
  let rest = text.trim();
  while (rest.length) {
    if (rest.length <= chunk) {
      parts.push(rest);
      break;
    }
    let cut = rest.lastIndexOf("\n", chunk);
    if (cut < chunk * 0.4) cut = rest.lastIndexOf(" ", chunk);
    if (cut < 40) cut = chunk;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return parts.length ? parts : [""];
}

export default function Reader() {
  const [item, setItem] = useState<ShelfItem | null>(null);
  const [theme, setTheme] = useState<Theme>("paper");
  const [size, setSize] = useState(20);
  const [page, setPage] = useState(0);
  const [mode, setMode] = useState<"page" | "scroll">("page");
  const [mark, setMark] = useState(false);
  const [comment, setComment] = useState("");
  const [owner, setOwner] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    const u = getUser();
    setOwner(!!u && u.role === "owner");
    const id = new URLSearchParams(window.location.search).get("id") || "seed-noch";
    getItem(id).then((b) => {
      setItem(b || null);
      if (b) setMark(localStorage.getItem("mbu_bm_" + b.id) === "1");
    });
  }, []);

  useEffect(() => {
    if (!item?.data || item.text) return;
    const url = URL.createObjectURL(new Blob([item.data], { type: item.mime }));
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [item]);

  const pages = useMemo(() => pagesOf(item?.text || "", size), [item, size]);
  const colors = THEMES[theme];

  async function addComment() {
    if (!item || !comment.trim()) return;
    const next = {
      ...item,
      comments: [...item.comments, { id: String(Date.now()), text: comment.trim(), author: getUser()?.name || "Гость", ts: Date.now() }],
    };
    await saveItem(next);
    setItem(next);
    setComment("");
  }

  async function dropComment(id: string) {
    if (!item || !owner) return;
    const next = { ...item, comments: item.comments.filter((c) => c.id !== id) };
    await saveItem(next);
    setItem(next);
  }

  if (!item) {
    return <main className="min-h-screen bg-[#12110e] text-[#efe6d6] p-10">Книга не найдена. <a className="text-[#c4a574]" href={`${base}/library`}>К полке</a></main>;
  }

  const isPdf = item.format === "pdf" || item.mime.includes("pdf");
  const isImage = item.mime.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif"].includes(item.format);

  return (
    <main className="min-h-screen" style={{ background: colors.bg, color: colors.fg }}>
      <div className="sticky top-0 z-10 flex flex-wrap gap-2 items-center px-4 py-3 border-b" style={{ background: colors.bg, borderColor: "#c4a57455" }}>
        <a href={`${base}/library`} className="text-sm text-[#8a5a32]">← Полка</a>
        <span className="text-sm opacity-70 truncate max-w-[180px]">{item.title}</span>
        <button onClick={() => setSize((s) => Math.max(14, s - 2))} className="px-2 border border-[#c4a574]/50">A−</button>
        <button onClick={() => setSize((s) => Math.min(32, s + 2))} className="px-2 border border-[#c4a574]/50">A+</button>
        {(["paper", "sepia", "night"] as Theme[]).map((t) => (
          <button key={t} onClick={() => setTheme(t)} className={`px-2 text-xs border ${theme === t ? "border-[#c4a574]" : "border-transparent"}`}>{t === "paper" ? "Бумага" : t === "sepia" ? "Сепия" : "Ночь"}</button>
        ))}
        <button onClick={() => setMode(mode === "page" ? "scroll" : "page")} className="px-2 text-xs border border-[#c4a574]/50">{mode === "page" ? "Листы" : "Лента"}</button>
        <button onClick={() => { const n = !mark; setMark(n); localStorage.setItem("mbu_bm_" + item.id, n ? "1" : "0"); }} className="px-2 text-xs">{mark ? "Закладка ✓" : "Закладка"}</button>
        <button onClick={() => downloadItem(item)} className="px-2 text-xs border border-[#c4a574]/50">Скачать</button>
        <button onClick={() => copyText(item.text || item.title)} className="px-2 text-xs border border-[#c4a574]/50">Копировать</button>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-3xl mb-1" style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>{item.title}</h1>
        <p className="text-sm opacity-70 mb-6">{item.author}</p>

        {item.text && mode === "page" && (
          <>
            <article className="min-h-[55vh] leading-relaxed whitespace-pre-wrap" style={{ fontSize: size, fontFamily: "Cormorant Garamond, Georgia, serif" }}>
              {pages[page]}
            </article>
            <div className="mt-6 flex justify-between items-center text-sm">
              <button onClick={() => setPage((p) => Math.max(0, p - 1))} className="px-4 py-2 border border-[#c4a574]">←</button>
              <span>{page + 1} / {pages.length}</span>
              <button onClick={() => setPage((p) => Math.min(pages.length - 1, p + 1))} className="px-4 py-2 border border-[#c4a574]">→</button>
            </div>
          </>
        )}

        {item.text && mode === "scroll" && (
          <article className="leading-relaxed whitespace-pre-wrap" style={{ fontSize: size, fontFamily: "Cormorant Garamond, Georgia, serif" }}>{item.text}</article>
        )}

        {!item.text && isPdf && blobUrl && <iframe src={blobUrl} className="w-full h-[70vh] bg-white" title={item.title} />}
        {!item.text && isImage && blobUrl && <img src={blobUrl} alt="" className="max-w-full" />}
        {!item.text && !isPdf && !isImage && (
          <p className="opacity-80">Формат .{item.format} в читалке не разбирается. Файл можно скачать и открыть у себя.</p>
        )}

        <section className="mt-12 border-t pt-6" style={{ borderColor: "#c4a57455" }}>
          <h2 className="text-xl mb-3">Комментарии</h2>
          {item.comments.map((c) => (
            <p key={c.id} className="text-sm mb-2 flex justify-between gap-3">
              <span><b>{c.author}.</b> {c.text}</span>
              {owner && <button onClick={() => dropComment(c.id)} className="text-red-700 shrink-0">удалить</button>}
            </p>
          ))}
          <form onSubmit={(e) => { e.preventDefault(); addComment(); }} className="flex gap-2 mt-3">
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Комментарий" className="flex-1 bg-transparent border px-3 py-2" style={{ borderColor: "#c4a57488" }} />
            <button className="px-4 bg-[#c4a574] text-[#12110e]">Ок</button>
          </form>
          {!owner && <p className="text-xs opacity-60 mt-2">Удаляет комментарии только владелец.</p>}
        </section>
      </div>
    </main>
  );
}
