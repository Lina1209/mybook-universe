const base = "/mybook-universe";

export default function Publications() {
  const works = [
    { title: "Текущее состояние человека", author: "Лина Винтер", reads: 47, source: "прямая" },
    { title: "Руны и финансы", author: "Лина Винтер", reads: 122, source: "google.com" },
    { title: "Чёрная нитка", author: "Гость", reads: 19, source: "yandex.ru" },
  ];

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10">
      <h1 className="text-4xl text-[#c4a574] mb-2">Публикации</h1>
      <p className="text-[#a39886] mb-8">Сегодня 47 новых читателей и 122 прочтения</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-[#c4a574] border-b border-[#c4a574]/30">
            <tr><th className="text-left py-2">Произведение</th><th>Автор</th><th>Прочтения</th><th>Источник</th></tr>
          </thead>
          <tbody>
            {works.map((w) => (
              <tr key={w.title} className="border-b border-[#c4a574]/10">
                <td className="py-3"><a href={`${base}/reader`} className="hover:text-[#c4a574]">{w.title}</a></td>
                <td>{w.author}</td>
                <td>{w.reads}</td>
                <td>{w.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <a href={`${base}/`} className="inline-block mt-10 text-[#c4a574]">← На главную</a>
    </main>
  );
}
