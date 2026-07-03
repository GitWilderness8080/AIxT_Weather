import { useMemo, useState } from 'react';
import { useStore } from '../state/store';
import { SearchIcon } from './icons';
import { SidebarCard } from './SidebarCard';
import { AddLocationForm } from './AddLocationForm';

export function Sidebar() {
  const { locations, isLoading } = useStore();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter((location) => {
      const area = location.weather.area?.toLowerCase() ?? '';
      const condition = location.weather.condition?.toLowerCase() ?? '';
      return area.includes(q) || condition.includes(q);
    });
  }, [locations, query]);

  return (
    <aside className="theme-card-pad flex w-[22rem] shrink-0 flex-col gap-3 border-r theme-border bg-[var(--theme-sidebar-bg)] p-4 backdrop-blur-2xl">
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-muted)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="theme-input w-full rounded-lg py-2 pl-9 pr-3 text-sm placeholder:text-[var(--theme-text-faint)]"
        />
      </div>

      <AddLocationForm />

      <div className="flex flex-col gap-2 overflow-y-auto pr-1">
        {isLoading && locations.length === 0 ? (
          <p className="theme-shell theme-card-pad rounded-2xl p-4 text-sm theme-text-secondary">
            Loading locations...
          </p>
        ) : filtered.length === 0 && locations.length > 0 ? (
          <p className="theme-shell theme-card-pad rounded-2xl p-4 text-center text-sm theme-text-muted">
            No matches
          </p>
        ) : filtered.length === 0 ? (
          <p className="theme-shell theme-card-pad rounded-2xl border-dashed p-6 text-center text-sm theme-text-muted">
            No locations yet. Add one above.
          </p>
        ) : (
          filtered.map((location) => (
            <SidebarCard
              key={location.id}
              location={location}
              isHome={location.id === locations[0].id}
            />
          ))
        )}
      </div>
    </aside>
  );
}
