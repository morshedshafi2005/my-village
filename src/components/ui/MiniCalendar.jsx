'use client';

import './calendar.css';
import { useEffect, useState } from 'react';
import { dhakaYMD } from '@/lib/sun';
import { banglaDate, BN_MONTHS, BN_MONTHS_SHORT, bn } from '@/lib/bangla';
import { useSettings } from '@/lib/settings';

const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// সপ্তাহ শনিবার থেকে শুরু
const WEEKDAYS = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র'];

function monthCells(y, m) {
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 1) % 7;
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = Array(lead).fill(null);
  for (let d = 1; d <= count; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return { cells, count };
}

function banglaHeader(y, m, count) {
  const a = banglaDate(y, m, 1);
  const b = banglaDate(y, m, count);
  const months =
    a.month === b.month
      ? BN_MONTHS[a.month]
      : `${BN_MONTHS[a.month]} – ${BN_MONTHS[b.month]}`;
  const year = a.year === b.year ? bn(a.year) : `${bn(a.year)}–${bn(b.year)}`;
  return `${months} ${year}`;
}

export default function MiniCalendar() {
  const settings = useSettings();
  const [today, setToday] = useState(null);
  const [view, setView] = useState(null); // null মানে আজকের মাস

  useEffect(() => {
    const update = () => setToday(dhakaYMD(new Date()));
    update();
    const id = setInterval(update, 60000); // মধ্যরাতে আজকের তারিখ বদলায়
    return () => clearInterval(id);
  }, []);

  if (!settings.calendar || settings.focus || !today) return null;

  const shown = view ?? { y: today.y, m: today.m };
  const { cells, count } = monthCells(shown.y, shown.m);

  const step = (delta) => {
    const idx = shown.y * 12 + (shown.m - 1) + delta;
    setView({ y: Math.floor(idx / 12), m: (idx % 12) + 1 });
  };

  return (
    <section className="cal" aria-label="ক্যালেন্ডার">
      <header className="cal-head">
        <button
          type="button"
          className="cal-nav"
          aria-label="আগের মাস"
          onClick={() => step(-1)}
        >
          ‹
        </button>
        <div className="cal-title">
          <strong>
            {EN_MONTHS[shown.m - 1]} {shown.y}
          </strong>
          <span>{banglaHeader(shown.y, shown.m, count)}</span>
        </div>
        <button
          type="button"
          className="cal-nav"
          aria-label="পরের মাস"
          onClick={() => step(1)}
        >
          ›
        </button>
      </header>

      <div className="cal-grid cal-week">
        {WEEKDAYS.map((w, i) => (
          <span key={w} className="cal-wd" data-weekend={i === 0 || i === 6}>
            {w}
          </span>
        ))}
      </div>

      <div className="cal-grid">
        {cells.map((d, i) => {
          if (d === null) return <span key={i} className="cal-cell cal-empty" />;
          const bd = banglaDate(shown.y, shown.m, d);
          const isToday =
            today.y === shown.y && today.m === shown.m && today.d === d;
          return (
            <div
              key={i}
              className="cal-cell"
              data-today={isToday}
              data-weekend={i % 7 === 0 || i % 7 === 6}
              data-newmonth={bd.day === 1}
            >
              <span className="cal-en">{d}</span>
              <span className="cal-bn">
                {bd.day === 1 ? BN_MONTHS_SHORT[bd.month] : bn(bd.day)}
              </span>
            </div>
          );
        })}
      </div>

      {view && (
        <button type="button" className="cal-today" onClick={() => setView(null)}>
          আজকের মাসে ফিরুন
        </button>
      )}
    </section>
  );
}