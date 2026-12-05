'use client';

import { useEffect, useState } from 'react';
import './datelines.css';

const TZ = 'Asia/Dhaka';

// বাংলাদেশে চাঁদ দেখার ভিত্তিতে হিজরি তারিখ প্রায়ই সৌদির চেয়ে ১ দিন পরে হয়।
// ইসলামিক ফাউন্ডেশনের তারিখের সাথে না মিললে এই সংখ্যা বদলাও (-1, 0 বা +1)।
const HIJRI_OFFSET_DAYS = -1;

const BN_MONTHS = [
  'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন',
  'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র',
];

const toBn = (n) =>
  String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

// ঢাকার বর্তমান তারিখ (year, month 1-12, day)
function dhakaParts(date) {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (t) => Number(p.find((x) => x.type === t).value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

// বাংলাদেশের সংশোধিত পঞ্জিকা: ১ বৈশাখ = ১৪ এপ্রিল
function banglaDate({ y, m, d }) {
  const newYear = Date.UTC(y, 3, 14);
  const today = Date.UTC(y, m - 1, d);
  const banglaYear = today >= newYear ? y - 593 : y - 594;
  const start = today >= newYear ? newYear : Date.UTC(y - 1, 3, 14);
  let days = Math.round((today - start) / 86400000); // ০ থেকে শুরু

  // ফাল্গুন লিপ ইয়ারে ৩১ দিন (গ্রেগরিয়ান ফেব্রুয়ারি ২৯ পড়লে)
  const gYearOfFalgun = banglaYear + 594;
  const lengths = [31, 31, 31, 31, 31, 30, 30, 30, 30, 30, isLeap(gYearOfFalgun) ? 31 : 30, 30];

  let month = 0;
  while (days >= lengths[month]) {
    days -= lengths[month];
    month += 1;
  }
  return `${toBn(days + 1)} ${BN_MONTHS[month]} ${toBn(banglaYear)}`;
}

function hijriDate(date) {
  const shifted = new Date(date.getTime() + HIJRI_OFFSET_DAYS * 86400000);
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    timeZone: TZ,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).formatToParts(shifted);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return `${get('day')} ${get('month')} ${get('year')} AH`;
}

function englishDate(date) {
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
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  if (!now) return null;

  return (
    <div className="date-lines">
      <div className="date-line date-bn">{banglaDate(dhakaParts(now))}</div>
            <div className="date-line date-ar">{hijriDate(now)}</div>
      <div className="date-line date-en">{englishDate(now)}</div>
    </div>
  );
}