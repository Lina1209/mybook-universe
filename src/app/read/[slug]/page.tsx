import { notFound } from "next/navigation";
import ViewTracker from "../../../components/ViewTracker";

const texts: Record<string, { title: string; body: string }> = {
  noch: {
    title: "Ночная полка",
    body: "Тёмный лак, золотая фольга. Читатель открывает книгу и слышит тихий шорох страниц. Это страница прочтения. Просмотры считаются на стороне автора.",
  },
  runy: {
    title: "Руны и финансы",
    body: "Заметки о том, как знаки встречаются с цифрами. Страница открыта для чтения.",
  },
  nitka: {
    title: "Чёрная нитка",
    body: "Короткий рассказ. Нитка тянется через страницы. Конец первой главы.",
  },
};

export function generateStaticParams() {
  return Object.keys(texts).map((slug) => ({ slug }));
}

export default async function ReadPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = texts[slug];
  if (!t) notFound();

  return (
    <main className="min-h-screen bg-[#1a1814] text-[#efe6d6] px-6 py-10 max-w-3xl mx-auto">
      <ViewTracker slug={slug} title={t.title} />
      <h1 className="text-3xl text-[#c4a574] mb-6">{t.title}</h1>
      <article className="bg-[#efe6d6] text-[#12110e] p-10 leading-relaxed text-lg">{t.body}</article>
      <a href="/mybook-universe/authors/lina" className="inline-block mt-8 text-[#c4a574]">← К автору</a>
    </main>
  );
}
