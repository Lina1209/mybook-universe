const base = "/mybook-universe";

const works = [
  { slug: "noch", title: "Ночная полка", genre: "эссе", date: "05.12.2026" },
  { slug: "runy", title: "Руны и финансы", genre: "заметки", date: "04.12.2026" },
  { slug: "nitka", title: "Чёрная нитка", genre: "рассказ", date: "03.12.2026" },
];

export default function AuthorCard() {
  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10 max-w-3xl mx-auto">
      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="w-40 h-52 bg-[#1a1814] border border-[#c4a574]/40 flex items-center justify-center text-[#c4a574] text-sm shrink-0">
          Портрет
        </div>
        <div>
          <h1 className="text-4xl text-[#c4a574]">Лина Винтер</h1>
          <p className="text-[#a39886] mt-1">Владелец и автор</p>
          <p className="mt-4 text-sm">Произведений: <span className="text-[#c4a574]">{works.length}</span></p>
          <p className="text-sm">Читателей: <span className="text-[#c4a574]">0</span></p>
        </div>
      </div>

      <h2 className="text-2xl text-[#c4a574] mb-4">Произведения</h2>
      <ul className="space-y-1">
        {works.map((w) => (
          <li key={w.slug}>
            <a href={`${base}/read/${w.slug}`} className="block py-2 border-b border-[#c4a574]/15 hover:text-[#c4a574]">
              {w.title} <span className="text-xs text-[#a39886]">— {w.genre}, {w.date}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
