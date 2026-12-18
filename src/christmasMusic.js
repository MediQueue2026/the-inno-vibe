// Background music for the Christmas season.
//
// It plays the track at TRACK_URL, looping, with soft fades in and out:
// "Christmas Bells" by AtlasAudio, from Pixabay (pixabay.com/music/christmas-christmas-bells-650277),
// free for commercial use under the Pixabay Content License, no credit required.
// If that file is missing or can't play, it falls back to the soft music generated below.
//
// Fallback: soft, magical music made live with the Web Audio API. Warm, slowly changing pad chords sit under random music-box
// twinkles that echo through a long, airy reverb. It never repeats exactly and loops for as long
// as the tab is open, carrying on across page changes.
//
// It tries to start as soon as the page opens. Browsers often block sound until the visitor clicks,
// taps or presses a key; in that case it starts on that first interaction (see armMusicAutoplay).

const VOLUME = 0.22;
const TRACK_URL = '/audio/christmas-bells.mp3';
const TRACK_VOLUME = 0.35;
const MUSIC_KEY = 'theinnovibe-music';

const hz = midi => 440 * 2 ** ((midi - 69) / 12);

// Gentle, open chords (MIDI notes): Cmaj9 · Am9 · Fmaj9 · G6/9
const CHORDS = [
  [48, 55, 64, 71, 74],
  [45, 52, 60, 67, 71],
  [41, 53, 57, 64, 67],
  [43, 50, 57, 62, 69],
];
const CHORD_LENGTH = 9; // seconds each chord holds
const TWINKLES = [79, 81, 84, 86, 88, 91, 93, 96]; // high C major pentatonic

// A long, soft reverb tail: decaying stereo noise.
function makeImpulse(ctx, seconds, decay) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** decay;
  }
  return buffer;
}

function createEngine() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  const ctx = new AudioCtx();

  const master = ctx.createGain();
  master.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -18;
  limiter.ratio.value = 4;
  master.connect(limiter).connect(ctx.destination);

  const reverb = ctx.createConvolver();
  reverb.buffer = makeImpulse(ctx, 5, 2.6);
  const wet = ctx.createGain();
  wet.gain.value = 0.7;
  reverb.connect(wet).connect(master);

  const dry = ctx.createGain();
  dry.gain.value = 0.5;
  dry.connect(master);

  // Soft echo for the twinkles, darkening with each repeat.
  const echo = ctx.createDelay(2);
  echo.delayTime.value = 0.48;
  const echoFeedback = ctx.createGain();
  echoFeedback.gain.value = 0.42;
  const echoTone = ctx.createBiquadFilter();
  echoTone.type = 'lowpass';
  echoTone.frequency.value = 3200;
  echo.connect(echoTone).connect(echoFeedback).connect(echo);
  echoTone.connect(reverb);
  echoTone.connect(dry);

  function padChord(notes, start) {
    const end = start + CHORD_LENGTH + 3;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.setValueAtTime(700, start);
    tone.frequency.linearRampToValueAtTime(1400, start + CHORD_LENGTH / 2);
    tone.frequency.linearRampToValueAtTime(800, end);
    tone.connect(dry);
    tone.connect(reverb);

    notes.forEach((midi, index) => {
      const env = ctx.createGain();
      const level = 0.05 / (1 + index * 0.15);
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(level, start + 3.5);
      env.gain.setValueAtTime(level, start + CHORD_LENGTH - 0.5);
      env.gain.linearRampToValueAtTime(0, end);
      env.connect(tone);
      [['sine', -5], ['triangle', 6]].forEach(([type, detune]) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = hz(midi);
        osc.detune.value = detune;
        osc.connect(env);
        osc.start(start);
        osc.stop(end + 0.1);
      });
    });
  }

  function twinkle(midi, start, level) {
    const out = ctx.createGain();
    out.gain.value = level;
    out.connect(echo);
    out.connect(reverb);
    out.connect(dry);
    // Music-box bell: a few partials that fade at different speeds.
    [[1, 1, 2.6], [2, 0.3, 1.4], [3.01, 0.12, 0.8], [4.1, 0.05, 0.5]].forEach(([ratio, gain, decay]) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = hz(midi) * ratio;
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(gain, start + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, start + decay);
      osc.connect(env).connect(out);
      osc.start(start);
      osc.stop(start + decay + 0.05);
    });
  }

  // Look-ahead scheduler: keeps a few seconds of music queued, so throttled
  // background timers never leave gaps.
  let chordIndex = 0;
  let nextChord = 0;
  let nextTwinkle = 0;
  let timer = 0;

  function schedule() {
    const horizon = ctx.currentTime + 4;
    while (nextChord < horizon) {
      padChord(CHORDS[chordIndex % CHORDS.length], nextChord);
      chordIndex++;
      nextChord += CHORD_LENGTH;
    }
    while (nextTwinkle < horizon) {
      const runLength = Math.random() < 0.25 ? 3 : 1;
      const base = Math.floor(Math.random() * (TWINKLES.length - runLength));
      for (let i = 0; i < runLength; i++) {
        twinkle(TWINKLES[base + i], nextTwinkle + i * 0.16, 0.05 + Math.random() * 0.05);
      }
      nextTwinkle += 0.9 + Math.random() * 2.2;
    }
  }

  return {
    ctx,
    play() {
      const now = ctx.currentTime;
      nextChord = Math.max(nextChord, now + 0.05);
      nextTwinkle = Math.max(nextTwinkle, now + 1.5);
      schedule();
      clearInterval(timer);
      timer = setInterval(schedule, 500);
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(VOLUME, now + 3);
    },
    pause() {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 1);
      clearInterval(timer);
      setTimeout(() => { if (master.gain.value < 0.001) ctx.suspend(); }, 1100);
    },
  };
}

let engine;
function getEngine() {
  if (engine === undefined) engine = createEngine();
  return engine;
}

// The recorded track: loops, fades with a small timer (volume has no built-in ramp).
let track = null;
let trackFailed = false;
let fadeTimer = 0;
let usingTrack = false;

function getTrack() {
  if (!track) {
    track = new Audio(TRACK_URL);
    track.loop = true;
    track.preload = 'auto';
    track.volume = 0;
    track.addEventListener('error', () => { trackFailed = true; });
  }
  return track;
}

function fadeTrack(to, ms, then) {
  clearInterval(fadeTimer);
  const from = track.volume;
  const steps = Math.max(1, Math.round(ms / 40));
  let step = 0;
  fadeTimer = setInterval(() => {
    step++;
    track.volume = Math.min(1, Math.max(0, from + (to - from) * (step / steps)));
    if (step >= steps) {
      clearInterval(fadeTimer);
      then?.();
    }
  }, 40);
}

async function playTrack() {
  const audio = getTrack();
  try {
    await audio.play();
  } catch (error) {
    // Not allowed yet (no click/tap so far): try again on the next gesture.
    if (error.name === 'NotAllowedError') return 'blocked';
    trackFailed = true;
    return 'failed';
  }
  usingTrack = true;
  fadeTrack(TRACK_VOLUME, 2500);
  return 'playing';
}

// Starts the music; resolves true once sound is actually playing.
export async function playMusic() {
  if (!trackFailed) {
    const result = await playTrack();
    if (result === 'playing') return true;
    if (result === 'blocked') return false;
  }
  usingTrack = false;
  const music = getEngine();
  if (!music) return false;
  if (music.ctx.state !== 'running') {
    try { await music.ctx.resume(); } catch { return false; }
  }
  if (music.ctx.state !== 'running') return false;
  music.play();
  return true;
}

export function pauseMusic() {
  if (usingTrack && track) {
    fadeTrack(0, 900, () => track.pause());
    return;
  }
  getEngine()?.pause();
}

// The visitor's choice for this tab: 'paused' keeps it quiet until the browser is closed.
export function readMusicChoice() {
  try { return sessionStorage.getItem(MUSIC_KEY); } catch { return null; }
}
export function writeMusicChoice(choice) {
  try { sessionStorage.setItem(MUSIC_KEY, choice); } catch { /* remembered for this view only */ }
}

// Tries to start the music the moment the page opens. Where the browser blocks sound until the
// visitor interacts, it starts on their very first click, tap, key press or scroll (scrolling with a
// mouse wheel is retried, but most browsers only unlock sound on the others).
// Clicks on `ignoreSelector` (the music button itself) are left to the button. Returns a cleanup function.
export function armMusicAutoplay(onStart, ignoreSelector) {
  let done = false;
  const gestures = ['pointerdown', 'keydown', 'touchend'];

  const cleanup = () => {
    window.removeEventListener('scroll', attempt);
    gestures.forEach(type => window.removeEventListener(type, onGesture, true));
  };

  function attempt() {
    if (done) return;
    playMusic().then(started => {
      if (started && !done) {
        done = true;
        cleanup();
        onStart();
      }
    });
  }
  function onGesture(event) {
    if (event.target.closest?.(ignoreSelector)) return;
    attempt();
  }

  window.addEventListener('scroll', attempt, { passive: true });
  gestures.forEach(type => window.addEventListener(type, onGesture, true));
  attempt();
  return () => { done = true; cleanup(); };
}
