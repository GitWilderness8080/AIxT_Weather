import { useState } from 'react';
import type { FormEvent } from 'react';
import { useStore } from '../state/store';
import { PlusIcon } from './icons';

export function AddLocationForm() {
  const { isAdding, setAdding, create } = useStore();
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const cancel = () => {
    setLatitude('');
    setLongitude('');
    setSubmitError(null);
    setAdding(false);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      await create({ latitude: Number(latitude), longitude: Number(longitude) });
      setLatitude('');
      setLongitude('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not add location');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAdding) {
    return (
      <button
        type="button"
        onClick={() => setAdding(true)}
        className="theme-button-secondary theme-card-pad flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-medium backdrop-blur-xl transition"
      >
        <PlusIcon />
        <span>Add Location</span>
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="theme-shell theme-card-pad grid gap-2.5 rounded-2xl p-3"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] theme-text-muted">
        New coordinate
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid min-w-0 gap-1">
          <span className="text-[11px] theme-text-muted">Latitude</span>
          <input
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="1.3508"
            required
            className="theme-input w-full min-w-0 rounded-md px-2 py-1.5 text-sm placeholder:text-[var(--theme-text-faint)]"
          />
        </label>
        <label className="grid min-w-0 gap-1">
          <span className="text-[11px] theme-text-muted">Longitude</span>
          <input
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="103.8390"
            required
            className="theme-input w-full min-w-0 rounded-md px-2 py-1.5 text-sm placeholder:text-[var(--theme-text-faint)]"
          />
        </label>
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={cancel}
          className="rounded-md px-2.5 py-1.5 text-xs font-medium theme-text-secondary transition hover:text-[var(--theme-text-primary)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="theme-button-primary rounded-md px-3 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Adding...' : 'Add'}
        </button>
      </div>
      {submitError && (
        <p className="rounded-md border border-red-300/30 bg-red-500/15 px-2.5 py-1.5 text-xs text-red-100">
          {submitError}
        </p>
      )}
    </form>
  );
}
