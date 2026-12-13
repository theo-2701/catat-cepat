import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  RefreshCw,
} from 'lucide-react';
import type {
  DailyStatusResult,
  DateMode,
  EntryMode,
  MascotMood,
  SummaryData,
  TransactionItem,
  TransactionType,
  ViewName,
} from '../types/finance';
import {
  SAVING_CAT,
  TRANSFER_CAT,
  dayLabel,
  formatAmountInput,
  formatRp,
  formatShort,
  parseAmount,
  validateEntry,
  ymd,
} from '../utils/financeCore';
import { CategoryIcon, getCategoryStyle } from '../utils/categoryIcon';
import { getWalletCardDesign } from '../utils/walletMeta';
import { BalanceMaskToggle, displayRp } from './BalanceMaskToggle';
import { OwaWinkDatePicker } from './OwaWinkControls';
import { OwaWinkMascot } from './OwaWinkMascot';
import { PageHeader } from './PageHeader';

export interface EntryFormState {
  mode: EntryMode;
  amountRaw: string;
  category: string;
  wallet: string;
  to: string;
  goal: string;
  dateMode: DateMode;
  pickedDate: string;
  notes: string;
  notesOpen: boolean;
  editingId: string | null;
  formError: string;
}

interface CatatViewProps {
  form: EntryFormState;
  onChangeForm: (patch: Partial<EntryFormState>) => void;
  onSubmitEntry: () => void;
  onCancelEdit: () => void;
  summary: SummaryData | null;
  todayStatus: DailyStatusResult | null;
  mascotMood: MascotMood;
  mascotBounce: boolean;
  hideBalances: boolean;
  onToggleHideBalances: () => void;
  syncing: boolean;
  onSync: () => void;
  onGoto: (view: ViewName) => void;
}

const FALLBACK_EXPENSE = [
  'Makan & Minum',
  'Transportasi',
  'Belanja',
  'Tagihan',
  'Hiburan',
  'Kesehatan',
  'Lainnya',
];
const FALLBACK_INCOME = ['Gaji', 'Bonus', 'Freelance'];
const FALLBACK_WALLETS = ['BCA', 'Superbank', 'Seabank', 'GoPay', 'CIMB Niaga', 'Jago', 'OVO', 'ShopeePay', 'Cash'];
const PRIMARY_WALLET_ORDER = ['bca', 'superbank', 'seabank', 'gopay'];
const QUICK_AMOUNTS = [
  { label: '10rb', value: '10.000' },
  { label: '20rb', value: '20.000' },
  { label: '50rb', value: '50.000' },
  { label: '100rb', value: '100.000' },
];

export function CatatView({
  form,
  onChangeForm,
  onSubmitEntry,
  onCancelEdit,
  summary,
  todayStatus,
  mascotMood,
  mascotBounce,
  hideBalances,
  onToggleHideBalances,
  syncing,
  onSync,
  onGoto,
}: CatatViewProps) {
  const [moreCats, setMoreCats] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [touchedError, setTouchedError] = useState<string>('');

  const rawWallets = summary?.wallets?.length ? summary.wallets.map((w) => w.name) : FALLBACK_WALLETS;
  const wallets = [...rawWallets].sort((a, b) => {
    const ia = PRIMARY_WALLET_ORDER.indexOf(a.toLowerCase());
    const ib = PRIMARY_WALLET_ORDER.indexOf(b.toLowerCase());
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return 0;
  });
  const walletBalances = new Map((summary?.wallets || []).map((w) => [w.name, w.balance]));
  const expenseCats = (summary?.expense?.length ? summary.expense.map((c) => c.name) : FALLBACK_EXPENSE).filter(
    (c) => c !== SAVING_CAT && c !== TRANSFER_CAT,
  );
  const incomeCats = (summary?.income?.length ? summary.income.map((c) => c.name) : FALLBACK_INCOME).filter(
    (c) => c !== SAVING_CAT && c !== TRANSFER_CAT,
  );
  const goals = summary?.goals?.map((g) => g.name) || [];

  const allCats =
    form.mode === 'out'
      ? expenseCats
      : form.mode === 'in'
        ? incomeCats
        : [SAVING_CAT, TRANSFER_CAT];

  const primaryLimit = 6;
  const hiddenCount = Math.max(0, allCats.length - primaryLimit);
  const visibleCats =
    form.mode === 'out' && !moreCats && hiddenCount > 0 ? allCats.slice(0, primaryLimit) : allCats;

  const today = ymd(new Date());
  const effectiveDate = (() => {
    if (form.dateMode === 'yesterday') {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      return ymd(d);
    }
    if (form.dateMode === 'pick') return form.pickedDate || today;
    return today;
  })();

  const entryType: TransactionType | '' = (() => {
    if (!form.category) return '';
    if (form.category === SAVING_CAT) return 'Saving';
    if (form.category === TRANSFER_CAT) return 'Transfer';
    return incomeCats.includes(form.category) ? 'Income' : 'Expense';
  })();

  const parsedAmount = parseAmount(form.amountRaw);
  const validation = validateEntry({
    amount: parsedAmount,
    category: form.category,
    type: entryType,
    wallet: form.wallet,
    goal: entryType === 'Saving' ? form.goal : '',
    to: entryType === 'Transfer' ? form.to : '',
    date: effectiveDate,
    notes: form.notes.trim(),
  });

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (validation) {
      setTouchedError(validation.error);
      return;
    }
    setTouchedError('');
    onSubmitEntry();
  };

  const recentThree: TransactionItem[] = (summary?.recent || []).slice(0, 3);
  const budgetPct =
    todayStatus && todayStatus.budget > 0
      ? Math.min(100, Math.round((todayStatus.spent / todayStatus.budget) * 100))
      : 0;

  return (
    <div className="w-full">
      <PageHeader
        section="Catat"
        title={form.editingId ? 'Ubah Transaksi' : 'Catat Transaksi Cepat'}
        subtitle="Input dalam hitungan detik, otomatis tersinkron ke Money Tracker Excel & Spreadsheet."
        action={
          <button
            type="button"
            onClick={onSync}
            disabled={syncing}
            className="hidden lg:inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium bg-[var(--surface)] border border-[var(--border)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 text-[var(--brand)] ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{syncing ? 'Menyinkronkan…' : 'Sinkron Sheet'}</span>
          </button>
        }
      />

      {/* Two-column balanced desktop layout, single column mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Primary Quick Entry Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-6"
        >
          {form.editingId && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-soft-border)] text-sm">
              <span className="font-medium text-[var(--brand-ink)]">
                Sedang mengubah transaksi antrean
              </span>
              <button
                type="button"
                onClick={onCancelEdit}
                className="text-xs font-semibold text-[var(--brand)] hover:underline whitespace-nowrap"
              >
                Batalkan edit
              </button>
            </div>
          )}

          {/* Mode Segmented Control */}
          <div>
            <span className="block text-xs font-medium text-[var(--ink-muted)] mb-2">
              Jenis transaksi
            </span>
            <div
              role="radiogroup"
              aria-label="Jenis catatan"
              className="grid grid-cols-3 gap-1 p-1 bg-[var(--surface-subtle)] rounded-xl"
            >
              {(
                [
                  ['out', 'Keluar'],
                  ['in', 'Masuk'],
                  ['move', 'Pindah/Tabung'],
                ] as const
              ).map(([mode, label]) => {
                const active = form.mode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setTouchedError('');
                      setMoreCats(false);
                      onChangeForm({ mode, category: '', to: '', goal: '' });
                    }}
                    className={`min-h-[42px] px-1.5 sm:px-3 py-2 text-[13px] sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap truncate ${
                      active
                        ? 'bg-[var(--brand)] text-[var(--brand-on)] shadow-xs'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount Input + Quick Shortcuts */}
          <div>
            <label htmlFor="ow-amount" className="block text-xs font-medium text-[var(--ink-muted)] mb-2">
              Jumlah transaksi
            </label>
            <div className="relative flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] focus-within:border-[var(--brand)] focus-within:ring-2 focus-within:ring-[var(--brand)]/20 transition-all px-4">
              <span className="font-num text-lg font-semibold text-[var(--ink-muted)] mr-2 select-none">
                Rp
              </span>
              <input
                id="ow-amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={form.amountRaw}
                onChange={(e) => {
                  setTouchedError('');
                  onChangeForm({ amountRaw: formatAmountInput(e.target.value) });
                }}
                className="w-full py-3.5 bg-transparent font-num text-2xl sm:text-3xl font-bold text-[var(--ink)] placeholder:text-[var(--ink-muted)]/45 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
              <p
                data-testid="amount-preview"
                className={`text-xs font-medium font-num ${
                  parsedAmount && parsedAmount > 0
                    ? 'text-[var(--brand)]'
                    : parsedAmount !== null && !(parsedAmount > 0)
                      ? 'text-[var(--negative)]'
                      : 'text-[var(--ink-muted)]'
                }`}
              >
                {parsedAmount && parsedAmount > 0
                  ? `= ${formatRp(parsedAmount)}`
                  : parsedAmount === null
                    ? 'Bisa ketik 25rb, 50k, atau 1,5jt'
                    : 'Format jumlah tidak dikenali'}
              </p>

              <div className="flex items-center gap-1.5" role="group" aria-label="Jumlah cepat">
                {QUICK_AMOUNTS.map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    onClick={() => {
                      setTouchedError('');
                      onChangeForm({ amountRaw: q.value });
                    }}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold font-num bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)] active:scale-[0.97] transition-all whitespace-nowrap"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Category Grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span id="ow-cat-label" className="text-xs font-medium text-[var(--ink-muted)]">
                Kategori
              </span>
              {form.mode === 'out' && hiddenCount > 0 && (
                <button
                  type="button"
                  onClick={() => setMoreCats((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand)] hover:underline"
                >
                  <span>{moreCats ? 'Ringkas' : `Lainnya (+${hiddenCount})`}</span>
                  {moreCats ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
            <div
              role="radiogroup"
              aria-labelledby="ow-cat-label"
              className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
            >
              {visibleCats.map((cat) => {
                const selected = form.category === cat;
                const catStyle = getCategoryStyle(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setTouchedError('');
                      onChangeForm({ category: selected ? '' : cat });
                    }}
                    className={`group flex items-center gap-2.5 min-h-[48px] px-2.5 sm:px-3 py-2 rounded-xl border text-left text-[13px] sm:text-sm font-medium transition-all active:scale-[0.98] ${
                      selected
                        ? `${catStyle.selectedCard} font-semibold shadow-xs`
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-150 ${
                        selected ? 'scale-105' : 'group-hover:scale-105'
                      } ${catStyle.tile}`}
                    >
                      <CategoryIcon name={cat} className="w-4 h-4" />
                    </span>
                    <span className="truncate flex-1">{cat}</span>
                    {selected && (
                      <Check className="w-3.5 h-3.5 shrink-0 opacity-85" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conditional Goal Selector (Saving) */}
          {entryType === 'Saving' && (
            <div>
              <span id="ow-goal-label" className="block text-xs font-medium text-[var(--ink-muted)] mb-2">
                Goal tabungan
              </span>
              {goals.length > 0 ? (
                <div role="radiogroup" aria-labelledby="ow-goal-label" className="flex flex-wrap gap-2">
                  {goals.map((g) => {
                    const selected = form.goal === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setTouchedError('');
                          onChangeForm({ goal: g });
                        }}
                        className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-sm font-medium transition-all whitespace-nowrap ${
                          selected
                            ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand-ink)] font-semibold'
                            : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <input
                  type="text"
                  aria-labelledby="ow-goal-label"
                  placeholder="Nama goal tabungan (misal: Dana Darurat)"
                  value={form.goal}
                  onChange={(e) => onChangeForm({ goal: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--brand)]"
                />
              )}
            </div>
          )}

          {/* Wallet Selector — Horizontal Scrollable Strip with Balance Underneath */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5">
                <span id="ow-wallet-label" className="text-xs font-medium text-[var(--ink-muted)]">
                  {entryType === 'Transfer' ? 'Dari dompet' : 'Dompet'}
                </span>
                <BalanceMaskToggle
                  hidden={hideBalances}
                  onToggle={onToggleHideBalances}
                  size="sm"
                />
              </div>
              <span className="text-[11px] text-[var(--ink-muted)]">
                Geser untuk lihat semua →
              </span>
            </div>
            <div
              role="radiogroup"
              aria-labelledby="ow-wallet-label"
              data-testid="wallet-scroll-strip"
              className="flex gap-2.5 overflow-x-auto pb-2 -mx-1 px-1 snap-x"
            >
              {wallets.map((w) => {
                const selected = form.wallet === w;
                const bal = walletBalances.get(w);
                const design = getWalletCardDesign(w);
                return (
                  <button
                    key={w}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setTouchedError('');
                      onChangeForm({ wallet: w });
                    }}
                    className={`snap-start shrink-0 min-w-[118px] flex flex-col items-start justify-center gap-0.5 px-3.5 py-2.5 rounded-xl border text-left transition-all active:scale-[0.98] ${
                      selected
                        ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand-ink)] shadow-xs'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ background: design.background }}
                      />
                      <span>{w}</span>
                    </span>
                    {typeof bal === 'number' && (
                      <span
                        className={`text-[11px] font-num pl-3.5 whitespace-nowrap ${
                          bal < 0 && !hideBalances
                            ? 'text-[var(--negative)] font-semibold'
                            : selected
                              ? 'text-[var(--brand-ink)]/80 font-medium'
                              : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {displayRp(formatShort(bal), hideBalances)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conditional Destination Wallet (Transfer) — Horizontal Scrollable Strip */}
          {entryType === 'Transfer' && (
            <div>
              <span id="ow-to-label" className="block text-xs font-medium text-[var(--ink-muted)] mb-2">
                Ke dompet tujuan
              </span>
              <div
                role="radiogroup"
                aria-labelledby="ow-to-label"
                className="flex gap-2.5 overflow-x-auto pb-2 -mx-1 px-1 snap-x"
              >
                {wallets
                  .filter((w) => w !== form.wallet)
                  .map((w) => {
                    const selected = form.to === w;
                    const bal = walletBalances.get(w);
                    const design = getWalletCardDesign(w);
                    return (
                      <button
                        key={w}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setTouchedError('');
                          onChangeForm({ to: w });
                        }}
                        className={`snap-start shrink-0 min-w-[118px] flex flex-col items-start justify-center gap-0.5 px-3.5 py-2.5 rounded-xl border text-left transition-all active:scale-[0.98] ${
                          selected
                            ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand-ink)] shadow-xs'
                            : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ background: design.background }}
                          />
                          <span>{w}</span>
                        </span>
                        {typeof bal === 'number' && (
                          <span className="text-[11px] font-num pl-3.5 text-[var(--ink-muted)] whitespace-nowrap">
                            {displayRp(formatShort(bal), hideBalances)}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Date + Optional Notes row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-[var(--border)]">
            <div>
              <span id="ow-date-label" className="block text-xs font-medium text-[var(--ink-muted)] mb-2">
                Tanggal
              </span>
              <div role="radiogroup" aria-labelledby="ow-date-label" className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['today', 'Hari ini'],
                    ['yesterday', 'Kemarin'],
                    ['pick', form.dateMode === 'pick' && form.pickedDate ? dayLabel(form.pickedDate, today) : 'Pilih'],
                  ] as const
                ).map(([dm, lbl]) => {
                  const active = form.dateMode === dm;
                  return (
                    <button
                      key={dm}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        onChangeForm({
                          dateMode: dm,
                          pickedDate: dm === 'pick' && !form.pickedDate ? today : form.pickedDate,
                        });
                        setDatePickerOpen(dm === 'pick');
                      }}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all whitespace-nowrap ${
                        active
                          ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand-ink)]'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      {dm === 'pick' && <Calendar className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{lbl}</span>
                    </button>
                  );
                })}
              </div>
              {form.dateMode === 'pick' && datePickerOpen && (
                <OwaWinkDatePicker
                  value={form.pickedDate || today}
                  onChange={(nextDate) => onChangeForm({ pickedDate: nextDate })}
                  onClose={() => setDatePickerOpen(false)}
                />
              )}
            </div>

            <div>
              <label htmlFor="ow-notes" className="block text-xs font-medium text-[var(--ink-muted)] mb-2">
                Catatan (opsional)
              </label>
              <div className="relative flex items-center">
                <FileText className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="ow-notes"
                  type="text"
                  placeholder="Misal: Kopi susu pagi"
                  value={form.notes}
                  onChange={(e) => onChangeForm({ notes: e.target.value, notesOpen: true })}
                  className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none focus:border-[var(--brand)]"
                />
              </div>
            </div>
          </div>

          {/* Validation / Form Error */}
          {(touchedError || form.formError) && (
            <p
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-[var(--negative-soft)] text-[var(--negative)] text-sm font-medium"
            >
              {form.formError || touchedError}
            </p>
          )}

          {/* Primary Save CTA */}
          <button
            type="submit"
            aria-disabled={Boolean(validation)}
            className={`w-full min-h-[50px] px-5 py-3 rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
              validation
                ? 'bg-[var(--surface-subtle)] text-[var(--ink-muted)] border border-[var(--border)]'
                : 'bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-[var(--brand-on)]'
            }`}
          >
            {validation ? (
              <span>
                {form.editingId ? 'Simpan perubahan' : 'Simpan'} · {validation.short}
              </span>
            ) : (
              <>
                <Check className="w-5 h-5" aria-hidden="true" />
                <span>
                  {form.editingId ? 'Simpan perubahan' : 'Simpan'} {formatRp(parsedAmount || 0)}
                </span>
              </>
            )}
          </button>
        </form>

        {/* Right Side Context Column: Sticky on Desktop — Perched 3D Aiko + Today's Daily Budget + Recent 3 */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-4 lg:pt-8">
          {/* Today's Budget Card with Owa playfully perched on the top-right corner */}
          <div className="relative bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 pr-2">
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  Budget hari ini {todayStatus?.off ? '· WFH / Libur' : ''}
                </p>
                {todayStatus ? (
                  <>
                    <p
                      data-testid="catat-budget-amount"
                      className={`font-num text-2xl sm:text-[1.75rem] font-bold mt-1 ${
                        todayStatus.over > 0 ? 'text-[var(--negative)]' : 'text-[var(--ink)]'
                      }`}
                    >
                      {todayStatus.over > 0
                        ? `−${formatRp(todayStatus.over)}`
                        : formatRp(Math.max(0, todayStatus.left))}
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)] mt-1">
                      {todayStatus.over > 0
                        ? `Lewat budget dari ${formatRp(todayStatus.budget)}`
                        : `Tersisa dari ${formatRp(todayStatus.budget)} · Terpakai ${formatRp(todayStatus.spent)}`}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-[var(--ink-secondary)] mt-1">
                    Hubungkan Sheet untuk melihat budget harian otomatis.
                  </p>
                )}
              </div>
              <div className="-mt-12 sm:-mt-14 shrink-0">
                <OwaWinkMascot
                  mood={mascotMood}
                  size={96}
                  bounce={mascotBounce}
                  bubblePosition="left"
                  customTip={
                    todayStatus
                      ? todayStatus.over > 0
                        ? 'Waduh, budget hari ini kelewat sedikit — besok kita hemat ya!'
                        : `Heh heh heh~ Sisa budget hari ini ${formatRp(Math.max(0, todayStatus.left))}. Semangat!`
                      : undefined
                  }
                />
              </div>
            </div>

            {todayStatus && (
              <div className="mt-4">
                <div className="h-2 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      todayStatus.over > 0 ? 'bg-[var(--negative)]' : 'bg-[var(--brand)]'
                    }`}
                    style={{ width: `${budgetPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-[var(--ink-muted)] font-num">
                    {budgetPct}% terpakai hari ini
                  </span>
                  <button
                    type="button"
                    onClick={() => onGoto('ringkasan')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
                  >
                    <span>Detail budget</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Recent 3 Transactions Snapshot */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[var(--ink)]">Catatan terakhir</h2>
              <button
                type="button"
                onClick={() => onGoto('terakhir')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
              >
                <span>Lihat semua</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {recentThree.length === 0 ? (
              <p className="text-sm text-[var(--ink-muted)] py-4">
                Belum ada transaksi tercatat. Yuk catat yang pertama!
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {recentThree.map((tx) => {
                  const sign = tx.type === 'Income' ? '+' : tx.type === 'Expense' ? '-' : undefined;
                  return (
                    <li key={tx.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${getCategoryStyle(tx.cat).tile}`}
                        >
                          <CategoryIcon name={tx.cat} className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--ink)] truncate">
                            {tx.cat}
                          </p>
                          <p className="text-xs text-[var(--ink-muted)] truncate">
                            {tx.wallet}
                            {tx.notes ? ` · ${tx.notes}` : ''}
                            {tx.type === 'Transfer' && tx.goal ? ` → ${tx.goal}` : ''}
                            {tx.type === 'Saving' && tx.goal ? ` · ${tx.goal}` : ''}
                          </p>
                        </div>
                      </div>
                      <span
                        data-testid="catat-recent-tx-amount"
                        className={`font-num text-sm font-semibold whitespace-nowrap ${
                          tx.type === 'Income'
                            ? 'text-[var(--positive)]'
                            : tx.type === 'Expense'
                              ? 'text-[var(--ink)]'
                              : 'text-[var(--brand)]'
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
