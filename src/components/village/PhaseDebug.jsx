'use client';

import { useEffect, useState } from 'react';
import { getPhase, TIMELINES } from '@/lib/phenology';

// শুধু পরীক্ষার জন্য: ঠিকানায় debug=1 থাকলে দেখা যাবে
export default function PhaseDebug() {
  const [lines, setLines] = useState(null);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('debug')) return;
    const update = () =>
      setLines(
        Object.keys(TIMELINES).map((name) => {
          const vals = Object.entries(getPhase(name))
            .map(([k, v]) => `${k} ${v.toFixed(2)}`)
            .join(' · ');
          return `${name}: ${vals}`;
        })
      );
    update();
    const id = setInterval(update, 5000);
    return () => clearInterval(id);
  }, []);

  if (!lines) return null;

  return (
    <pre
      style={{
        position: 'absolute',
        zIndex: 30,
        left: 12,
        bottom: 70,
        margin: 0,
        padding: '8px 10px',
        borderRadius: 8,
        background: '#000a',
        color: '#bfe8a0',
        fontSize: 12,
        lineHeight: 1.5,
        pointerEvents: 'none',
      }}
    >
      {lines.join('\n')}
    </pre>
  );
}