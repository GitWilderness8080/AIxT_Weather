export function formatTemperature(value: number | null | undefined): string {
  return typeof value === 'number' && Number.isFinite(value) ? `${Math.round(value)}°` : '--°';
}

export function formatTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatUpdatedAt(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  const day = new Intl.DateTimeFormat([], { day: '2-digit' }).format(date);
  const month = new Intl.DateTimeFormat([], { month: 'short' }).format(date);
  const year = new Intl.DateTimeFormat([], { year: '2-digit' }).format(date);
  const time = new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' }).format(date);

  return `${day} ${month} ${year} ${time}`;
}
