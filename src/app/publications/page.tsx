const base = "/mybook-universe";

const readings = [
  { reader: "неизвестный читатель 1", work: "Ночная полка", date: "05.12.2026", time: "23:40", source: "прямая", slug: "noch" },
  { reader: "неизвестный читатель 2", work: "Руны и финансы", date: "05.12.2026", time: "23:12", source: "yandex.ru", slug: "runy" },
  { reader: "неизвестный читатель 3", work: "Чёрная нитка", date: "05.12.2026", time: "22:55", source: "google.com", slug: "nitka" },
];

export default function Publications() {
  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10">
      <h1 className="text-4xl text-[#c4a574] mb-1">Список прочтений автора Лина Винтер</h1>
      <p className="text-[#a39886] mb-6 text-sm">Сегодня 0 новых читателей и 0 прочтений</p>

      <div className="overflow-x-auto text-sm">
        <table className="w-full">
          <thead className="text-[#c4a574] border-b border-[#c4a574]/30">
            <tr>
              <th className="text-left py-2">Читатель</th>
              <th className="text-left">Произведение</th>
              <th>Дата</th>
              <th>Время</th>
              <th>Источник</th>
            </tr>
          </thead>
          <tbody>
            {readings.map((r, i) => (
              <tr key={i} className="border-b border-[#c4a574]/10">
                <td className="py-2">{r.reader}</td>
                <td>
                  <a href={`${base}/read/${r.slug}`} className="hover:text-[#c4a574]">{r.work}</a>
                </td>
                <td>{r.date}</td>
                <td>{r.time}</td>
                <td>{r.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-[#a39886] mt-4">
        В списке — прочтения за последние две недели. Счётчик уникальных читателей запустится после подключения аналитики.
      </p>
      <a href={`${base}/authors/lina`} className="inline-block mt-4 text-[#c4a574]">
        Перейти на страницу автора Лина Винтер →
      </a>
    </main>
  );
}
