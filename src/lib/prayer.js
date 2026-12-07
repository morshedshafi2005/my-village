'use client';

import { useEffect, useState } from 'react';
import { LOCATION, dhakaYMD } from '@/lib/sun';

// গণনার পদ্ধতি: ১ = করাচি, আসরের স্কুল ১ = হানাফি
const METHOD = 1;
const SCHOOL = 1;

// স্থানীয় মসজিদ বা ইসলামিক ফাউন্ডেশনের সময়ের সাথে না মিললে এখানে মিনিট যোগ-বিয়োগ করো
export const OFFSETS = { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 };

export const PRAYERS = [
  ['Fajr', 'ফজর'],
  ['Dhuhr', 'জোহর'],
  ['Asr', 'আসর'],
  ['Maghrib', 'মাগরিব'],
  ['Isha', 'এশা'],
];

const KEY = 'my-village-prayer-v1';
const sigNow = () => `${METHOD}-${SCHOOL}-${LOCATION.lat}-${LOCATION.lng}`;

const pad = (n) => String(n).padStart(2, '0');
const dayKey = ({ y, m, d }) => `${y}-${pad(m)}-${pad(d)}`;

// "05:12" বা "05:12 (+06)" থেকে মিনিট (মধ্যরাত থেকে)
function toMinutes(s) {
  const m = /(\d{1,2}):(\d{2})/.exec(String(s));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

let state = { date: null, times: null, status: 'loading' };
const listeners = new Set();
let started = false;
let loadingFor = null;

function emit() {
  listeners.forEach((fn) => fn(state));
}

async function ensure() {
  const ymd = dhakaYMD(new Date());
  const today = dayKey(ymd);
  if (state.date === today && state.times) return;
  if (loadingFor === today) return;

  // আজকের সময় আগেই জমা থাকলে নেট লাগে না
  try {
    const raw = window.localStorage.getItem(KEY);
    const c = raw ? JSON.parse(raw) : null;
   if (c && c.date === today && c.sig === sigNow() && c.times) {
      state = { date: today, times: c.times, status: 'ok' };
      emit();
      return;
    }
  } catch {
    /* জমা করা তথ্য পড়া না গেলে নতুন করে আনা হবে */
  }

  loadingFor = today;
  try {
    const dd = `${pad(ymd.d)}-${pad(ymd.m)}-${ymd.y}`;
    const params = new URLSearchParams({
      latitude: String(LOCATION.lat),
      longitude: String(LOCATION.lng),
      method: String(METHOD),
      school: String(SCHOOL),
    });
    const res = await fetch(`https://api.aladhan.com/v1/timings/${dd}?${params}`);
    if (!res.ok) throw new Error(`prayer ${res.status}`);
    const json = await res.json();
    const t = json.data.timings;

    const times = {};
    for (const [key] of PRAYERS) {
      const v = toMinutes(t[key]);
      if (v === null) throw new Error('bad time');
      times[key] = v;
    }

    state = { date: today, times, status: 'ok' };
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ date: today, sig: sigNow(), times }));
    } catch {
      /* জমা করতে না পারলেও চলবে */
    }
  } catch {
    // আগের দিনের সময় থাকলে সেটাই দেখাবে (দিনে ১-২ মিনিটের তফাত), নইলে ত্রুটি
    state = { ...state, status: state.times ? 'ok' : 'error' };
  } finally {
    loadingFor = null;
  }
  emit();
}

function start() {
  if (started) return;
  started = true;
  ensure();
  setInterval(ensure, 60 * 1000); // তারিখ বদলালে বা আগের চেষ্টা ব্যর্থ হলে আবার আনবে
}

export function usePrayer() {
  const [s, setS] = useState(state);

  useEffect(() => {
    listeners.add(setS);
    setS(state);
    start();
    return () => listeners.delete(setS);
  }, []);

  return s;
}