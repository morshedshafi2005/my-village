export const BN_MONTHS = [
  'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন',
  'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র',
];

// ছোট ঘরের জন্য সংক্ষেপ
export const BN_MONTHS_SHORT = [
  'বৈশা', 'জ্যৈ', 'আষা', 'শ্রা', 'ভাদ্র', 'আশ্বি',
  'কার্তি', 'অগ্র', 'পৌষ', 'মাঘ', 'ফাল্গু', 'চৈত্র',
];

export const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

// বাংলাদেশের সংশোধিত পঞ্জিকা: ১ বৈশাখ = ১৪ এপ্রিল
// ফল: { day: ১-৩১, month: ০-১১, year }
export function banglaDate(y, m, d) {
  const newYear = Date.UTC(y, 3, 14);
  const today = Date.UTC(y, m - 1, d);
  const year = today >= newYear ? y - 593 : y - 594;
  const start = today >= newYear ? newYear : Date.UTC(y - 1, 3, 14);
  let days = Math.round((today - start) / 86400000);

   // ২০১৯-এর সংশোধন: বৈশাখ-আশ্বিন ৩১ দিন, বাকিগুলো ৩০ দিন,
  // ফাল্গুন ২৯ দিন (গ্রেগরিয়ান লিপ ইয়ারে ৩০)
  const lengths = [
    31, 31, 31, 31, 31, 31, 30, 30, 30, 30,
    isLeap(year + 594) ? 30 : 29,
    30,
  ];

  let month = 0;
  while (days >= lengths[month]) {
    days -= lengths[month];
    month += 1;
  }
  return { day: days + 1, month, year };
}
export const SEASONS = ['গ্রীষ্ম', 'বর্ষা', 'শরৎ', 'হেমন্ত', 'শীত', 'বসন্ত'];

// monthIndex: ০ = বৈশাখ ... ১১ = চৈত্র
export const banglaSeason = (monthIndex) =>
  SEASONS[Math.floor(monthIndex / 2)];