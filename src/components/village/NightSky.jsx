'use client';

import './night.css';
import { useMemo } from 'react';
import { useNight } from '@/lib/useNight';

// প্রতিবার একই তারা বসবে (seed ঠিক করা), তাই রিফ্রেশে জায়গা বদলায় না
function makeStars(count) {
  let seed = 20261205;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, () => {
    const big = rand() > 0.9;
    return {
      x: rand() * 100,
      y: 78 * Math.pow(rand(), 1.3), // ওপরে বেশি, দিগন্তের কাছে কম
      size: big ? 2.2 + rand() * 0.8 : 1 + rand() * 1.1,
      dur: 3 + rand() * 4,
      delay: -rand() * 6,
      lum: 0.5 + rand() * 0.5,
    };
  });
}

function Moon({ phase }) {
  const flip = phase >= 0.5; // ক্ষয়িষ্ণু চাঁদের আলো বাঁ দিকে
  const q = flip ? 1 - phase : phase;
  const c = Math.cos(2 * Math.PI * q);
  const rx = (20 * Math.abs(c)).toFixed(2);
  const sweep = c >= 0 ? 0 : 1;
  const lit = `M24 4 A20 20 0 0 1 24 44 A${rx} 20 0 0 ${sweep} 24 4 Z`;

  return (
    <svg viewBox="0 0 48 48" className="moon-svg" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="#2a3550" opacity="0.55" />
      <g transform={flip ? 'translate(48 0) scale(-1 1)' : undefined}>
        <path d={lit} fill="#f6f0d6" />
      </g>
    </svg>
  );
}

export default function NightSky() {
  const night = useNight();
  const stars = useMemo(() => makeStars(110), []);

  if (!night) return null;

  const { dark, glow, glowX, phase, moonProgress, clearness } = night;

  const starOpacity = Math.max(0, (dark - 0.45) / 0.55) * clearness;

  const moonUp = moonProgress > 0 && moonProgress < 1;
  const moonEdge = Math.max(
    0,
    Math.min(1, moonProgress / 0.1, (1 - moonProgress) / 0.1)
  );
  const moonOpacity = moonUp
    ? Math.min(1, Math.max(0, (dark - 0.3) / 0.5)) * clearness * moonEdge
    : 0;

  return (
    <>
      <div
        className="night-base"
        data-night={dark > 0.6 ? 'true' : 'false'}
        style={{ opacity: dark }}
      />
      <div
        className="night-glow"
        style={{ opacity: glow * 0.9, '--gx': `${glowX}%` }}
      />

      <div
        className="night-stars"
        style={{
          opacity: starOpacity,
          display: starOpacity > 0.01 ? 'block' : 'none',
        }}
      >
        {stars.map((s, i) => (
          <i
            key={i}
            className="star"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              '--dur': `${s.dur}s`,
              '--lum': s.lum,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>

      <div
        className="night-moon"
        style={{
          left: `${8 + 84 * Math.min(1, Math.max(0, moonProgress))}%`,
          top: `${84 - 70 * Math.sin(Math.PI * Math.min(1, Math.max(0, moonProgress)))}%`,
          opacity: moonOpacity,
        }}
      >
        <Moon phase={phase} />
      </div>
    </>
  );
}