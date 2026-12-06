'use client';

import { useSyncExternalStore } from 'react';

const KEY = 'my-village-settings-v1';

// নতুন কিছু যোগ করতে চাইলে এখানে এক লাইন বাড়াও
export const DEFAULTS = {
  clock: true,
  dates: true,
  sunInfo: true,
  weather: true,
  notes: true,
  focus: false,
  calendar: false,
  life: true,
  daily: true,
  prayer: true,
  timer: true,
};

let current = DEFAULTS;
let loaded = false;
const listeners = new Set();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) current = { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    /* সেভ করা সেটিং না পড়া গেলে ডিফল্ট চলবে */
  }
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* ব্রাউজার সেভ করতে না দিলেও অ্যাপ চলবে */
  }
  listeners.forEach((fn) => fn());
}

export function setSetting(key, value) {
  load();
  current = { ...current, [key]: value };
  save();
}

export function resetSettings() {
  current = DEFAULTS;
  save();
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function getSnapshot() {
  load();
  return current;
}

function getServerSnapshot() {
  return DEFAULTS;
}

export function useSettings() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}