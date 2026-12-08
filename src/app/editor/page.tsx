"use client";
import { useEffect, useRef, useState } from "react";
import { getUser } from "../../lib/auth";
import { getPost, savePost, type Post } from "../../lib/posts";

const base = "/mybook-universe";

export default function Editor() {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [ready, setReady] = useState(false);
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [cover, setCover] = useState<string | undefined>();
  const [rubric, setRubric] = useState("Другое");
  const [sub, setSub] = useState("");
  const [sign, setSign] = useState("L.W.");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [place, setPlace] = useState<"work" | "blog">("work");
  const [preview, setPreview] = useState(false);
  const [msg, setMsg] = useState("");
  const [author, setAuthor] = useState("Лина Винтер");

  useEffect(() => {
    const user = getUser();
    if (!user) {
      window.location.href = `${base}/login`;
      return;
    }
    setAuthor(user.name || "Лина Винтер");
    const q = new URLSearchParams(window.location.search);
    if (q.get("place") === "blog") setPlace("blog");
    const existing = q.get("id");
    if (existing) {
      const post = getPost(existing);
      if (post) {
        setId(post.id);
        setTitle(post.title);
        setBody(post.body);
        setCover(post.cover);
        setRubric(post.rubric);
        setSub(post.sub);
        setSign(post.sign);
        setSeoTitle(post.seoTitle);
        setSeoDesc(post.seoDesc);
        setPlace(post.place);
      }
    }
    setReady(true);
  }, []);

  function wrap(before: string, after = before) {
    const el = ref.current;
    if (!el) return;
    const a = el.selectionStart;
    const b = el.selectionEnd;
    const picked = body.slice(a, b) || "текст";
    const next = body.slice(0, a) + before + picked + after + body.slice(b);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = a + before.length;
      el.selectionEnd = a + before.length + picked.length;
    });
  }

  function onCover(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCover(String(reader.result));
    reader.readAsDataURL(file);
  }

  function build(status: Post["status"]): Post | null {
    if (!title.trim()) {
      setMsg("Нужно название.");
      return null;
    }
    return {
      id: id || String(Date.now()),
      title: title.trim(),
      body,
      cover,
      rubric,
      sub,
      sign,
      seoTitle,
      seoDesc,
      author,
      place,
      status,
      created: Date.now(),
      views: getPost(id)?.views || 0,
    };
  }

  function save(status: Post["status"]) {
    const post = build(status);
    if (!post) return;
    const prev = getPost(post.id);
    savePost({ ...post, created: prev?.created || post.created, views: prev?.views || 0 });
    setId(post.id);
    if (status === "draft") setMsg("Черновик сохранён. Его видно только в кабинете.");
    else {
      setMsg("Опубликовано.");
      window.location.href = `${base}/piece?id=${post.id}`;
    }
  }

  if (!ready) return null;

  return (
    <main className="min-h-screen bg-white text-[#222] px-4 py-8 md:px-10">
      <h1 className="text-2xl mb-4">{place === "blog" ? "Запись в блог" : "Добавить публикацию"}</h1>
      <section className="border border-[#d7d7d7]">
        <h2 className="bg-[#3aa0e6] text-white px-3 py-2">Общее</h2>
        <div className="p-4 space-y-3">
          <label className="grid md:grid-cols-[220px_1fr] gap-2 items-center">
            <span>Название публикации :</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="border px-2 py-1 w-full" />
          </label>
          <div className="grid md:grid-cols-[220px_1fr] gap-2">
            <span>Содержание :</span>
            <div>
              <div className="flex flex-wrap gap-1 mb-1 text-sm">
                <button type="button" className="border px-2 py-1 font-bold" onClick={() => wrap("**")}>B</button>
                <button type="button" className="border px-2 py-1 italic" onClick={() => wrap("_")}>I</button>
                <button type="button" className="border px-2 py-1" onClick={() => wrap("\n> ", "")}>цитата</button>
                <button type="button" className="border px-2 py-1" onClick={() => wrap("\n- ", "")}>список</button>
                <button type="button" className="border px-2 py-1" onClick={() => wrap("\n## ", "")}>H</button>
                <button type="button" className="border px-2 py-1" onClick={() => {
                  const url = window.prompt("Ссылка");
                  if (url) wrap("[", `](${url})`);
                }}>ссылка</button>
              </div>
              <textarea ref={ref} value={body} onChange={(e) => setBody(e.target.value)} rows={14} className="w-full border p-2" />
            </div>
          </div>
          <label className="grid md:grid-cols-[220px_1fr] gap-2 items-center">
            <span>Основное изображение :</span>
            <span className="flex flex-wrap items-center gap-3">
              <input type="file" accept="image/*" onChange={(e) => onCover(e.target.files?.[0])} />
              {cover && <button type="button" className="text-red-700" onClick={() => setCover(undefined)}>удалить картинку</button>}
            </span>
          </label>
          {cover && <img src={cover} alt="" className="max-h-48 border" />}
          <label className="grid md:grid-cols-[220px_1fr] gap-2 items-center">
            <span>Рубрика :</span>
            <select value={rubric} onChange={(e) => setRubric(e.target.value)} className="border px-2 py-1 max-w-xs">
              {["Другое", "мистика", "рассказы", "эссе", "поэзия", "блог"].map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          <label className="grid md:grid-cols-[220px_1fr] gap-2 items-center">
            <span>Подкатегория :</span>
            <input value={sub} onChange={(e) => setSub(e.target.value)} className="border px-2 py-1 w-full" />
          </label>
        </div>
        <h2 className="bg-[#3aa0e6] text-white px-3 py-2">Автор</h2>
        <div className="p-4 space-y-3">
          <p className="grid md:grid-cols-[220px_1fr]"><span>Имя пользователя :</span><span>{author}</span></p>
          <label className="grid md:grid-cols-[220px_1fr] gap-2">
            <span>Подпись :</span>
            <textarea value={sign} onChange={(e) => setSign(e.target.value)} rows={3} className="border p-2" />
          </label>
        </div>
        <h2 className="bg-[#3aa0e6] text-white px-3 py-2">SEO</h2>
        <div className="p-4 space-y-3">
          <label className="grid md:grid-cols-[220px_1fr] gap-2 items-center"><span>Название SEO :</span><input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="border px-2 py-1" /></label>
          <label className="grid md:grid-cols-[220px_1fr] gap-2"><span>Описание Meta :</span><textarea value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} rows={3} className="border p-2" /></label>
        </div>
      </section>
      <div className="flex flex-wrap gap-2 mt-4">
        <button className="border border-[#7eb6e0] text-[#2b6f9e] px-3 py-1" onClick={() => setPreview((v) => !v)}>Предпросмотр</button>
        <button className="border border-[#7eb6e0] text-[#2b6f9e] px-3 py-1" onClick={() => save("draft")}>Сохранить в черновиках</button>
        <button className="border border-[#7eb6e0] text-[#2b6f9e] px-3 py-1" onClick={() => save("published")}>Опубликовать</button>
      </div>
      {msg && <p className="mt-3 text-sm">{msg}</p>}
      {preview && (
        <article className="mt-6 border p-4">
          {cover && <img src={cover} alt="" className="w-full max-h-80 object-cover mb-3" />}
          <h3 className="text-2xl text-[#2b6f9e]">{title || "Без названия"}</h3>
          <p className="text-sm text-[#666]">{author} · {rubric}{sub ? " / " + sub : ""}</p>
          <p className="mt-3 whitespace-pre-wrap">{body}</p>
          {sign && <p className="mt-4 whitespace-pre-wrap">{sign}</p>}
        </article>
      )}
    </main>
  );
}
