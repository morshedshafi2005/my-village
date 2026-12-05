'use client';

import './weatherfx.css';
import { useMemo } from 'react';
import { useWeather } from '@/lib/useWeather';
import { useSettings } from '@/lib/settings';

// আবহাওয়া বন্ধ বা ডেটা না থাকলে 'clear'
function useCondition() {
  const { data } = useWeather();
  const { weather } = useSettings();
  return data && weather ? data.condition : 'clear';
}

/* ---------- আকাশের মেঘ ---------- */

// [left%, top%, প্রস্থ%, উচ্চতা%, গতি (সেকেন্ড), delay]
const CLOUDS = [
  [-5, 6, 42, 26, 160, 0],
  [18, 14, 38, 24, 190, -40],
  [40, 4, 46, 28, 170, -80],
  [62, 16, 40, 24, 200, -20],
  [80, 6, 44, 26, 150, -60],
  [30, 30, 36, 20, 210, -100],
  [55, 34, 38, 20, 180, -30],
  [8, 36, 34, 18, 220, -70],
];

// sky-layer-এর ভেতরে বসবে
export default function WeatherSky() {
  const level = useCondition();

  return (
    <div className="wx-clouds" data-level={level} aria-hidden="true">
      {CLOUDS.map(([x, y, w, h, dur, delay], i) => (
        <i
          key={i}
          className="wx-cloud"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: `${w}%`,
            height: `${h}%`,
            animationDuration: `${dur}s`,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- বৃষ্টি ও বজ্র ---------- */

// একটা টাইল (৩২০×৩২০) জুড়ে বৃষ্টির দাগ, seed ঠিক করা তাই সবসময় একই
function makeTile(count, len, width, opacity, seed0) {
  const W = 320;
  const H = 320;
  let seed = seed0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  let lines = '';
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const l = len * (0.7 + rand() * 0.6);
    const dx = -l * 0.12; // সামান্য হেলানো
    const add = (yy) => {
      lines += `<line x1="${x.toFixed(1)}" y1="${yy.toFixed(1)}" x2="${(x + dx).toFixed(1)}" y2="${(yy + l).toFixed(1)}"/>`;
    };
    add(y);
    if (y + l > H) add(y - H); // টাইলের নিচে কাটা পড়লে ওপরে আবার আঁকা
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<g stroke="#dbe8f0" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round">${lines}</g></svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// পুরো দৃশ্যের ওপরে বসবে
export function WeatherRain() {
  const level = useCondition();
  const tiles = useMemo(
    () => ({
      far: makeTile(55, 16, 1, 0.35, 11),
      near: makeTile(28, 30, 1.6, 0.55, 23),
    }),
    []
  );
  const raining = level === 'rain' || level === 'storm';

  return (
    <div
      className="wx-rain"
      data-level={level}
      data-on={raining}
      aria-hidden="true"
    >
      <div
        className="wx-rain-layer wx-rain-far"
        style={{ backgroundImage: tiles.far }}
      />
      <div
        className="wx-rain-layer wx-rain-near"
        style={{ backgroundImage: tiles.near }}
      />
      <div className="wx-flash wx-flash-a" />
      <div className="wx-flash wx-flash-b" />
    </div>
  );
}

/* ---------- পুকুরে বৃষ্টির ঢেউ ---------- */

// pond-layer-এর ভেতরে বসবে
export function PondRipples() {
  const level = useCondition();
  const on = level === 'rain' || level === 'storm';

  const spots = [
    ['14%', '28%', '0s'],
    ['40%', '52%', '0.6s'],
    ['62%', '24%', '1.1s'],
    ['76%', '55%', '1.7s'],
    ['28%', '60%', '2.0s'],
    ['52%', '34%', '0.3s'],
  ];

  return (
    <div className="wx-ripples" data-on={on} aria-hidden="true">
      {spots.map(([l, t, d], i) => (
        <i key={i} style={{ left: l, top: t, animationDelay: d }} />
      ))}
    </div>
  );
}