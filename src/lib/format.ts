import { MOCK_TODAY } from '@/data';

/** The mock app's "now": end of the mock day, so all mock timestamps are in the past. */
const MOCK_NOW = new Date(`${MOCK_TODAY}T12:00:00Z`).getTime();

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function timeAgo(iso: string): string {
  const minutes = Math.max(0, Math.round((MOCK_NOW - new Date(iso).getTime()) / 60000));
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
