'use client';

import './night.css';
import { useNight } from '@/lib/useNight';

// রাতে পুরো দৃশ্য (মাঠ, ঘর, গাছ) নীলচে অন্ধকার করে
export default function NightShade() {
  const night = useNight();
  if (!night) return null;

  return (
    <div
      className="night-shade"
      style={{ opacity: night.dark }}
      aria-hidden="true"
    />
  );
}