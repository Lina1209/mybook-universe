const base = "/mybook-universe";

const works = [
  { slug: "noch", title: "Ночная полка", genre: "Эссе" },
  { slug: "runy", title: "Руны и финансы", genre: "Заметки" },
  { slug: "nitka", title: "Чёрная нитка", genre: "Рассказ" },
];

export default function AuthorCard() {
  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10 max-w-2xl mx-auto">
      <div className="flex gap-6 mb-10">
        <div className="w-24 h-24 bg-[#1a1814] border border-[#c4a574]/40 flex items-center justify-center text-[#c4a574] text-sm">Портрет</div>
        <div>
          <h1 className="text-3xl text-[#c4a574]">Лина Винтер</h1>
          <p className="text-[#a39886]">Владелец и автор</p>
        </div>
      </div>
      <h2 className="text-xl text-[#c4a574] mb-4">Произведения</h2>
      <ul className="space-y-2">
        {works.map((w) => (
          <li key={w.slug}>
            <a href={`${base}/read/${w.slug}`} className="block border-b border-[#c4a574]/20 py-2 hover:text-[#c4a574]">
              {w.title} <span className="text-xs text-[#a39886]">· {w.genre}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
