export type Post = {
  id: string;
  title: string;
  body: string;
  cover?: string;
  rubric: string;
  sub: string;
  sign: string;
  seoTitle: string;
  seoDesc: string;
  author: string;
  place: "work" | "blog";
  status: "draft" | "published";
  created: number;
  views: number;
};

export type Hit = {
  id: string;
  reader: string;
  work: string;
  slug: string;
  date: string;
  time: string;
  source: string;
  ts: number;
};

const POSTS = "mbu_posts";
const HITS = "mbu_hits";
const SEEDED = "mbu_posts_seeded";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

const seeds: Post[] = [
  ["skald", "Истории Старого Скальда", "рассказы", "Тихие истории у огня. Полный текст можно заменить в редакторе."],
  ["ogon", "Огонь иллюзий", "мистика", "Став о том, как образ меняет человека, если смотреть не туда."],
  ["code", "Рунический код судьбы", "мистика", "Заметки о знаках, которые читают не как приговор, а как карту."],
  ["nit", "Чёрная нитка", "мистика", "Короткий рассказ. Нитка тянется через страницу и обрывается там, где её держат."],
  ["vedmy", "Руны Ведьм", "мистика", "Вход в тему знаков. Текст можно дописать и снять с публикации."],
  ["noch", "Ночная полка", "эссе", "О книгах, которые открывают после полуночи."],
].map(([id, title, rubric, body], i) => ({
  id,
  title,
  body,
  rubric,
  sub: "",
  sign: "L.W.",
  seoTitle: title,
  seoDesc: body,
  author: "Лина Винтер",
  place: "work" as const,
  status: "published" as const,
  created: Date.UTC(2026, 10, 20 - i),
  views: 0,
}));

export function ensurePosts(): Post[] {
  const current = read<Post[]>(POSTS, []);
  if (current.length || localStorage.getItem(SEEDED)) return current.sort((a, b) => b.created - a.created);
  write(POSTS, seeds);
  localStorage.setItem(SEEDED, "1");
  return seeds;
}

export function listPosts() {
  return ensurePosts();
}

export function getPost(id: string) {
  return ensurePosts().find((p) => p.id === id);
}

export function savePost(post: Post) {
  const all = ensurePosts().filter((p) => p.id !== post.id);
  all.unshift(post);
  write(POSTS, all);
  localStorage.setItem(SEEDED, "1");
}

export function deletePost(id: string) {
  write(POSTS, ensurePosts().filter((p) => p.id !== id));
  write(HITS, read<Hit[]>(HITS, []).filter((h) => h.slug !== id));
  localStorage.setItem(SEEDED, "1");
}

function readerName() {
  let id = localStorage.getItem("mbu_reader_label");
  if (!id) {
    id = "неизвестный читатель " + Math.floor(1000 + Math.random() * 9000);
    localStorage.setItem("mbu_reader_label", id);
  }
  return id;
}

function sourceOf() {
  const ref = document.referrer;
  if (!ref) return "не определен";
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    if (host.includes("google")) return "google.com";
    if (host.includes("yandex")) return "yandex.ru";
    if (host.includes("github.io")) return "авторская страница";
    return host;
  } catch {
    return "не определен";
  }
}

export function trackOpen(id: string) {
  const post = getPost(id);
  if (!post || post.status !== "published") return post;
  const hits = read<Hit[]>(HITS, []);
  const now = Date.now();
  const reader = readerName();
  const recent = hits.find((h) => h.slug === id && h.reader === reader && now - h.ts < 30 * 60 * 1000);
  if (!recent) {
    const d = new Date();
    hits.unshift({
      id: String(now),
      reader,
      work: post.title,
      slug: id,
      date: d.toLocaleDateString("ru-RU"),
      time: d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      source: sourceOf(),
      ts: now,
    });
    write(HITS, hits.slice(0, 300));
    savePost({ ...post, views: post.views + 1 });
  }
  return getPost(id);
}

export function listHits() {
  return read<Hit[]>(HITS, []).sort((a, b) => b.ts - a.ts);
}

export function todayStats() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const today = listHits().filter((h) => h.ts >= start.getTime());
  return { readers: new Set(today.map((h) => h.reader)).size, views: today.length };
}
