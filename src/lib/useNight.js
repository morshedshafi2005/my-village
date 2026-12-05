'use client';

import { useEffect, useState } from 'react';
import { getNow, getNightState } from '@/lib/night';
import { useWeather } from '@/lib/useWeather';
import { useSettings } from '@/lib/settings';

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
  const { weather } = useSettings();

  useEffect(() => {
    const update = () => setState(getNightState(getNow()));
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  if (!state) return null;

  // আবহাওয়া বন্ধ বা ডেটা না থাকলে আকাশ পরিষ্কার ধরা হবে
  const clearness = data && weather ? CLEARNESS[data.condition] : 1;
  return { ...state, clearness };
}