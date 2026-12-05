'use client';

import './notes.css';
import { useRef, useState } from 'react';
import { useNotes, updateNote, removeNote, raiseNote } from '@/lib/notes';
import { useSettings } from '@/lib/settings';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function PinIcon({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 3h6l-1 6 3 3v2H7v-2l3-3-1-6z" />
      <path d="M12 14v7" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function Note({ note }) {
  const start = useRef(null);
  const [live, setLive] = useState(null); // টানার সময় সাময়িক অবস্থান
  const pos = live ?? note;

  const onDown = (e) => {
    if (note.pinned || e.button !== 0) return;
    const rect = e.currentTarget
      .closest('.notes-layer')
      .getBoundingClientRect();
    start.current = {
      px: e.clientX,
      py: e.clientY,
      x: note.x,
      y: note.y,
      w: rect.width,
      h: rect.height,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    raiseNote(note.id);
  };

  const onMove = (e) => {
    const s = start.current;
    if (!s) return;
    setLive({
      x: clamp(s.x + ((e.clientX - s.px) / s.w) * 100, 0, 90),
      y: clamp(s.y + ((e.clientY - s.py) / s.h) * 100, 0, 88),
    });
  };

  const onUp = () => {
    if (start.current && live) updateNote(note.id, live);
    start.current = null;
    setLive(null);
  };

  const stop = (e) => e.stopPropagation();

  const onRemove = () => {
    if (note.text.trim() && !window.confirm('নোটটি মুছে ফেলবে?')) return;
    removeNote(note.id);
  };

  return (
    <article
      className="note"
      data-pinned={note.pinned}
      style={{
        left: `${pos.x}%`,
        top: `${pos.y}%`,
        zIndex: note.pinned ? 1000 + (note.z || 0) : note.z || 1,
        background: note.color,
        '--tilt': `${note.tilt || 0}deg`,
      }}
    >
      <div
        className="note-bar"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <span className="note-grip" aria-hidden="true" />
        <div className="note-actions">
          <button
            type="button"
            className="note-btn"
            aria-label={note.pinned ? 'পিন খুলুন' : 'পিন করুন'}
            aria-pressed={note.pinned}
            onPointerDown={stop}
            onClick={() => updateNote(note.id, { pinned: !note.pinned })}
          >
            <PinIcon filled={note.pinned} />
          </button>
          <button
            type="button"
            className="note-btn"
            aria-label="নোট মুছুন"
            onPointerDown={stop}
            onClick={onRemove}
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      <textarea
        className="note-text"
        value={note.text}
        placeholder="লিখুন…"
        aria-label="নোট"
        spellCheck={false}
        onFocus={() => raiseNote(note.id)}
        onChange={(e) => updateNote(note.id, { text: e.target.value })}
      />
    </article>
  );
}

export default function StickyNotes() {
  const notes = useNotes();
  const settings = useSettings();

  if (!settings.notes) return null;

  return (
    <div className="notes-layer">
      {notes.map((n) => (
        <Note key={n.id} note={n} />
      ))}
    </div>
  );
}