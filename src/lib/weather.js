import { LOCATION } from '@/lib/sun';

export const CONDITION_BN = {
  clear: 'পরিষ্কার আকাশ',
  partly: 'আংশিক মেঘলা',
  overcast: 'মেঘলা আকাশ',
  fog: 'কুয়াশাচ্ছন্ন',
  rain: 'বৃষ্টি',
  storm: 'বজ্রসহ বৃষ্টি',
};

// সূর্য কতটা দেখা যাবে (০ = লুকানো, ১ = পুরো)
export const SUN_VISIBILITY = {
  clear: 1,
  partly: 0.7,
  overcast: 0,
  fog: 0,
  rain: 0,
  storm: 0,
};

// তাপমাত্রা ইত্যাদি এই মডেলগুলোর গড় থেকে আসে (একটি মডেল একা অনেক গরম বা ঠান্ডা ধরতে পারে)
// মডেল বদলাতে চাইলে এখানে নাম বদলাও
const MODELS = ['icon_seamless', 'ecmwf_ifs025', 'gfs_seamless'];

// WMO weather code + মেঘের শতাংশ + দৃশ্যমানতা (মিটার) থেকে অবস্থা
export function classify(code, cloud, visibility) {
  if ([95, 96, 99].includes(code)) return 'storm';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code === 45 || code === 48 || (visibility != null && visibility < 2000)) {
    return 'fog';
  }
  if (code === 3 || cloud >= 85) return 'overcast';
  if (code === 2 || cloud >= 40) return 'partly';
  return 'clear';
}

async function getJson(params) {
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error(`weather ${res.status}`);
  return res.json();
}

// সংখ্যাগুলোর গড়; একটাও না থাকলে null
const avg = (list) => {
  const v = list.filter((x) => typeof x === 'number' && Number.isFinite(x));
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};

// একাধিক মডেল চাইলে ক্ষেত্রের নামের শেষে মডেলের নাম জোড়া হয় (যেমন temperature_2m_icon_seamless)
// নামের শুরু মিলিয়ে সব মডেলের মান তুলে আনে
const valuesOf = (obj, prefix) =>
  Object.keys(obj || {})
    .filter((k) => k === prefix || k.startsWith(`${prefix}_`))
    .map((k) => obj[k]);

export async function fetchWeather(city = LOCATION) {
  const latitude = Number.isFinite(Number(city?.lat)) ? Number(city.lat) : LOCATION.lat;
  const longitude = Number.isFinite(Number(city?.lng)) ? Number(city.lng) : LOCATION.lng;

  const base = {
    latitude: String(latitude),
    longitude: String(longitude),
    timezone: 'Asia/Dhaka',
    forecast_days: '3',
  };

  // ১) ডিফল্ট উৎস: আকাশের অবস্থা ও বৃষ্টির সম্ভাবনা
  const mainParams = new URLSearchParams({
    ...base,
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,cloud_cover,visibility',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
  });

  // ২) একাধিক মডেল: তাপমাত্রা ও আর্দ্রতার গড়ের জন্য
  const multiParams = new URLSearchParams({
    ...base,
    models: MODELS.join(','),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m',
    daily: 'temperature_2m_max,temperature_2m_min',
  });

  const [j, multi] = await Promise.all([
    getJson(mainParams),
    getJson(multiParams).catch(() => null), // ব্যর্থ হলে ডিফল্ট সংখ্যায় ফিরবে
  ]);

  const c = j.current;
  const mc = multi ? multi.current : null;
  const md = multi ? multi.daily : null;

  const temp = avg(valuesOf(mc, 'temperature_2m')) ?? c.temperature_2m;
  const feels = avg(valuesOf(mc, 'apparent_temperature')) ?? c.apparent_temperature;
  const humidity = avg(valuesOf(mc, 'relative_humidity_2m')) ?? c.relative_humidity_2m;

  const maxLists = valuesOf(md, 'temperature_2m_max');
  const minLists = valuesOf(md, 'temperature_2m_min');

  return {
    temp: Math.round(temp),
    feels: Math.round(feels),
    humidity: Math.round(humidity),
    condition: classify(c.weather_code, c.cloud_cover, c.visibility),
    days: j.daily.time.map((date, i) => ({
      date,
      max: Math.round(
        avg(maxLists.map((l) => l && l[i])) ?? j.daily.temperature_2m_max[i]
      ),
      min: Math.round(
        avg(minLists.map((l) => l && l[i])) ?? j.daily.temperature_2m_min[i]
      ),
      rain: Math.round(j.daily.precipitation_probability_max[i] ?? 0),
    })),
  };
}