'use client';

import './life.css';
import { useMemo } from 'react';
import { useNight } from '@/lib/useNight';
import { useWeather } from '@/lib/useWeather';
import { useSettings } from '@/lib/settings';

/* ---------- উড়ন্ত পাখি (sky-layer-এর ভেতরে বসবে) ---------- */

// birds: [বাঁ দিকে সরণ px, ওপরে-নিচে সরণ px, আকার]
const FLOCKS = [
  {
    top: 16, dur: 75, delay: -12, size: 1, dir: 'ltr',
    birds: [[0, 0, 1], [-26, 12, 0.85], [-26, -12, 0.85], [-52, 24, 0.7]],
  },
  {
    top: 32, dur: 110, delay: -70, size: 0.62, dir: 'rtl',
    birds: [[0, 0, 1], [-22, 10, 0.8], [-22, -10, 0.9]],
  },
  {
    top: 9, dur: 95, delay: -40, size: 0.5, dir: 'ltr',
    birds: [[0, 0, 1], [-18, 8, 0.8]],
  },
  {
    top: 24, dur: 140, delay: -100, size: 0.75, dir: 'rtl',
    birds: [[0, 0, 1]],
  },
];

export function FlyingBirds() {
  const { life } = useSettings();
  if (!life) return null;

  return (
    <div className="fly-sky" aria-hidden="true">
      {FLOCKS.map((f, i) => (
        <div
          key={i}
          className={`fly-flock fly-${f.dir}`}
          style={{
            top: `${f.top}%`,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            '--s': f.size,
          }}
        >
          {f.birds.map(([dx, dy, s], j) => (
            <svg
              key={j}
              className="fly-bird"
              viewBox="0 0 48 20"
              style={{
                left: `${dx}px`,
                top: `${dy}px`,
                '--b': s,
                animationDelay: `${-(j * 0.23 + i * 0.1).toFixed(2)}s`,
              }}
            >
              <path
                d="M2 15 Q12 1 23 12 Q34 1 46 15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- রান্নার ধোঁয়া (পুকুরের আগে বসবে) ---------- */

// [ঘরের ক্লাস, রান্নার সময় (ঘণ্টা, ঢাকা)] — ১৭.৫ মানে বিকেল ৫:৩০
const KITCHENS = [
  ['house-one', [[5.0, 8.0], [17.5, 20.0]]],
  ['house-two', [[5.5, 7.5]]],
  ['house-three', [[5.0, 8.5], [17.0, 19.5]]],
  ['house-four', [[17.5, 20.5]]],
  ['house-five', [[5.5, 8.0], [18.0, 20.0]]],
];

const cooking = (h, ranges) => ranges.some(([a, b]) => h >= a && h < b);

export function HouseSmoke() {
  const night = useNight();
  const { life } = useSettings();
  if (!life || !night) return null;

  return (
    <div className="house-layer house-smoke" aria-hidden="true">
      {KITCHENS.map(([cls, ranges]) => (
        <div key={cls} className={`house ${cls}`}>
          <div className="smoke" data-on={cooking(night.hour, ranges)}>
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- ভোরের শিশির (foreground-এর পরে বসবে) ---------- */

// প্রতিবার একই জায়গায় বসবে (seed ঠিক করা)
function makeDew(count) {
  let seed = 7121987;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, () => {
    // দুটি অংশে: ক্ষেতের ওপর (৫০–৬৫%) ও সামনের ঘাসে (৮৪–৯৭%); রাস্তা ও পুকুর বাদ
    const y = rand() < 0.5 ? 50 + rand() * 15 : 84 + rand() * 13;
    return {
      x: rand() * 100,
      y,
      size: 1.5 + rand() * 1.8,
      dur: 2.4 + rand() * 3,
      delay: -rand() * 5,
    };
  });
}

// ভোরে শিশিরের মাত্রা (০–১)
function dewLevel(h) {
  if (h < 5 || h > 9.5) return 0;
  if (h < 6.5) return (h - 5) / 1.5; // সূর্য ওঠার সাথে ফোটে
  if (h < 8) return 1;
  return (9.5 - h) / 1.5; // রোদে মিলিয়ে যায়
}

export function Dew() {
  const night = useNight();
  const { data } = useWeather();
  const { life, weather } = useSettings();
  const dots = useMemo(() => makeDew(46), []);

  if (!life || !night) return null;

  const raining =
    weather && data && (data.condition === 'rain' || data.condition === 'storm');
  const level = raining ? 0 : dewLevel(night.hour) * (1 - night.dark);

  return (
    <div
      className="dew"
      style={{ opacity: level, display: level > 0.01 ? 'block' : 'none' }}
      aria-hidden="true"
    >
      {dots.map((d, i) => (
        <i
          key={i}
          className="dew-dot"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: `${d.size}px`,
            height: `${d.size}px`,
            '--d': `${d.dur}s`,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}
    </div>
  );
}