import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("creator studio routes are additive and present", async () => {
  const routes = [
    "../src/app/studio/page.tsx",
    "../src/app/studio/library/page.tsx",
    "../src/app/studio/reader/page.tsx",
    "../src/app/studio/editor/page.tsx",
    "../src/app/studio/blog/page.tsx",
    "../src/app/studio/audio/page.tsx",
    "../src/app/studio/verify/page.tsx",
  ];
  for (const route of routes) {
    const source = await read(route);
    if (route.includes("/verify/")) assert.match(source, /verifyEmail/);
    else assert.match(source, /StudioGate/);
  }
});

test("creator authentication never silently falls back to production", async () => {
  const source = await read("../src/lib/creator-auth.ts");
  assert.match(source, /NEXT_PUBLIC_CREATOR_API_URL\s*\|\|\s*["']["']/);
  assert.doesNotMatch(source, /my-book-reader-api\.ludmilaharitonova721\.workers\.dev/);
  assert.match(source, /Сервер проекта не настроен/);
});

test("studio data requests fail closed when preview API is not configured", async () => {
  const source = await read("../src/lib/studio-store.ts");
  assert.match(source, /if\s*\(!API_BASE\)/);
  assert.match(source, /Сервер проекта не настроен/);
});

test("existing reader, editor, blog, publications and audiobook routes remain in place", async () => {
  const routes = [
    "../src/app/reader/page.tsx",
    "../src/app/editor/page.tsx",
    "../src/app/blog/page.tsx",
    "../src/app/publications/page.tsx",
    "../src/app/audiobooks/page.tsx",
  ];
  for (const route of routes) {
    const source = await read(route);
    assert.ok(source.trim().length > 0, route + " must remain present");
  }
});

test("navigation exposes the separate creator studio", async () => {
  const source = await read("../src/components/Sidebar.tsx");
  assert.match(source, /href: `\$\{base\}\/studio`/);
});
