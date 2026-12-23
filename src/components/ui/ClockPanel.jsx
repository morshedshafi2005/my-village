'use client';

import { useEffect, useState } from 'react';
import { formatBangladeshTime } from '@/lib/time';
import DateLines from '@/components/ui/DateLines';
import SunInfo from '@/components/ui/SunInfo';
import { useSettings } from '@/lib/settings';
import { getNow } from '@/lib/night';
import { getSeason, SEASON_NAMES } from '@/lib/season';

export default function ClockPanel() {
  const [now, setNow] = useState(null);
  const s = useSettings();

  useEffect(() => {
    // getNow: ঠিকানায় ?t= বা ?d= থাকলে সেই সময়/তারিখ ধরে
    const update = () => setNow(getNow());
    update();
    const timerId = window.setInterval(update, 1000);
    return () => window.clearInterval(timerId);
  }, []);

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
        <strong className="clock-time">
          {now ? formatBangladeshTime(now) : '--:--'}
        </strong>
      )}
      {s.dates && <DateLines />}
      {s.sunInfo && <SunInfo />}
    </section>
  );
}