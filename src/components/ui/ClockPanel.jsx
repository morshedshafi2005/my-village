'use client';

import './clockface.css';
import { useEffect, useState } from 'react';
import { formatBangladeshTime } from '@/lib/time';
import DateLines from '@/components/ui/DateLines';
import SunInfo from '@/components/ui/SunInfo';
import { useSettings } from '@/lib/settings';
import { getNow } from '@/lib/night';
import { getSeason, SEASON_NAMES } from '@/lib/season';

const STORE_KEY = 'village-clock-face';

// গোল ঘড়ি: ঢাকার সময় (UTC+6) ধরে কাঁটা ঘোরে
function AnalogClock({ now }) {
  const dhaka = new Date(now.getTime() + 6 * 3600000);
  const sec = dhaka.getUTCSeconds();
  const min = dhaka.getUTCMinutes() + sec / 60;
  const hour = (dhaka.getUTCHours() % 12) + min / 60;

  const hand = (angle, length, width, color) => (
    <line
      x1="50"
      y1="50"
      x2="50"
      y2={50 - length}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      transform={`rotate(${angle} 50 50)`}
    />
  );

  return (
    <svg className="analog-clock" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill="#1d2e2766" stroke="#fffde0" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="50"
          y1="7"
          x2="50"
          y2={i % 3 ? 11 : 15}
          stroke="#fffde0"
          strokeWidth={i % 3 ? 1.2 : 2.6}
          transform={`rotate(${i * 30} 50 50)`}
        />
      ))}
      {hand(hour * 30, 23, 4.5, '#fffde0')}
      {hand(min * 6, 34, 3, '#fffde0')}
      {hand(sec * 6, 38, 1.2, '#ff8a65')}
      <circle cx="50" cy="50" r="3" fill="#ff8a65" />
    </svg>
  );
}

export default function ClockPanel() {
  const [now, setNow] = useState(null);
  const [face, setFace] = useState('digital'); // 'digital' | 'analog'
  const s = useSettings();

  useEffect(() => {
    // getNow: ঠিকানায় ?t= বা ?d= থাকলে সেই সময়/তারিখ ধরে
    const update = () => setNow(getNow());
    update();
    const timerId = window.setInterval(update, 1000);
    return () => window.clearInterval(timerId);
  }, []);

  // আগের পছন্দ মনে রাখা
  useEffect(() => {
    try {
      if (localStorage.getItem(STORE_KEY) === 'analog') setFace('analog');
    } catch {}
  }, []);

  const choose = (value) => {
    setFace(value);
    try {
      localStorage.setItem(STORE_KEY, value);
    } catch {}
  };

  // তিনটিই বন্ধ বা ফোকাস মোডে পুরো প্যানেল লুকাবে
  if (s.focus || (!s.clock && !s.dates && !s.sunInfo)) return null;

  // আসল ঋতুর নাম (?s= বা ?d= দিলে সেটাও মানে)
  const season = now ? SEASON_NAMES[getSeason().key] : '';

  return (
    <section className="clock-panel" aria-label="Bangladesh local date and time">
      <span className="clock-label">
        BANGLADESH
        {season && (
          <>
            {' · '}
            <span className="clock-season">{season}</span>
          </>
        )}
      </span>
      {s.clock && (
        <div className="clock-row">
          <strong className="clock-time">
            {now ? formatBangladeshTime(now) : '--:--'}
          </strong>
          <div className="face-switch">
            <button
              type="button"
              aria-label="শুধু ডিজিটাল ঘড়ি"
              aria-pressed={face === 'digital'}
              onClick={() => choose('digital')}
            >
              12
            </button>
            <button
              type="button"
              aria-label="গোল ঘড়িও দেখান"
              aria-pressed={face === 'analog'}
              onClick={() => choose('analog')}
            >
              🕒
            </button>
          </div>
          {face === 'analog' && now && <AnalogClock now={now} />}
        </div>
      )}
      {s.dates && <DateLines />}
      {s.sunInfo && <SunInfo />}
    </section>
  );
}