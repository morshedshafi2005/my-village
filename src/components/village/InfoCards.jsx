'use client';

import './infocards.css';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNight } from '@/lib/useNight';
import { useSettings } from '@/lib/settings';
import { useSeason } from '@/components/village/SeasonProps';
import { STALL_OPEN } from '@/components/village/Daily';

// খেজুর গাছে এখন কী হচ্ছে (hour = ঢাকার ঘণ্টা)
function khejurStatus(hour, sap, daily) {
  if (!sap) return 'এখন রস সংগ্রহের সময় নয়। শীতে (পৌষ–মাঘ) রস নামে।';
  if (daily && hour >= 16 && hour < 16 + 1 / 6) return 'গাছি এখন হাঁড়ি বাঁধছেন।';
  if (daily && hour >= 6 && hour < 6 + 1 / 6) return 'গাছি এখন হাঁড়ি নামাচ্ছেন।';
  if (hour >= 16 || hour < 6) return 'গাছে হাঁড়ি ঝুলছে, রস জমছে।';
  return 'আজ ভোরের রস নামানো হয়ে গেছে।';
}

export default function InfoCards() {
  const [open, setOpen] = useState(null); // null | 'khejur' | 'stall'
  const night = useNight();
  const season = useSeason();
  const { daily } = useSettings();

  // Esc চাপলে card বন্ধ
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!night || !season) return null;

  const hour = night.hour;
  const stallOpen = hour >= STALL_OPEN[0] && hour < STALL_OPEN[1];
  const toggle = (id) => setOpen((v) => (v === id ? null : id));

  const cards = {
    khejur: {
      title: 'খেজুর গাছ',
      status: khejurStatus(hour, season.key === 'shit', daily),
      rows: [
        ['হাঁড়ি বাঁধা', 'বিকেল ৪টা'],
        ['রস নামানো', 'ভোর ৬টা'],
        ['মৌসুম', 'পৌষ–মাঘ'],
      ],
    },
    stall: {
      title: 'চায়ের দোকান',
      status: stallOpen ? 'এখন খোলা।' : 'এখন বন্ধ।',
      rows: [
        ['খোলে', 'সকাল ৬:৩০'],
        ['বন্ধ হয়', 'রাত ৮:০০'],
        ['সবচেয়ে ভিড়', 'বিকেল ৪টা–৬টা'],
      ],
    },
  };
  const card = open ? cards[open] : null;

  return (
    <>
      {daily && (
        <button
          type="button"
          className="info-hit info-hit-stall"
          aria-label="চায়ের দোকানের তথ্য"
          onClick={() => toggle('stall')}
        />
      )}
      <button
        type="button"
        className="info-hit info-hit-khejur"
        aria-label="খেজুর গাছের তথ্য"
        onClick={() => toggle('khejur')}
      />

      {card &&
        createPortal(
          <div className="info-card" role="dialog" aria-label={card.title}>
            <button
              type="button"
              className="info-close"
              aria-label="বন্ধ করুন"
              onClick={() => setOpen(null)}
            >
              ×
            </button>
            <strong>{card.title}</strong>
            <p>{card.status}</p>
            <dl>
              {card.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>,
          document.body
        )}
    </>
  );
}