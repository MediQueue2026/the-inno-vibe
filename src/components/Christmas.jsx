import { useContext, useEffect, useRef, useState } from 'react';
import { MotionContext } from '../motion.js';
import { seasonYear } from '../christmas.js';
import { armMusicAutoplay, pauseMusic, playMusic, readMusicChoice, writeMusicChoice } from '../christmasMusic.js';

// Soft, ice-blue snow drifting over the cosmic backdrop. Purely decorative: no pointer events.
function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let flakes = [];
    let frame = 0;
    let last = performance.now();

    // One soft, glowing flake drawn once; each flake is then a cheap scaled copy
    // (canvas shadowBlur per flake per frame was costly and slowed scroll animations).
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const sctx = sprite.getContext('2d');
    const glow = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, 'rgba(240, 250, 255, 1)');
    glow.addColorStop(0.28, 'rgba(222, 242, 255, 0.95)');
    glow.addColorStop(0.5, 'rgba(120, 210, 255, 0.35)');
    glow.addColorStop(1, 'rgba(120, 210, 255, 0)');
    sctx.fillStyle = glow;
    sctx.fillRect(0, 0, 32, 32);

    const makeFlake = (anywhere) => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -10,
      r: 0.6 + Math.random() * 2.2,
      speed: 18 + Math.random() * 38,
      drift: Math.random() * Math.PI * 2,
      sway: 6 + Math.random() * 18,
      alpha: 0.35 + Math.random() * 0.55,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(120, Math.max(40, width / 12)));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += flake.speed * dt;
        flake.drift += dt * 0.8;
        const x = flake.x + Math.sin(flake.drift) * flake.sway;
        if (flake.y > height + 10) Object.assign(flake, makeFlake(false));
        const size = flake.r * 4;
        ctx.globalAlpha = flake.alpha;
        ctx.drawImage(sprite, x - size / 2, flake.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="xmas-snow" aria-hidden="true" />;
}

// Snow over every page. It holds still only for visitors whose device asks for less motion.
export function ChristmasSnow() {
  const motionPaused = useContext(MotionContext);
  return motionPaused ? null : <Snowfall />;
}

// A string of twinkling fairy lights hanging from the bottom edge of the header.
const BULB_COUNT = 28;
export function ChristmasLights() {
  return (
    <div className="xmas-lights" aria-hidden="true">
      {Array.from({ length: BULB_COUNT }, (_, i) => (
        <span key={i} className="xmas-bulb" style={{ '--i': i }} />
      ))}
    </div>
  );
}

// Slim ribbon above the header: a live countdown to the new year, then a New Year greeting.
const pad = n => String(n).padStart(2, '0');
function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, target - now);
  return {
    done: left === 0,
    days: Math.floor(left / 864e5),
    hours: Math.floor(left / 36e5) % 24,
    minutes: Math.floor(left / 6e4) % 60,
    seconds: Math.floor(left / 1e3) % 60,
  };
}

const RIBBON_KEY = 'theinnovibe-season-ribbon';
export function SeasonRibbon() {
  const year = seasonYear();
  const { done, days, hours, minutes, seconds } = useCountdown(new Date(year, 0, 1).getTime());
  const [hidden, setHidden] = useState(() => {
    try { return sessionStorage.getItem(RIBBON_KEY) === 'closed'; } catch { return false; }
  });
  if (hidden) return null;

  const close = () => {
    try { sessionStorage.setItem(RIBBON_KEY, 'closed'); } catch { /* keep it closed for this view only */ }
    setHidden(true);
  };

  return (
    <aside className="season-ribbon" aria-label="Season’s greetings">
      <div className="season-ribbon-inner">
        <span className="season-ribbon-mark" aria-hidden="true">✦</span>
        {done ? (
          <p className="season-ribbon-text"><strong>Happy New Year.</strong> Welcome to {year}.</p>
        ) : (
          <p className="season-ribbon-text">
            <strong>Season’s greetings.</strong>
            <span className="season-ribbon-sep" aria-hidden="true">/</span>
            <span className="season-ribbon-label">{year} begins in</span>
            <span className="season-countdown" role="timer" aria-label={`${days} days, ${hours} hours and ${minutes} minutes until ${year}`}>
              <span><b>{days}</b>d</span>
              <span><b>{pad(hours)}</b>h</span>
              <span><b>{pad(minutes)}</b>m</span>
              <span className="season-countdown-sec"><b>{pad(seconds)}</b>s</span>
            </span>
          </p>
        )}
        <a className="season-ribbon-cta" href="/#connect">Plan your {year} project <span aria-hidden="true">&rarr;</span></a>
        <button type="button" className="season-ribbon-close" aria-label="Hide the season banner" onClick={close}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    </aside>
  );
}

// Fine line-art baubles hanging on threads into a hero, drawn in the site's cyan, violet and gold.
function Bauble({ kind }) {
  if (kind === 'star') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 4l5.6 13.2L44 18.6l-11 9.6 3.4 14.2L24 34.8l-12.4 7.6L15 28.2 4 18.6l14.4-1.4z" />
        <path d="M24 4v30.8M4 18.6l20 9.6 20-9.6M15 28.2L24 34.8l12.4 7.6" opacity=".45" />
      </svg>
    );
  }
  if (kind === 'gem') {
    return (
      <svg viewBox="0 0 48 60" aria-hidden="true">
        <path d="M18 4h12v5H18z" />
        <path d="M24 9L42 26 24 56 6 26z" />
        <path d="M6 26h36M24 9l-7 17 7 30 7-30z" opacity=".45" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 56" aria-hidden="true">
      <path d="M19 4h10v6H19z" />
      <circle cx="24" cy="32" r="20" />
      <ellipse cx="24" cy="32" rx="8" ry="20" opacity=".45" />
      <path d="M4 32h40M7.5 22h33M7.5 42h33" opacity=".45" />
    </svg>
  );
}

const ORNAMENTS = [
  { kind: 'sphere', tone: 'cyan', x: '41%', drop: 120, size: 38 },
  { kind: 'star', tone: 'gold', x: '47.5%', drop: 64, size: 30 },
  { kind: 'gem', tone: 'violet', x: '96%', drop: 92, size: 30 },
];

export function HangingOrnaments({ items = ORNAMENTS, className = '' }) {
  return (
    <div className={`xmas-ornaments ${className}`} aria-hidden="true">
      {items.map((item, i) => (
        <span
          key={i}
          className={`xmas-ornament is-${item.tone}`}
          style={{ '--x': item.x, '--drop': `${item.drop}px`, '--size': `${item.size}px`, '--d': `${i * -1.7}s` }}
        >
          <Bauble kind={item.kind} />
        </span>
      ))}
    </div>
  );
}

// Welcome card that slides in shortly after the site opens, once per visit.
const GREETING_KEY = 'theinnovibe-season-greeting';
export function SeasonGreeting() {
  const year = seasonYear();
  const [state, setState] = useState(() => {
    try { return sessionStorage.getItem(GREETING_KEY) === 'seen' ? 'gone' : 'waiting'; } catch { return 'waiting'; }
  });

  useEffect(() => {
    if (state !== 'waiting') return;
    const id = setTimeout(() => setState('shown'), 900);
    return () => clearTimeout(id);
  }, [state]);

  useEffect(() => {
    if (state !== 'shown') return;
    const onKey = event => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  if (state === 'gone') return null;

  function close() {
    try { sessionStorage.setItem(GREETING_KEY, 'seen'); } catch { /* closed for this view only */ }
    setState('leaving');
    setTimeout(() => setState('gone'), 350);
  }

  return (
    <aside className={`season-greeting is-${state}`} aria-label="Season’s greetings" aria-hidden={state === 'waiting'}>
      <span className="season-greeting-year" aria-hidden="true">{year}</span>
      <span className="season-greeting-kicker">✦ Season’s greetings</span>
      <p>Thank you for building with us this year. Here’s to brighter ideas in {year}.</p>
      <div className="season-greeting-actions">
        <a className="season-greeting-cta" href="/#connect" onClick={close}>Plan your {year} project <span aria-hidden="true">&rarr;</span></a>
      </div>
      <button type="button" className="season-greeting-close" aria-label="Close greeting" onClick={close} tabIndex={state === 'shown' ? 0 : -1}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </aside>
  );
}

// Round play/pause button above the WhatsApp button for the soft background music.
export function SeasonMusic() {
  // 'waiting' = starting as soon as the browser allows sound · 'playing' · 'paused' (chosen by the visitor, kept until the browser closes)
  const [state, setState] = useState(() => (readMusicChoice() === 'paused' ? 'paused' : 'waiting'));

  useEffect(() => {
    if (state !== 'waiting') return undefined;
    return armMusicAutoplay(() => setState('playing'), '.season-music');
  }, [state]);

  const toggle = async () => {
    if (state === 'playing') {
      pauseMusic();
      writeMusicChoice('paused');
      setState('paused');
    } else if (await playMusic()) {
      writeMusicChoice('playing');
      setState('playing');
    }
  };

  const playing = state === 'playing';
  const label = playing ? 'Pause music' : 'Play music';
  return (
    <button
      type="button"
      className={`season-music${playing ? ' is-playing' : ''}`}
      aria-pressed={playing}
      aria-label={label}
      onClick={toggle}
    >
      {playing ? (
        <span className="season-music-bars" aria-hidden="true"><i /><i /><i /><i /></span>
      ) : (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 18V5l11-2v13" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="17.5" cy="16" r="2.5" />
        </svg>
      )}
      <span className="season-music-tip" aria-hidden="true">{label}</span>
    </button>
  );
}
