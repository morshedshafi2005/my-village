'use client';

import { useEffect, useState } from 'react';
import { getSunTimes, dhakaYMD } from '@/lib/sun';
import { useWeather } from '@/lib/useWeather';
import { SUN_VISIBILITY } from '@/lib/weather';
import { useSettings } from '@/lib/settings';
const lerp = (a, b, t) => Math.round(a + (b - a) * t);

// দিগন্তের কাছে কমলা, ওপরে গেলে হালকা সোনালি
function sunColor(e) {
  const t = Math.min(1, e * 3);
  const low = [240, 150, 90];
  const high = [245, 215, 155];
  return `rgb(${lerp(low[0], high[0], t)}, ${lerp(low[1], high[1], t)}, ${lerp(low[2], high[2], t)})`;
}

// টেস্টের জন্য: http://localhost:3000/?t=14:30 দিলে ঢাকার ওই সময় ধরবে
function getNow() {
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

export default function Sun() {
  const [progress, setProgress] = useState(null);
  const { data } = useWeather();
    const { weather: weatherOn } = useSettings();
  useEffect(() => {
    const update = () => {
      const now = getNow();
      const { y, m, d } = dhakaYMD(now);
      const { sunrise, sunset } = getSunTimes(y, m, d);
      setProgress((now.getTime() - sunrise) / (sunset - sunrise));
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  if (progress === null) return null;

  const isUp = progress >= 0 && progress <= 1;
  const elevation = isUp ? Math.sin(Math.PI * progress) : 0;

  // ওয়েদার না এলে (বা ব্যর্থ হলে) সূর্য স্বাভাবিক দেখাবে
  const weatherVisibility =
    data && weatherOn ? SUN_VISIBILITY[data.condition] : 1;

  return (
    <div
      className="sun-disc"
      style={{
        left: `${8 + 84 * Math.min(1, Math.max(0, progress))}%`,
        right: 'auto',
        top: `${84 - 72 * elevation}%`,
        transform: 'translateX(-50%)',
        background: sunColor(elevation),
        opacity: isUp ? weatherVisibility : 0,
        transition:
          'left 30s linear, top 30s linear, opacity 2s ease, background 30s linear',
      }}
    />
  );
}