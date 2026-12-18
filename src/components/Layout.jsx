import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { MotionContext } from '../motion.js';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import WhatsAppButton from './WhatsAppButton.jsx';
import { ChristmasSnow, SeasonGreeting, SeasonMusic, SeasonRibbon } from './Christmas.jsx';
import { isChristmasSeason } from '../christmas.js';

const festive = isChristmasSeason();

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Scrolls to the top on page changes, or to the #section named in the URL.
function useScrollOnNavigate() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, key]);
}

export default function Layout() {
  const [paused, setPaused] = useState(reducedMotion.matches);
  const { pathname } = useLocation();
  useScrollOnNavigate();

  useEffect(() => {
    const onChange = event => setPaused(event.matches);
    reducedMotion.addEventListener('change', onChange);
    return () => reducedMotion.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('motion-paused', paused);
  }, [paused]);

  // Every route shares the dark theme and its clean backdrop (cosmic-home.css, "Shared dark system").
  useEffect(() => {
    document.body.classList.add('dark-site');
    return () => document.body.classList.remove('dark-site');
  }, []);

  useEffect(() => {
    document.body.classList.toggle('christmas-season', festive);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('cosmic-site', pathname === '/');
    document.body.classList.toggle('about-cosmic-site', pathname === '/about');
    document.body.classList.toggle('domains-page', pathname === '/domains');
    document.body.classList.toggle('not-found-page', !['/', '/about', '/domains', '/privacy', '/terms'].includes(pathname));
    return () => {
      document.body.classList.remove('cosmic-site', 'about-cosmic-site', 'domains-page', 'not-found-page');
    };
  }, [pathname]);

  return (
    <MotionContext.Provider value={paused}>
      <a className="skip-link" href="#main">Skip to content</a>
      {festive && <SeasonRibbon />}
      <Header />
      <main id="main">
        <Outlet context={{ toggleMotion: () => setPaused(value => !value) }} />
      </main>
      <Footer />
      <WhatsAppButton />
      {festive && <ChristmasSnow />}
      {festive && <SeasonGreeting />}
      {festive && <SeasonMusic />}
    </MotionContext.Provider>
  );
}
