export default function Home() {
  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] font-serif">
      <header className="border-b border-[#c4a574]/30 px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl tracking-wider text-[#c4a574]">MyBook Universe</h1>
        <nav className="space-x-6 text-sm">
          <a href="/library" className="hover:text-[#c4a574]">Полка</a>
          <a href="/audiobooks" className="hover:text-[#c4a574]">Аудио</a>
          <a href="/publications" className="hover:text-[#c4a574]">Публикации</a>
          <a href="/blog" className="hover:text-[#c4a574]">Блог</a>
          <a href="/account" className="hover:text-[#c4a574]">Кабинет</a>
        </nav>
      </header>

      <section className="px-6 py-20 text-center">
        <h2 className="text-5xl md:text-6xl font-light text-[#c4a574] mb-4">
          Читай. Слушай. Публикуй.
        </h2>
        <p className="text-xl max-w-2xl mx-auto text-[#a39886]">
          Премиум книжный портал с тёмным лаком, золотой фольгой и живыми прочтениями.
        </p>
        <div className="mt-10 space-x-4">
          <a href="/library" className="inline-block px-8 py-3 border border-[#c4a574] text-[#c4a574] hover:bg-[#c4a574] hover:text-[#12110e] transition">
            Открыть полку
          </a>
          <a href="/publications" className="inline-block px-8 py-3 bg-[#c4a574] text-[#12110e] hover:opacity-90 transition">
            Стать автором
          </a>
        </div>
      </section>

      <section className="px-6 py-16 border-t border-[#c4a574]/20">
        <div className="grid md:grid-cols-2 gap-8">
          <a href="/library" className="border border-[#c4a574]/30 p-6 hover:border-[#c4a574]">
            <h3 className="text-2xl text-[#c4a574] mb-2">Полка</h3>
            <p className="text-[#a39886]">Личная библиотека, читалка, закладки и заметки.</p>
          </a>
          <a href="/audiobooks" className="border border-[#c4a574]/30 p-6 hover:border-[#c4a574]">
            <h3 className="text-2xl text-[#c4a574] mb-2">Аудиокниги</h3>
            <p className="text-[#a39886]">Обложка, автор, длительность и плеер.</p>
          </a>
          <a href="/publications" className="border border-[#c4a574]/30 p-6 hover:border-[#c4a574]">
            <h3 className="text-2xl text-[#c4a574] mb-2">Публикации</h3>
            <p className="text-[#a39886]">Редактор, жанры, живые прочтения и аналитика.</p>
          </a>
          <a href="/blog" className="border border-[#c4a574]/30 p-6 hover:border-[#c4a574]">
            <h3 className="text-2xl text-[#c4a574] mb-2">Блог</h3>
            <p className="text-[#a39886]">Стена владельца с комментариями и лайками.</p>
          </a>
        </div>
      </section>

      <footer className="px-6 py-8 border-t border-[#c4a574]/20 text-center text-sm text-[#a39886]">
        MyBook Universe · Лина Винтер
      </footer>
    </main>
  );
}
