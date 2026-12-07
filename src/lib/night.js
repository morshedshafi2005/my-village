import { getSunTimes, dhakaYMD } from '@/lib/sun';

const MIN = 60000;
const HOUR = 3600000;
const SYNODIC_DAYS = 29.530588853;
const NEW_MOON_JD = 2451550.26; // ৬ জানুয়ারি ২০০০-এর অমাবস্যা

const smooth = (v) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};

// টেস্টের জন্য: http://localhost:3000/?t=22:00 (ঢাকার সময়)
export function getNow() {
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('t');
    const match = q && /^(\d{1,2}):(\d{2})$/.exec(q);
    if (match) {
      const { y, m, d } = dhakaYMD(new Date());
      return new Date(
        Date.UTC(y, m - 1, d, Number(match[1]) - 6, Number(match[2]))
      );
    }
  }
  return new Date();
}

// চাঁদের কলা: ০ = অমাবস্যা, ০.৫ = পূর্ণিমা
export function moonPhase(ms) {
  const jd = ms / 86400000 + 2440587.5;
  const p = ((jd - NEW_MOON_JD) / SYNODIC_DAYS) % 1;
  return p < 0 ? p + 1 : p;
}

export function getNightState(now, city) {
  const { y, m, d } = dhakaYMD(now);

const { sunrise, sunset } = getSunTimes(
  y,
  m,
  d,
  city?.lat,
  city?.lng
);
  const t = now.getTime();
  const noon = (sunrise + sunset) / 2;

  // আঁধারের মাত্রা: ০ = দিন, ১ = গভীর রাত
  const dusk = smooth((t - (sunset - 20 * MIN)) / (95 * MIN));
  const dawn = smooth((sunrise + 20 * MIN - t) / (95 * MIN));
  const dark = t < noon ? dawn : dusk;

  // সূর্যোদয়-সূর্যাস্তের আভা
  const sigma = 38 * MIN;
  const bell = (c) => Math.exp(-(((t - c) / sigma) ** 2));
  const glow = Math.max(bell(sunrise - 10 * MIN), bell(sunset + 5 * MIN));
  const glowX = t < noon ? 14 : 86;

  // চাঁদ: কলা অনুযায়ী আকাশে ওঠা-নামা
  let phase = moonPhase(t);
  if (typeof window !== 'undefined') {
    // টেস্টের জন্য: ?moon=0.5 (পূর্ণিমা), ?moon=0.25, ?moon=0.1
    const q = new URLSearchParams(window.location.search).get('moon');
    if (q !== null && q !== '' && !Number.isNaN(Number(q))) {
      phase = ((Number(q) % 1) + 1) % 1;
    }
  }
  const DAY = 24.84 * HOUR;
  const transit = noon + phase * DAY; // চাঁদ আকাশের মাঝখানে পৌঁছায়
  let x = (((t - transit) % DAY) + DAY) % DAY;
  if (x > DAY / 2) x -= DAY;
  const moonProgress = 0.5 + x / (12.42 * HOUR); // ০ = উদয়, ১ = অস্ত
  // ঢাকার সময় দশমিক ঘণ্টায় (২২.৫ = রাত ১০:৩০)
  const hour =
    ((((t + 6 * HOUR) % (24 * HOUR)) + 24 * HOUR) % (24 * HOUR)) / HOUR;
   return { dark, glow, glowX, phase, moonProgress, hour };
  
}