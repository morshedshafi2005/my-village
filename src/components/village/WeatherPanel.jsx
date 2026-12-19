'use client';

import './weather.css';
import { useWeather } from '@/lib/useWeather';
import { CONDITION_BN } from '@/lib/weather';
import { CITIES, DEFAULT_CITY } from '@/lib/cities';
import { useSettings } from '@/lib/settings';
import { useNight } from '@/lib/useNight';
const bnNumber = new Intl.NumberFormat('bn-BD');
const n = (v) => bnNumber.format(v);

function dayLabel(date, i) {
  if (i === 0) return 'আজ';
  return new Intl.DateTimeFormat('bn-BD', {
    weekday: 'short',
    timeZone: 'Asia/Dhaka',
  }).format(new Date(`${date}T12:00:00+06:00`));
}

export default function WeatherPanel() {
  const { data, status } = useWeather();
  const settings = useSettings();
  const night = useNight();
  const city = CITIES.find((item) => item.id === settings.city) ||
    CITIES.find((item) => item.id === DEFAULT_CITY);
  if (!settings.weather) return null;
  return (
    <>
      {/* আকাশের ওপর আবহাওয়ার ছায়া */}
           <div
        className="weather-tint"
        data-condition={data ? data.condition : 'clear'}
        style={{ opacity: night ? 1 - 0.75 * night.dark : 1 }}
        aria-hidden="true"
      />

            {data && !settings.focus && (
        <section className="weather-panel" aria-label="আবহাওয়া">
          <span className="weather-label">{city?.name || 'বাংলাদেশ'} · আবহাওয়া</span>
          <strong className="weather-temp">{n(data.temp)}°</strong>
          <span className="weather-cond">{CONDITION_BN[data.condition]}</span>
          <span className="weather-meta">
            অনুভূত {n(data.feels)}° · আর্দ্রতা {n(data.humidity)}%
          </span>

          <div className="weather-forecast">
            {data.days.map((d, i) => (
              <div className="weather-day" key={d.date}>
                <span>{dayLabel(d.date, i)}</span>
                <span>
                  {n(d.max)}° / {n(d.min)}°
                </span>
                <span>বৃষ্টি {n(d.rain)}%</span>
              </div>
            ))}
          </div>
                    <a
            className="weather-credit"
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
          >
            তথ্য: Open-Meteo.com
          </a>
        </section>
      )}

      {!data && status === 'error' && !settings.focus && (
        <section className="weather-panel" aria-label="আবহাওয়া">
          <span className="weather-meta">আবহাওয়া পাওয়া যায়নি</span>
        </section>
      )}
    </>
  );
}