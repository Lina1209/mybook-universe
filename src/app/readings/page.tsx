"use client";
import { useEffect, useState } from "react";
import { listHits, todayStats, type Hit } from "../../lib/posts";

const base = "/mybook-universe";
const PAGE = 20;

export default function Readings() {
  const [hits, setHits] = useState<Hit[]>([]);
  const [stats, setStats] = useState({ readers: 0, views: 0 });
  const [page, setPage] = useState(0);

  useEffect(() => {
    const pull = () => {
      setHits(listHits());
      setStats(todayStats());
    };
    pull();
    const timer = setInterval(pull, 2000);
    return () => clearInterval(timer);
  }, []);

  const pages = Math.max(1, Math.ceil(hits.length / PAGE));
  const rows = hits.slice(page * PAGE, page * PAGE + PAGE);

  return (
    <main className="min-h-screen bg-white text-[#222] px-4 py-8 md:px-8">
      <h1 className="text-2xl mb-3">Список прочтений автора <a className="underline" href={`${base}/authors/lina`}>Лина Винтер</a></h1>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-[#ccc] border-collapse min-w-[640px]">
          <thead className="bg-[#d9d9d9]">
            <tr>
              <th className="border border-[#ccc] px-2 py-1 text-left font-semibold">Читатель</th>
              <th className="border border-[#ccc] px-2 py-1 text-left font-semibold">Произведение</th>
              <th className="border border-[#ccc] px-2 py-1 font-semibold">Дата</th>
              <th className="border border-[#ccc] px-2 py-1 font-semibold">Время</th>
              <th className="border border-[#ccc] px-2 py-1 font-semibold">Источник</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={5} className="border border-[#ccc] px-2 py-4">Пока пусто. Откройте любую публикацию — строка появится здесь сразу.</td></tr>
            )}
            {rows.map((h) => (
              <tr key={h.id}>
                <td className="border border-[#eee] px-2 py-1">{h.reader}</td>
                <td className="border border-[#eee] px-2 py-1"><a className="text-[#2b6f9e]" href={`${base}/piece?id=${h.slug}`}>{h.work}</a></td>
                <td className="border border-[#eee] px-2 py-1 text-center">{h.date}</td>
                <td className="border border-[#eee] px-2 py-1 text-center">{h.time}</td>
                <td className="border border-[#eee] px-2 py-1 text-center">{h.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex gap-3 text-sm">
        {Array.from({ length: pages }, (_, i) => (
          <button key={i} className={i === page ? "font-bold" : "text-[#2b6f9e]"} onClick={() => setPage(i)}>{i * PAGE + 1}-{Math.min((i + 1) * PAGE, hits.length || PAGE)}</button>
        ))}
      </div>
      <p className="mt-4">Сегодня <b>{stats.readers}</b> новых читателей и <b>{stats.views}</b> прочтений.</p>
      <p className="text-sm text-[#555] max-w-3xl mt-2">В списке последние открытия этого браузера. Один читатель на одно произведение считается раз в 30 минут. Страница сама обновляется.</p>
      <a className="inline-block mt-4 text-[#2b6f9e] underline" href={`${base}/authors/lina`}>Перейти на страницу автора Лина Винтер</a>
    </main>
  );
}
