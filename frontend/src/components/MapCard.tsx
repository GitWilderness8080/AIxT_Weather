import { useEffect, useMemo, useState } from 'react';
import { divIcon, type LatLngExpression } from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import type { Location } from '../types';
import { CloseIcon, ExpandIcon, LayersIcon } from './icons';
import { formatTemperature } from './format';
import 'leaflet/dist/leaflet.css';

export type MapLayer = 'condition' | 'precipitation' | 'temperature' | 'air-quality';

interface MapCardProps {
  locations: Location[];
  selectedId: number | null;
  onSelectLocation: (id: number) => void;
}

interface WeatherMapProps {
  locations: Location[];
  selectedId: number | null;
  onSelectLocation: (id: number) => void;
  layer: MapLayer;
  interactive: boolean;
  syncKey: string;
}

const SINGAPORE_CENTER: LatLngExpression = [1.3521, 103.8198];
const PREVIEW_ZOOM = 10.7;
const DRAWER_ZOOM = 11.1;
const TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

const LAYER_META: Record<
  MapLayer,
  { title: string; badgeClass: string; pinClass: string }
> = {
  condition: {
    title: 'Condition',
    badgeClass: 'border-white/15 bg-white/10 text-white/85',
    pinClass: 'bg-white',
  },
  precipitation: {
    title: 'Precipitation',
    badgeClass: 'border-cyan-300/20 bg-cyan-300/10 text-cyan-50',
    pinClass: 'bg-cyan-200',
  },
  temperature: {
    title: 'Temperature',
    badgeClass: 'border-orange-300/20 bg-orange-300/10 text-orange-50',
    pinClass: 'bg-orange-200',
  },
  'air-quality': {
    title: 'Air Quality',
    badgeClass: 'border-emerald-300/20 bg-emerald-300/10 text-emerald-50',
    pinClass: 'bg-emerald-200',
  },
};

function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default:
        return character;
    }
  });
}

function formatRainLabel(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) return '--';
  const amount = Number.isInteger(value) ? `${value} mm` : `${value.toFixed(1)} mm`;
  return `
    <span class="inline-flex items-center gap-1">
      ${rainDropIconHtml()}
      <span>${amount}</span>
    </span>
  `;
}

function rainDropIconHtml(): string {
  return `
    <svg viewBox="0 0 24 24" class="h-3 w-3 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3s4 5 4 8a4 4 0 0 1-8 0c0-3 4-8 4-8Z"></path>
      <path d="M9 14.5c.4 1.4 1.4 2.5 3 2.5 1.5 0 2.5-1 3-2.3"></path>
    </svg>
  `;
}

function formatAirQuality(location: Location): string {
  if (isFiniteNumber(location.weather.psi_twenty_four_hourly)) {
    return `PSI ${Math.round(location.weather.psi_twenty_four_hourly)}`;
  }
  if (isFiniteNumber(location.weather.pm25_one_hourly)) {
    return `PM2.5 ${Math.round(location.weather.pm25_one_hourly)}`;
  }
  return '--';
}

function formatMapLabel(location: Location, layer: MapLayer): string {
  switch (layer) {
    case 'condition':
      return location.weather.condition ?? '--';
    case 'precipitation':
      return formatRainLabel(location.weather.rainfall_mm);
    case 'temperature':
      return formatTemperature(location.weather.temperature_c);
    case 'air-quality':
      return formatAirQuality(location);
  }
}

function getMarkerIcon(location: Location, layer: MapLayer, isSelected: boolean, compact: boolean) {
  const meta = LAYER_META[layer];
  const rawLabel = formatMapLabel(location, layer);
  const label = layer === 'precipitation' ? rawLabel : escapeHtml(rawLabel);
  const width = compact ? 120 : 138;
  const height = compact ? 78 : 88;
  const labelWidth = compact ? 'max-w-[7.5rem]' : 'max-w-[8.5rem]';
  const labelSize = compact ? 'text-[10px]' : 'text-[11px]';
  const pinSize = compact ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const ringSize = compact ? 'h-6 w-6' : 'h-7 w-7';
  const tailHeight = compact ? 'h-3' : 'h-3.5';

  return divIcon({
    className: 'border-0 bg-transparent',
    iconSize: [width, height],
    iconAnchor: [width / 2, height - 2],
    html: `
      <div class="flex flex-col items-center">
        <div class="whitespace-nowrap rounded-full border px-2.5 py-1 text-center ${labelWidth} ${labelSize} ${meta.badgeClass} ${
          isSelected ? 'shadow-[0_0_0_4px_rgba(255,255,255,0.12)]' : ''
        } overflow-hidden text-ellipsis">
          ${label}
        </div>
        <div class="mt-1 flex flex-col items-center">
          <div class="${ringSize} flex items-center justify-center rounded-full border border-white/20 bg-slate-950/70 ${
            isSelected ? 'ring-4 ring-white/20' : ''
          }">
            <div class="${pinSize} rounded-full ${meta.pinClass} ${isSelected ? 'ring-2 ring-white' : ''}"></div>
          </div>
          <div class="${tailHeight} w-1 rounded-full bg-slate-950/60"></div>
        </div>
      </div>
    `,
  });
}

function MapSizeSync({ syncKey }: { syncKey: string }) {
  const map = useMap();

  useEffect(() => {
    const invalidate = () => {
      map.invalidateSize();
    };
    const raf = window.requestAnimationFrame(invalidate);
    window.addEventListener('resize', invalidate);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', invalidate);
    };
  }, [map, syncKey]);

  return null;
}

function WeatherMap({
  locations,
  selectedId,
  onSelectLocation,
  layer,
  interactive,
  syncKey,
}: WeatherMapProps) {
  const markers = useMemo(
    () =>
      locations
        .filter((location) => Number.isFinite(location.latitude) && Number.isFinite(location.longitude))
        .map((location) => ({
          id: location.id,
          position: [location.latitude, location.longitude] as LatLngExpression,
          icon: getMarkerIcon(location, layer, location.id === selectedId, !interactive),
        })),
    [interactive, layer, locations, selectedId],
  );

  return (
    <MapContainer
      center={SINGAPORE_CENTER}
      zoom={interactive ? DRAWER_ZOOM : PREVIEW_ZOOM}
      minZoom={9.5}
      maxZoom={15}
      className="h-full w-full"
      zoomControl={false}
      scrollWheelZoom={interactive}
      dragging={interactive}
      doubleClickZoom={interactive}
      touchZoom={interactive}
      keyboard={interactive}
      attributionControl
    >
      <MapSizeSync syncKey={syncKey} />
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={marker.position}
          icon={marker.icon}
          eventHandlers={{ click: () => onSelectLocation(marker.id) }}
        />
      ))}
    </MapContainer>
  );
}

function LayerPicker({
  layer,
  onChange,
}: {
  layer: MapLayer;
  onChange: (layer: MapLayer) => void;
}) {
  const options: MapLayer[] = ['precipitation', 'temperature', 'air-quality'];

  return (
    <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1 backdrop-blur-xl">
      {options.map((option) => {
        const meta = LAYER_META[option];
        const active = layer === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
              active ? `${meta.badgeClass} shadow-sm` : 'text-white/65 hover:bg-white/10 hover:text-white'
            }`}
          >
            {meta.title}
          </button>
        );
      })}
    </div>
  );
}

export function MapCard({ locations, selectedId, onSelectLocation }: MapCardProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLayer, setDrawerLayer] = useState<MapLayer>('precipitation');

  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const openDrawer = () => {
    setDrawerLayer('precipitation');
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <>
      <section className="theme-shell theme-card-pad overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b theme-border px-4 py-3">
          <div>
            <p className="theme-display text-[11px] font-semibold uppercase tracking-[0.14em] theme-text-muted">
              Map
            </p>
            <p className="mt-0.5 text-sm theme-text-secondary">Saved locations</p>
          </div>
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/10 text-[var(--theme-text-secondary)] hover:bg-white/20 hover:text-[var(--theme-text-primary)]"
            aria-label="Expand map"
          >
            <ExpandIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="relative h-[18rem] sm:h-[20rem]">
          {locations.length === 0 ? (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm theme-text-muted">
              Add a location to see it on the map.
            </div>
          ) : (
            <WeatherMap
              locations={locations}
              selectedId={selectedId}
              onSelectLocation={onSelectLocation}
              layer="condition"
              interactive={false}
              syncKey={`preview-${locations.length}-${selectedId ?? 'none'}`}
            />
          )}
          <div className="pointer-events-none absolute left-3 bottom-3 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[11px] text-white/75 backdrop-blur-md">
            Tap expand for layers
          </div>
        </div>
      </section>

      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close map"
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            onClick={closeDrawer}
          />
          <div className="absolute inset-0 flex flex-col bg-[#0f1722] shadow-2xl">
            <div className="relative flex items-center justify-between gap-3 border-b border-white/10 px-4 py-4 sm:px-6">
              <button
                type="button"
                onClick={closeDrawer}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-white/85 hover:bg-white/20 hover:text-white"
              >
                <CloseIcon className="h-4 w-4" />
                <span>Done</span>
              </button>
              <div className="text-center">
                <p className="theme-display flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
                  <LayersIcon className="h-3.5 w-3.5" />
                  <span>Singapore-wide view</span>
                </p>
                <p className="text-sm text-white/75">{LAYER_META[drawerLayer].title}</p>
              </div>
              <LayerPicker layer={drawerLayer} onChange={setDrawerLayer} />
            </div>

            <div className="relative flex-1">
              {locations.length === 0 ? (
                <div className="flex h-full items-center justify-center px-6 text-center text-sm text-white/65">
                  Add a location to see it on the map.
                </div>
              ) : (
                <WeatherMap
                  locations={locations}
                  selectedId={selectedId}
                  onSelectLocation={onSelectLocation}
                  layer={drawerLayer}
                  interactive
                  syncKey={`drawer-${drawerLayer}-${locations.length}-${selectedId ?? 'none'}`}
                />
              )}
              <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[11px] text-white/75 backdrop-blur-md">
                Fit to Singapore
              </div>
            </div>

            <div className="border-t border-white/10 px-4 py-3 text-xs text-white/55 sm:px-6">
              Pins show the current snapshot for each saved location. Tap a pin to sync the
              dashboard selection.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
