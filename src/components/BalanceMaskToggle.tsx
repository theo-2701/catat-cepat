import { Eye, EyeOff } from 'lucide-react';

export const MASKED_AMOUNT = 'Rp••••••';

export function displayRp(formatted: string, hidden: boolean): string {
  return hidden ? MASKED_AMOUNT : formatted;
}

interface BalanceMaskToggleProps {
  hidden: boolean;
  onToggle: () => void;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Clean, standardized eye toggle button for showing/hiding financial balances across OwaWink.
 */
export function BalanceMaskToggle({
  hidden,
  onToggle,
  size = 'sm',
  className = '',
}: BalanceMaskToggleProps) {
  const dim = size === 'md' ? 'w-9 h-9 rounded-xl' : 'w-7 h-7 rounded-lg';
  const iconDim = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={hidden}
      aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
      title={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
      data-testid="balance-eye-toggle"
      className={`inline-flex items-center justify-center shrink-0 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] border border-transparent hover:border-[var(--border)] transition-all active:scale-95 ${dim} ${className}`}
    >
      {hidden ? (
        <EyeOff className={iconDim} aria-hidden="true" />
      ) : (
        <Eye className={iconDim} aria-hidden="true" />
      )}
    </button>
  );
}
