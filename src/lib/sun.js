const RAD = Math.PI / 180;

// সূর্যোদয়-সূর্যাস্ত কোন শহরের ধরা হবে (এখানে বদলাও)
export const LOCATION = { name: 'যশোর', lat: 23.1664, lng: 89.2081 };

// ঢাকার সময়ে আজকের তারিখ
export function dhakaYMD(date) {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (t) => Number(p.find((x) => x.type === t).value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

// সূর্যোদয় ও সূর্যাস্ত (milliseconds, UTC) — সাধারণ জ্যোতির্বিজ্ঞান সূত্রে
export function getSunTimes(y, m, d, lat = LOCATION.lat, lng = LOCATION.lng) {
    const jd = Date.UTC(y, m - 1, d) / 86400000 + 2440587.5;
  const n = Math.ceil(jd - 2451545.0 + 0.0008);
  const jStar = n - lng / 360;

  const M = (357.5291 + 0.98560028 * jStar) % 360;
  const Mr = M * RAD;
  const C =
    1.9148 * Math.sin(Mr) +
    0.02 * Math.sin(2 * Mr) +
    0.0003 * Math.sin(3 * Mr);
  const lambda = ((M + C + 180 + 102.9372) % 360) * RAD;

  const jTransit =
    2451545.0 + jStar + 0.0053 * Math.sin(Mr) - 0.0069 * Math.sin(2 * lambda);

  const sinDec = Math.sin(lambda) * Math.sin(23.4397 * RAD);
  const dec = Math.asin(sinDec);
  const latR = lat * RAD;
  const cosH =
    (Math.sin(-0.833 * RAD) - Math.sin(latR) * sinDec) /
    (Math.cos(latR) * Math.cos(dec));
  const H = Math.acos(Math.min(1, Math.max(-1, cosH))) / RAD;

  const toMs = (jd) => (jd - 2440587.5) * 86400000;
  return {
    sunrise: toMs(jTransit - H / 360),
    sunset: toMs(jTransit + H / 360),
  };
}