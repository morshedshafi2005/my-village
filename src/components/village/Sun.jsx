
'use client';

import { useEffect, useState } from 'react';
import { getSunTimes, dhakaYMD } from '@/lib/sun';
import { getNow } from '@/lib/night';
import { useWeather } from '@/lib/useWeather';
import { SUN_VISIBILITY } from '@/lib/weather';
import { useSettings } from '@/lib/settings';
import { CITIES, DEFAULT_CITY } from '@/lib/cities';

const lerp = (a, b, t) => Math.round(a + (b - a) * t);

function sunColor(e) {
  const t = Math.min(1, e * 3);
  const low = [240, 150, 90];
  const high = [245, 215, 155];
  return `rgb(${lerp(low[0], high[0], t)}, ${lerp(low[1], high[1], t)}, ${lerp(low[2], high[2], t)})`;
}

export default function Sun() {
  const [progress, setProgress] = useState(null);
  const { data } = useWeather();
  const settings = useSettings();
  const weatherOn = settings.weather;

  const city =
    CITIES.find((c) => c.id === settings.city) ||
    CITIES.find((c) => c.id === DEFAULT_CITY);

  useEffect(() => {
    if (!city) return;

    const update = () => {
      const now = getNow();
      const { y, m, d } = dhakaYMD(now);
      const { sunrise, sunset } = getSunTimes(
        y, m, d, city.lat, city.lng
      );
      setProgress((now.getTime() - sunrise) / (sunset - sunrise));
    };

    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, [city?.id, city?.lat, city?.lng]);

  if (progress === null) return null;

  const isUp = progress >= 0 && progress <= 1;
  const elevation = isUp ? Math.sin(Math.PI * progress) : 0;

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
