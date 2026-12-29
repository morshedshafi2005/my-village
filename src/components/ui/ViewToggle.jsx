'use client';

import './viewtoggle.css';
import { useState } from 'react';
import { setPreview } from '@/lib/night';

const OPTIONS = [
  [null, 'এখন'],
  ['day', 'দিন'],
  ['night', 'রাত'],
];

export default function ViewToggle() {
  const [mode, setMode] = useState(null);

  const choose = (value) => {
    setMode(value);
    setPreview(value);
  };

  return (
    <div className="view-toggle">
      <div className="view-buttons">
        {OPTIONS.map(([value, label]) => (
          <button
            key={label}
            type="button"
            aria-pressed={mode === value}
            onClick={() => choose(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {mode && <span>{mode === 'day' ? 'দিনের' : 'রাতের'} দৃশ্য দেখছেন</span>}
    </div>
  );
}