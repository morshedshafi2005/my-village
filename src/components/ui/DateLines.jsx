'use client';

import { useEffect, useState } from 'react';
import './datelines.css';
import { dhakaYMD } from '@/lib/sun';
import { banglaDate, BN_MONTHS, bn } from '@/lib/bangla';
import { getNow } from '@/lib/night';

const TZ = 'Asia/Dhaka';

// বাংলাদেশে চাঁদ দেখার ভিত্তিতে হিজরি তারিখ প্রায়ই সৌদির চেয়ে ১ দিন পরে হয়।
// ইসলামিক ফাউন্ডেশনের তারিখের সাথে না মিললে এই সংখ্যা বদলাও (-1, 0 বা +1)।
const HIJRI_OFFSET_DAYS = -1;

function banglaText(date) {
  const { y, m, d } = dhakaYMD(date);
  const b = banglaDate(y, m, d);
  return `${bn(b.day)} ${BN_MONTHS[b.month]} ${bn(b.year)}`;
}

// কিছু ফোনের browser হিজরি মাসের নাম দিতে পারে না, তাই নাম নিজেরা রাখছি
const HIJRI_MONTHS = [
  'Muharram', 'Safar', 'Rabiʻ I', 'Rabiʻ II', 'Jumada I', 'Jumada II',
  'Rajab', 'Shaʻban', 'Ramadan', 'Shawwal', 'Dhuʻl-Qiʻdah', 'Dhuʻl-Hijjah',
];

function hijriText(date) {
  const shifted = new Date(date.getTime() + HIJRI_OFFSET_DAYS * 86400000);
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    timeZone: TZ,
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(shifted);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const month = HIJRI_MONTHS[Number(get('month')) - 1];
  return `${get('day')} ${month} ${get('year')} AH`;
}

function englishText(date) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default function DateLines() {
  const [now, setNow] = useState(null);

    useEffect(() => {
    setNow(getNow());
    const id = setInterval(() => setNow(getNow()), 60000);
    return () => clearInterval(id);
  }, []);

  if (!now) return null;

  return (
    <div className="date-lines">
      <div className="date-line date-bn">{banglaText(now)}</div>
      <div className="date-line date-ar">{hijriText(now)}</div>
      <div className="date-line date-en">{englishText(now)}</div>
    </div>
  );
}