export type Note = { id: string; text: string; author: string; ts: number };

export type ShelfItem = {
  id: string;
  kind: "book" | "audio";
  title: string;
  author: string;
  format: string;
  mime: string;
  cover?: string;
  text?: string;
  data?: ArrayBuffer;
  about?: string;
  comments: Note[];
  created: number;
};

const DB = "mbu-shelf";
const STORE = "items";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listItems(): Promise<ShelfItem[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => {
      const rows = (req.result as ShelfItem[]) || [];
      resolve(rows.sort((a, b) => b.created - a.created));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getItem(id: string): Promise<ShelfItem | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).get(id);
    req.onsuccess = () => resolve(req.result as ShelfItem | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function saveItem(item: ShelfItem) {
  const db = await openDb();
  return new Promise<void>((resolve, reject) => {
    const req = db.transaction(STORE, "readwrite").objectStore(STORE).put(item);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function deleteItem(id: string) {
  const db = await openDb();
  return new Promise<void>((resolve, reject) => {
    const req = db.transaction(STORE, "readwrite").objectStore(STORE).delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export function extOf(name: string) {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i + 1).toLowerCase() : "file";
}

export async function fileToItem(file: File, meta: { title: string; author: string; kind: "book" | "audio"; cover?: string; about?: string }): Promise<ShelfItem> {
  const buf = await file.arrayBuffer();
  const format = extOf(file.name);
  let text: string | undefined;
  if (["txt", "md", "html", "htm", "fb2", "xml"].includes(format)) {
    const raw = new TextDecoder().decode(buf);
    text = format === "txt" || format === "md" ? raw : raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
  return {
    id: String(Date.now()),
    kind: meta.kind,
    title: meta.title || file.name.replace(/\.[^.]+$/, ""),
    author: meta.author || "Лина Винтер",
    format,
    mime: file.type || "application/octet-stream",
    cover: meta.cover,
    text,
    data: buf,
    about: meta.about,
    comments: [],
    created: Date.now(),
  };
}

export function downloadItem(item: ShelfItem) {
  if (item.data) {
    const blob = new Blob([item.data], { type: item.mime });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${item.title}.${item.format || "bin"}`;
    a.click();
    URL.revokeObjectURL(a.href);
    return;
  }
  if (item.text) {
    const blob = new Blob([item.text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${item.title}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

const SEEDS: ShelfItem[] = [
  {
    id: "seed-noch",
    kind: "book",
    title: "Ночная полка",
    author: "Лина Винтер",
    format: "txt",
    mime: "text/plain",
    text: "Тёмный лак, золотая фольга. Читатель открывает книгу и слышит тихий шорох страниц.\n\nЗдесь можно листать страницы, менять шрифт и бумагу, ставить закладку.\n\nКонец первой главы.",
    comments: [],
    created: 1,
  },
  {
    id: "seed-gold",
    kind: "book",
    title: "Чернила и золото",
    author: "Лина Винтер",
    format: "txt",
    mime: "text/plain",
    text: "Короткий рассказ о пере и чернильнице. Страница держит тепло руки.\n\nДальше — тишина.",
    comments: [],
    created: 2,
  },
];

export async function ensureSeeds() {
  const items = await listItems();
  if (items.length) return items;
  for (const s of SEEDS) await saveItem(s);
  return listItems();
}
