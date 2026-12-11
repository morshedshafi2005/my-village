'use client';

import './settings.css';
import { useEffect, useRef, useState } from 'react';
import { useSettings, setSetting, resetSettings } from '@/lib/settings';
import { useNotes, addNote, MAX_NOTES } from '@/lib/notes';
import { CITIES, DEFAULT_CITY } from '@/lib/cities';

const ITEMS = [
  ['clock', 'ঘড়ি'],
  ['dates', 'তারিখ (বাংলা, হিজরি, ইংরেজি)'],
  ['sunInfo', 'সূর্যোদয় ও সূর্যাস্ত'],
  ['weather', 'আবহাওয়া'],
  ['prayer', 'নামাজের সময়'],
  ['timer', 'টাইমার'],
  ['notes', 'নোটস'],
  ['calendar', 'মিনি ক্যালেন্ডার'],
  ['life', 'পাখি, ধোঁয়া ও শিশির'],
  ['daily', 'সাইকেল, গরু ও চায়ের দোকান'],
  ['sound', 'শব্দ'],
];

export default function SettingsPanel() {
  const settings = useSettings();
  const notes = useNotes();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // বাইরে ক্লিক বা Escape চাপলে কার্ড বন্ধ হবে
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onAddNote = () => {
    setSetting('notes', true); // নোটস লুকানো থাকলে আগে চালু করো
    addNote();
  };

  const onAddTodo = () => {
    setSetting('notes', true);
    addNote('todo');
  };

  // শহর বদলালে পাতা একবার রিলোড হয়, যাতে সূর্য, আবহাওয়া ও নামাজ নতুন শহরের জন্য আসে
  const onCity = (e) => {
    setSetting('city', e.target.value);
    window.location.reload();
  };

  const onReset = () => {
    const wasOtherCity = settings.city !== DEFAULT_CITY;
    resetSettings();
    if (wasOtherCity) window.location.reload();
  };

  return (
    <div className="settings" ref={ref}>
      {open && (
        <div className="settings-card" role="dialog" aria-label="সেটিংস">
          <div className="settings-title">দেখানোর বিষয়</div>

          {ITEMS.map(([key, label]) => (
            <label className="settings-row" key={key}>
              <span>{label}</span>
              <input
                type="checkbox"
                className="settings-switch"
                checked={settings[key]}
                onChange={(e) => setSetting(key, e.target.checked)}
              />
            </label>
          ))}

          <label className="settings-row settings-volume">
            <span>আওয়াজ</span>
            <input
              type="range"
              className="settings-range"
              min="0"
              max="100"
              step="5"
              value={Math.round(settings.volume * 100)}
              onChange={(e) =>
                setSetting('volume', Number(e.target.value) / 100)
              }
            />
          </label>

          <label className="settings-row settings-focus">
            <span>ফোকাস মোড (শুধু দৃশ্য)</span>
            <input
              type="checkbox"
              className="settings-switch"
              checked={settings.focus}
              onChange={(e) => setSetting('focus', e.target.checked)}
            />
          </label>

          <label className="settings-row settings-city">
            <span>এলাকা</span>
            <select
              className="settings-select"
              value={settings.city}
              onChange={onCity}
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="settings-add"
            disabled={notes.length >= MAX_NOTES}
            onClick={onAddNote}
          >
            {notes.length >= MAX_NOTES
              ? `সর্বোচ্চ ${MAX_NOTES}টি নোট`
              : '+ নতুন স্টিকি নোট'}
          </button>

          <button
            type="button"
            className="settings-add"
            disabled={notes.length >= MAX_NOTES}
            onClick={onAddTodo}
          >
            + নতুন টু-ডু তালিকা
          </button>

          <button type="button" className="settings-reset" onClick={onReset}>
            সব চালু করো
          </button>
        </div>
      )}

      <button
        type="button"
        className="settings-btn"
        aria-label="সেটিংস"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12M20 17h0" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="10" cy="12" r="2" />
          <circle cx="18" cy="17" r="2" />
        </svg>
      </button>
    </div>
  );
}