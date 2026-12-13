import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Download,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  OutboxItem,
  SummaryData,
  TransactionType,
  ViewName,
} from '../types/finance';
import { formatRp, groupByDay, ymd } from '../utils/financeCore';
import { CategoryIcon, getCategoryStyle } from '../utils/categoryIcon';
import { OwaWinkMascot } from './OwaWinkMascot';
import { PageHeader } from './PageHeader';

interface TerakhirViewProps {
  summary: SummaryData | null;
  outbox: OutboxItem[];
  summaryAt: number | null;
  syncing: boolean;
  onRetrySync: () => void;
  onEditOutbox: (clientId: string) => void;
  onDeleteOutbox: (clientId: string) => void;
  onExportCsv: () => void;
  onGoto: (view: ViewName) => void;
}

type TypeFilter = 'all' | 'Expense' | 'Income' | 'Move';

export function TerakhirView({
  summary,
  outbox,
  summaryAt,
  syncing,
  onRetrySync,
  onEditOutbox,
  onDeleteOutbox,
  onExportCsv,
  onGoto,
}: TerakhirViewProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const today = summary?.today || ymd(new Date());
  const allRecent = summary?.recent || [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRecent.filter((tx) => {
      if (typeFilter === 'Expense' && tx.type !== 'Expense') return false;
      if (typeFilter === 'Income' && tx.type !== 'Income') return false;
      if (typeFilter === 'Move' && tx.type !== 'Saving' && tx.type !== 'Transfer') return false;
      if (!q) return true;
      return (
        tx.cat.toLowerCase().includes(q) ||
        tx.wallet.toLowerCase().includes(q) ||
        tx.notes.toLowerCase().includes(q) ||
        tx.goal.toLowerCase().includes(q)
      );
    });
  }, [allRecent, query, typeFilter]);

  const groups = useMemo(() => groupByDay(filtered, today), [filtered, today]);

  const formatTxSign = (type: TransactionType): '+' | '-' | undefined => {
    if (type === 'Income') return '+';
    if (type === 'Expense') return '-';
    return undefined;
  };

  return (
    <div className="w-full">
      <PageHeader
        section="Terakhir"
        title="Riwayat & Antrean"
        subtitle="Cari transaksi, kelola catatan yang belum terkirim, atau unduh CSV siap Excel."
        action={
          <button
            type="button"
            onClick={onExportCsv}
            disabled={allRecent.length === 0}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold bg-[var(--brand)] text-[var(--brand-on)] hover:bg-[var(--brand-hover)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Unduh Excel (CSV)</span>
          </button>
        }
      />

      {/* Outbox Queue Section */}
      {outbox.length > 0 && (
        <section className="bg-[var(--surface)] border border-[var(--brand-soft-border)] rounded-2xl p-5 sm:p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">
                Menunggu kirim ({outbox.length})
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Tersimpan aman di perangkat dan akan otomatis terkirim ke Sheet saat online.
              </p>
            </div>
            <button
              type="button"
              onClick={onRetrySync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[var(--brand)] text-[var(--brand-on)] text-xs font-semibold hover:bg-[var(--brand-hover)] transition-all whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Kirim sekarang</span>
            </button>
          </div>

          <ul className="divide-y divide-[var(--border)]">
            {outbox.map((item) => {
              const isErr = item.status === 'error';
              const isConfirming = confirmDeleteId === item.clientId;
              return (
                <li key={item.clientId} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isErr
                          ? 'bg-[var(--negative-soft)] text-[var(--negative)]'
                          : 'bg-[var(--brand-soft)] text-[var(--brand)]'
                      }`}
                    >
                      {isErr ? (
                        <AlertCircle className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Clock className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink)]">
                        {item.category}{' '}
                        <span className="font-num font-bold text-[var(--brand)]">
                          · {formatRp(item.amount, formatTxSign(item.type))}
                        </span>
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        {item.date} · {item.wallet}
                        {item.to ? ` → ${item.to}` : ''}
                        {item.goal ? ` · ${item.goal}` : ''}
                        {item.notes ? ` · ${item.notes}` : ''}
                      </p>
                      {isErr && item.error && (
                        <p className="text-xs font-medium text-[var(--negative)] mt-1">
                          Ditolak server: {item.error}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditOutbox(item.clientId)}
                      aria-label={`Ubah catatan ${item.category}`}
                      className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-all whitespace-nowrap"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ubah</span>
                    </button>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDeleteOutbox(item.clientId);
                          }}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--negative)] text-white text-xs font-semibold whitespace-nowrap"
                        >
                          Ya, hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[var(--border)] text-xs text-[var(--ink-secondary)]"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.clientId)}
                        aria-label={`Hapus catatan ${item.category}`}
                        className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--negative)] hover:bg-[var(--negative-soft)] transition-all whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            aria-label="Cari transaksi"
            placeholder="Cari catatan, kategori, atau dompet..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none focus:border-[var(--brand)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Bersihkan pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter jenis transaksi"
          className="flex items-center gap-1 p-1 bg-[var(--surface-subtle)] rounded-xl overflow-x-auto"
        >
          {(
            [
              ['all', 'Semua'],
              ['Expense', 'Keluar'],
              ['Income', 'Masuk'],
              ['Move', 'Pindah / Tabung'],
            ] as const
          ).map(([val, label]) => {
            const active = typeFilter === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => setTypeFilter(val)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--brand)] text-[var(--brand-on)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Transaction Ledger */}
      {groups.length === 0 ? (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-10 text-center flex flex-col items-center gap-4">
          <OwaWinkMascot mood="wave" size={84} />
          <div>
            <p className="text-base font-semibold text-[var(--ink)]">
              {allRecent.length === 0
                ? 'Belum ada catatan transaksi'
                : 'Tidak ada transaksi yang cocok dengan filter'}
            </p>
            <p className="text-sm text-[var(--ink-secondary)] mt-1">
              {allRecent.length === 0
                ? 'Yuk mulai catat transaksi pertamamu bersama OwaWink!'
                : 'Coba ubah kata kunci pencarian atau pilih filter Semua.'}
            </p>
          </div>
          {allRecent.length === 0 ? (
            <button
              type="button"
              onClick={() => onGoto('catat')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--brand)] text-[var(--brand-on)] text-sm font-semibold hover:bg-[var(--brand-hover)] transition-all"
            >
              Catat sekarang
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setTypeFilter('all');
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[var(--border-strong)] text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-all"
            >
              Reset filter
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => {
            const dayTotalOut = group.items
              .filter((t) => t.type === 'Expense')
              .reduce((a, t) => a + t.amount, 0);

            return (
              <section
                key={group.date}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-[var(--surface-subtle)]/70 border-b border-[var(--border)] flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[var(--ink)]">{group.label}</h2>
                  <span className="text-xs font-num text-[var(--ink-muted)]">
                    {group.items.length} catatan
                    {dayTotalOut > 0 ? ` · Keluar ${formatRp(dayTotalOut)}` : ''}
                  </span>
                </div>

                <ul className="divide-y divide-[var(--border)]">
                  {group.items.map((tx) => {
                    const sign = formatTxSign(tx.type);
                    const typeLabel =
                      tx.type === 'Income'
                        ? 'Masuk'
                        : tx.type === 'Saving'
                          ? 'Tabungan'
                          : tx.type === 'Transfer'
                            ? 'Transfer'
                            : 'Keluar';

                    return (
                      <li
                        key={tx.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--surface-subtle)]/40 transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${getCategoryStyle(tx.cat).tile}`}
                          >
                            <CategoryIcon name={tx.cat} className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[var(--ink)] truncate">
                              {tx.cat}
                            </p>
                            <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                              <span>{typeLabel}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{tx.wallet}</span>
                              {tx.type === 'Transfer' && tx.goal && (
                                <>
                                  <span aria-hidden="true"> → </span>
                                  <span>{tx.goal}</span>
                                </>
                              )}
                              {tx.type === 'Saving' && tx.goal && (
                                <>
                                  <span aria-hidden="true"> · </span>
                                  <span>{tx.goal}</span>
                                </>
                              )}
                              {tx.notes && (
                                <>
                                  <span aria-hidden="true"> · </span>
                                  <span className="text-[var(--ink-secondary)]">{tx.notes}</span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p
                            data-testid="terakhir-tx-amount"
                            className={`font-num text-sm sm:text-base font-bold whitespace-nowrap ${
                              tx.type === 'Income'
                                ? 'text-[var(--positive)]'
                                : tx.type === 'Expense'
                                  ? 'text-[var(--ink)]'
                                  : 'text-[var(--brand)]'
                            }`}
                          >
                            {formatRp(tx.amount, sign)}
                          </p>
                          <p className="text-[11px] font-num text-[var(--ink-muted)]">{tx.id}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {summaryAt && (
        <p className="text-xs text-[var(--ink-muted)] text-center mt-6">
          Terakhir disinkronkan pada{' '}
          {new Date(summaryAt).toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      )}
    </div>
  );
}
