"use client";
import { useEffect, useState } from "react";
import { listPosts, type Post } from "../../lib/posts";

const base = "/mybook-universe";

export default function Publications() {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    setPosts(listPosts().filter((p) => p.status === "published" && p.place === "work"));
  }, []);

  function share(p: Post, kind: string) {
    const url = location.origin + `${base}/piece?id=${p.id}`;
    const text = encodeURIComponent(p.title + " " + url);
    const map: Record<string, string> = {
      vk: `https://vk.com/share.php?url=${encodeURIComponent(url)}`,
      tg: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.title)}`,
      wa: `https://wa.me/?text=${text}`,
    };
    if (kind === "copy") navigator.clipboard.writeText(url);
    else window.open(map[kind], "_blank", "noopener");
  }

  return (
    <main className="min-h-screen bg-white text-[#222] px-4 py-8 md:px-8">
      <h1 className="text-2xl mb-4">Публикации в сети</h1>
      <div className="max-w-3xl space-y-4">
        {posts.map((p) => (
          <article key={p.id} className="relative border border-[#ddd] bg-black text-white">
            <a href={`${base}/piece?id=${p.id}`} className="block">
              {p.cover ? (
                <img src={p.cover} alt="" className="w-full h-64 object-cover" />
              ) : (
                <div className="h-64 bg-gradient-to-br from-[#1c2430] via-[#3a2a22] to-[#111]" />
              )}
              <div className="absolute left-0 right-10 bottom-0 bg-black/70 px-3 py-2">
                <h2 className="text-[#7ec8ff] text-lg">{p.title}</h2>
                <p className="text-xs text-[#ddd]">автор : {p.author} · {new Date(p.created).toLocaleString("ru-RU")} · {p.views} просмотров</p>
              </div>
            </a>
            <div className="absolute right-2 top-2 flex flex-col gap-1">
              <button className="w-8 h-8 rounded-full bg-[#2787f5] text-xs" onClick={() => share(p, "vk")}>vk</button>
              <button className="w-8 h-8 rounded-full bg-[#2aa1df] text-xs" onClick={() => share(p, "tg")}>tg</button>
              <button className="w-8 h-8 rounded-full bg-[#25d366] text-xs" onClick={() => share(p, "wa")}>wa</button>
              <button className="w-8 h-8 rounded-full bg-[#444] text-[10px]" onClick={() => share(p, "copy")}>copy</button>
            </div>
          </article>
        ))}
        {posts.length === 0 && <p>Пока нет опубликованных работ.</p>}
      </div>
    </main>
  );
}
