'use client';

import './mist.css';
import { useWeather } from '@/lib/useWeather';
import { useSettings } from '@/lib/settings';

export default function Mist() {
  const { data } = useWeather();
  const { weather } = useSettings();
  const level = data && weather ? data.condition : 'clear';

  return (
    <div className="mist" data-level={level} aria-hidden="true">
      <div className="mist-band mist-a" />
      <div className="mist-band mist-b" />
      <div className="mist-band mist-c" />
    </div>
  );
}