
'use client';

import { useEffect, useState } from 'react';
import { getSceneNow, getNightState } from '@/lib/night';
import { useWeather } from '@/lib/useWeather';
import { useSettings } from '@/lib/settings';
import { CITIES, DEFAULT_CITY } from '@/lib/cities';

// আকাশ কতটা পরিষ্কার: তারা ও চাঁদ কতটা দেখা যাবে
const CLEARNESS = {
  clear: 1,
  partly: 0.45,
  overcast: 0,
  fog: 0,
  rain: 0,
  storm: 0,
};

export function useNight() {
  const [state, setState] = useState(null);
  const { data } = useWeather();
  const settings = useSettings();

  const city =
    CITIES.find((c) => c.id === settings.city) ||
    CITIES.find((c) => c.id === DEFAULT_CITY);

  useEffect(() => {
    if (!city) return;

       const update = () => {
      setState(getNightState(getSceneNow(), city));
    };

    update();

    const id = setInterval(update, 30000);
    window.addEventListener('village-preview', update);
    return () => {
      clearInterval(id);
      window.removeEventListener('village-preview', update);
    };
  }, [city?.id, city?.lat, city?.lng]);

  if (!state) return null;

  // আবহাওয়া বন্ধ বা ডেটা না থাকলে আকাশ পরিষ্কার ধরা হবে
  const clearness = data && settings.weather
    ? CLEARNESS[data.condition]
    : 1;

  return { ...state, clearness };
}
