import { useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Layers,
  LayoutGrid,
  Settings,
} from 'lucide-react';
import type { LocalAccountStore, SummaryData, ViewName, WalletInfo } from '../types/finance';
import { formatRp } from '../utils/financeCore';
import { BalanceMaskToggle, displayRp } from './BalanceMaskToggle';
import { OwaWink2DMark } from './OwaWinkLogo';
import { OwaWinkMascot } from './OwaWinkMascot';
import { PageHeader } from './PageHeader';
import { RealisticWalletCard } from './RealisticWalletCard';
import { WalletDetailModal } from './WalletDetailModal';

// 3 primary bank cards tucked inside the cute physical leather wallet pouch (without GoPay)
const PRIMARY_WALLET_ORDER = ['bca', 'superbank', 'seabank'];

interface DompetViewProps {
  summary: SummaryData | null;
  accounts: LocalAccountStore;
  hideBalances: boolean;
  onToggleHideBalances: () => void;
  onGoto: (view: ViewName) => void;
  onQuickEntryFromWallet: (walletName: string) => void;
  onToast: (message: string) => void;
}

export function DompetView({
  summary,
  accounts,
  hideBalances,
  onToggleHideBalances,
  onGoto,
  onQuickEntryFromWallet,
  onToast,
}: DompetViewProps) {
  const rawWallets = summary?.wallets || [];
  const wallets = [...rawWallets].sort((a, b) => {
    const ia = PRIMARY_WALLET_ORDER.indexOf(a.name.toLowerCase());
    const ib = PRIMARY_WALLET_ORDER.indexOf(b.name.toLowerCase());
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return 0;
  });

  const primaryWallets = wallets.filter((w) => PRIMARY_WALLET_ORDER.includes(w.name.toLowerCase()));
  const baseWallets = primaryWallets.length > 0 ? primaryWallets : wallets.slice(0, 3);
  const extraWallets = wallets.filter((w) => !baseWallets.some((bw) => bw.name === w.name));

  const [showAllWallets, setShowAllWallets] = useState(false);
  const [stackDirection, setStackDirection] = useState<'vertical' | 'horizontal'>('vertical');
  const [selectedName, setSelectedName] = useState<string>(baseWallets[0]?.name || '');
  const [modalWalletName, setModalWalletName] = useState<string | null>(null);
  const [layoutMode, setLayoutMode] = useState<'stack' | 'grid'>('stack');
  const [shineTick, setShineTick] = useState(0);

  const visibleWallets = showAllWallets ? wallets : baseWallets;
  const activeWallet: WalletInfo | undefined =
    visibleWallets.find((w) => w.name === selectedName) || visibleWallets[0];

  const modalWallet: WalletInfo | undefined = modalWalletName
    ? wallets.find((w) => w.name === modalWalletName)
    : undefined;

  const totalBalance = wallets.reduce((acc, w) => acc + (Number(w.balance) || 0), 0);
  const hasMinus = wallets.some((w) => Number(w.balance) < 0);

  const resolveAccount = (w: WalletInfo) => {
    const number = accounts.numbers[w.name] || w.account || '';
    const holder = accounts.holder || w.holder || '';
    return { number, holder };
  };

  const handleOpenWallet = (name: string) => {
    setSelectedName(name);
    setShineTick((t) => t + 1);
    setModalWalletName(name);
  };

  if (!summary || wallets.length === 0) {
    return (
      <div className="w-full">
        <PageHeader
          section="Dompet"
          title="Dompet & Kartu"
          subtitle="Kelola seluruh kartu bank, e-wallet, dan uang tunai seperti dompet fisik aslimu."
        />
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-10 text-center flex flex-col items-center gap-4">
          <OwaWinkMascot mood="wave" size={96} />
          <p className="text-base font-semibold text-[var(--ink)]">
            Kartu dompet muncul setelah sinkron pertama
          </p>
          <button
            type="button"
            onClick={() => onGoto('settings')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--brand)] text-[var(--brand-on)] text-sm font-semibold hover:bg-[var(--brand-hover)] transition-all"
          >
            Buka Pengaturan
          </button>
        </div>
      </div>
    );
  }

  // For full expanded stack ("Lihat semua"): keep selected card pulled cleanly to front
  const stackedAllWallets = activeWallet
    ? [...wallets.filter((w) => w.name !== activeWallet.name), activeWallet]
    : wallets;
  const horizontalAllWallets = activeWallet
    ? [activeWallet, ...wallets.filter((w) => w.name !== activeWallet.name)]
    : wallets;

  const modalAccount = modalWallet ? resolveAccount(modalWallet) : { number: '', holder: '' };
  const modalRecent = modalWallet
    ? (summary.recent || [])
        .filter(
          (tx) =>
            tx.wallet === modalWallet.name ||
            (tx.type === 'Transfer' && tx.goal === modalWallet.name),
        )
        .slice(0, 8)
    : [];

  return (
    <div className="w-full">
      <PageHeader
        section="Dompet"
        title="Dompet & Kartu"
        subtitle="Arahkan kursor untuk mengangkat kartu, lalu ketuk untuk membuka tampilan 3D interaktif, rekening, dan mutasi."
        action={
          <div className="flex items-center gap-2">
            {/* View Mode Switcher: Wallet Stack vs Full Grid */}
            <div
              role="group"
              aria-label="Mode tampilan kartu"
              className="inline-flex items-center p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)]"
            >
              <button
                type="button"
                onClick={() => setLayoutMode('stack')}
                aria-pressed={layoutMode === 'stack'}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  layoutMode === 'stack'
                    ? 'bg-[var(--brand)] text-[var(--brand-on)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dompet</span>
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('grid')}
                aria-pressed={layoutMode === 'grid'}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  layoutMode === 'grid'
                    ? 'bg-[var(--brand)] text-[var(--brand-on)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Grid</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onGoto('settings')}
              className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium bg-[var(--surface)] border border-[var(--border)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <Settings className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
              <span>Atur Nomor</span>
            </button>
          </div>
        }
      />

      {/* Total Balance Strip with Eye Privacy Toggle + Perched 3D Aiko Mascot */}
      <div className="relative bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 mb-6 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              Total saldo gabungan · {wallets.length} kartu aktif
            </p>
            <BalanceMaskToggle
              hidden={hideBalances}
              onToggle={onToggleHideBalances}
              size="sm"
            />
          </div>
          <p
            data-testid="dompet-total-balance"
            className={`font-num text-3xl sm:text-4xl font-bold mt-1 ${
              totalBalance < 0 && !hideBalances ? 'text-[var(--negative)]' : 'text-[var(--ink)]'
            }`}
          >
            {displayRp(formatRp(totalBalance), hideBalances)}
          </p>
          {hasMinus && (
            <p className="text-xs font-medium text-[var(--negative)] mt-1.5 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ada dompet dengan saldo minus, ketuk kartu untuk cek detailnya.</span>
            </p>
          )}
        </div>
        <OwaWinkMascot
          mood={hasMinus ? 'worried' : 'idle'}
          size={86}
          bubblePosition="left"
          customTip={
            hasMinus
              ? 'Ada kartu yang saldonya minus nih, yuk dicek!'
              : hideBalances
                ? `Saldo ${wallets.length} kartu sedang disembunyikan dengan aman!`
                : `Total ${formatRp(totalBalance)} terjaga rapi di ${wallets.length} kartu!`
          }
        />
      </div>

      {/* Focused Card Deck / Cute Leather Pouch / Grid */}
      {layoutMode === 'stack' ? (
        <div className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              {showAllWallets
                ? `Semua kartu (${wallets.length}) · Arahkan & ketuk untuk buka 3D`
                : `${baseWallets.length} kartu utama di dalam dompet · Arahkan & ketuk kartu`}
            </p>
            {showAllWallets ? (
              <div
                role="group"
                aria-label="Arah tumpukan kartu"
                className="inline-flex items-center p-0.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)]"
              >
                <button
                  type="button"
                  onClick={() => setStackDirection('vertical')}
                  aria-pressed={stackDirection === 'vertical'}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                    stackDirection === 'vertical'
                      ? 'bg-[var(--brand)] text-[var(--brand-on)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  Vertikal
                </button>
                <button
                  type="button"
                  onClick={() => setStackDirection('horizontal')}
                  aria-pressed={stackDirection === 'horizontal'}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                    stackDirection === 'horizontal'
                      ? 'bg-[var(--brand)] text-[var(--brand-on)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  Horizontal
                </button>
              </div>
            ) : (
              <span className="text-xs font-semibold text-[var(--brand)] whitespace-nowrap">
                Aktif: {activeWallet?.name}
              </span>
            )}
          </div>

          {!showAllWallets ? (
            /* Authentic 3-Slot Stitched Leather Cardholder Pouch (Each Card in Its Own Individual Stitched Pocket!) */
            <div
              data-testid="physical-wallet-pouch"
              aria-label="Dompet kulit 3 kantong berisi 3 kartu utama"
              className="relative isolate w-full max-w-[440px] mx-auto pt-4 pb-2"
            >
              {/* Outer Leather Cardholder Shell — Compact Realistic 3-Slot Proportion */}
              <div
                className="relative rounded-[28px] pt-3.5 pb-0"
                style={{
                  background: 'linear-gradient(168deg, #4F3526 0%, #372319 52%, #241610 100%)',
                  boxShadow:
                    '0 26px 46px -18px rgba(24, 15, 10, 0.52), inset 0 1px 0 rgba(255, 224, 194, 0.24)',
                }}
              >
                {/* Outer perimeter saddle stitching on back leather wall */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[6px] rounded-[22px] border border-dashed border-[#D49A64]/35 z-0"
                />

                {/* 3 Symmetrical Snug Stitched Leather Card Slots (BCA, Superbank, SeaBank) */}
                <div className="relative flex flex-col">
                  {baseWallets.map((w, idx) => {
                    const acc = resolveAccount(w);
                    const isSelected = w.name === activeWallet?.name;
                    const isFrontSlot = idx === baseWallets.length - 1;
                    const cardZ = (idx + 1) * 10;
                    const pocketZ = cardZ + 5;

                    return (
                      <div key={w.name} className="relative">
                        {/* Balanced snug slot height showing brand logo & balance clearly; inner clip keeps card bottom inside pocket while leaving 24px headroom above for smooth hover slide-out */}
                        <div
                          style={{ zIndex: cardZ }}
                          className="relative h-[58px] sm:h-[64px]"
                        >
                          <div className="pointer-events-none absolute inset-x-3 sm:inset-x-3.5 -top-6 h-[142px] pt-6 overflow-clip">
                            <div className="pointer-events-auto relative transition-transform duration-250 ease-out hover:-translate-y-3.5">
                              <RealisticWalletCard
                                key={isSelected ? `${w.name}-${shineTick}` : w.name}
                                name={w.name}
                                balance={w.balance}
                                accountNumber={acc.number}
                                holderName={acc.holder}
                                hideBalance={hideBalances}
                                stackedHeader
                                selected={isSelected}
                                shine={isSelected && shineTick > 0}
                                onClick={() => handleOpenWallet(w.name)}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Individual Slim Stitched Leather Pocket Divider Lip (Slots 1 & 2) */}
                        {!isFrontSlot && (
                          <div
                            aria-hidden="true"
                            style={{ zIndex: pocketZ }}
                            className="relative h-[14px] sm:h-[15px] w-full pointer-events-none"
                          >
                            {/* Opaque stitched leather slot panel hiding the card's lower body cleanly */}
                            <svg
                              viewBox="0 0 440 96"
                              fill="none"
                              preserveAspectRatio="none"
                              className="absolute top-0 left-0 w-full h-[96px] block drop-shadow-[0_-3px_5px_rgba(14,8,4,0.44)]"
                            >
                              <defs>
                                <linearGradient id={`owa-slot-lip-${idx}`} x1="0" y1="0" x2="0.4" y2="1">
                                  <stop offset="0%" stopColor={idx === 0 ? '#573B2A' : '#5D3F2E'} />
                                  <stop offset="32%" stopColor="#3F291D" />
                                  <stop offset="100%" stopColor="#2A1B13" />
                                </linearGradient>
                              </defs>
                              {/* Sleek subtle curved slot mouth */}
                              <path
                                d="M0 0 H150 C172 0 186 5.5 220 5.5 C254 5.5 268 0 290 0 H440 V96 H0 Z"
                                fill={`url(#owa-slot-lip-${idx})`}
                              />
                              {/* Warm leather top edge bevel highlight following exact curve */}
                              <path
                                d="M1 1 H150 C172 1 186 6.5 220 6.5 C254 6.5 268 1 290 1 H439"
                                stroke="#EBC094"
                                strokeOpacity="0.3"
                                strokeWidth="1.35"
                              />
                              {/* Fine saddle stitch tracing the slot curve + vertical side seams */}
                              <path
                                d="M8 94 V8.5 H148 C170 8.5 185 13.5 220 13.5 C255 13.5 270 8.5 292 8.5 H432 V94"
                                stroke="#D49A64"
                                strokeOpacity="0.45"
                                strokeWidth="1.3"
                                strokeDasharray="5.5 4.5"
                                strokeLinecap="round"
                              />
                            </svg>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Front Stitched Leather Pocket Lip (Slot 3 — Symmetrically Tucks SeaBank Too!) */}
                  <div
                    aria-hidden="true"
                    style={{ zIndex: 50 }}
                    className="relative w-full pointer-events-none"
                  >
                    <svg
                      viewBox="0 0 440 128"
                      fill="none"
                      preserveAspectRatio="none"
                      className="w-full h-[116px] sm:h-[128px] block drop-shadow-[0_-4px_7px_rgba(14,8,4,0.46)]"
                    >
                      <defs>
                        <linearGradient id="owa-leather-front" x1="0" y1="0" x2="0.7" y2="1">
                          <stop offset="0%" stopColor="#624230" />
                          <stop offset="46%" stopColor="#412A1E" />
                          <stop offset="100%" stopColor="#261811" />
                        </linearGradient>
                      </defs>
                      {/* Front leather flap with smooth curved center thumb-notch dip */}
                      <path
                        d="M0 0 H156 C172 0 182 21 220 21 C258 21 268 0 284 0 H440 V100 C440 115.5 427.5 128 412 128 H28 C12.5 128 0 115.5 0 100 Z"
                        fill="url(#owa-leather-front)"
                      />
                      {/* Top bevel highlight tracing exact thumb-notch curve */}
                      <path
                        d="M1 1.2 H156 C172 1.2 182 22.2 220 22.2 C258 22.2 268 1.2 284 1.2 H439"
                        stroke="#EBC094"
                        strokeOpacity="0.34"
                        strokeWidth="1.45"
                      />
                      {/* Saddle stitching tracing the exact thumb-notch curve & bottom corners */}
                      <path
                        d="M8 9.5 H151 C167 9.5 178 29.5 220 29.5 C262 29.5 273 9.5 289 9.5 H432 V99 C432 110.5 422.5 120 411 120 H29 C17.5 120 8 110.5 8 99 Z"
                        stroke="#D49A64"
                        strokeOpacity="0.48"
                        strokeWidth="1.4"
                        strokeDasharray="6 5"
                        strokeLinecap="round"
                      />
                    </svg>

                    {/* Subtle Debossed OwaWink Leather Stamp on Pocket Front */}
                    <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-2 opacity-85">
                      <OwaWink2DMark size={20} className="opacity-90" />
                      <span className="font-display text-xs font-extrabold tracking-[0.14em] uppercase text-[#E7BE96]/90">
                        OwaWink Wallet
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : stackDirection === 'vertical' ? (
            /* Expanded Full-Card Vertical Overlap Stack — Fixed Responsive 70px/76px Safe-Zone Peek (Zero Mobile Clipping!) */
            <div
              className="relative w-full max-w-[430px] mx-auto flex flex-col pt-3"
              aria-label="Tumpukan vertikal seluruh kartu dompet"
            >
              {stackedAllWallets.map((w, idx) => {
                const acc = resolveAccount(w);
                const isFront = idx === stackedAllWallets.length - 1;
                return (
                  <div
                    key={w.name}
                    style={{ zIndex: idx + 1 }}
                    className={`relative ${
                      isFront ? '' : 'h-[70px] sm:h-[76px] overflow-visible'
                    }`}
                  >
                    <div className="transition-transform duration-200 ease-out hover:-translate-y-4">
                      <RealisticWalletCard
                        key={isFront ? `${w.name}-${shineTick}` : w.name}
                        name={w.name}
                        balance={w.balance}
                        accountNumber={acc.number}
                        holderName={acc.holder}
                        hideBalance={hideBalances}
                        stackedHeader={!isFront}
                        selected={isFront}
                        shine={isFront && shineTick > 0}
                        onClick={() => handleOpenWallet(w.name)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Expanded DompetKit Horizontal Fan Stack (120px Left Safe-Zone Strips) */
            <div
              className="w-full overflow-x-auto pb-4 pt-2"
              aria-label="Tumpukan horizontal seluruh kartu dompet"
            >
              <div className="inline-flex items-center px-2 min-w-max">
                {horizontalAllWallets.map((w, idx) => {
                  const acc = resolveAccount(w);
                  const isFront = idx === 0;
                  return (
                    <div
                      key={w.name}
                      style={{ zIndex: horizontalAllWallets.length - idx }}
                      className={`relative w-[336px] sm:w-[368px] shrink-0 transition-transform duration-200 ease-out hover:-translate-y-3 ${
                        idx === 0 ? 'mr-4' : idx === 1 ? '' : '-ml-[224px] sm:-ml-[248px]'
                      }`}
                    >
                      <RealisticWalletCard
                        key={isFront ? `${w.name}-${shineTick}` : w.name}
                        name={w.name}
                        balance={w.balance}
                        accountNumber={acc.number}
                        holderName={acc.holder}
                        hideBalance={hideBalances}
                        horizontalPeek={!isFront}
                        selected={isFront}
                        shine={isFront && shineTick > 0}
                        onClick={() => handleOpenWallet(w.name)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {extraWallets.length > 0 && (
            <div className="mt-6 pt-4 border-t border-[var(--border)] flex flex-col items-center gap-2">
              <button
                type="button"
                data-testid="toggle-more-wallets"
                onClick={() => {
                  const next = !showAllWallets;
                  setShowAllWallets(next);
                  if (!next && !baseWallets.some((bw) => bw.name === selectedName)) {
                    setSelectedName(baseWallets[0]?.name || '');
                  }
                }}
                className="w-full max-w-[430px] inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-sm font-semibold text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-all"
              >
                <span>
                  {showAllWallets
                    ? `Kembali ke dompet (${baseWallets.length} kartu utama)`
                    : `Lihat semua kartu (+${extraWallets.length})`}
                </span>
                {showAllWallets ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              {!showAllWallets && (
                <p className="text-[11px] text-[var(--ink-muted)] text-center">
                  {extraWallets.map((w) => w.name).join(' · ')}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {visibleWallets.map((w) => {
              const acc = resolveAccount(w);
              const isSelected = w.name === activeWallet?.name;
              return (
                <div
                  key={w.name}
                  className={`rounded-[22px] p-0.5 transition-all hover:-translate-y-1 ${
                    isSelected ? 'ring-2 ring-[var(--brand)] ring-offset-2 ring-offset-[var(--bg)]' : ''
                  }`}
                >
                  <RealisticWalletCard
                    name={w.name}
                    balance={w.balance}
                    accountNumber={acc.number}
                    holderName={acc.holder}
                    hideBalance={hideBalances}
                    selected={isSelected}
                    compact
                    onClick={() => handleOpenWallet(w.name)}
                  />
                </div>
              );
            })}
          </div>

          {extraWallets.length > 0 && (
            <div className="max-w-md mx-auto flex flex-col items-center gap-1.5">
              <button
                type="button"
                data-testid="toggle-more-wallets"
                onClick={() => {
                  const next = !showAllWallets;
                  setShowAllWallets(next);
                  if (!next && !baseWallets.some((bw) => bw.name === selectedName)) {
                    setSelectedName(baseWallets[0]?.name || '');
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-semibold text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-all"
              >
                <span>
                  {showAllWallets
                    ? `Tampilkan ${baseWallets.length} kartu utama`
                    : `Lihat semua kartu (+${extraWallets.length})`}
                </span>
                {showAllWallets ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              {!showAllWallets && (
                <p className="text-[11px] text-[var(--ink-muted)] text-center">
                  {extraWallets.map((w) => w.name).join(' · ')}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Frosted Glass-Blur 3D Card Detail Modal */}
      {modalWallet && (
        <WalletDetailModal
          wallet={modalWallet}
          accountNumber={modalAccount.number}
          holderName={modalAccount.holder}
          recent={modalRecent}
          hideBalances={hideBalances}
          onToggleHideBalances={onToggleHideBalances}
          onClose={() => setModalWalletName(null)}
          onQuickEntry={onQuickEntryFromWallet}
          onEditAccountNumber={() => onGoto('settings')}
          onToast={onToast}
        />
      )}
    </div>
  );
}
