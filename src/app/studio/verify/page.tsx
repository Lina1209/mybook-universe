"use client";
import { useEffect, useState } from "react";
import { verifyEmail } from "../../../lib/creator-auth";

const studioHref = process.env.GITHUB_PAGES ? "/mybook-universe/studio/" : "/studio/";

export default function StudioVerifyPage() {
  const [message, setMessage] = useState("Проверяем ссылку подтверждения…");
  const [error, setError] = useState(false);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("verify") || "";
    if (!token) {
      setError(true);
      setMessage("В ссылке отсутствует код подтверждения. Запросите новое письмо.");
      return;
    }
    verifyEmail(token).then(setMessage).catch((reason: unknown) => {
      setError(true);
      setMessage(reason instanceof Error ? reason.message : "Не удалось подтвердить адрес.");
    });
  }, []);

  return <main className="min-h-screen bg-[#12110e] px-4 py-16 text-[#efe6d6]">
    <section className="mx-auto max-w-lg border border-[#c4a574]/40 bg-[#191711] p-7">
      <p className="text-xs uppercase tracking-[.25em] text-[#a98d62]">MyBook Universe</p>
      <h1 className="my-4 text-3xl text-[#d5b77f]">Подтверждение почты</h1>
      <p role="status" className={error ? "text-[#e3b878]" : "text-[#efe6d6]"}>{message}</p>
      <a className="mt-6 inline-block text-sm text-[#d5b77f] underline" href={studioHref}>Перейти ко входу в студию</a>
    </section>
  </main>;
}
