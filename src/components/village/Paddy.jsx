'use client';

import './paddy.css';
import { useEffect, useState } from 'react';
import { getPaddy } from '@/lib/phenology';

// [ধরন, left%, top%, width%, height%, স্তর]
// ধরন: gold (পাকা), ripe (প্রায় পাকা), stubble (কাটা জমি)
// স্তর: far, mid, near
const patches = [
  // দূরের স্তর
  ['gold', 2, 6, 20, 9, 'far'],
  ['stubble', 24, 5, 16, 11, 'far'],
  ['ripe', 42, 7, 18, 9, 'far'],
  ['stubble', 62, 5, 14, 10, 'far'],
  ['gold', 78, 6, 20, 9, 'far'],
  // মাঝের স্তর
  ['gold', 0, 19, 24, 16, 'mid'],
  ['stubble', 27, 20, 20, 15, 'mid'],
  ['ripe', 50, 19, 17, 16, 'mid'],
  // সামনের স্তর (রাস্তার নিচে)
  ['gold', 2, 70, 22, 26, 'near'],
  ['stubble', 27, 68, 24, 28, 'near'],
  ['ripe', 54, 72, 18, 24, 'near'],
  ['stubble', 75, 70, 22, 26, 'near'],
];

// [left%, গোড়ার top%, scale]
const stacks = [
  [22.5, 17, 0.6],   // দূরে, জমির আইলে
  [31.5, 39, 0.9],   // মাঝে, বাঁশঝাড়ের পাশে
  [72.5, 95, 1.5],   // সামনে, দুই জমির মাঝখানে
];

export default function PaddyDetails() {
  const [stages, setStages] = useState(null);

  useEffect(() => {
    const update = () =>
      setStages(
        patches.map(([type], i) =>
          // কাটা জমিতে চারা ঘন হতে আরও ৩০ দিন লাগে
          getPaddy((i * 5) % 13, type === 'stubble' ? 30 : 0)
        )
      );
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      {patches.map(([type, l, t, w, h, depth], i) => (
        <div
          key={`p${i}`}
          className={`paddy-patch paddy-${type} depth-${depth}`}
          style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }}
        >
          <span className="boro boro-water" style={{ opacity: stages?.[i].water ?? 0 }} />
          <span
                       className={`boro boro-green on-${type}`}
            style={{ opacity: stages?.[i].green ?? 0 }}
          />
          <span className="boro boro-gold" style={{ opacity: stages?.[i].gold ?? 0 }} />
        </div>
      ))}
      {stacks.map(([l, t, s], i) => (
        <div
          key={`s${i}`}
          className="haystack"
          style={{ left: `${l}%`, top: `${t}%`, '--s': s }}
        >
          <span className="haystack-body" />
        </div>
      ))}
    </>
  );
}