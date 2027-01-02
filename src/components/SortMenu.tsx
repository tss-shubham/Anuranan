import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpDown, Check, ChevronDown } from 'lucide-react';

export interface SortOption<T extends string> {
  value: T;
  label: string;
}

/**
 * A styled replacement for the browser's plain <select>. Works with mouse, touch and keyboard
 * (Enter / Space / arrows to open and move, Home / End, Esc to close, click outside to close).
 */
export function SortMenu<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: SortOption<T>[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = options.find((o) => o.value === value) ?? options[0];
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const openMenu = () => {
    setActive(selectedIndex);
    setOpen(true);
  };
  const choose = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
    trigger.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        openMenu();
      }
      return; // Enter / Space fall through to the button's own click
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setActive((a) => (a + 1) % options.length); break;
      case 'ArrowUp': e.preventDefault(); setActive((a) => (a - 1 + options.length) % options.length); break;
      case 'Home': e.preventDefault(); setActive(0); break;
      case 'End': e.preventDefault(); setActive(options.length - 1); break;
      case 'Enter':
      case ' ': e.preventDefault(); choose(active); break;
      case 'Escape': e.preventDefault(); setOpen(false); break;
      case 'Tab': setOpen(false); break;
    }
  };

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={trigger}
        type="button"
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${current.label}`}
        className={`flex h-11 cursor-pointer items-center gap-2 rounded-full border bg-white px-4 text-xs font-semibold text-navy shadow-xs transition-colors hover:border-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/30 ${open ? 'border-teal' : 'border-mint-deep'}`}
      >
        <ArrowUpDown className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
        <span>{current.label}</span>
        <ChevronDown className={`h-4 w-4 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className="absolute left-0 top-full z-30 mt-2 min-w-full origin-top-left space-y-0.5 rounded-2xl border border-mint-deep bg-white p-1.5 shadow-[0_18px_40px_-18px_rgba(16,43,63,0.35)] motion-safe:animate-fade-in"
        >
          {options.map((o, i) => {
            const selected = o.value === value;
            return (
              <li
                key={o.value}
                role="option"
                aria-selected={selected}
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(i)}
                className={`flex cursor-pointer items-center justify-between gap-6 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                  i === active ? 'bg-mint text-teal' : 'text-navy'
                }`}
              >
                {o.label}
                {selected && <Check className="h-3.5 w-3.5 text-teal" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
