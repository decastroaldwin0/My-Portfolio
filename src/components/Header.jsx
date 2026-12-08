
import { useEffect, useState } from 'react';
import { Sun, Moon, Gamepad2, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'quizforge', label: 'QuizForge' },
  { id: 'residencia', label: 'Residencia' },
  { id: 'skills', label: 'Skills' },
  { id: 'approach', label: 'How I work' },
  { id: 'contact', label: 'Contact' },
];

/** Sticky site header with scroll progress, section highlight, theme toggle, and /play link. */
export default function Header({ isDark, onToggleTheme, onPlay }) {
  const [activeId, setActiveId] = useState('');
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      setProgress(maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0);
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    const observedIds = ['hero', ...NAV_LINKS.map((item) => item.id)];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id === 'hero' ? '' : entry.target.id);
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );

    for (const id of observedIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handlePlayClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setMenuOpen(false);
    onPlay();
  };

  return (
    <>
      <div
        className="s-prog"
        id="s-prog"
        aria-hidden="true"
        style={{ transform: `scaleX(${progress})` }}
      />

      <header className="s-head">
        <div className="s-wrap">
          <a className="s-brand" href="#top" onClick={() => setMenuOpen(false)}>
            Aldwin F De Castro Jr.
          </a>

          <nav className="s-nav" aria-label="Main">
            {NAV_LINKS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                className={activeId === id ? 'on' : undefined}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="s-tools">
            <button
              className="s-btn sm s-theme-desktop s-icon-btn"
              type="button"
              id="theme"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <a
              className="s-btn sm s-icon-btn"
              href="/play"
              id="play"
              onClick={handlePlayClick}
              aria-label="Play the game"
              title="Play the game"
            >
              <Gamepad2 size={20} />
            </a>

            <button
              className="s-btn sm s-menu-btn"
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="s-mobile-drawer" id="mobile-nav" aria-label="Mobile navigation">
            {NAV_LINKS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            ))}

            <button
              type="button"
              onClick={() => {
                onToggleTheme();
                setMenuOpen(false);
              }}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
              {isDark ? 'Switch to Light' : 'Switch to Dark'}
            </button>
          </nav>
        )}
      </header>
    </>
  );
}
