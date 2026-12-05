const base = "/mybook-universe";

export default function Library() {
  const books = [
    { title: "Ночная полка", author: "Лина Винтер", genre: "Эссе" },
    { title: "Чернила и золото", author: "Гость", genre: "Рассказ" },
    { title: "Тихие страницы", author: "Лина Винтер", genre: "Поэзия" },
  ];

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10">
      <h1 className="text-4xl text-[#c4a574] mb-8">Полка</h1>
      <div className="grid md:grid-cols-3 gap-6">
        {books.map((b) => (
          <a key={b.title} href={`${base}/reader`} className="border border-[#c4a574]/40 p-6 hover:border-[#c4a574] transition">
            <div className="h-40 bg-[#1a1814] mb-4 flex items-center justify-center text-[#c4a574]">Обложка</div>
            <h2 className="text-xl">{b.title}</h2>
            <p className="text-sm text-[#a39886]">{b.author} · {b.genre}</p>
          </a>
        ))}
      </div>
      <a href={`${base}/`} className="inline-block mt-10 text-[#c4a574]">← На главную</a>
    </main>
  );
}
