'use client';

import { useSyncExternalStore } from 'react';

const KEY = 'my-village-notes-v1';
export const MAX_NOTES = 12;
export const MAX_ITEMS = 20;
const COLORS = ['#f4e6a1', '#cfe3c0', '#f3cdb6', '#c9dce8'];
const EMPTY = [];

let notes = EMPTY;
let loaded = false;
const listeners = new Set();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) notes = parsed;
  } catch {
    /* সেভ করা নোট পড়া না গেলে খালি থেকে শুরু */
  }
}

function commit(next) {
  notes = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(notes));
  } catch {
    /* ব্রাউজার সেভ করতে না দিলেও অ্যাপ চলবে */
  }
  listeners.forEach((fn) => fn());
}

const topZ = () => notes.reduce((m, n) => Math.max(m, n.z || 0), 0);
const uid = (p) =>
  `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

// type: 'note' (স্টিকি নোট) বা 'todo' (তালিকা)
// x, y: পর্দার শতাংশ, তাই পর্দার মাপ বদলালেও নোট আনুপাতিক থাকে
export function addNote(type = 'note') {
  load();
  if (notes.length >= MAX_NOTES) return false;
  const n = notes.length;
  commit([
    ...notes,
    {
      id: uid('n'),
      type,
      text: '',
      title: '',
      items: [],
      x: 28 + (n % 6) * 5,
      y: 24 + (n % 6) * 6,
      z: topZ() + 1,
      pinned: false,
      color: COLORS[n % COLORS.length],
      tilt: Math.round((Math.random() * 4 - 2) * 10) / 10,
    },
  ]);
  return true;
}

export function updateNote(id, patch) {
  load();
  commit(notes.map((n) => (n.id === id ? { ...n, ...patch } : n)));
}

export function removeNote(id) {
  load();
  commit(notes.filter((n) => n.id !== id));
}

// নোটে ক্লিক করলে সেটা অন্য নোটের ওপরে আসে
export function raiseNote(id) {
  load();
  const cur = notes.find((n) => n.id === id);
  const top = topZ();
  if (!cur || cur.z === top) return;
  updateNote(id, { z: top + 1 });
}

/* ---------- টু-ডু তালিকার কাজ ---------- */

function mapItems(id, fn) {
  load();
  commit(
    notes.map((n) => (n.id === id ? { ...n, items: fn(n.items || []) } : n))
  );
}

export function addItem(id, text) {
  mapItems(id, (items) =>
    items.length >= MAX_ITEMS
      ? items
      : [...items, { id: uid('i'), text, done: false }]
  );
}

export function toggleItem(id, itemId) {
  mapItems(id, (items) =>
    items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i))
  );
}

export function editItem(id, itemId, text) {
  mapItems(id, (items) =>
    items.map((i) => (i.id === itemId ? { ...i, text } : i))
  );
}

export function removeItem(id, itemId) {
  mapItems(id, (items) => items.filter((i) => i.id !== itemId));
}

export function clearDone(id) {
  mapItems(id, (items) => items.filter((i) => !i.done));
}

/* ---------- ভাগ করা ভান্ডার ---------- */

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function getSnapshot() {
  load();
  return notes;
}

function getServerSnapshot() {
  return EMPTY;
}

export function useNotes() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}