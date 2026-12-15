'use client';

import './ducks.css';
import { useNight } from '@/lib/useNight';
import { useWeather } from '@/lib/useWeather';
import { useSettings } from '@/lib/settings';

// হাঁস কখন পুকুরে (ঢাকার ঘণ্টা: ৭.০ = সকাল ৭টা, ১৭.০ = বিকেল ৫টা)
const DUCKS_OUT = [7.0, 17.0];

function Duck({ className = '' }) {
  return (
    <svg
      className={`duck ${className}`}
      viewBox="0 0 28 18"
      aria-hidden="true"
    >
      {/* পানিতে ঢেউয়ের বলয় */}
      <ellipse
        cx="13"
        cy="15"
        rx="12"
        ry="2.2"
        fill="none"
        stroke="#e3eedc"
        strokeWidth="0.8"
        opacity="0.55"
      />
      {/* লেজ ও শরীর */}
      <path d="M3 9 L0 5 L6 7 Z" fill="#dcd5bd" />
      <ellipse cx="12" cy="11" rx="9.5" ry="5" fill="#ece6d2" />
      {/* ডানা */}
      <path d="M7 10 Q12 6 17 10 Q12 13 7 10 Z" fill="#cfc6a8" />
      {/* গলা ও মাথা */}
      <path d="M18 9 Q22 8 21 4" stroke="#ece6d2" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <circle cx="21.5" cy="4" r="3" fill="#ece6d2" />
      {/* ঠোঁট ও চোখ */}
      <path d="M24 3.8 L27.5 4.8 L24 5.8 Z" fill="#d99a2b" />
      <circle cx="22.2" cy="3.4" r="0.55" fill="#2c3a30" />
    </svg>
  );
}

export default function Ducks() {
  const night = useNight();
  const { data } = useWeather();
  const { weather } = useSettings();

  const stormy = Boolean(weather && data && data.condition === 'storm');
  const h = night ? night.hour : -1;
  const on = h >= DUCKS_OUT[0] && h < DUCKS_OUT[1] && !stormy;

  return (
    <div className="ducks" data-on={on} aria-hidden="true">
      <Duck className="duck-a" />
      <Duck className="duck-b" />
      <Duck className="duck-c" />
    </div>
  );
}