export default function Home() {
  return (
    <main className="min-h-screen bg-[#12110e] text-[#efe6d6] font-serif">
      <header className="border-b border-[#c4a574]/30 px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl tracking-wider text-[#c4a574]">MyBook Universe</h1>
        <nav className="space-x-6 text-sm">
          <a href="#library" className="hover:text-[#c4a574]">Полка</a>
          <a href="#audio" className="hover:text-[#c4a574]">Аудио</a>
          <a href="#publications" className="hover:text-[#c4a574]">Публикации</a>
          <a href="#blog" className="hover:text-[#c4a574]">Блог</a>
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
          <a href="#library" className="inline-block px-8 py-3 border border-[#c4a574] text-[#c4a574] hover:bg-[#c4a574] hover:text-[#12110e] transition">
            Открыть полку
          </a>
          <a href="#join" className="inline-block px-8 py-3 bg-[#c4a574] text-[#12110e] hover:opacity-90 transition">
            Стать автором
          </a>
        </div>
      </section>

      <section id="library" className="px-6 py-16 border-t border-[#c4a574]/20">
        <h3 className="text-3xl text-[#c4a574] mb-8">Полка</h3>
        <p className="text-[#a39886]">Личная библиотека, читалка с настройками, закладки и заметки. Импорт TXT, FB2, RTF.</p>
      </section>

      <section id="audio" className="px-6 py-16 border-t border-[#c4a574]/20">
        <h3 className="text-3xl text-[#c4a574] mb-8">Аудиокниги</h3>
        <p className="text-[#a39886]">Обложка, автор, длительность, описание и встроенный плеер.</p>
      </section>

      <section id="publications" className="px-6 py-16 border-t border-[#c4a574]/20">
        <h3 className="text-3xl text-[#c4a574] mb-8">Публикации</h3>
        <p className="text-[#a39886]">Редактор с шрифтами, цитатами, картинками и видео. Живые прочтения и аналитика.</p>
      </section>

      <section id="blog" className="px-6 py-16 border-t border-[#c4a574]/20">
        <h3 className="text-3xl text-[#c4a574] mb-8">Блог владельца</h3>
        <p className="text-[#a39886]">Стена с комментариями, лайками и репостами в соцсети.</p>
      </section>

      <footer className="px-6 py-8 border-t border-[#c4a574]/20 text-center text-sm text-[#a39886]">
        MyBook Universe · Лина Винтер
      </footer>
    </main>
  );
}
