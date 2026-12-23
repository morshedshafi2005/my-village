'use client';

import './khejur.css';
import { useState } from 'react';
import { useNight } from '@/lib/useNight';
import { getNow } from '@/lib/night';
import { useSettings } from '@/lib/settings';

/* ---------- সময়সূচি (ঢাকার সময়) ---------- */
const TRIP_SECONDS = 600; // প্রতিবার ১০ মিনিটের জানালা

// গাছি ওপরে হাঁড়ি বাঁধে/খোলে ট্রিপের এই অংশে (khejur.css-এর ৩৭%-এর সাথে মিলিয়ে)
// ৬০০ সেকেন্ডের ৩৭% ≈ ২২২ সেকেন্ড = ৩ মিনিট ৪২ সেকেন্ড
const HANDOFF_SEC = 222;

// pm = বিকেলে হাঁড়ি বেঁধে আসে, am = ভোরে হাঁড়ি নামিয়ে আনে
const TRIPS = [
  { id: 'am', start: 6 * 3600, kind: 'am' }, // ভোর ৬:০০
  { id: 'pm', start: 16 * 3600, kind: 'pm' }, // বিকেল ৪:০০
];

function dhakaSeconds(date) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const g = (t) => Number(p.find((x) => x.type === t).value);
  return g('hour') * 3600 + g('minute') * 60 + g('second');
}

/* ---------- খেজুর গাছ ---------- */

// potMode: none = হাঁড়ি নেই, hung = ঝুলছে,
//          pm = বিকেলের ট্রিপে ৩৭%-এ ফুটে ওঠে, am = ভোরের ট্রিপে ৩৭%-এ মিলিয়ে যায়
function Tree({ potMode }) {
  return (
    <svg className="khejur-svg" viewBox="0 0 80 170">
      <ellipse cx="40" cy="167" rx="22" ry="3" fill="#1f2d1f" opacity="0.28" />

      {/* কাণ্ড */}
      <path
        d="M31 168 C33 130 34 80 35 44 L45 44 C46 80 47 130 49 168 Z"
        fill="#7b6548"
      />
      {/* পাতার গোড়ার রোম্বাস-দাগ */}
      <g stroke="#5a4631" strokeWidth="1.1" fill="none" strokeLinecap="round">
        {Array.from({ length: 11 }, (_, i) => {
          const y = 80 + i * 8;
          const half = 4 + i * 0.12;
          return <path key={i} d={`M${40 - half} ${y} l${half} 4 l${half} -4`} />;
        })}
      </g>

      {/* ছাঁটা জায়গা, যেখান থেকে রস বেরোয়, আর বাঁশের নল */}
      <path d="M36 56 L44 58 L43 74 L37 72 Z" fill="#d6c19a" />
      <path
        d="M38 73 L31 78"
        stroke="#9aa05a"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* রসের হাঁড়ি */}
      {potMode !== 'none' && (
       <g
  className={`khejur-pot khejur-pot-${potMode}`}
  transform="translate(29 78) scale(0.8) translate(-29 -78)"
>
          <path
            d="M33 66 L35 60"
            stroke="#7a6a45"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M29 75 Q26 70 33 64"
            fill="none"
            stroke="#7a6a45"
            strokeWidth="1"
          />
          <ellipse cx="29" cy="84" rx="7" ry="8" fill="#a45f3d" />
          <ellipse cx="29" cy="77.8" rx="4.2" ry="1.6" fill="#5e3220" />
        </g>
      )}

      {/* পাতার ঝোপ */}
      <g className="khejur-crown">
        <ellipse cx="40" cy="46" rx="7" ry="4" fill="#58783f" />
        <g fill="none" stroke="#4a6a38" strokeWidth="3" strokeLinecap="round">
          <path d="M40 44 Q22 18 4 40" />
          <path d="M40 44 Q26 8 12 14" />
          <path d="M40 44 Q36 14 30 4" />
          <path d="M40 44 Q46 12 52 3" />
          <path d="M40 44 Q56 8 68 14" />
          <path d="M40 44 Q58 18 76 40" />
          <path d="M40 44 Q18 36 6 58" />
          <path d="M40 44 Q62 36 74 58" />
        </g>
        <g fill="none" stroke="#6f9150" strokeWidth="1.1" strokeLinecap="round">
          <path d="M40 44 Q23 21 8 40" />
          <path d="M40 44 Q57 21 72 40" />
          <path d="M40 44 Q37 17 32 7" />
        </g>
      </g>
    </svg>
  );
}

/* ---------- গাছি ---------- */

function Gachi({ trip }) {
  return (
    <div className={`gachi gachi-${trip.kind}`}>
      <svg viewBox="0 0 16 30" className="gachi-svg">
        {/* গামছা-বাঁধা মাথা */}
        <circle cx="8" cy="4.5" r="3" fill="#a8795a" />
        <path d="M5 3.8 Q8 0 11 3.8 Z" fill="#ece6d2" />
        {/* হাত গাছের দিকে */}
        <path
          d="M5 9 L2.5 3 M11 9 L13.5 3"
          stroke="#a8795a"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* গেঞ্জি, কোমরের দড়ি, দায়ের খাপ, লুঙ্গি */}
        <rect x="5" y="7.5" width="6" height="8" rx="2" fill="#7a6a3a" />
        <rect x="4.6" y="14" width="6.8" height="1.4" fill="#8a6a3a" />
        <rect x="2.6" y="13" width="2" height="7" rx="0.8" fill="#6b4a2f" />
        <path d="M4.8 15.4 H11.2 L11.8 26 H4.2 Z" fill="#d8d2bd" />
        <path
          d="M6 26 V29.5 M10 26 V29.5"
          stroke="#a8795a"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      {/* কোমরে ঝোলানো হাঁড়ি (গাছির ডান পাশে, গাছ থেকে দূরে) */}
      <i className="gachi-pot" />
    </div>
  );
}

/* ---------- গাছ + গাছি, একই ঘড়িতে বাঁধা ---------- */

function Scope({ trip, hung, showGachi }) {
  // পেজ খোলার সময় ট্রিপ কতদূর এগিয়েছে; গাছি ও গাছের হাঁড়ি দুটিই এই একই মান ধরে চলে
  const [elapsed] = useState(() =>
    trip ? Math.max(0, dhakaSeconds(getNow()) - trip.start) : 0
  );
  const potMode = trip ? trip.kind : hung ? 'hung' : 'none';

  return (
    <div className="khejur-scope" style={{ '--delay': `-${elapsed}s` }}>
      <Tree potMode={potMode} />
      {showGachi && trip && <Gachi trip={trip} />}
    </div>
  );
}

export default function Khejur({ sap = true }) {
  const night = useNight();
  const { daily } = useSettings();

  if (!night) return null;

  const sec = night.hour * 3600;
  // রস সংগ্রহের ঘটনা শুধু শীতে (sap = true)
  const trip = sap
    ? TRIPS.find((t) => sec >= t.start && sec < t.start + TRIP_SECONDS)
    : undefined;
  // হাঁড়ি গাছে ঝোলে: বিকেল ৪:০৩:৪২ থেকে পরদিন ভোর ৬:০৩:৪২
  const hung =
    sap && (sec >= 16 * 3600 + HANDOFF_SEC || sec < 6 * 3600 + HANDOFF_SEC);

  return (
    <div className="khejur" aria-hidden="true">
      <Scope
        key={trip ? trip.id : 'idle'}
        trip={trip}
        hung={hung}
        showGachi={daily && sap}
      />
    </div>
  );
}