'use client';

import './prayer.css';
import { useEffect, useState } from 'react';
import { usePrayer, PRAYERS, OFFSETS } from '@/lib/prayer';
import { getNow } from '@/lib/night';
import { useSettings } from '@/lib/settings';

const toBn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

function fmt(min) {
  const m = ((min % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  return `${toBn(h24 % 12 || 12)}:${toBn(mm)} ${h24 >= 12 ? 'PM' : 'AM'}`;
}

// ঢাকার সময় মিনিটে (সেকেন্ডসহ)
function dhakaMinutes(date) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const g = (t) => Number(p.find((x) => x.type === t).value);
  return g('hour') * 60 + g('minute') + g('second') / 60;
}

function countdown(min) {
  if (min <= 1) return 'এখনই';
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${toBn(m)} মিনিট`;
  return m === 0 ? `${toBn(h)} ঘণ্টা` : `${toBn(h)} ঘণ্টা ${toBn(m)} মিনিট`;
}

export default function PrayerPanel() {
  const prayer = usePrayer();
  const settings = useSettings();
  const [now, setNow] = useState(null);

  useEffect(() => {
    const update = () => setNow(getNow());
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);

  if (!settings.prayer || settings.focus || !now) return null;

  if (!prayer.times) {
    if (prayer.status !== 'error') return null;
    return (
      <section className="prayer" data-high={!settings.weather}>
        <span className="prayer-src">নামাজের সময় পাওয়া যায়নি</span>
      </section>
    );
  }

  const times = PRAYERS.map(([key, label]) => ({
    key,
    label,
    min: prayer.times[key] + (OFFSETS[key] || 0),
  }));

  const nowMin = dhakaMinutes(now);

  // পরের ওয়াক্ত (ইশার পর হলে আগামীকালের ফজর)
  let nextIdx = times.findIndex((t) => t.min > nowMin);
  let untilMin;
  if (nextIdx === -1) {
    nextIdx = 0;
    untilMin = times[0].min + 1440 - nowMin;
  } else {
    untilMin = times[nextIdx].min - nowMin;
  }

  // চলমান ওয়াক্ত (ফজরের আগে হলে আগের রাতের এশা)
  let curIdx = -1;
  times.forEach((t, i) => {
    if (t.min <= nowMin) curIdx = i;
  });
  if (curIdx === -1) curIdx = times.length - 1;

  const next = times[nextIdx];
  const cur = times[curIdx];
  const sinceMin = nowMin - cur.min;
  const fresh = sinceMin >= 0 && sinceMin < 10;

  const line = fresh
    ? `${cur.label}-এর ওয়াক্ত শুরু হয়েছে`
    : `${next.label} শুরু হতে ${countdown(Math.ceil(untilMin))} বাকি`;

  return (
    <section
      className="prayer"
      data-high={!settings.weather}
      aria-label="নামাজের সময়"
    >
           <span className="prayer-head">নামাজের সময়</span>
      <div className="prayer-next">
        <span className="prayer-next-name">{next.label}</span>
        <span>{fmt(next.min)}</span>
      </div>
      <span className="prayer-count">{line}</span>

      <ul className="prayer-list">
        {times.map((t, i) => (
          <li
            key={t.key}
            className="prayer-row"
            data-cur={i === curIdx}
            data-next={i === nextIdx}
          >
            <span>
              {i === curIdx && fresh && <i className="prayer-dot" />}
              {t.label}
            </span>
            <span>{fmt(t.min)}</span>
          </li>
        ))}
      </ul>

      <span className="prayer-src">করাচি পদ্ধতি · হানাফি আসর</span>
    </section>
  );
}