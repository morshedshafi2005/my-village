'use client';

import { useSyncExternalStore } from 'react';
import { LOCATION } from '@/lib/sun';
import { CITIES, DEFAULT_CITY } from '@/lib/cities';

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
  sound: true,
  volume: 0.6,
  city: DEFAULT_CITY,
};

let current = DEFAULTS;
let loaded = false;
const listeners = new Set();

// বেছে নেওয়া শহরের স্থানাঙ্ক সূর্য, আবহাওয়া ও নামাজের হিসাবে বসানো
function applyCity() {
  const c =
    CITIES.find((x) => x.id === current.city) ||
    CITIES.find((x) => x.id === DEFAULT_CITY);
  Object.assign(LOCATION, { name: c.name, lat: c.lat, lng: c.lng });
}

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) current = { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    /* সেভ করা সেটিং না পড়া গেলে ডিফল্ট চলবে */
  }
  applyCity();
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
  if (key === 'city') applyCity();
  save();
}

export function resetSettings() {
  current = DEFAULTS;
  applyCity();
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