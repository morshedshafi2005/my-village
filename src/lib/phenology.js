import { dhakaYMD } from '@/lib/sun';
import { getNow } from '@/lib/night';

/*
  গাছের বছরভিত্তিক বদল: কবে কতটা পাতা, ফুল, ফল।
  মান ০ থেকে ১: ০ = নেই, ১ = পুরো।
  [মাস, দিন, মান] - মাঝের দিনগুলোতে মান ধীরে বদলায়।
  তারিখ বদলাতে চাইলে শুধু এখানকার সংখ্যা বদলাও।
*/

const CUM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
export const doy = (m, d) => CUM[m - 1] + d; // বছরের কত নম্বর দিন

function curve(points) {
  const pts = points
    .map(([m, d, v]) => [doy(m, d), v])
    .sort((a, b) => a[0] - b[0]);
  const first = pts[0];
  const last = pts[pts.length - 1];
  // ৩১ ডিসেম্বর থেকে ১ জানুয়ারিতে মসৃণভাবে যাওয়ার জন্য
  const ext = [[last[0] - 365, last[1]], ...pts, [first[0] + 365, first[1]]];

  return (x) => {
    for (let i = 0; i < ext.length - 1; i++) {
      const [x0, v0] = ext[i];
      const [x1, v1] = ext[i + 1];
      if (x >= x0 && x <= x1) {
        const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
        return v0 + (v1 - v0) * t;
      }
    }
    return first[2 - 1];
  };
}

const flat = (v) => () => v;

export const TIMELINES = {
  shimul: {
    leaf: curve([
      [1, 15, 0.45],
      [2, 1, 0.3],
      [2, 8, 0],
      [4, 5, 0],
      [5, 15, 1],
      [11, 30, 1],
      [12, 15, 0.85],
    ]),
    flower: curve([
      [1, 25, 0],
      [2, 1, 0.3],
      [2, 7, 0.55],
      [2, 14, 1],
      [3, 10, 1],
      [4, 5, 0],
    ]),
    // পাতা ঝরা কতটা জোরে
    leafFall: curve([
      [12, 10, 0],
      [12, 20, 0.6],
      [2, 8, 0.6],
      [2, 12, 0],
    ]),
    // ফুল ঝরা কতটা জোরে
    petalFall: curve([
      [2, 1, 0],
      [2, 7, 0.4],
      [2, 14, 1],
      [3, 25, 1],
      [4, 5, 0],
    ]),
  },

  // আমের তারিখগুলো অনুমান
  mango: {
    leaf: flat(1),
    blossom: curve([
      [1, 20, 0],
      [2, 14, 1],
      [3, 25, 1],
      [4, 10, 0],
    ]),
    fruit: curve([
      [3, 20, 0],
      [4, 15, 0.3],
      [5, 31, 1],
      [7, 10, 0],
    ]),
    ripe: curve([
      [5, 10, 0],
      [6, 15, 1],
      [7, 10, 1],
      [7, 11, 0],
    ]),
  },
};

// আজকের (বা ?d= ও ?t= দেওয়া) সময়ে কোনো গাছের সব মান
export function getPhase(name, now = getNow()) {
  const { m, d } = dhakaYMD(now);
  const dayPart =
    (((now.getUTCHours() + 6) % 24) + now.getUTCMinutes() / 60) / 24;
  const x = doy(m, d) + dayPart;
  const out = {};
  for (const [key, fn] of Object.entries(TIMELINES[name])) out[key] = fn(x);
  return out;
}
// বোরো ধান: পানি → সবুজ চারা → পাকা → কাটা
const PADDY = {
  water: curve([[1, 15, 0], [1, 20, 1], [4, 26, 1], [4, 30, 0]]),
  green: curve([[1, 19, 0], [1, 31, 1], [4, 26, 1], [4, 30, 0]]),
  gold: curve([[4, 1, 0], [4, 25, 1], [5, 5, 1], [5, 25, 0]]),
};

// delay = এই জমিতে কাজ কত দিন পরে হয়
export function getPaddy(delay = 0, greenDelay = 0, now = getNow()) {
  const { m, d } = dhakaYMD(now);
  const x = doy(m, d) - delay;
  return {
    water: PADDY.water(x),
    green: PADDY.green(x - greenDelay),
    gold: PADDY.gold(x),
  };
}
// বসন্তের রং কতটা এসেছে: ০ = নেই, ১ = পুরো
const SPRING = curve([[2, 1, 0], [2, 14, 1], [4, 1, 1], [4, 14, 0]]);

export function getSpring(now = getNow()) {
  const { m, d } = dhakaYMD(now);
  return SPRING(doy(m, d));
}