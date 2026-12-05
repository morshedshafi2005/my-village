'use client';

import { useEffect, useState } from 'react';
import { fetchWeather, SUN_VISIBILITY } from '@/lib/weather';

// একটাই ডেটা সবাই ভাগ করে নেয় (সূর্য ও প্যানেল), তাই একবারই ফেচ হয়
let state = { data: null, status: 'loading' };
const listeners = new Set();
let started = false;

function emit() {
  listeners.forEach((fn) => fn(state));
}

async function load() {
  try {
    const data = await fetchWeather();
    state = { data, status: 'ok' };
  } catch {
    state = { data: state.data, status: state.data ? 'ok' : 'error' };
  }
  emit();
}

function start() {
  if (started) return;
  started = true;
  load();
  setInterval(load, 15 * 60 * 1000); // প্রতি ১৫ মিনিটে হালনাগাদ
}

// টেস্টের জন্য: http://localhost:3000/?w=fog
// মান: clear, partly, overcast, fog, rain, storm
function withOverride(s) {
  if (!s.data || typeof window === 'undefined') return s;
  const w = new URLSearchParams(window.location.search).get('w');
  if (w && w in SUN_VISIBILITY) {
    return { ...s, data: { ...s.data, condition: w } };
  }
  return s;
}

export function useWeather() {
  const [s, setS] = useState(state);

  useEffect(() => {
    listeners.add(setS);
    setS(state);
    start();
    return () => listeners.delete(setS);
  }, []);

  return withOverride(s);
}