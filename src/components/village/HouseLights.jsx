'use client';

import './night.css';
import { useNight } from '@/lib/useNight';

// [ঘরের ক্লাস, ঘুমাতে যায় (ঘণ্টা), ওঠে (ঘণ্টা), আলো কাঁপে কি না]
// ২২.৫ মানে রাত ১০:৩০, ০.৫ মানে রাত ১২:৩০
const HOMES = [
  ['house-one', 22.5, 5.0, true],
  ['house-two', 21.5, 4.5, false],
  ['house-three', 23.5, 5.25, false],
  ['house-four', 22.0, 5.5, true],
  ['house-five', 0.5, 4.75, false],
];

function asleep(h, sleep, wake) {
  return sleep > wake ? h >= sleep || h < wake : h >= sleep && h < wake;
}

export default function HouseLights() {
  const night = useNight();
  if (!night) return null;

  // সন্ধ্যায় আঁধার বাড়ার সাথে আলো ধীরে জ্বলে
  const evening = Math.min(1, Math.max(0, (night.dark - 0.25) / 0.45));

  return (
    <div className="house-layer house-lights" aria-hidden="true">
      {HOMES.map(([cls, sleep, wake, flicker]) => {
        const on = asleep(night.hour, sleep, wake) ? 0 : evening;
        return (
          <div key={cls} className={`house ${cls}`}>
            <span className="lamp-spill" style={{ opacity: on }} />
            <span
              className={`lamp-window${flicker ? ' lamp-flicker' : ''}`}
              style={{ opacity: on }}
            />
          </div>
        );
      })}
    </div>
  );
}