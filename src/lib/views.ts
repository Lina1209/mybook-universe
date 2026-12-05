export type Reading = {
  id: string;
  reader: string;
  work: string;
  slug: string;
  date: string;
  time: string;
  source: string;
  ts: number;
};

const KEY = "mbu_views";
const COOLDOWN = 30 * 60 * 1000;

function load(): Reading[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function save(list: Reading[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 200)));
}

export function getReadings(): Reading[] {
  return load().sort((a, b) => b.ts - a.ts);
}

export function getTodayStats() {
  const all = load();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const today = all.filter((r) => r.ts >= start.getTime());
  const unique = new Set(today.map((r) => r.reader));
  return { readers: unique.size, views: today.length };
}

export function trackView(slug: string, title: string) {
  if (typeof window === "undefined") return;
  const list = load();
  const now = Date.now();
  const readerId = getReaderId();
  const recent = list.find((r) => r.slug === slug && r.reader === readerId && now - r.ts < COOLDOWN);
  if (recent) return;

  const d = new Date();
  const entry: Reading = {
    id: String(now),
    reader: readerId,
    work: title,
    slug,
    date: d.toLocaleDateString("ru-RU"),
    time: d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
    source: detectSource(),
    ts: now,
  };
  list.unshift(entry);
  save(list);
}

function getReaderId() {
  let id = localStorage.getItem("mbu_reader");
  if (!id) {
    id = "читатель " + Math.floor(Math.random() * 9000 + 1000);
    localStorage.setItem("mbu_reader", id);
  }
  return id;
}

function detectSource() {
  const ref = document.referrer;
  if (!ref) return "прямая";
  try {
    const host = new URL(ref).hostname.replace("www.", "");
    if (host.includes("google")) return "google.com";
    if (host.includes("yandex")) return "yandex.ru";
    if (host.includes("github.io")) return "внутренняя";
    return host;
  } catch {
    return "не определён";
  }
}
