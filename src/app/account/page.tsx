export default function Account() {
  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] px-6 py-10 max-w-2xl mx-auto">
      <h1 className="text-4xl text-[#c4a574] mb-8">Кабинет</h1>
      <div className="border border-[#c4a574]/40 p-6 mb-6">
        <h2 className="text-2xl mb-2">Владелец</h2>
        <p>Логин: <span className="text-[#c4a574]">lyudmila1209</span></p>
        <p>Имя: Лина Винтер</p>
        <p className="text-sm text-[#a39886] mt-2">Отсюда пишется блог и рассматриваются заявки авторов.</p>
      </div>
      <div className="border border-[#c4a574]/40 p-6">
        <h2 className="text-2xl mb-2">Автор</h2>
        <p>Заявка на публикацию сохраняется как черновик. Роль не выдаётся автоматически.</p>
        <a href="/publications" className="inline-block mt-4 text-[#c4a574]">К публикациям →</a>
      </div>
      <a href="/" className="inline-block mt-10 text-[#c4a574]">← На главную</a>
    </main>
  );
}
