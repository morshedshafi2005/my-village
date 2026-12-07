
'use client';

import { useEffect, useState } from 'react';
import { getSunTimes, dhakaYMD } from '@/lib/sun';
import { useSettings } from '@/lib/settings';
import { CITIES, DEFAULT_CITY } from '@/lib/cities';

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
  const settings = useSettings();

  const city =
    CITIES.find((c) => c.id === settings.city) ||
    CITIES.find((c) => c.id === DEFAULT_CITY);

  useEffect(() => {
    if (!city) return;

    const update = () => {
      const { y, m, d } = dhakaYMD(new Date());

      const { sunrise, sunset } = getSunTimes(
        y,
        m,
        d,
        city.lat,
        city.lng
      );

      setInfo({
        sunrise: formatTime(sunrise),
        sunset: formatTime(sunset),
        daylight: formatDuration(sunset - sunrise),
      });
    };

    update();

    const id = setInterval(update, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, [city?.id, city?.lat, city?.lng]);

  if (!info) return null;

  return (
    <div className="sun-info" aria-label={`${city?.name || 'শহর'}-এর সূর্যোদয় ও সূর্যাস্ত`}>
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
