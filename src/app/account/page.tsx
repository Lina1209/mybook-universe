"use client";
import { useEffect, useState } from "react";
import { API_BASE, getUser, type User } from "../../lib/auth";
import { getReadings, getTodayStats, type Reading } from "../../lib/views";

const base = "/mybook-universe";

export default function Account() {
  const [user, setU] = useState<User | null | undefined>(undefined);
  const [list, setList] = useState<Reading[]>([]);
  const [stats, setStats] = useState({ readers: 0, views: 0 });
  const [verification, setVerification] = useState("");

  useEffect(() => {
    const verifyToken = new URLSearchParams(window.location.search).get("verify");
    if (verifyToken) {
      fetch(API_BASE + "/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: verifyToken }),
      }).then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Ссылка недействительна или уже использована.");
        setVerification(data.message || "Почта подтверждена. Теперь можно войти.");
        window.history.replaceState({}, "", window.location.pathname);
      }).catch(error => setVerification(error instanceof Error ? error.message : "Не удалось подтвердить почту."));
      return;
    }
    const u = getUser();
    if (!u) {
      window.location.href = `${base}/login`;
      return;
    }
    setU(u);
    setList(getReadings());
    setStats(getTodayStats());
  }, []);

  if (verification) return <main className="min-h-screen bg-[#12110e] text-[#efe6d6] p-10"><section className="mx-auto max-w-xl border border-[#c4a574]/40 p-8"><h1 className="mb-4 text-2xl text-[#c4a574]">Подтверждение почты</h1><p>{verification}</p><a className="mt-6 inline-block text-[#d5b77f] underline" href={`${base}/login`}>Перейти ко входу</a></section></main>;
  if (!user) return <main className="min-h-screen bg-[#12110e] text-[#efe6d6] p-10">Загрузка…</main>;

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-4 py-8 md:px-8">
      <h1 className="text-3xl text-[#c4a574] mb-6">Кабинет автора · {user.name}</h1>

      <div className="grid md:grid-cols-[200px_1fr] gap-6">
        <aside className="border border-[#c4a574]/30 p-4 text-sm space-y-2">
          <p className="text-[#c4a574] font-medium mb-2">Схема</p>
          <a href={`${base}/authors/lina`} className="block hover:text-[#c4a574]">Ваша страница</a>
          <a href={`${base}/publications`} className="block hover:text-[#c4a574]">Произведения</a>
          <a href={`${base}/editor`} className="block hover:text-[#c4a574]">Опубликовать</a>
          <a href={`${base}/blog`} className="block hover:text-[#c4a574]">Блог</a>
          <a href={`${base}/account`} className="block hover:text-[#c4a574]">Статистика</a>
        </aside>

        <div className="space-y-6">
          <section className="border border-[#c4a574]/30 p-5">
            <h2 className="text-xl text-[#c4a574] mb-3">Ваша статистика</h2>
            <ul className="text-sm space-y-1">
              <li>Опубликовано произведений: <span className="text-[#c4a574]">3</span></li>
              <li>Читателей сегодня: <span className="text-[#c4a574]">{stats.readers}</span></li>
              <li>Прочтений сегодня: <span className="text-[#c4a574]">{stats.views}</span></li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl text-[#c4a574] mb-3">Список прочтений</h2>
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
                      <td colSpan={5} className="py-6 text-[#a39886]">Пока нет прочтений.</td>
                    </tr>
                  )}
                  {list.map((r) => (
                    <tr key={r.id} className="border-b border-[#c4a574]/10">
                      <td className="py-2">{r.reader}</td>
                      <td>{r.work}</td>
                      <td>{r.date}</td>
                      <td>{r.time}</td>
                      <td>{r.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[#a39886] mt-3">Данные из этого браузера. Для общей статистики подключи свой номер счётчика в layout.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
