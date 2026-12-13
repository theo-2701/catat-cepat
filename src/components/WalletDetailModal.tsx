import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  MoveHorizontal,
  Plus,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import type { TransactionItem, WalletInfo } from '../types/finance';
import { cleanAccount, formatRp, groupDigits } from '../utils/financeCore';
import { getWalletCardDesign } from '../utils/walletMeta';
import { CategoryIcon, getCategoryStyle } from '../utils/categoryIcon';
import { BalanceMaskToggle, displayRp } from './BalanceMaskToggle';
import { RealisticWalletCard } from './RealisticWalletCard';

interface WalletDetailModalProps {
  wallet: WalletInfo;
  accountNumber: string;
  holderName: string;
  recent: TransactionItem[];
  hideBalances: boolean;
  onToggleHideBalances: () => void;
  onClose: () => void;
  onQuickEntry: (walletName: string) => void;
  onEditAccountNumber: () => void;
  onToast: (message: string) => void;
}

/**
 * Frosted glass-blur translucent popup for inspecting a wallet card.
 * Features an interactive 3D card stage at the top that users can playfully drag/tilt
 * left and right with live specular sheen, followed by balance (with eye toggle),
 * account number copy, and recent transaction history.
 */
export function WalletDetailModal({
  wallet,
  accountNumber,
  holderName,
  recent,
  hideBalances,
  onToggleHideBalances,
  onClose,
  onQuickEntry,
  onEditAccountNumber,
  onToast,
}: WalletDetailModalProps) {
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [glare, setGlare] = useState({ x: 50, y: 40, rotX: 0, rotY: 0, active: false });
  const [copied, setCopied] = useState(false);

  const dragOriginRef = useRef<{ x: number; y: number; startRotX: number; startRotY: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const design = getWalletCardDesign(wallet.name);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      startRotX: rot.x,
      startRotY: rot.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging && dragOriginRef.current) {
      const dx = e.clientX - dragOriginRef.current.x;
      const dy = e.clientY - dragOriginRef.current.y;
      const nextY = clamp(dragOriginRef.current.startRotY + dx * 0.28, -36, 36);
      const nextX = clamp(dragOriginRef.current.startRotX - dy * 0.16, -14, 14);
      setRot({ x: nextX, y: nextY });
      setGlare({
        x: clamp(50 + nextY * 1.35, 4, 96),
        y: clamp(48 - nextX * 1.8, 6, 94),
        rotX: nextX,
        rotY: nextY,
        active: true,
      });
      return;
    }

    // Smooth hover tilt + live specular glare sweep on desktop mice
    if (e.pointerType === 'mouse' && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const nextX = clamp(-ny * 16, -14, 14);
      const nextY = clamp(nx * 24, -20, 20);
      setRot({ x: nextX, y: nextY });
      setGlare({
        x: clamp((nx + 0.5) * 100, 5, 95),
        y: clamp((ny + 0.5) * 100, 5, 95),
        rotX: nextX,
        rotY: nextY,
        active: true,
      });
    }
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragOriginRef.current = null;
    setRot({ x: 0, y: 0 });
    setGlare({ x: 50, y: 40, rotX: 0, rotY: 0, active: false });
  };

  const handleCopy = async () => {
    if (!accountNumber) return;
    const cleaned = cleanAccount(accountNumber);
    try {
      await navigator.clipboard.writeText(cleaned);
    } catch {
      // Fallback still notifies cleanly
    }
    setCopied(true);
    onToast(`Nomor ${wallet.name} disalin: ${cleaned}`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detail kartu ${wallet.name}`}
      data-testid="wallet-detail-modal"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-[#14110F]/45 dark:bg-black/65 backdrop-blur-xl animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[480px] max-h-[92dvh] flex flex-col rounded-[28px] bg-[var(--surface)]/84 dark:bg-[#1D1916]/84 backdrop-blur-2xl border border-white/50 dark:border-white/12 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)] overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 pt-4 pb-1 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[var(--brand)] uppercase tracking-wider">
              {design.kind}
            </p>
            <h2 className="font-display text-lg font-bold text-[var(--ink)] leading-tight truncate">
              {wallet.name}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <BalanceMaskToggle
              hidden={hideBalances}
              onToggle={onToggleHideBalances}
              size="md"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail kartu"
              data-testid="close-wallet-modal"
              className="w-9 h-9 rounded-xl inline-flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors"
            >
              <X className="w-4.5 h-4.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Content: Interactive 3D Card Stage + Details + History */}
        <div className="overflow-y-auto px-4 sm:px-6 pb-6 pt-4 space-y-5">
          {/* Interactive 3D Card Stage — Full-size spacious card with guaranteed zero-clipping headroom */}
          <div className="flex flex-col items-center">
            <div
              ref={stageRef}
              data-testid="wallet-3d-stage"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={() => {
                if (!dragging) {
                  setRot({ x: 0, y: 0 });
                  setGlare({ x: 50, y: 40, rotX: 0, rotY: 0, active: false });
                }
              }}
              style={{ perspective: '1400px' }}
              className={`w-full max-w-[376px] pt-6 pb-5 touch-none select-none ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <div
                style={{
                  transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
                  transformStyle: 'preserve-3d',
                  transition: dragging
                    ? 'transform 40ms linear'
                    : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative"
              >
                <RealisticWalletCard
                  name={wallet.name}
                  balance={wallet.balance}
                  accountNumber={accountNumber}
                  holderName={holderName}
                  hideBalance={hideBalances}
                  selected
                  shine
                  glare={glare}
                />
                {/* Soft 3D floating floor shadow that shifts smoothly with rotation */}
                <div
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${-rot.y * 0.45}px) translateY(10px) scaleX(${0.86 - Math.abs(rot.y) * 0.002})`,
                    transition: dragging ? 'transform 40ms linear' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="mx-auto w-[85%] h-3.5 rounded-full bg-black/28 dark:bg-black/65 blur-md pointer-events-none"
                />
              </div>
            </div>

            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-muted)] mt-2">
              <MoveHorizontal className="w-3.5 h-3.5 text-[var(--brand)]" aria-hidden="true" />
              <span>Geser kartu kanan-kiri untuk mainkan efek 3D</span>
            </p>
          </div>

          {/* Detail Saldo + Quick Action */}
          <div className="rounded-2xl bg-[var(--surface)]/75 dark:bg-[var(--bg)]/65 border border-[var(--border)] p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--ink-muted)]">Saldo saat ini</p>
              <p
                data-testid="modal-wallet-balance"
                className={`font-num text-2xl font-bold mt-0.5 ${
                  wallet.balance < 0 && !hideBalances ? 'text-[var(--negative)]' : 'text-[var(--ink)]'
                }`}
              >
                {displayRp(formatRp(wallet.balance), hideBalances)}
              </p>
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                {wallet.uses}x transaksi tercatat
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onQuickEntry(wallet.name);
              }}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--brand)] text-[var(--brand-on)] text-xs font-semibold hover:bg-[var(--brand-hover)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Catat</span>
            </button>
          </div>

          {/* Nomor Rekening / No. HP */}
          <div className="rounded-2xl bg-[var(--surface)]/75 dark:bg-[var(--bg)]/65 border border-[var(--border)] p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--ink-muted)]">No. rekening / no. HP</p>
              <p
                data-testid="wallet-detail-account"
                className="font-num text-base font-semibold text-[var(--ink)] mt-0.5 break-all"
              >
                {accountNumber ? groupDigits(accountNumber) : 'Belum diisi'}
              </p>
              {holderName && accountNumber && (
                <p className="text-xs text-[var(--ink-secondary)] mt-0.5">a.n. {holderName}</p>
              )}
            </div>
            {accountNumber ? (
              <button
                type="button"
                onClick={handleCopy}
                aria-label={`Salin nomor ${wallet.name}`}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-all whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[var(--positive)]" aria-hidden="true" />
                    <span>Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditAccountNumber();
                }}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--brand)] hover:bg-[var(--brand-soft)] transition-all whitespace-nowrap shrink-0"
              >
                Isi nomor
              </button>
            )}
          </div>

          {/* History / Mutasi Terakhir */}
          <div className="rounded-2xl bg-[var(--surface)]/75 dark:bg-[var(--bg)]/65 border border-[var(--border)] p-4">
            <div className="flex items-center gap-2 mb-3">
              <WalletIcon className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[var(--ink)]">
                Riwayat mutasi {wallet.name}
              </h3>
            </div>

            {recent.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)] py-2">
                Belum ada riwayat transaksi untuk dompet ini.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {recent.map((tx) => {
                  const isIncomingTransfer = tx.type === 'Transfer' && tx.goal === wallet.name;
                  const sign = tx.type === 'Income' || isIncomingTransfer ? '+' : '-';
                  return (
                    <li key={tx.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${getCategoryStyle(tx.cat).tile}`}
                        >
                          <CategoryIcon name={tx.cat} className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--ink)] truncate">{tx.cat}</p>
                          <p className="text-xs text-[var(--ink-muted)] truncate">
                            {tx.date}
                            {tx.notes ? ` · ${tx.notes}` : ''}
                          </p>
                        </div>
                      </div>
                      <span
                        data-testid="modal-wallet-tx-amount"
                        className={`font-num text-sm font-semibold whitespace-nowrap ${
                          sign === '+' ? 'text-[var(--positive)]' : 'text-[var(--ink)]'
                        }`}
                      >
                        {formatRp(tx.amount, sign)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
