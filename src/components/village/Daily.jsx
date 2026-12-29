'use client';

import './daily.css';
import { useState } from 'react';
import { useNight } from '@/lib/useNight';
import { getNow } from '@/lib/night';
import { useWeather } from '@/lib/useWeather';
import { useSettings } from '@/lib/settings';

/* ---------- সময়সূচি (ঢাকার ঘণ্টা: ৭.৫ = সকাল ৭:৩০, ১৬.৭৫ = বিকেল ৪:৪৫) ---------- */
export const STALL_OPEN = [6.5, 20.0]; // চায়ের দোকান রাত ৮টার পর বন্ধ
const COWS_OUT = [7.0, 17.0]; // গরু মাঠে

// এক পাশ থেকে অন্য পাশে যেতে সাইকেলের সময় (সেকেন্ড)
const TRIP_SECONDS = 120;

// সাইকেলের যাত্রা: [শুরুর সময়, দিক, জামার রঙ]
// ltr = বাঁ থেকে ডানে, rtl = ডান থেকে বাঁয়ে
// লাল জামার (#8a2f2a) লোক সকালে যায়, বিকেলে ফেরে। নতুন যাত্রা চাইলে এক লাইন বাড়াও।
const TRIPS = [
  ['07:05', 'ltr', '#3f6b8a'],
  ['07:14', 'ltr', '#5a7a3a'],
  ['07:26', 'ltr', '#8a2f2a'],
  ['07:37', 'rtl', '#8a6a2f'],
  ['07:48', 'ltr', '#6b3f7a'],
  ['15:38', 'rtl', '#3f6b8a'],
  ['15:56', 'rtl', '#8a2f2a'],
  ['16:12', 'ltr', '#5a7a3a'],
  ['16:31', 'rtl', '#6b3f7a'],
].map(([t, dir, shirt]) => {
  const [h, m] = t.split(':').map(Number);
  return { id: t, start: h * 3600 + m * 60, dir, shirt };
});

const between = (h, [a, b]) => h >= a && h < b;

// দোকানে কতজন (সন্ধ্যার আগে সবচেয়ে ভিড়)
function crowdCount(h) {
  if (h < 9) return 2;
  if (h < 15) return 1;
  if (h < 16) return 3;
  if (h < 18) return 6;
  if (h < 19) return 4;
  return 2;
}

function useRainy() {
  const { data } = useWeather();
  const { weather } = useSettings();
  return Boolean(
    weather && data && (data.condition === 'rain' || data.condition === 'storm')
  );
}

// ঢাকার সময় সেকেন্ডে (মধ্যরাত থেকে)
function dhakaSeconds(date) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const g = (t) => Number(p.find((x) => x.type === t).value);
  return g('hour') * 3600 + g('minute') * 60 + g('second');
}

/* ---------- সাইকেলওয়ালা ---------- */

function CyclistSvg() {
  return (
    <svg className="rider-svg" viewBox="0 0 60 40">
      {/* পেছনের ঝুড়ি */}
      <rect x="5" y="14" width="10" height="8" rx="1.5" fill="#c7a24a" />
      {/* চাকা */}
      <g fill="none" stroke="#2b2f2c" strokeWidth="1.6">
        <circle cx="12" cy="30" r="8" />
        <circle cx="46" cy="30" r="8" />
      </g>
      <g className="spokes" stroke="#2b2f2c" strokeWidth="0.7">
        <line x1="5" y1="30" x2="19" y2="30" />
        <line x1="12" y1="23" x2="12" y2="37" />
      </g>
      <g className="spokes" stroke="#2b2f2c" strokeWidth="0.7">
        <line x1="39" y1="30" x2="53" y2="30" />
        <line x1="46" y1="23" x2="46" y2="37" />
      </g>
      {/* ফ্রেম */}
      <g fill="none" stroke="#3a4a52" strokeWidth="1.6" strokeLinecap="round">
        <path d="M12 30 L28 30 L22 17 Z" />
        <path d="M22 17 L40 17 L28 30" />
        <path d="M40 17 L46 30" />
        <path d="M40 17 L42 13 L45 13" />
      </g>
      {/* পা */}
      <path
        className="leg"
        d="M23 15 L31 21 L28 31"
        fill="none"
        stroke="#3a3a3a"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* শরীর, হাত, মাথা */}
      <path
        d="M23 15 L33 5"
        fill="none"
        stroke="var(--shirt)"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M33 6 L43 13"
        fill="none"
        stroke="var(--shirt)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="35.5" cy="2.6" r="3.2" fill="#b88a66" />
      <path d="M32.6 2.2 Q35.5 -2 38.4 2.2 Z" fill="#e9e3d0" />
    </svg>
  );
}

// একটি যাত্রা: শুরুর সময় থেকে ঠিক কতটুকু পথ পেরিয়েছে সেখান থেকে শুরু
function Rider({ trip }) {
  const [elapsed] = useState(() =>
    Math.max(0, dhakaSeconds(getNow()) - trip.start)
  );

  return (
    <div
      className={`trip trip-${trip.dir}`}
      style={{
        animationDuration: `${TRIP_SECONDS}s`,
        animationDelay: `-${elapsed}s`,
        '--shirt': trip.shirt,
      }}
    >
      <CyclistSvg />
    </div>
  );
}

function Riders({ hour, rainy }) {
  if (rainy) return null;
  const sec = hour * 3600;
  return TRIPS.filter((t) => sec >= t.start && sec < t.start + TRIP_SECONDS).map(
    (t) => <Rider key={t.id} trip={t} />
  );
}

/* ---------- চায়ের দোকান ---------- */

// [বাঁ থেকে px, বসে আছে কি না, জামা, লুঙ্গি, টুপি]
const FOLK = [
  [24, true, '#6e3b2f', '#3f4f6a', true],
  [40, true, '#d9d2bd', '#4b5a3a', false],
  [82, false, '#3d5a6b', '#7a7a7a', false],
  [98, false, '#8a6a2f', '#5a3a3a', true],
  [8, false, '#4f6b4a', '#3a3a52', false],
  [112, false, '#8a4a5a', '#4a4a3a', false],
];

function Stall({ open, people }) {
  return (
    <div className="stall" data-open={open}>
      <svg className="stall-svg" viewBox="0 0 120 92">
        <ellipse cx="60" cy="88" rx="56" ry="3.5" fill="#1f2d1f" opacity="0.28" />

        {/* খুঁটি ও পেছনের বেড়া */}
        <rect x="11" y="28" width="4" height="58" fill="#7b6a3f" />
        <rect x="105" y="28" width="4" height="58" fill="#7b6a3f" />
        <rect x="15" y="30" width="90" height="22" fill="#a89763" />
        <g stroke="#8f7f4e" strokeWidth="0.8" opacity="0.7">
          {Array.from({ length: 14 }, (_, i) => (
            <line key={i} x1={21 + i * 6} y1="30" x2={21 + i * 6} y2="52" />
          ))}
        </g>

        {/* ঝুলন্ত কলার কাঁদি */}
        <g stroke="#6b5a2f" strokeWidth="0.8">
          <path d="M30 34 V36 M37 34 V37 M44 34 V37" />
        </g>
        <g fill="#d8b92f">
          <ellipse cx="30" cy="43" rx="3" ry="7" />
          <ellipse cx="37" cy="44" rx="3" ry="7" />
          <ellipse cx="44" cy="43" rx="3" ry="6" />
        </g>

        {/* বয়াম */}
        <rect x="56" y="44" width="6" height="8" rx="1.4" fill="#d6dcd8" />
        <rect x="64" y="45" width="6" height="7" rx="1.4" fill="#d9b36a" />
        <rect x="72" y="44" width="6" height="8" rx="1.4" fill="#c98a8a" />

        {/* কেটলি ও চুলা */}
        <ellipse cx="90" cy="47" rx="6" ry="5" fill="#b7bcbc" />
        <path
          d="M95 46 q5 -1 7 -6"
          stroke="#b7bcbc"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="81" y="51" width="18" height="3" fill="#2a2a28" />

        {/* কাউন্টার */}
        <rect x="14" y="52" width="92" height="14" fill="#8a6b43" />
        <rect x="14" y="52" width="92" height="2.5" fill="#a9855a" />
        <rect x="15" y="66" width="90" height="20" fill="#6b5a3a" />

        {/* ঝাঁপ (বন্ধ থাকলে) */}
        <g className="stall-shutter">
          <rect x="14" y="30" width="92" height="56" fill="#6a5a3c" />
          <g stroke="#54462d" strokeWidth="0.9">
            {Array.from({ length: 11 }, (_, i) => (
              <line key={i} x1="14" y1={34 + i * 5} x2="106" y2={34 + i * 5} />
            ))}
          </g>
        </g>

        {/* চালা */}
        <path d="M4 31 L60 9 L116 31 L116 36 L4 36 Z" fill="#7a6a45" />
        <path d="M4 33.5 H116 V37 H4 Z" fill="#5d5036" />
        <g stroke="#675a3a" strokeWidth="0.8" opacity="0.8">
          <path d="M20 26 L24 34 M34 21 L38 34 M48 15 L52 34 M62 13 L66 34 M76 17 L80 34 M90 22 L94 34 M104 27 L108 34" />
        </g>

        {/* বাতি */}
        <line x1="60" y1="36" x2="60" y2="41" stroke="#444" strokeWidth="0.8" />
        <circle cx="60" cy="43" r="2.4" fill="#e7d9a8" />

        {/* বাঁশের বেঞ্চ */}
        <rect x="16" y="76" width="50" height="4" fill="#8a7447" />
        <rect x="20" y="80" width="3" height="8" fill="#6f5c38" />
        <rect x="58" y="80" width="3" height="8" fill="#6f5c38" />
      </svg>

      <div className="stall-steam" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      {FOLK.map(([x, sit, shirt, lungi, cap], i) => (
        <span
          key={i}
          className="pp"
          data-on={i < people}
          data-sit={sit}
          style={{ left: `${x}px`, '--shirt': shirt, '--lungi': lungi }}
        >
          <i className="pp-head" />
          {cap && <i className="pp-cap" />}
          <i className="pp-body" />
          <i className="pp-legs" />
        </span>
      ))}
    </div>
  );
}

/* ---------- গরু ---------- */

function Cow() {
  return (
    <svg className="cow-svg" viewBox="0 0 70 44">
      <ellipse cx="38" cy="41" rx="24" ry="2.6" fill="#1f2d1f" opacity="0.25" />
      <g className="cow-leg">
        <rect x="24" y="27" width="3.4" height="13" />
        <rect x="29" y="28" width="3.4" height="12" />
        <rect x="47" y="27" width="3.4" height="13" />
        <rect x="52" y="28" width="3.4" height="12" />
      </g>
      <g className="cow-tail">
        <path
          d="M56 14 Q62 18 60 30"
          fill="none"
          stroke="#4a3a2e"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <ellipse cx="60" cy="31" rx="1.6" ry="3" fill="#3a2d24" />
      </g>
      <ellipse className="cow-body" cx="39" cy="21" rx="19" ry="10.5" />
      <ellipse className="cow-body" cx="28" cy="11.5" rx="5" ry="3.5" />
      <ellipse className="cow-patch" cx="44" cy="17" rx="7" ry="4.5" />
      <ellipse className="cow-patch" cx="32" cy="25" rx="5" ry="3.5" />
      <g className="cow-head">
        <line
          className="cow-neck"
          x1="24"
          y1="17"
          x2="13"
          y2="28"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <ellipse
          className="cow-body"
          cx="11"
          cy="31"
          rx="5.6"
          ry="4"
          transform="rotate(35 11 31)"
        />
        <ellipse cx="8" cy="34.5" rx="3" ry="2.2" fill="#5b4636" />
        <ellipse
          className="cow-ear"
          cx="15"
          cy="26.5"
          rx="3.2"
          ry="1.5"
          transform="rotate(-25 15 26.5)"
        />
        <path
          d="M16 25 q2 -4 5 -4"
          stroke="#d9d2bd"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

// [x, y (গোড়া), প্রস্থ px, উল্টো মুখ, শরীরের রঙ, দাগ, পা]
// নারকেল গাছের (৫৮%) কাণ্ড ঢাকা না পড়তে গরু দুটি একটু বাঁয়ে সরানো
const HERD = [
  ['45.5%', '66.4%', 64, false, '#e6dcc4', '#8a5a3a', '#d2c6a8'],
  ['51.5%', '68.2%', 70, true, '#8a6246', '#e0d2b4', '#6e4c36'],
];

function Cows({ on }) {
  return (
    <div className="cows" data-on={on}>
      {HERD.map(([x, y, w, flip, body, patch, legs], i) => (
        <div
          key={i}
          className={`cow${flip ? ' cow-flip' : ''}`}
          style={{
            '--x': x,
            '--y': y,
            '--w': `${w}px`,
            '--cow': body,
            '--patch': patch,
            '--legs': legs,
          }}
        >
          <Cow />
        </div>
      ))}
    </div>
  );
}

/* ---------- সব একসাথে (রাস্তার পরে বসবে) ---------- */

export function RoadLife() {
  const night = useNight();
  const { daily } = useSettings();
  const rainy = useRainy();

  if (!daily || !night) return null;

  const h = night.hour;
  const open = between(h, STALL_OPEN);
  let people = open ? crowdCount(h) : 0;
  if (rainy) people = Math.min(people, 2);

  return (
    <div className="road-life" aria-hidden="true">
      <Cows on={between(h, COWS_OUT) && !rainy} />
      <Stall open={open} people={people} />
      <Riders hour={h} rainy={rainy} />
    </div>
  );
}

/* ---------- দোকানের বাতির আলো (রাতের ছায়ার ওপরে বসবে) ---------- */

export function StallGlow() {
  const night = useNight();
  const { daily } = useSettings();

  if (!daily || !night) return null;

  const lit = between(night.hour, STALL_OPEN) && night.dark > 0.12;

  return (
    <div className="road-life-glow" aria-hidden="true">
      <div className="stall stall-glow" data-lit={lit}>
        <span className="stall-lamp" />
        <span className="stall-spill" />
      </div>
    </div>
  );
}