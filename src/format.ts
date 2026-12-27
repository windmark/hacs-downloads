import { DAY_MS } from './insights';

/** Strips the shared version prefix (e.g. `v0.7.`) so narrow screens can show `.30`. */
export function shortVersionLabels(versions: readonly string[]) {
  if (versions.length < 2) return new Map(versions.map((version) => [version, version]));
  let prefix = versions[0];
  for (const version of versions) {
    while (!version.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  const cut = prefix.lastIndexOf('.');
  return new Map(versions.map((version) => [version, cut > 0 && version.length > cut + 1 ? version.slice(cut) : version]));
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('en').format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    hour: '2-digit',
    hour12: false,
    month: 'short',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function timeAgo(date: Date | null) {
  if (!date) return 'Waiting for GitHub';
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 10) return 'Just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat('en', {
    hour: '2-digit',
    hour12: false,
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function formatShortDate(value: string) {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));
}

export function formatAge(value: string) {
  const days = Math.floor((Date.now() - Date.parse(value)) / DAY_MS);
  if (Number.isNaN(days)) return '';
  if (days < 1) return 'today';
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.round(days / 30)}mo ago`;
  return `${(days / 365).toFixed(1)}y ago`;
}

export function formatSignedNumber(value: number) {
  if (value === 0) return '0';
  return `${value > 0 ? '+' : '−'}${formatNumber(Math.abs(value))}`;
}

export function formatGrowthPercentage(value: number | null) {
  if (value === null) return 'New baseline';
  if (value === 0) return '0%';
  const rounded = Math.abs(value) < 10 ? Math.abs(value).toFixed(1) : Math.round(Math.abs(value)).toString();
  return `${value > 0 ? '↑' : '↓'} ${rounded}%`;
}
