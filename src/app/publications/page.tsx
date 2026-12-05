const base = "/mybook-universe";

const works = [
  { slug: "noch", title: "Ночная полка", author: "Лина Винтер", reads: 0, source: "—" },
  { slug: "runy", title: "Руны и финансы", author: "Лина Винтер", reads: 0, source: "—" },
  { slug: "nitka", title: "Чёрная нитка", author: "Лина Винтер", reads: 0, source: "—" },
];

export default function Publications() {
  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10">
      <h1 className="text-4xl text-[#c4a574] mb-2">Публикации</h1>
      <p className="text-[#a39886] mb-8">Сегодня 0 новых читателей. Счётчик запустится после подключения аналитики.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-[#c4a574] border-b border-[#c4a574]/30">
            <tr><th className="text-left py-2">Произведение</th><th>Автор</th><th>Прочтения</th><th>Источник</th></tr>
          </thead>
          <tbody>
            {works.map((w) => (
              <tr key={w.slug} className="border-b border-[#c4a574]/10">
                <td className="py-3">
                  <a href={`${base}/read/${w.slug}`} className="hover:text-[#c4a574]">{w.title}</a>
                </td>
                <td><a href={`${base}/authors/lina`} className="hover:text-[#c4a574]">{w.author}</a></td>
                <td>{w.reads}</td>
                <td>{w.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
