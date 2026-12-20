import { MOCK_TODAY } from '@/data';

/** The mock app's "now": end of the mock day, so all mock timestamps are in the past. */
const MOCK_NOW = new Date(`${MOCK_TODAY}T12:00:00Z`).getTime();

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

/**
 * "5m ago". Mock timestamps are measured from the mock "now". Things the
 * user created on this device have real timestamps, so they are measured
 * from the real clock.
 */
export function timeAgo(iso: string): string {
  const time = new Date(iso).getTime();
  const now = time > MOCK_NOW ? Date.now() : MOCK_NOW;
  const minutes = Math.max(0, Math.round((now - time) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-17" → "Dec 17" */
export function formatShortDate(iso: string): string {
  const [, month, day] = iso.slice(0, 10).split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

/** Signed money and percent change, e.g. "−$0.42 (−8.1%)". */
export function formatChange(delta: number, pct: number): string {
  if (delta === 0) return '$0.00 (0.0%)';
  const sign = delta > 0 ? '+' : '−';
  return `${sign}$${Math.abs(delta).toFixed(2)} (${sign}${Math.abs(pct).toFixed(1)}%)`;
}
