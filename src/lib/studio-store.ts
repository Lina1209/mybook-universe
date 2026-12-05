export type WorkKind = "book" | "post" | "audio";
export type Work = {
  id: string; kind: WorkKind; title: string; author: string; genre: string;
  description: string; body: string; fileName?: string; file?: Blob; cover?: Blob;
  createdAt: number; updatedAt: number;
};
export type CommentRecord = { id: string; workId: string; author: string; text: string; createdAt: number };

const DB_NAME = "mybook-universe-v2";
const DB_VERSION = 1;
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const d = request.result;
      if (!d.objectStoreNames.contains("works")) d.createObjectStore("works", { keyPath: "id" });
      if (!d.objectStoreNames.contains("comments")) d.createObjectStore("comments", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function allWorks(): Promise<Work[]> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const r = d.transaction("works").objectStore("works").getAll();
    r.onsuccess = () => resolve((r.result as Work[]).sort((a,b) => b.updatedAt-a.updatedAt));
    r.onerror = () => reject(r.error);
  });
}
export async function saveWork(work: Work) {
  const d = await db();
  await new Promise<void>((resolve,reject) => {
    const r = d.transaction("works","readwrite").objectStore("works").put(work);
    r.onsuccess = () => resolve(); r.onerror = () => reject(r.error);
  });
}
export async function removeWork(id: string) {
  const d = await db();
  await new Promise<void>((resolve,reject) => {
    const tx = d.transaction(["works","comments"],"readwrite");
    tx.objectStore("works").delete(id);
    const r = tx.objectStore("comments").getAll();
    r.onsuccess = () => (r.result as CommentRecord[]).filter(c=>c.workId===id).forEach(c=>tx.objectStore("comments").delete(c.id));
    tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error);
  });
}
export async function commentsFor(id: string): Promise<CommentRecord[]> {
  const d=await db();
  return new Promise((resolve,reject)=>{
    const r=d.transaction("comments").objectStore("comments").getAll();
    r.onsuccess=()=>resolve((r.result as CommentRecord[]).filter(c=>c.workId===id).sort((a,b)=>a.createdAt-b.createdAt));
    r.onerror=()=>reject(r.error);
  });
}
export async function saveComment(c: CommentRecord) {
  const d=await db();
  await new Promise<void>((resolve,reject)=>{
    const r=d.transaction("comments","readwrite").objectStore("comments").put(c);
    r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);
  });
}
export async function removeComment(id: string) {
  const d=await db();
  await new Promise<void>((resolve,reject)=>{
    const r=d.transaction("comments","readwrite").objectStore("comments").delete(id);
    r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);
  });
}
