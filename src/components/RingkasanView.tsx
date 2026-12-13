import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Home,
  PiggyBank,
  RefreshCw,
} from 'lucide-react';
import type {
  DailyNudgeResult,
  DailyStatusResult,
  SummaryData,
  ViewName,
} from '../types/finance';
import { formatRp, monthLabel } from '../utils/financeCore';
import { CategoryIcon } from '../utils/categoryIcon';
import { BalanceMaskToggle, displayRp } from './BalanceMaskToggle';
import { OwaWinkMascot } from './OwaWinkMascot';
import { PageHeader } from './PageHeader';

interface RingkasanViewProps {
  summary: SummaryData | null;
  outboxCount: number;
  summaryAt: number | null;
  todayStatus: DailyStatusResult | null;
  nudge: DailyNudgeResult | null;
  syncing: boolean;
  hideBalances: boolean;
  onToggleHideBalances: () => void;
  onSync: () => void;
  onToggleWfh: () => void;
  onSaveLeftover: (amount: number, date: string) => void;
  onDismissNudge: (date: string) => void;
  onGoto: (view: ViewName) => void;
}

export function RingkasanView({
  summary,
  outboxCount,
  summaryAt,
  todayStatus,
  nudge,
  syncing,
  hideBalances,
  onToggleHideBalances,
  onSync,
  onToggleWfh,
  onSaveLeftover,
  onDismissNudge,
  onGoto,
}: RingkasanViewProps) {
  if (!summary) {
    return (
      <div className="w-full">
        <PageHeader
          section="Ringkasan"
          title="Ringkasan Keuangan"
          subtitle="Pantau arus kas bulanan, budget harian, dan target tabunganmu."
          action={
            <button
              type="button"
              onClick={onSync}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold bg-[var(--brand)] text-[var(--brand-on)] hover:bg-[var(--brand-hover)] transition-all whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>Sinkron sekarang</span>
            </button>
          }
        />
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-10 text-center flex flex-col items-center gap-4">
          <OwaWinkMascot mood="wave" size={88} />
          <p className="text-base font-semibold text-[var(--ink)]">
            Belum ada ringkasan tersimpan
          </p>
          <p className="text-sm text-[var(--ink-secondary)] max-w-md">
            Tekan tombol sinkron saat online atau aktifkan Mode Demo di Pengaturan untuk melihat data contoh.
          </p>
        </div>
      </div>
    );
  }

  const income = Number(summary.stats?.monthIn) || 0;
  const expense = Number(summary.stats?.monthOut) || 0;
  const todayOut = Number(summary.stats?.todayOut) || 0;
  const remaining = income - expense;

  const hasOverBudget = (summary.plan || []).some((p) => p.actual > p.planned);
  const hasMinusWallet = (summary.wallets || []).some((w) => w.balance < 0);
  const isWorried = remaining < 0 || hasOverBudget || hasMinusWallet;

  const todayPct =
    todayStatus && todayStatus.budget > 0
      ? Math.min(100, Math.round((todayStatus.spent / todayStatus.budget) * 100))
      : 0;

  return (
    <div className="w-full">
      <PageHeader
        section="Ringkasan"
        title={`Ringkasan ${monthLabel(summary.today)}`}
        subtitle="Semua angka ditarik langsung dari Sheet Money Tracker dengan status budget real-time."
        action={
          <button
            type="button"
            onClick={onSync}
            disabled={syncing}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium bg-[var(--surface)] border border-[var(--border)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 text-[var(--brand)] ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{syncing ? 'Menyinkronkan…' : 'Perbarui Data'}</span>
          </button>
        }
      />

      {/* Monthly Hero Summary Card */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-7 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                Sisa arus kas bulan ini · {monthLabel(summary.today)}
              </p>
              <BalanceMaskToggle
                hidden={hideBalances}
                onToggle={onToggleHideBalances}
                size="sm"
              />
            </div>
            <p
              data-testid="ringkasan-remaining"
              className={`font-num text-3xl sm:text-4xl font-bold mt-1.5 ${
                remaining < 0 && !hideBalances ? 'text-[var(--negative)]' : 'text-[var(--ink)]'
              }`}
            >
              {displayRp(formatRp(remaining), hideBalances)}
            </p>
            <p className="text-xs text-[var(--ink-secondary)] mt-2 flex items-center gap-1.5">
              {isWorried ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--negative)] shrink-0" aria-hidden="true" />
                  <span>Ada kategori lewat budget atau saldo minus — yuk dicek pelan-pelan.</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--positive)] shrink-0" aria-hidden="true" />
                  <span>Arus kas dan budget bulan ini dalam kondisi sehat.</span>
                </>
              )}
            </p>
          </div>
          <OwaWinkMascot mood={isWorried ? 'worried' : 'idle'} size={84} />
        </div>

        {/* 3-Column KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pt-5">
          <div>
            <p className="text-xs font-medium text-[var(--ink-muted)] flex items-center gap-1.5">
              <ArrowDownLeft className="w-3.5 h-3.5 text-[var(--positive)]" aria-hidden="true" />
              <span>Total Pemasukan</span>
            </p>
            <p className="font-num text-xl font-bold text-[var(--positive)] mt-1">
              {displayRp(`+${formatRp(income)}`, hideBalances)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--ink-muted)] flex items-center gap-1.5">
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--negative)]" aria-hidden="true" />
              <span>Total Pengeluaran</span>
            </p>
            <p className="font-num text-xl font-bold text-[var(--ink)] mt-1">
              {displayRp(`−${formatRp(expense)}`, hideBalances)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--ink-muted)] flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5 text-[var(--brand)]" aria-hidden="true" />
              <span>Keluar Hari Ini</span>
            </p>
            <p className="font-num text-xl font-bold text-[var(--ink)] mt-1">
              {displayRp(formatRp(todayOut), hideBalances)}
            </p>
          </div>
        </div>

        {(outboxCount > 0 || summaryAt) && (
          <p className="text-xs text-[var(--ink-muted)] mt-5 pt-4 border-t border-[var(--border)]">
            {outboxCount > 0 ? `${outboxCount} catatan antrean belum masuk hitungan Sheet · ` : ''}
            {summaryAt
              ? `Terakhir sinkron ${new Date(summaryAt).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}`
              : ''}
          </p>
        )}
      </section>

      {/* Two-column Content Grid: Daily Budget + Category Plans & Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Budget Engine Card */}
        <section className="lg:col-span-6 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[var(--ink)]">Budget Harian</h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                {summary.daily
                  ? `Periode ${summary.daily.start} s/d ${summary.daily.end}`
                  : 'Belum ada jadwal planner'}
              </p>
            </div>
            {todayStatus?.canOff && (
              <button
                type="button"
                onClick={onToggleWfh}
                aria-pressed={todayStatus.off}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all whitespace-nowrap ${
                  todayStatus.off
                    ? 'bg-[var(--brand)] border-[var(--brand)] text-[var(--brand-on)]'
                    : 'bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--ink)] hover:border-[var(--brand)]'
                }`}
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{todayStatus.off ? 'Mode WFH / Libur aktif' : 'Tandai WFH / libur'}</span>
              </button>
            )}
          </div>

          {todayStatus ? (
            <>
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {todayStatus.over > 0 ? 'Melewati budget hari ini' : 'Sisa budget hari ini'}
                  </p>
                  <p
                    data-testid="daily-budget-left"
                    className={`font-num text-2xl font-bold mt-0.5 ${
                      todayStatus.over > 0 ? 'text-[var(--negative)]' : 'text-[var(--ink)]'
                    }`}
                  >
                    {todayStatus.over > 0
                      ? `−${formatRp(todayStatus.over)}`
                      : formatRp(Math.max(0, todayStatus.left))}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[var(--ink-muted)]">Terpakai / Plafon</p>
                  <p className="font-num text-sm font-semibold text-[var(--ink)] mt-0.5">
                    {formatRp(todayStatus.spent)} / {formatRp(todayStatus.budget)}
                  </p>
                </div>
              </div>

              <div className="h-2.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    todayStatus.over > 0 ? 'bg-[var(--negative)]' : 'bg-[var(--brand)]'
                  }`}
                  style={{ width: `${todayPct}%` }}
                />
              </div>

              {/* Planned Items for Today */}
              <div className="pt-2">
                <p className="text-xs font-medium text-[var(--ink-muted)] mb-2.5">
                  Rincian pos harian ({todayStatus.items.length} item)
                </p>
                {todayStatus.items.length === 0 ? (
                  <p className="text-sm text-[var(--ink-secondary)] py-2">
                    Semua pos ngantor dinonaktifkan karena hari ini ditandai WFH / libur.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--border)]">
                    {todayStatus.items.map((item, idx) => (
                      <li key={`${item.name}-${idx}`} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--ink)] truncate">{item.name}</p>
                          <p className="text-xs text-[var(--ink-muted)]">
                            {item.category} · {item.wallet}
                            {item.ngantor ? ' · Hari Ngantor' : ''}
                          </p>
                        </div>
                        <span className="font-num text-sm font-semibold text-[var(--ink)] whitespace-nowrap">
                          {formatRp(item.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Save Leftover Nudge (either scheduled nudge or direct save button if leftover > 0) */}
              {(nudge || todayStatus.left > 0) && (
                <div className="p-4 rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-soft-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--brand-ink)]">
                      {nudge
                        ? `Ada sisa ${formatRp(nudge.amount)} (${nudge.when === 'today' ? 'hari ini' : 'kemarin'})`
                        : `Ada sisa budget ${formatRp(todayStatus.left)} hari ini`}
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      Masukin ke Dana Darurat aja supaya langsung tercatat di Excel?
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onSaveLeftover(
                          nudge ? nudge.amount : todayStatus.left,
                          nudge ? nudge.date : todayStatus.date,
                        )
                      }
                      className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--brand)] text-[var(--brand-on)] hover:bg-[var(--brand-hover)] transition-all whitespace-nowrap"
                    >
                      Tabung sisa
                    </button>
                    {nudge && (
                      <button
                        type="button"
                        onClick={() => onDismissNudge(nudge.date)}
                        className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface)] transition-all whitespace-nowrap"
                      >
                        Nanti
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-[var(--ink-secondary)]">
              Data budget harian belum tersedia di periode ini.
            </p>
          )}
        </section>

        {/* Right Column: Category Budget Plan + Savings Goals */}
        <div className="lg:col-span-6 space-y-6">
          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[var(--ink)]">Budget per Kategori</h2>
              <span className="text-xs text-[var(--ink-muted)] font-num">
                {summary.plan.length} pos
              </span>
            </div>

            <ul className="space-y-4">
              {summary.plan.map((p) => {
                const ratio = p.planned > 0 ? p.actual / p.planned : 0;
                const pct = Math.min(100, Math.round(ratio * 100));
                const isOver = p.actual > p.planned;
                const isNear = !isOver && ratio >= 0.8;
                return (
                  <li key={p.category} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CategoryIcon name={p.category} className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                        <span className="text-sm font-semibold text-[var(--ink)] truncate">
                          {p.category}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-semibold whitespace-nowrap ${
                          isOver
                            ? 'text-[var(--negative)]'
                            : isNear
                              ? 'text-[var(--warning)]'
                              : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {isOver ? 'Lewat budget' : isNear ? 'Hampir habis' : `${pct}%`}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOver
                            ? 'bg-[var(--negative)]'
                            : isNear
                              ? 'bg-[var(--warning)]'
                              : 'bg-[var(--brand)]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] font-num">
                      <span>Terpakai {formatRp(p.actual)}</span>
                      <span>Plafon {formatRp(p.planned)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Savings Goals */}
          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <PiggyBank className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[var(--ink)]">Target Tabungan</h2>
              </div>
              <button
                type="button"
                onClick={() => onGoto('catat')}
                className="text-xs font-semibold text-[var(--brand)] hover:underline"
              >
                Tambah setoran
              </button>
            </div>

            {summary.goals.length === 0 ? (
              <p className="text-sm text-[var(--ink-muted)]">Belum ada goal tabungan di Sheet.</p>
            ) : (
              <ul className="space-y-4">
                {summary.goals.map((g) => {
                  const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
                  return (
                    <li key={g.name} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--ink)]">{g.name}</span>
                        <span className="text-xs font-num font-semibold text-[var(--brand)]">{pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--brand)] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] font-num">
                        <span>Terkumpul {displayRp(formatRp(g.saved), hideBalances)}</span>
                        <span>Target {displayRp(formatRp(g.target), hideBalances)}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
