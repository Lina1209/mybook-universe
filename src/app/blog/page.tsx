"use client";
import { useEffect, useState } from "react";
import { getUser } from "../../lib/auth";
import { listPosts, type Post } from "../../lib/posts";

const base = "/mybook-universe";

export default function Blog() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [user, setUser] = useState(false);

  useEffect(() => {
    setUser(!!getUser());
    setPosts(listPosts().filter((p) => p.place === "blog" && p.status === "published"));
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#2a2118] via-[#14110e] to-[#0e0d0b] text-[#efe6d6] px-6 py-10 max-w-3xl mx-auto">
      <p className="text-xs tracking-[0.3em] text-[#f4c97a] uppercase">Стена</p>
      <h1 className="text-5xl text-[#f4c97a] font-light">Блог</h1>
      <p className="text-[#c4a574] mb-6">Лина Винтер</p>
      {user && <a href={`${base}/editor?place=blog`} className="inline-block mb-6 px-4 py-2 bg-[#f4c97a] text-[#12110e]">Новая запись</a>}
      <div className="space-y-6">
        {posts.map((p) => (
          <a key={p.id} href={`${base}/piece?id=${p.id}`} className="block border border-[#c4a574]/50 p-5 bg-[#1c1a16]/80">
            {p.cover && <img src={p.cover} alt="" className="w-full max-h-64 object-cover mb-3" />}
            <h2 className="text-2xl text-[#f4c97a]">{p.title}</h2>
            <p className="text-sm text-[#c4a574] mt-2 line-clamp-3">{p.body}</p>
          </a>
        ))}
        {posts.length === 0 && <p className="text-[#c4a574]">Записей пока нет. Их пишут тем же редактором, что и публикации.</p>}
      </div>
    </main>
  );
}
