import { useStore } from '../state/store';
import { CloseIcon, CloudIcon, HomeIcon } from './icons';
import { formatTemperature, formatTime } from './format';
import type { KeyboardEvent, MouseEvent } from 'react';
import type { Location } from '../types';

interface SidebarCardProps {
  location: Location;
  isHome: boolean;
}

export function SidebarCard({ location, isHome }: SidebarCardProps) {
  const { selectedId, select, deleteLocation } = useStore();
  const isSelected = selectedId === location.id;
  const observed = formatTime(location.weather.observed_at);
  const area =
    location.weather.area || `${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}`;
  const condition = location.weather.condition || '-';
  const temperature = formatTemperature(location.weather.temperature_c);
  const high = formatTemperature(location.weather.forecast_high_c);
  const low = formatTemperature(location.weather.forecast_low_c);

  const onSelect = () => select(location.id);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect();
    }
  };
  const onDelete = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    void deleteLocation(location.id);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      aria-pressed={isSelected}
      className={`theme-card-pad relative w-full cursor-pointer overflow-hidden rounded-2xl border text-left backdrop-blur-xl transition ${
        isSelected ? 'theme-shell-strong theme-border-strong shadow-lg shadow-black/20' : 'theme-shell'
      }`}
    >
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${area}`}
        className="absolute right-2 top-2 z-10 inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--theme-text-muted)] transition hover:text-[var(--theme-text-primary)] focus:outline-none focus:ring-2 focus:ring-white/40"
      >
        <CloseIcon className="h-3 w-3" />
      </button>
      <div className="flex items-start justify-between gap-3 px-4 pt-3 pr-10">
        <div className="min-w-0">
          <div className="theme-display truncate text-lg font-semibold leading-tight theme-text-primary">{area}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] theme-text-muted">
            {isHome ? (
              <>
                <span>My Location</span>
                <span className="theme-text-faint">·</span>
                <HomeIcon className="h-3 w-3" />
                <span>Home</span>
              </>
            ) : observed ? (
              <span>{observed}</span>
            ) : (
              <span className="theme-text-faint">Not refreshed</span>
            )}
          </div>
        </div>
        <div className="theme-numeral text-3xl font-light tabular-nums theme-text-primary">{temperature}</div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t theme-border px-4 py-2 text-xs">
        <div className="flex items-center gap-2 theme-text-secondary">
          <CloudIcon className="h-4 w-4 theme-text-muted" />
          <span>{condition}</span>
        </div>
        <div className="tabular-nums theme-text-muted">
          H:{high} L:{low}
        </div>
      </div>
    </div>
  );
}
