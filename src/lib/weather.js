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

export async function fetchWeather() {
  const params = new URLSearchParams({
    latitude: String(LOCATION.lat),
    longitude: String(LOCATION.lng),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,cloud_cover,visibility',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'Asia/Dhaka',
    forecast_days: '3',
  });

  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error(`weather ${res.status}`);
  const j = await res.json();
  const c = j.current;

  return {
    temp: Math.round(c.temperature_2m),
    feels: Math.round(c.apparent_temperature),
    humidity: Math.round(c.relative_humidity_2m),
    condition: classify(c.weather_code, c.cloud_cover, c.visibility),
    days: j.daily.time.map((date, i) => ({
      date,
      max: Math.round(j.daily.temperature_2m_max[i]),
      min: Math.round(j.daily.temperature_2m_min[i]),
      rain: Math.round(j.daily.precipitation_probability_max[i] ?? 0),
    })),
  };
}