import { Suspense, lazy, useEffect, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import CaseStudy from './components/CaseStudy';
import Technologies from './components/Technologies';
import Approach from './components/Approach';
import Contact from './components/Contact';
import { CASE_STUDIES } from './data/projectsData';

const PlayTown = lazy(() => import('./components/PlayTown'));

function getSystemDark() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function isPlayRoute() {
  if (typeof window === 'undefined') return false;
  return window.location.pathname === '/play';
}

export function App() {
  const [routePlay, setRoutePlay] = useState(isPlayRoute);
  const [themeOverride, setThemeOverride] = useState(() => {
    if (typeof document === 'undefined') return null;
    return document.documentElement.getAttribute('data-theme');
  });
  const [systemDark, setSystemDark] = useState(getSystemDark);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onPopState = () => setRoutePlay(isPlayRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const isDark = themeOverride ? themeOverride === 'dark' : systemDark;

  useEffect(() => {
    const root = document.documentElement;
    if (themeOverride) {
      root.setAttribute('data-theme', themeOverride);
    } else {
      root.removeAttribute('data-theme');
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0D1017' : '#FAFAF8');
    }
  }, [themeOverride, isDark]);

  const handleToggleTheme = () => {
    setThemeOverride(isDark ? 'light' : 'dark');
  };

  const navigate = (toPlay) => {
    const nextPath = toPlay ? '/play' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    setRoutePlay(toPlay);
    window.scrollTo(0, 0);
  };

  if (routePlay) {
    return (
      <Suspense
        fallback={
          <div className="s-wrap" style={{ paddingBlock: '4rem' }}>
            Loading interactive map…
          </div>
        }
      >
        <PlayTown onExit={() => navigate(false)} />
      </Suspense>
    );
  }

  return (
    <div id="site">
      <Header
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onPlay={() => navigate(true)}
      />
      <main id="top">
        <Hero />
        <About />
        {CASE_STUDIES.map((study) => (
          <CaseStudy key={study.id} study={study} />
        ))}
        <Technologies />
        <Approach />
        <Contact />
      </main>
    </div>
  );
}

export default App;
