export const BANGLADESH_TIME_ZONE = 'Asia/Dhaka';

export function getBangladeshTimeParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: BANGLADESH_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).formatToParts(date);

  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

export function formatBangladeshTime(date = new Date()) {
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: BANGLADESH_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatBangladeshDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: BANGLADESH_TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
