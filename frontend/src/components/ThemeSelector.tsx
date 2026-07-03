import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../theme';
import { MoonIcon } from './icons';

export function ThemeSelector() {
  const { theme, themes, setThemeId } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="fixed right-4 top-4 z-50">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="theme-shell inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium"
      >
        <MoonIcon className="h-4 w-4 text-[var(--theme-text-secondary)]" />
        <span className="max-w-28 truncate theme-display">{theme.name}</span>
        <span className="text-[10px] text-[var(--theme-text-muted)]">▾</span>
      </button>

      {open && (
        <div className="theme-shell absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl p-1">
          {themes.map((option) => {
            const active = option.id === theme.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setThemeId(option.id);
                  setOpen(false);
                }}
                className={`flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left transition ${
                  active ? 'theme-shell-strong' : 'hover:bg-[var(--theme-surface-hover)]'
                }`}
              >
                <span
                  className={`mt-0.5 h-2.5 w-2.5 rounded-full border ${
                    active
                      ? 'border-[var(--theme-accent)] bg-[var(--theme-accent)]'
                      : 'border-white/20 bg-transparent'
                  }`}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium theme-display text-[var(--theme-text-primary)]">
                    {option.name}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-[var(--theme-text-muted)]">
                    {option.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
