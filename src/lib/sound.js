'use client';

import { getSunTimes, dhakaYMD } from '@/lib/sun';
import { getSceneNow, getNightState } from '@/lib/night';
import { getSeason } from '@/lib/season';

const MIN = 60000;
const LOOKAHEAD = 75; // সেকেন্ড: এতটা আগে থেকে পরের লুপ সাজিয়ে রাখে
const FADE = 2; // সেকেন্ড: লুপের জোড়ায় মিশিয়ে দেয়, যাতে হঠাৎ কাটা না লাগে

const smooth = (v) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};

// a থেকে b-র মধ্যে ধীরে ০ থেকে ১ হয়
export const ramp = (v, a, b) => smooth((v - a) / (b - a));

/*
  ================= শব্দের তালিকা =================
  নতুন শব্দ যোগ করতে এখানে একটি ব্লক বাড়াও:
    id     : যেকোনো অনন্য নাম
    src    : public/ ফোল্ডারের ভেতরের পথ
    volume : সর্বোচ্চ জোর (০–১)
    when   : ০–১ ফেরত দেয়। ০ = চুপ, ১ = পুরো জোরে

  when-এর ভেতরে c থেকে যা পাওয়া যায়:
    c.t         এখনকার সময় (মিলিসেকেন্ড)
    c.hour      ঢাকার সময় ঘণ্টায় (১৬.৫ = বিকেল ৪:৩০)
    c.sunrise   আজকের সূর্যোদয় (মিলিসেকেন্ড)
    c.sunset    আজকের সূর্যাস্ত (মিলিসেকেন্ড)
    c.dark      ০ = দিন, ১ = গভীর রাত
    c.weather   clear | partly | overcast | fog | rain | storm
    c.rainy     বৃষ্টি বা বজ্রসহ বৃষ্টি হলে true
    c.season    grishmo | borsha | shorot | hemonto | shit | boshonto
*/
export const SOUNDS = [
  {
    id: 'birds',
    src: '/assets/audio/birds/day-birds.m4a',
    volume: 0.8,
    when: (c) => {
      // সকাল: সূর্যোদয়ের ৪৫ মিনিট আগে থেকে ফোটে, ৯০–১৫০ মিনিট পরে মিলায়
      const morning =
        ramp(c.t, c.sunrise - 45 * MIN, c.sunrise - 15 * MIN) *
        (1 - ramp(c.t, c.sunrise + 90 * MIN, c.sunrise + 150 * MIN));
      // সন্ধ্যার একটু আগে: সূর্যাস্তের ১০০ মিনিট আগে থেকে ফোটে, সূর্যাস্তের কাছাকাছি মিলায়
      const evening =
        ramp(c.t, c.sunset - 100 * MIN, c.sunset - 70 * MIN) *
        (1 - ramp(c.t, c.sunset - 5 * MIN, c.sunset + 25 * MIN));
      const sky =
        { clear: 1, partly: 0.9, overcast: 0.6, fog: 0.6, rain: 0, storm: 0 }[
          c.weather
        ] ?? 1;
      return Math.max(morning, evening) * sky;
    },
  },

  
    // ঝিঁঝি: রাত ৮টায় ফোটে, ১০টা থেকে কমে ১১টায় থামে; বৃষ্টিতে চুপ
  {
    id: 'crickets',
    src: '/assets/audio/night/crickets.m4a',
    volume: 2, // file-টি মৃদু, তাই একটু বাড়ানো
    when: (c) =>
      ramp(c.hour, 20, 20.25) *
      (1 - ramp(c.hour, 22, 23)) *
      (c.rainy ? 0 : 1),
  },

  // বৃষ্টি: আবহাওয়ায় বৃষ্টি বা বজ্রবৃষ্টি হলে
  {
    id: 'rain',
    src: '/assets/audio/rain/rain.m4a',
    volume: 0.8,
    when: (c) => (c.rainy ? 1 : 0),
  },

];

/* ================= ভেতরের কল ================= */

const state = { enabled: true, volume: 0.6, weather: 'clear' };
let ctx = null;
let master = null;
let timer = null;
const chans = new Map();

function context() {
    const now = getSceneNow();
  const { y, m, d } = dhakaYMD(now);
  const { sunrise, sunset } = getSunTimes(y, m, d);
  const night = getNightState(now);
  const weather = state.weather;
  return {
    t: now.getTime(),
    hour: night.hour,
    sunrise,
    sunset,
    dark: night.dark,
    weather,
    rainy: weather === 'rain' || weather === 'storm',
    season: getSeason().key,
  };
}

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.connect(ctx.destination);
  return ctx;
}

// ফাইল আনে ও ডিকোড করে; না পেলে চুপচাপ বাদ দেয়
async function load(ch) {
  ch.loading = true;
  try {
    const res = await fetch(ch.def.src);
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.arrayBuffer();
    ch.buffer = await new Promise((ok, no) => ctx.decodeAudioData(data, ok, no));
  } catch {
    ch.failed = true;
  }
  ch.loading = false;
}

// লুপ সাজায়: প্রতিটি অংশ আগেরটার শেষে ২ সেকেন্ড মিশে যায়
function pump(ch) {
  const dur = ch.buffer.duration;
  const fade = Math.min(FADE, dur / 4);
  if (!ch.next || ch.next < ctx.currentTime) ch.next = ctx.currentTime + 0.05;

  while (ch.next < ctx.currentTime + LOOKAHEAD) {
    const when = ch.next;
    const src = ctx.createBufferSource();
    src.buffer = ch.buffer;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(1, when + fade);
    g.gain.setValueAtTime(1, when + dur - fade);
    g.gain.linearRampToValueAtTime(0, when + dur);
    src.connect(g);
    g.connect(ch.gain);
    src.start(when);
    ch.next = when + dur - fade;
  }
}

function apply() {
  if (!ctx) return;

  if (!state.enabled) {
    if (ctx.state === 'running') ctx.suspend();
    return;
  }
  if (ctx.state === 'suspended') ctx.resume();

  master.gain.setTargetAtTime(state.volume, ctx.currentTime, 0.2);
  const c = context();

  for (const def of SOUNDS) {
    let ch = chans.get(def.id);
    if (!ch) {
      ch = { def, gain: ctx.createGain(), buffer: null, loading: false, failed: false, next: 0 };
      ch.gain.gain.value = 0;
      ch.gain.connect(master);
      chans.set(def.id, ch);
    }

    const level =
      Math.min(1, Math.max(0, def.when(c))) * (def.volume ?? 1);
    ch.gain.gain.setTargetAtTime(level, ctx.currentTime, 3); // ধীরে ফোটে ও মিলায)

    if (level > 0.002 && !ch.failed) {
      if (ch.buffer) pump(ch);
      else if (!ch.loading) load(ch).then(apply);
    }
  }
}

/* ================= বাইরের কল ================= */

// সেটিং বা আবহাওয়া বদলালে ডাকা হয়
export function configure(patch) {
  Object.assign(state, patch);
  apply();
}

// ব্রাউজার প্রথম ক্লিক বা স্পর্শের আগে শব্দ চালাতে দেয় না; সেই মুহূর্তে এটা ডাকা হয়
export function unlockAudio() {
  if (typeof window === 'undefined' || !ensureCtx()) return;
  if (!timer) timer = setInterval(apply, 15000);
  apply();
}

export function audioRunning() {
  return Boolean(ctx && ctx.state === 'running');
}
// দিন/রাত button চাপলে শব্দও সাথে সাথে বদলাবে
if (typeof window !== 'undefined') {
  window.addEventListener('village-preview', () => {
    if (timer) apply();
  });
}