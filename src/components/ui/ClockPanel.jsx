'use client';

import { useEffect, useState } from 'react';
import { formatBangladeshTime } from '@/lib/time';
import DateLines from '@/components/ui/DateLines';
import SunInfo from '@/components/ui/SunInfo';
import { useSettings } from '@/lib/settings';

export default function ClockPanel() {
  const [now, setNow] = useState(null);
  const s = useSettings();

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timerId = window.setInterval(update, 1000);
    return () => window.clearInterval(timerId);
  }, []);

  // তিনটিই বন্ধ থাকলে পুরো প্যানেল লুকাবে
  if (s.focus || (!s.clock && !s.dates && !s.sunInfo)) return null;

  return (
    <section className="clock-panel" aria-label="Bangladesh local date and time">
      <span className="clock-label">BANGLADESH · WINTER</span>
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