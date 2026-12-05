"use client";
import { useEffect, useState } from "react";
import { getReadings, getTodayStats, type Reading } from "../../lib/views";

const base = "/mybook-universe";

export default function Publications() {
  const [list, setList] = useState<Reading[]>([]);
  const [stats, setStats] = useState({ readers: 0, views: 0 });

  useEffect(() => {
    setList(getReadings());
    setStats(getTodayStats());
  }, []);

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10">
      <h1 className="text-4xl text-[#c4a574] mb-1">Список прочтений автора Лина Винтер</h1>
      <p className="text-[#a39886] mb-6 text-sm">
        Сегодня {stats.readers} новых читателей и {stats.views} прочтений
      </p>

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
            {list.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-[#a39886]">
                  Пока нет прочтений. Открой любое произведение — и строка появится здесь.
                </td>
              </tr>
            )}
            {list.map((r) => (
              <tr key={r.id} className="border-b border-[#c4a574]/10">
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
        Счётчик работает в браузере. Один читатель считается раз в 30 минут на одно произведение.
      </p>
      <a href={`${base}/authors/lina`} className="inline-block mt-4 text-[#c4a574]">
        Перейти на страницу автора Лина Винтер →
      </a>
    </main>
  );
}
