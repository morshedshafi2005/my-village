'use client';

import { useSyncExternalStore } from 'react';

const KEY = 'my-village-timer-v1';
export const MAX_MINUTES = 1440;

const IDLE = { status: 'idle', endAt: 0, remainingMs: 0, totalMs: 0 };

let state = IDLE;
let loaded = false;
let savedTitle = null;
let ctx = null;
const listeners = new Set();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const s = raw ? JSON.parse(raw) : null;
    if (s && ['running', 'paused', 'done'].includes(s.status)) {
      state = s;
      // পেজ বন্ধ থাকার সময় শেষ হয়ে গেলে
      if (state.status === 'running' && state.endAt <= Date.now()) {
        state = { ...state, status: 'done', remainingMs: 0 };
      }
    }
  } catch {
    /* সেভ করা টাইমার পড়া না গেলে খালি থেকে শুরু */
  }
}

function commit(next) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ব্রাউজার সেভ করতে না দিলেও চলবে */
  }
  listeners.forEach((fn) => fn());
}

/* ---------- শব্দ (ফাইল লাগে না, ব্রাউজার নিজে বানায়) ---------- */

// ব্রাউজার ক্লিকের আগে শব্দ বাজাতে দেয় না, তাই "শুরু" চাপার সময় চালু করা হয়
function primeAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    /* শব্দ না চললেও টাইমার চলবে */
  }
}

function chime() {
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime;
    [0, 0.42, 0.84].forEach((d, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = i === 2 ? 1047 : 784;
      g.gain.setValueAtTime(0.0001, t0 + d);
      g.gain.exponentialRampToValueAtTime(0.22, t0 + d + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.7);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t0 + d);
      o.stop(t0 + d + 0.75);
    });
  } catch {
    /* শব্দ না চললেও চলবে */
  }
}

/* ---------- কাজ ---------- */

function restoreTitle() {
  if (typeof document !== 'undefined' && savedTitle !== null) {
    document.title = savedTitle;
    savedTitle = null;
  }
}

export function startTimer(minutes) {
  load();
  const m = Math.min(MAX_MINUTES, Math.max(1, Math.round(minutes)));
  primeAudio();
  restoreTitle();
  const totalMs = m * 60000;
  commit({ status: 'running', endAt: Date.now() + totalMs, remainingMs: totalMs, totalMs });
}

export function pauseTimer() {
  load();
  if (state.status !== 'running') return;
  commit({ ...state, status: 'paused', remainingMs: Math.max(0, state.endAt - Date.now()) });
}

export function resumeTimer() {
  load();
  if (state.status !== 'paused') return;
  primeAudio();
  commit({ ...state, status: 'running', endAt: Date.now() + state.remainingMs });
}

export function resetTimer() {
  load();
  restoreTitle();
  commit(IDLE);
}

// ঠিক সময়ে ডাকা হয়: শেষ হলে শব্দ ও ট্যাবের নাম বদলায়
export function checkTimer() {
  load();
  if (state.status !== 'running' || Date.now() < state.endAt) return;
  commit({ ...state, status: 'done', remainingMs: 0 });
  chime();
  if (typeof document !== 'undefined') {
    if (savedTitle === null) savedTitle = document.title;
    document.title = '⏱ সময় শেষ!';
  }
}

/* ---------- ভাগ করা ভান্ডার ---------- */

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function getSnapshot() {
  load();
  return state;
}

function getServerSnapshot() {
  return IDLE;
}

export function useTimer() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}