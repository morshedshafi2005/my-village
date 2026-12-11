'use client';

import './timer.css';
import { useEffect, useState } from 'react';
import {
  useTimer,
  startTimer,
  pauseTimer,
  resumeTimer,
  resetTimer,
  checkTimer,
  MAX_MINUTES,
} from '@/lib/timer';
import { useSettings } from '@/lib/settings';

const PRESETS = [5, 10, 25, 45, 60, 120];

const toBn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const toEn = (s) => s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));

function fmt(ms) {
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const p = (n) => String(n).padStart(2, '0');
  return toBn(`${h ? `${h}:` : ''}${p(m)}:${p(sec)}`);
}

// ২০০ মিনিট → "৩ ঘণ্টা ২০ মিনিট"
function durText(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${toBn(m)} মিনিট`;
  return m === 0 ? `${toBn(h)} ঘণ্টা` : `${toBn(h)} ঘণ্টা ${toBn(m)} মিনিট`;
}

function presetLabel(m) {
  return m >= 60 ? `${toBn(m / 60)} ঘণ্টা` : `${toBn(m)} মি`;
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2M9.5 3h5" />
    </svg>
  );
}

export default function TimerWidget() {
  const t = useTimer();
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState('');
  const [, setTick] = useState(0);

  // চলার সময় প্রতি আধা সেকেন্ডে হালনাগাদ ও শেষ হয়েছে কি না দেখা
  useEffect(() => {
    if (t.status !== 'running') return;
    const id = setInterval(() => {
      checkTimer();
      setTick((n) => n + 1);
    }, 500);
    return () => clearInterval(id);
  }, [t.status]);

  // সময় শেষ হলে কার্ড নিজে খুলবে
  useEffect(() => {
    if (t.status === 'done') setOpen(true);
  }, [t.status]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!settings.timer || settings.focus) return null;

  const remaining =
    t.status === 'running'
      ? Math.max(0, t.endAt - Date.now())
      : t.status === 'paused'
        ? t.remainingMs
        : 0;
  const progress = t.totalMs ? 1 - remaining / t.totalMs : 0;

  const label =
    t.status === 'idle'
      ? 'টাইমার'
      : t.status === 'done'
        ? 'সময় শেষ!'
        : fmt(remaining);

  // নিজে লেখা মিনিটের হিসাব
  const typed = custom.trim();
  const parsed = Math.round(Number(toEn(typed)));
  const valid =
    typed !== '' && Number.isFinite(parsed) && parsed >= 1 && parsed <= MAX_MINUTES;

  const startPreset = (m) => {
    startTimer(m);
    setOpen(false);
  };

  const startCustom = () => {
    if (!valid) return;
    startTimer(parsed);
    setCustom('');
    setOpen(false);
  };

  return (
    <div className="timer" data-status={t.status}>
      <button
        type="button"
        className="timer-pill"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <ClockIcon />
        <span>{label}</span>
      </button>

      {open && (
        <div className="timer-card" role="dialog" aria-label="টাইমার">
          {t.status === 'idle' && (
            <>
              <div className="timer-title">কত মিনিটের টাইমার?</div>
              <div className="timer-presets">
                {PRESETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="timer-chip"
                    onClick={() => startPreset(m)}
                  >
                    {presetLabel(m)}
                  </button>
                ))}
              </div>
              <div className="timer-custom">
                <input
                  className="timer-input"
                  inputMode="numeric"
                  placeholder={`মিনিট লিখুন (সর্বোচ্চ ${toBn(MAX_MINUTES)})`}
                  aria-label="মিনিট"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) startCustom();
                  }}
                />
                <button
                  type="button"
                  className="timer-go"
                  disabled={!valid}
                  onClick={startCustom}
                >
                  শুরু
                </button>
              </div>
              {typed !== '' &&
                (valid ? (
                  <div className="timer-hint">= {durText(parsed)}</div>
                ) : (
                  <div className="timer-hint timer-err">
                    ১ থেকে {toBn(MAX_MINUTES)} মিনিটের মধ্যে লিখুন
                  </div>
                ))}
            </>
          )}

          {(t.status === 'running' || t.status === 'paused') && (
            <>
              <div className="timer-big">{fmt(remaining)}</div>
              <div className="timer-bar">
                <i style={{ width: `${Math.min(100, progress * 100)}%` }} />
              </div>
              <div className="timer-actions">
                {t.status === 'running' ? (
                  <button type="button" className="timer-go" onClick={pauseTimer}>
                    থামান
                  </button>
                ) : (
                  <button type="button" className="timer-go" onClick={resumeTimer}>
                    চালু করুন
                  </button>
                )}
                <button type="button" className="timer-chip" onClick={resetTimer}>
                  বাতিল
                </button>
              </div>
            </>
          )}

          {t.status === 'done' && (
            <>
              <div className="timer-big timer-done">সময় শেষ!</div>
              <div className="timer-actions">
                <button
                  type="button"
                  className="timer-go"
                  onClick={() => {
                    resetTimer();
                    setOpen(false);
                  }}
                >
                  ঠিক আছে
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}