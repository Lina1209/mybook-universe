"use client";
import { useEffect, useState } from "react";
import { API_BASE, getToken, getUser, type User } from "../../lib/auth";
import { getReadings, getTodayStats, type Reading } from "../../lib/views";

const base = "/mybook-universe";

export default function Account() {
  const [user, setU] = useState<User | null | undefined>(undefined);
  const [list, setList] = useState<Reading[]>([]);
  const [stats, setStats] = useState({ readers: 0, views: 0 });
  const [verification, setVerification] = useState("");
  const [adminUsers, setAdminUsers] = useState<{id:string;email:string;displayName:string;status:string;roles:string[]}[]>([]);
  const [authorProfiles, setAuthorProfiles] = useState<{slug:string;displayName:string;published:boolean}[]>([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedAuthor, setSelectedAuthor] = useState("lina");
  const [profileName, setProfileName] = useState("");
  const [profileSlug, setProfileSlug] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [adminMessage, setAdminMessage] = useState("");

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
    if (u.role === "owner") {
      const headers = { Authorization: "Bearer " + getToken() };
      Promise.all([
        fetch(API_BASE + "/api/admin/users", { headers }).then(response => response.json()),
        fetch(API_BASE + "/api/admin/authors", { headers }).then(response => response.json()),
      ]).then(([usersData, authorsData]) => {
        setAdminUsers(usersData.items || []);
        setAuthorProfiles(authorsData.items || []);
      }).catch(() => setAdminMessage("Не удалось загрузить управление авторами."));
    }
  }, []);

  if (verification) return <main className="min-h-screen bg-[#12110e] text-[#efe6d6] p-10"><section className="mx-auto max-w-xl border border-[#c4a574]/40 p-8"><h1 className="mb-4 text-2xl text-[#c4a574]">Подтверждение почты</h1><p>{verification}</p><a className="mt-6 inline-block text-[#d5b77f] underline" href={`${base}/login`}>Перейти ко входу</a></section></main>;
  async function createAuthorProfile(e: React.FormEvent) {
    e.preventDefault();
    setAdminMessage("");
    try {
      const response = await fetch(API_BASE + "/api/admin/authors", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + getToken() },
        body: JSON.stringify({ displayName: profileName, slug: profileSlug, bio: profileBio, published: true }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось создать страницу автора.");
      const list = await fetch(API_BASE + "/api/admin/authors", { headers: { Authorization: "Bearer " + getToken() } }).then(r => r.json());
      setAuthorProfiles(list.items || []);
      setSelectedAuthor(data.slug);
      setAdminMessage("Страница автора создана.");
      setProfileName(""); setProfileSlug(""); setProfileBio("");
    } catch (error) {
      setAdminMessage(error instanceof Error ? error.message : "Ошибка создания страницы.");
    }
  }

  async function linkAuthorAccount() {
    setAdminMessage("");
    try {
      const response = await fetch(API_BASE + "/api/admin/author-accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + getToken() },
        body: JSON.stringify({ userId: selectedUser, authorSlug: selectedAuthor }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось открыть кабинет автора.");
      setAdminMessage("Кабинет автора подключён. Пользователь может войти и публиковать материалы.");
      setAdminUsers(items => items.map(item => item.id === selectedUser ? { ...item, roles: Array.from(new Set([...item.roles, "author"])) } : item));
    } catch (error) {
      setAdminMessage(error instanceof Error ? error.message : "Ошибка назначения роли.");
    }
  }

  if (!user) return <main className="min-h-screen bg-[#12110e] text-[#efe6d6] p-10">Загрузка…</main>;

  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-4 py-8 md:px-8">
      <h1 className="text-3xl text-[#c4a574] mb-6">{user.role === "guest" ? "Кабинет читателя" : "Кабинет автора"} · {user.name}</h1>

      <div className="grid md:grid-cols-[200px_1fr] gap-6">
        <aside className="border border-[#c4a574]/30 p-4 text-sm space-y-2">
          <p className="text-[#c4a574] font-medium mb-2">Схема</p>
          <a href={`${base}/authors/lina`} className="block hover:text-[#c4a574]">Ваша страница</a>
          <a href={`${base}/publications`} className="block hover:text-[#c4a574]">Произведения</a>
          {(user.role === "owner" || user.role === "author") && <><a href={`${base}/editor`} className="block hover:text-[#c4a574]">Опубликовать</a><a href={`${base}/blog`} className="block hover:text-[#c4a574]">Блог</a></>}
          <a href={`${base}/account`} className="block hover:text-[#c4a574]">Статистика</a>
        </aside>

        <div className="space-y-6">
          {user.role === "owner" && (
            <section className="border border-[#c4a574]/30 p-5">
              <h2 className="text-xl text-[#c4a574] mb-3">Локальная статистика владельца</h2>
              <ul className="text-sm space-y-1">
                <li>Читателей сегодня в этом браузере: <span className="text-[#c4a574]">{stats.readers}</span></li>
                <li>Прочтений сегодня в этом браузере: <span className="text-[#c4a574]">{stats.views}</span></li>
              </ul>
              <p className="mt-3 text-xs text-[#a39886]">Это локальные данные текущего браузера, а не общая статистика сайта. Серверные счётчики ещё не подключены.</p>
            </section>
          )}

          {user.role === "owner" && (
            <section className="space-y-5 border border-[#c4a574]/30 p-5">
              <div>
                <h2 className="text-xl text-[#c4a574] mb-2">Управление авторами</h2>
                <p className="mb-3 text-sm text-[#a39886]">Сначала создайте страницу автора, затем привяжите к ней подтверждённый аккаунт. Роль автора назначается только владельцем.</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <select className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" value={selectedUser} onChange={e=>setSelectedUser(e.target.value)}>
                    <option value="">Выберите подтверждённый аккаунт</option>
                    {adminUsers.filter(item=>item.status==="active").map(item=><option key={item.id} value={item.id}>{item.displayName} · {item.email} · {item.roles.join(", ")}</option>)}
                  </select>
                  <select className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2" value={selectedAuthor} onChange={e=>setSelectedAuthor(e.target.value)}>
                    <option value="">Страница автора</option>
                    {authorProfiles.map(item=><option key={item.slug} value={item.slug}>{item.displayName} · {item.slug}</option>)}
                  </select>
                </div>
                <button disabled={!selectedUser||!selectedAuthor} onClick={linkAuthorAccount} className="mt-3 border border-[#c4a574] px-4 py-2 text-sm text-[#d5b77f] disabled:opacity-40">Открыть кабинет автора</button>
              </div>
              <form onSubmit={createAuthorProfile} className="grid gap-3 md:grid-cols-2">
                <h3 className="md:col-span-2 text-lg text-[#d5b77f]">Создать страницу автора</h3>
                <input required minLength={2} maxLength={120} value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="Имя автора" className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2"/>
                <input required pattern="[a-z0-9_-]{3,100}" value={profileSlug} onChange={e=>setProfileSlug(e.target.value.toLowerCase())} placeholder="Адрес страницы: author-name" className="bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2"/>
                <textarea value={profileBio} onChange={e=>setProfileBio(e.target.value)} placeholder="Краткая биография" rows={3} className="md:col-span-2 bg-[#1a1814] border border-[#c4a574]/40 px-3 py-2"/>
                <button className="md:col-span-2 w-fit bg-[#c4a574] px-4 py-2 text-sm text-[#12110e]">Создать страницу</button>
              </form>
              {adminMessage && <p role="status" className="text-sm text-[#d5b77f]">{adminMessage}</p>}
            </section>
          )}

          {user.role === "owner" && (
          <section>
            <h2 className="text-xl text-[#c4a574] mb-3">Локальный список прочтений</h2>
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
            <p className="text-xs text-[#a39886] mt-3">Данные доступны только владельцу и хранятся в этом браузере. Они не являются общей статистикой посетителей.</p>
          </section>
          )}
        </div>
      </div>
    </main>
  );
}
