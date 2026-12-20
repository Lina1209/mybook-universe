import { API_BASE, getToken, getUser } from "./creator-auth";

export type WorkKind = "book" | "post" | "audio";
export type Work = {
  id: string;
  kind: WorkKind;
  title: string;
  author: string;
  genre: string;
  description: string;
  body: string;
  fileName?: string;
  file?: Blob;
  cover?: Blob;
  fileUrl?: string;
  coverUrl?: string;
  status?: "draft" | "pending" | "published";
  rightsConfirmed?: boolean;
  removeFile?: boolean;
  removeCover?: boolean;
  createdAt: number;
  updatedAt: number;
};
export type CommentRecord = { id: string; workId: string; author: string; text: string; createdAt: number };

type ApiWork = {
  id: string; kind: WorkKind; title: string; author: string; genre?: string;
  description?: string; body?: string; fileName?: string; fileUrl?: string;
  coverUrl?: string; status?: "draft" | "pending" | "published";
  rightsConfirmed?: boolean; createdAt?: string; updatedAt?: string;
};
type ApiComment = { id: string; author: string; text: string; createdAt: string };

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_BASE) throw new Error("Сервер проекта не настроен для этой сборки. Укажите NEXT_PUBLIC_CREATOR_API_URL.");
  const token = getToken();
  const headers = new Headers(init.headers || {});
  if (token) headers.set("Authorization", "Bearer " + token);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(API_BASE + path, { ...init, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error || data.message || "Ошибка связи с облачной библиотекой.";
    throw new Error(message);
  }
  return data as T;
}

async function mapWork(item: ApiWork, loadPrivateCover = false): Promise<Work> {
  const work: Work = {
    id: item.id,
    kind: item.kind,
    title: item.title,
    author: item.author,
    genre: item.genre || "",
    description: item.description || "",
    body: item.body || "",
    fileName: item.fileName || "",
    fileUrl: item.fileUrl || "",
    coverUrl: item.coverUrl || "",
    status: item.status || "published",
    rightsConfirmed: Boolean(item.rightsConfirmed),
    createdAt: item.createdAt ? Date.parse(item.createdAt) || Date.now() : Date.now(),
    updatedAt: item.updatedAt ? Date.parse(item.updatedAt) || Date.now() : Date.now(),
  };
  if (loadPrivateCover && work.coverUrl && getToken()) {
    const response = await fetch(work.coverUrl, { headers: { Authorization: "Bearer " + getToken() } });
    if (response.ok) work.cover = await response.blob();
  }
  return work;
}

async function upload(file: Blob, fileName: string, purpose: "book" | "cover" | "audio") {
  const form = new FormData();
  form.append("file", file, fileName || "upload");
  form.append("purpose", purpose);
  return request<{ objectKey: string; fileName: string; contentType: string; fileFormat: string }>("/api/creator/uploads", {
    method: "POST",
    body: form,
  });
}

export async function allWorks(): Promise<Work[]> {
  const user = getUser();
  const path = user?.role === "owner" || user?.role === "author" ? "/api/author/works" : "/api/creator/works";
  const result = await request<{ items: ApiWork[] }>(path);
  const privateWorks = user?.role === "owner" || user?.role === "author";
  const mapped = await Promise.all((result.items || []).map(item => mapWork(item, privateWorks)));
  return mapped.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveWork(work: Work) {
  const user = getUser();
  if (!getToken() || !user || (user.role !== "owner" && user.role !== "author")) {
    throw new Error("Для публикации войдите в подтверждённый аккаунт автора.");
  }
  let objectKey: string | undefined;
  let coverKey: string | undefined;
  let fileName = work.fileName || "";
  let contentType = "";
  let fileFormat = "";
  if (work.file) {
    const uploaded = await upload(work.file, (work.file as File).name || fileName || work.title, work.kind === "audio" ? "audio" : "book");
    objectKey = uploaded.objectKey;
    fileName = uploaded.fileName;
    contentType = uploaded.contentType;
    fileFormat = uploaded.fileFormat;
  } else if (work.removeFile) {
    objectKey = "";
  }
  if (work.cover) {
    const uploaded = await upload(work.cover, (work.cover as File).name || (work.title + "-cover"), "cover");
    coverKey = uploaded.objectKey;
  } else if (work.removeCover) {
    coverKey = "";
  }
  const payload: Record<string, unknown> = {
    kind: work.kind,
    title: work.title,
    author: work.author,
    genre: work.genre,
    description: work.description,
    body: work.body,
    fileName,
    rightsConfirmed: Boolean(work.rightsConfirmed),
    status: work.rightsConfirmed ? (user.role === "owner" ? "published" : "pending") : "draft",
  };
  if (objectKey !== undefined) payload.objectKey = objectKey;
  if (coverKey !== undefined) payload.coverKey = coverKey;
  if (contentType) payload.contentType = contentType;
  if (fileFormat) payload.fileFormat = fileFormat;
  const path = work.id && work.status ? "/api/author/works/" + encodeURIComponent(work.id) : "/api/author/works";
  const result = await request<{ item: ApiWork }>(path, {
    method: work.id && work.status ? "PATCH" : "POST",
    body: JSON.stringify(payload),
  });
  return result.item ? mapWork(result.item) : undefined;
}

export async function removeWork(id: string) {
  await request("/api/author/works/" + encodeURIComponent(id), { method: "DELETE" });
}

export async function commentsFor(id: string): Promise<CommentRecord[]> {
  const result = await request<{ items: ApiComment[] }>("/api/creator/works/" + encodeURIComponent(id) + "/comments");
  return (result.items || []).map((item) => ({
    id: item.id, workId: id, author: item.author, text: item.text,
    createdAt: Date.parse(item.createdAt) || Date.now(),
  }));
}

export async function saveComment(comment: CommentRecord) {
  const result = await request<{ id: string }>("/api/creator/works/" + encodeURIComponent(comment.workId) + "/comments", {
    method: "POST",
    body: JSON.stringify({ author: comment.author, text: comment.text }),
  });
  return result.id;
}

export async function removeComment(id: string) {
  await request("/api/admin/creator-work-comments/" + encodeURIComponent(id), { method: "DELETE" });
}
