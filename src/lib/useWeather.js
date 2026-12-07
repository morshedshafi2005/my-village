
'use client';

import { useEffect, useState } from 'react';
import { fetchWeather, SUN_VISIBILITY } from '@/lib/weather';
import { useSettings } from '@/lib/settings';
import { CITIES, DEFAULT_CITY } from '@/lib/cities';

function withOverride(data) {
  if (!data || typeof window === 'undefined') return data;

  const w = new URLSearchParams(window.location.search).get('w');

  if (w && Object.prototype.hasOwnProperty.call(SUN_VISIBILITY, w)) {
    return { ...data, condition: w };
  }

  return data;
}

export function useWeather() {
  const settings = useSettings();

  const city =
    CITIES.find((c) => c.id === settings.city) ||
    CITIES.find((c) => c.id === DEFAULT_CITY);

  const [state, setState] = useState({
    data: null,
    status: 'loading',
  });

  useEffect(() => {
    if (!city) return;

    let active = true;
    let interval;

    const load = async () => {
      try {
        const data = await fetchWeather(city);

        if (active) {
          setState({
            data,
            status: 'ok',
          });
        }
      } catch (error) {
        console.error('Weather fetch failed:', error);

        if (active) {
          setState((previous) => ({
            data: previous.data,
            status: previous.data ? 'ok' : 'error',
          }));
        }
      }
    };

    setState({
      data: null,
      status: 'loading',
    });

    load();

    interval = setInterval(load, 15 * 60 * 1000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [city?.id, city?.lat, city?.lng]);

  return {
    ...state,
    data: withOverride(state.data),
  };
}
