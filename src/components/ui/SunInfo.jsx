'use client';

import { useEffect, useState } from 'react';
import { getSunTimes, dhakaYMD, LOCATION } from '@/lib/sun';

const toBn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

function formatTime(ms) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(new Date(ms));
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${toBn(get('hour'))}:${toBn(get('minute'))} ${get('dayPeriod')}`;
}

function formatDuration(ms) {
  const total = Math.round(ms / 60000);
  return `${toBn(Math.floor(total / 60))} ঘণ্টা ${toBn(total % 60)} মিনিট`;
}

export default function SunInfo() {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    const update = () => {
      const { y, m, d } = dhakaYMD(new Date());
      const { sunrise, sunset } = getSunTimes(y, m, d);
      setInfo({
        sunrise: formatTime(sunrise),
        sunset: formatTime(sunset),
        daylight: formatDuration(sunset - sunrise),
      });
    };
    update();
    const id = setInterval(update, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  if (!info) return null;

  return (
    <div className="sun-info" aria-label={`${LOCATION.name}-এর সূর্যোদয় ও সূর্যাস্ত`}>
      <div className="sun-row">
        <span className="sun-key">সূর্যোদয়</span>
        <span>{info.sunrise}</span>
      </div>
      <div className="sun-row">
        <span className="sun-key">সূর্যাস্ত</span>
        <span>{info.sunset}</span>
      </div>
      <div className="sun-row">
        <span className="sun-key">দিনের দৈর্ঘ্য</span>
        <span>{info.daylight}</span>
      </div>
    </div>
  );
}