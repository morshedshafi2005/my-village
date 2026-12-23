import { dhakaYMD } from '@/lib/sun';
import { banglaDate } from '@/lib/bangla';
import { getNow } from '@/lib/night';

// ক্রম বাংলা মাসের সাথে মেলে: প্রতি দুই মাসে এক ঋতু
export const SEASON_KEYS = ['grishmo', 'borsha', 'shorot', 'hemonto', 'shit', 'boshonto'];

export const SEASON_NAMES = {
  grishmo: 'গ্রীষ্ম',
  borsha: 'বর্ষা',
  shorot: 'শরৎ',
  hemonto: 'হেমন্ত',
  shit: 'শীত',
  boshonto: 'বসন্ত',
};

// যেসব ঋতুর আলাদা চেহারা বানানো হয়েছে। নতুন ঋতু বানালে এখানে নাম যোগ করো।
export const BUILT = ['hemonto', 'shit', 'boshonto'];

// বানানো না হলে কোন ঋতুর চেহারা দেখাবে
const FALLBACK = {
  grishmo: 'shit',
  borsha: 'hemonto',
  shorot: 'hemonto',
  boshonto: 'shit',
};

export function seasonOf(date) {
  const { y, m, d } = dhakaYMD(date);
  const month = banglaDate(y, m, d).month; // ০ = বৈশাখ ... ১১ = চৈত্র
  return SEASON_KEYS[Math.floor(month / 2)];
}

// key = আসল ঋতু, look = যে ঋতুর চেহারা দেখানো হবে
// টেস্টের জন্য: ?s=borsha বা ?d=2027-02-20
export function getSeason() {
  let key = seasonOf(getNow());
  if (typeof window !== 'undefined') {
    const s = new URLSearchParams(window.location.search).get('s');
    if (s && SEASON_KEYS.includes(s)) key = s;
  }
  const look = BUILT.includes(key) ? key : FALLBACK[key];
  return { key, look };
}