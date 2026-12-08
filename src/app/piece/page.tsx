"use client";
import { useEffect, useState } from "react";
import { getUser } from "../../lib/auth";
import { deletePost, trackOpen, type Post } from "../../lib/posts";

const base = "/mybook-universe";

export default function Piece() {
  const [post, setPost] = useState<Post | null>(null);
  const [owner, setOwner] = useState(false);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id") || "";
    const user = getUser();
    setOwner(!!user && (user.role === "owner" || user.role === "author"));
    setPost(trackOpen(id) || null);
  }, []);

  if (!post) return <main className="min-h-screen bg-white p-8">Публикация не найдена. <a className="text-[#2b6f9e]" href={`${base}/publications`}>К списку</a></main>;

  return (
    <main className="min-h-screen bg-white text-[#222] px-4 py-8 max-w-3xl mx-auto">
      {post.cover && <img src={post.cover} alt="" className="w-full max-h-[420px] object-cover mb-4" />}
      <h1 className="text-3xl mb-1">{post.title}</h1>
      <p className="text-sm text-[#666] mb-4">
        <a className="text-[#2b6f9e]" href={`${base}/authors/lina`}>{post.author}</a>
        {" · "}{post.rubric}{post.sub ? " / " + post.sub : ""}{" · "}{post.views} просмотров
      </p>
      <article className="whitespace-pre-wrap leading-relaxed text-lg">{post.body}</article>
      {post.sign && <p className="mt-6 whitespace-pre-wrap">{post.sign}</p>}
      <div className="mt-8 flex flex-wrap gap-4 text-sm">
        <button className="text-[#2b6f9e]" onClick={() => navigator.clipboard.writeText(post.title + "\n\n" + post.body)}>Копировать текст</button>
        <button className="text-[#2b6f9e]" onClick={() => {
          const blob = new Blob([post.title + "\n\n" + post.body], { type: "text/plain;charset=utf-8" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = post.title + ".txt";
          a.click();
        }}>Скачать</button>
        {owner && (
          <>
            <a className="text-[#2b6f9e]" href={`${base}/editor?id=${post.id}`}>редактировать</a>
            <button className="text-red-700" onClick={() => { deletePost(post.id); window.location.href = `${base}/publications`; }}>удалить</button>
          </>
        )}
      </div>
    </main>
  );
}
