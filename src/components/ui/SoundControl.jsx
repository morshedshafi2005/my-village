'use client';

import './sound.css';
import { useEffect } from 'react';
import { useSettings, setSetting } from '@/lib/settings';
import { useWeather } from '@/lib/useWeather';
import { configure, unlockAudio, audioRunning } from '@/lib/sound';

function SpeakerIcon({ on }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      {on ? (
        <path d="M16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" />
      ) : (
        <path d="M17 9l5 6M22 9l-5 6" />
      )}
    </svg>
  );
}

export default function SoundControl() {
  const s = useSettings();
  const { data } = useWeather();
  const weather = data && s.weather ? data.condition : 'clear';

  // সেটিং, আওয়াজ ও আবহাওয়া বদলালে শব্দের ব্যবস্থাকে জানায়
  useEffect(() => {
    configure({ enabled: s.sound, volume: s.volume, weather });
  }, [s.sound, s.volume, weather]);

  // প্রথম ক্লিক বা স্পর্শে শব্দ চালু করার অনুমতি পাওয়া যায়
  useEffect(() => {
    const events = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
    const remove = () =>
      events.forEach((e) => window.removeEventListener(e, go));
    function go() {
      unlockAudio();
      if (audioRunning()) remove();
    }
    events.forEach((e) => window.addEventListener(e, go));
    return remove;
  }, []);

  return (
    <button
      type="button"
      className="sound-btn"
      aria-label={s.sound ? 'শব্দ বন্ধ করুন' : 'শব্দ চালু করুন'}
      aria-pressed={s.sound}
      data-on={s.sound}
      onClick={() => setSetting('sound', !s.sound)}
    >
      <SpeakerIcon on={s.sound} />
    </button>
  );
}