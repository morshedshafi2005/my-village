'use client';

import './notes.css';
import { useRef, useState } from 'react';
import {
  useNotes,
  updateNote,
  removeNote,
  raiseNote,
  addItem,
  toggleItem,
  editItem,
  removeItem,
  clearDone,
} from '@/lib/notes';
import { useSettings } from '@/lib/settings';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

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

/* ---------- টু-ডু তালিকার ভেতরের অংশ ---------- */

function TodoBody({ note }) {
  const [draft, setDraft] = useState('');
  const items = note.items || [];
  const doneCount = items.filter((i) => i.done).length;

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    addItem(note.id, text);
    setDraft('');
  };

  return (
    <div className="todo" onFocus={() => raiseNote(note.id)}>
      <input
        className="todo-title"
        value={note.title || ''}
        placeholder="তালিকার নাম"
        aria-label="তালিকার নাম"
        spellCheck={false}
        onChange={(e) => updateNote(note.id, { title: e.target.value })}
      />

      <ul className="todo-list">
        {items.map((it) => (
          <li key={it.id} className="todo-item" data-done={it.done}>
            <input
              type="checkbox"
              className="todo-check"
              checked={it.done}
              aria-label="সম্পন্ন"
              onChange={() => toggleItem(note.id, it.id)}
            />
            <input
              className="todo-text"
              value={it.text}
              aria-label="কাজ"
              spellCheck={false}
              onChange={(e) => editItem(note.id, it.id, e.target.value)}
            />
            <button
              type="button"
              className="todo-del"
              aria-label="কাজ মুছুন"
              onClick={() => removeItem(note.id, it.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      <input
        className="todo-add"
        value={draft}
        placeholder="+ নতুন কাজ লিখে Enter চাপুন"
        aria-label="নতুন কাজ"
        spellCheck={false}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          // বাংলা কিবোর্ডের লেখা চলাকালীন Enter-এ যোগ হবে না
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
      />

      <div className="todo-foot">
        <span>
          {bn(doneCount)}/{bn(items.length)} সম্পন্ন
        </span>
        {doneCount > 0 && (
          <button
            type="button"
            className="todo-clear"
            onClick={() => clearDone(note.id)}
          >
            সম্পন্ন মুছুন
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- একটি নোট (স্টিকি বা তালিকা) ---------- */

function Note({ note }) {
  const start = useRef(null);
  const [live, setLive] = useState(null); // টানার সময় সাময়িক অবস্থান
  const pos = live ?? note;
  const isTodo = note.type === 'todo';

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

  const hasContent = isTodo
    ? (note.items || []).length > 0 || (note.title || '').trim()
    : note.text.trim();

  const onRemove = () => {
    if (hasContent && !window.confirm('এটি মুছে ফেলবে?')) return;
    removeNote(note.id);
  };

  return (
    <article
      className="note"
      data-pinned={note.pinned}
      data-type={isTodo ? 'todo' : 'note'}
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
            aria-label="মুছুন"
            onPointerDown={stop}
            onClick={onRemove}
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      {isTodo ? (
        <TodoBody note={note} />
      ) : (
        <textarea
          className="note-text"
          value={note.text}
          placeholder="লিখুন…"
          aria-label="নোট"
          spellCheck={false}
          onFocus={() => raiseNote(note.id)}
          onChange={(e) => updateNote(note.id, { text: e.target.value })}
        />
      )}
    </article>
  );
}

export default function StickyNotes() {
  const notes = useNotes();
  const settings = useSettings();

  if (!settings.notes || settings.focus) return null;

  return (
    <div className="notes-layer">
      {notes.map((n) => (
        <Note key={n.id} note={n} />
      ))}
    </div>
  );
}