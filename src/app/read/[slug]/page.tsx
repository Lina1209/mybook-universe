import { notFound } from "next/navigation";
import ViewTracker from "../../../components/ViewTracker";

const base = "/mybook-universe";

const texts: Record<string, { title: string; body: string; cover?: string }> = {
  noch: {
    title: "Ночная полка",
    body: "Тёмный лак, золотая фольга. Читатель открывает книгу и слышит тихий шорох страниц.\n\nЭто страница прочтения. Просмотры считаются на стороне автора.\n\nДальше идёт текст произведения.",
  },
  runy: {
    title: "Руны и финансы",
    body: "Заметки о том, как знаки встречаются с цифрами.\n\nСтраница открыта для чтения. Здесь можно разместить оглавление, подзаголовки и основной текст.",
  },
  nitka: {
    title: "Чёрная нитка",
    body: "Короткий рассказ. Нитка тянется через страницы.\n\nКонец первой главы. Дальше — следующая история.",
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
    <main className="min-h-screen bg-[#f7f4ee] text-[#1a1814] px-6 py-10 max-w-3xl mx-auto">
      <ViewTracker slug={slug} title={t.title} />

      <div className="mb-8">
        <div className="w-40 h-56 bg-[#1a1814] border border-[#c4a574]/40 flex items-center justify-center text-[#c4a574] text-xs mb-6">
          Обложка
        </div>
        <h1 className="text-3xl md:text-4xl font-medium text-[#12110e] mb-2">{t.title}</h1>
        <a href={`${base}/authors/lina`} className="text-[#5b4a3a] underline hover:text-[#c4a574]">
          Лина Винтер
        </a>
      </div>

      <article className="leading-relaxed text-lg whitespace-pre-line text-[#1a1814]">
        {t.body}
      </article>

      <div className="mt-12 pt-6 border-t border-[#c4a574]/30 text-sm">
        <a href={`${base}/authors/lina`} className="text-[#c4a574]">← К автору</a>
        <span className="mx-3 text-[#a39886]">·</span>
        <a href={`${base}/publications`} className="text-[#c4a574]">К списку прочтений</a>
      </div>
    </main>
  );
}
