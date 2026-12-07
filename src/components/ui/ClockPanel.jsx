'use client';

import { useEffect, useState } from 'react';
import { formatBangladeshTime } from '@/lib/time';
import DateLines from '@/components/ui/DateLines';
import SunInfo from '@/components/ui/SunInfo';
import { useSettings } from '@/lib/settings';
import { dhakaYMD } from '@/lib/sun';
import { banglaDate, banglaSeason } from '@/lib/bangla';

export default function ClockPanel() {
  const [now, setNow] = useState(null);
  const s = useSettings();

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timerId = window.setInterval(update, 1000);
    return () => window.clearInterval(timerId);
  }, []);

  // তিনটিই বন্ধ বা ফোকাস মোডে পুরো প্যানেল লুকাবে
  if (s.focus || (!s.clock && !s.dates && !s.sunInfo)) return null;

  let season = '';
  if (now) {
    const { y, m, d } = dhakaYMD(now);
    season = banglaSeason(banglaDate(y, m, d).month);
  }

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