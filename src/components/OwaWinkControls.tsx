import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { parseYmd, ymd } from '../utils/financeCore';

interface OwaWinkSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

/**
 * Custom OwaWink branded toggle switch (replaces raw browser HTML checkboxes).
 */
export function OwaWinkSwitch({
  checked,
  onChange,
  label,
  description,
}: OwaWinkSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-4 py-2 text-left group rounded-xl focus-visible:outline-2 focus-visible:outline-[var(--brand)]"
    >
      <div className="min-w-0">
        <span className="block text-sm font-semibold text-[var(--ink)]">{label}</span>
        {description && (
          <span className="block text-xs text-[var(--ink-secondary)] mt-0.5">{description}</span>
        )}
      </div>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 ${
          checked
            ? 'bg-[var(--brand)] border-[var(--brand)]'
            : 'bg-[var(--surface-subtle)] border-[var(--border-strong)]'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}

interface OwaWinkDatePickerProps {
  value: string;
  onChange: (nextYmd: string) => void;
  onClose?: () => void;
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/**
 * Custom OwaWink branded calendar picker (replaces raw browser `<input type="date">`).
 */
export function OwaWinkDatePicker({ value, onChange, onClose }: OwaWinkDatePickerProps) {
  const initial = parseYmd(value) || new Date();
  const [cursorYear, setCursorYear] = useState(initial.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(initial.getMonth());
  const todayStr = ymd(new Date());

  const cells = useMemo(() => {
    const first = new Date(cursorYear, cursorMonth, 1);
    const startWeekday = first.getDay();
    const daysInMonth = new Date(cursorYear, cursorMonth + 1, 0).getDate();
    const list: Array<{ dateStr: string; dayNum: number } | null> = [];
    for (let i = 0; i < startWeekday; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      list.push({ dateStr: ymd(new Date(cursorYear, cursorMonth, d)), dayNum: d });
    }
    return list;
  }, [cursorYear, cursorMonth]);

  const goPrevMonth = () => {
    if (cursorMonth === 0) {
      setCursorYear((y) => y - 1);
      setCursorMonth(11);
    } else {
      setCursorMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (cursorMonth === 11) {
      setCursorYear((y) => y + 1);
      setCursorMonth(0);
    } else {
      setCursorMonth((m) => m + 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Pilih tanggal transaksi"
      className="mt-2.5 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] shadow-md w-full max-w-[300px]"
    >
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={goPrevMonth}
          aria-label="Bulan sebelumnya"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="font-display text-sm font-bold text-[var(--ink)]">
          {MONTH_NAMES[cursorMonth]} {cursorYear}
        </span>
        <button
          type="button"
          onClick={goNextMonth}
          aria-label="Bulan berikutnya"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {WEEKDAYS.map((w) => (
          <span key={w} className="text-[11px] font-semibold text-[var(--ink-muted)] py-1">
            {w}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) return <span key={`empty-${idx}`} />;
          const isSelected = cell.dateStr === value;
          const isToday = cell.dateStr === todayStr;
          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => {
                onChange(cell.dateStr);
                onClose?.();
              }}
              aria-pressed={isSelected}
              className={`h-8 w-full rounded-lg font-num text-xs font-semibold transition-all ${
                isSelected
                  ? 'bg-[var(--brand)] text-[var(--brand-on)]'
                  : isToday
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border border-[var(--brand-soft-border)]'
                    : 'text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
              }`}
            >
              {cell.dayNum}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[var(--border)]">
        <button
          type="button"
          onClick={() => {
            onChange(todayStr);
            onClose?.();
          }}
          className="text-xs font-semibold text-[var(--brand)] hover:underline"
        >
          Pilih hari ini
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            Tutup
          </button>
        )}
      </div>
    </div>
  );
}
