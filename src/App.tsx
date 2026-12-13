import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Clock,
  Moon,
  PlusCircle,
  RefreshCw,
  Settings,
  Sun,
  Wallet,
} from 'lucide-react';
import type {
  AppSettings,
  LocalAccountStore,
  MascotMood,
  OutboxItem,
  SummaryData,
  TransactionType,
  ViewName,
} from './types/finance';
import {
  DAILY_NOTE,
  SAVING_CAT,
  TRANSFER_CAT,
  dailyNudge,
  dailyStatus,
  dayLabel,
  exportTransactionsToCsv,
  firstName,
  formatAmountInput,
  parseAmount,
  parseImportedCsv,
  settleBatch,
  toWire,
  validateEntry,
  ymd,
} from './utils/financeCore';
import {
  apiAddTransactions,
  apiFetchSummary,
  resetMockDatabase,
} from './utils/mockApi';
import { OwaWink2DMark, OwaWinkLogo } from './components/OwaWinkLogo';
import { CatatView, type EntryFormState } from './components/CatatView';
import { RingkasanView } from './components/RingkasanView';
import { DompetView } from './components/DompetView';
import { TerakhirView } from './components/TerakhirView';
import { PengaturanView } from './components/PengaturanView';

const LS = {
  settings: 'owawink.settings.v1',
  outbox: 'owawink.outbox.v1',
  summary: 'owawink.summary.v1',
  accounts: 'owawink.accounts.v1',
  wfhOff: 'owawink.dailyOff.v1',
  dismissed: 'owawink.dailyDismissed.v1',
  lastWallet: 'owawink.lastWallet.v1',
  theme: 'owawink.theme.v1',
  hideBalances: 'owawink.hideBalances.v1',
};

const UNDO_MS = 4000;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * First run after the switch from Catat Cepat (same GitHub Pages origin, so the same localStorage):
 * reuse its Apps Script URL and token instead of starting in demo mode.
 */
function legacyCatatCepatSettings(): AppSettings {
  try {
    const url = (localStorage.getItem('cc.apiUrl') || '').trim();
    const token = localStorage.getItem('cc.token') || '';
    if (url && token) return { url, token, mock: localStorage.getItem('cc.mock') === '1', mockDown: false };
  } catch {
    /* storage blocked: fall through to demo */
  }
  return { url: '', token: '', mock: true, mockDown: false };
}

interface ToastState {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const NAV_ITEMS: Array<{ id: ViewName; label: string; icon: typeof PlusCircle }> = [
  { id: 'catat', label: 'Catat', icon: PlusCircle },
  { id: 'ringkasan', label: 'Ringkasan', icon: BarChart3 },
  { id: 'dompet', label: 'Dompet', icon: Wallet },
  { id: 'terakhir', label: 'Terakhir', icon: Clock },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

export default function App() {
  const [view, setView] = useState<ViewName>(() => {
    const hash = window.location.hash.replace('#', '') as ViewName;
    return NAV_ITEMS.some((n) => n.id === hash) ? hash : 'catat';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(LS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [hideBalances, setHideBalances] = useState<boolean>(() => {
    return localStorage.getItem(LS.hideBalances) === '1';
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const base = readJson<AppSettings>(LS.settings, legacyCatatCepatSettings());
    const params = new URLSearchParams(window.location.search);
    if (params.has('mock')) {
      base.mock = params.get('mock') !== '0';
    }
    return base;
  });

  const [summary, setSummary] = useState<SummaryData | null>(() => {
    const cached = readJson<{ data: SummaryData; savedAt: number } | null>(LS.summary, null);
    return cached?.data || null;
  });
  const [summaryAt, setSummaryAt] = useState<number | null>(() => {
    const cached = readJson<{ data: SummaryData; savedAt: number } | null>(LS.summary, null);
    return cached?.savedAt || null;
  });

  const [outbox, setOutbox] = useState<OutboxItem[]>(() => readJson<OutboxItem[]>(LS.outbox, []));
  const [accounts, setAccounts] = useState<LocalAccountStore>(() =>
    readJson<LocalAccountStore>(LS.accounts, { holder: '', numbers: {} }),
  );
  const [dailyOff, setDailyOff] = useState<string[]>(() => readJson<string[]>(LS.wfhOff, []));
  const [dismissedNudges, setDismissedNudges] = useState<string[]>(() =>
    readJson<string[]>(LS.dismissed, []),
  );

  const [syncing, setSyncing] = useState(false);
  const [serverState, setServerState] = useState<'ok' | 'unreachable' | 'error' | null>(null);
  const [mascotBounce, setMascotBounce] = useState(false);
  const [happyUntil, setHappyUntil] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  const heldIdsRef = useRef<Set<string>>(new Set());
  const toastTimerRef = useRef<number | null>(null);
  const outboxRef = useRef<OutboxItem[]>(outbox);
  const settingsRef = useRef<AppSettings>(settings);

  useEffect(() => {
    outboxRef.current = outbox;
    localStorage.setItem(LS.outbox, JSON.stringify(outbox));
  }, [outbox]);

  useEffect(() => {
    settingsRef.current = settings;
    localStorage.setItem(LS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(LS.accounts, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem(LS.wfhOff, JSON.stringify(dailyOff));
  }, [dailyOff]);

  useEffect(() => {
    localStorage.setItem(LS.dismissed, JSON.stringify(dismissedNudges));
  }, [dismissedNudges]);

  useEffect(() => {
    localStorage.setItem(LS.theme, theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(LS.hideBalances, hideBalances ? '1' : '0');
  }, [hideBalances]);

  const toggleHideBalances = useCallback(() => {
    setHideBalances((prev) => !prev);
  }, []);

  const [form, setForm] = useState<EntryFormState>(() => ({
    mode: 'out',
    amountRaw: '',
    category: '',
    wallet: localStorage.getItem(LS.lastWallet) || 'Superbank',
    to: '',
    goal: '',
    dateMode: 'today',
    pickedDate: ymd(new Date()),
    notes: '',
    notesOpen: false,
    editingId: null,
    formError: '',
  }));

  const showToast = useCallback(
    (message: string, options?: { ms?: number; actionLabel?: string; onAction?: () => void }) => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      const id = Date.now();
      setToast({
        id,
        message,
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((cur) => (cur?.id === id ? null : cur));
      }, options?.ms ?? 3400);
    },
    [],
  );

  const navigate = useCallback((next: ViewName) => {
    setView(next);
    if (window.location.hash !== `#${next}`) {
      window.history.replaceState(null, '', `#${next}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace('#', '') as ViewName;
      if (NAV_ITEMS.some((n) => n.id === hash)) setView(hash);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const triggerCelebrate = useCallback(() => {
    setHappyUntil(Date.now() + 2600);
    setMascotBounce(false);
    window.requestAnimationFrame(() => setMascotBounce(true));
    window.setTimeout(() => setMascotBounce(false), 500);
  }, []);

  const syncAll = useCallback(
    async (overrideSettings?: AppSettings, quiet = true) => {
      const cfg = overrideSettings || settingsRef.current;
      if (!cfg.mock && (!cfg.url || !cfg.token)) {
        if (!quiet) showToast('Isi URL & Token Sheet di Pengaturan dulu.');
        return { ok: false, message: 'URL atau Token Sheet belum diisi.' };
      }

      setSyncing(true);
      try {
        // 1. Push any non-held outbox items
        const readyToSend = outboxRef.current.filter((it) => !heldIdsRef.current.has(it.clientId));
        if (readyToSend.length > 0) {
          const addRes = await apiAddTransactions(cfg, readyToSend.map(toWire));
          const settled = settleBatch(readyToSend, addRes);
          const sentSet = new Set(settled.sent);
          const failMap = new Map(settled.failed.map((f) => [f.item.clientId, f.error]));

          setOutbox((prev) =>
            prev
              .filter((it) => !sentSet.has(it.clientId))
              .map((it) =>
                failMap.has(it.clientId)
                  ? { ...it, status: 'error', error: failMap.get(it.clientId) || 'Gagal' }
                  : it,
              ),
          );
        }

        // 2. Fetch fresh summary
        const sumRes = await apiFetchSummary(cfg);
        if (!sumRes.ok || !sumRes.data) {
          const msg = sumRes.error || 'Gagal mengambil ringkasan dari Sheet.';
          setServerState('error');
          if (!quiet) showToast(msg);
          return { ok: false, message: msg };
        }

        const nowTs = Date.now();
        setSummary(sumRes.data);
        setSummaryAt(nowTs);
        setServerState('ok');
        localStorage.setItem(LS.summary, JSON.stringify({ data: sumRes.data, savedAt: nowTs }));

        if (!quiet) {
          showToast(cfg.mock ? 'Data demo OwaWink diperbarui.' : 'Sinkron ke Sheet berhasil!');
        }
        return {
          ok: true,
          message: cfg.mock
            ? 'Tersambung ke Mode Demo OwaWink.'
            : `Tersambung ke Sheet (${sumRes.data.user || 'akun terverifikasi'}).`,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Server tidak terjangkau';
        setServerState('unreachable');
        if (!quiet) showToast(msg);
        return { ok: false, message: msg };
      } finally {
        setSyncing(false);
      }
    },
    [showToast],
  );

  // Initial sync on mount
  useEffect(() => {
    void syncAll(undefined, true);
  }, [syncAll]);

  // Derived daily budget & mascot mood
  const todayStr = ymd(new Date());
  const todayStatus = useMemo(
    () => dailyStatus(summary?.daily, todayStr, outbox, dailyOff),
    [summary?.daily, todayStr, outbox, dailyOff],
  );

  const nudge = useMemo(
    () => dailyNudge(summary?.daily, new Date(), outbox, dailyOff, dismissedNudges),
    [summary?.daily, outbox, dailyOff, dismissedNudges],
  );

  const mascotMood: MascotMood = useMemo(() => {
    if (Date.now() < happyUntil) return 'happy';
    if (!navigator.onLine || settings.mockDown) return 'sleepy';
    if (serverState === 'unreachable' || serverState === 'error') return 'worried';
    if (outbox.some((o) => o.status === 'error')) return 'worried';
    if (!settings.mock && (!settings.url || !settings.token)) return 'wave';
    return 'idle';
  }, [happyUntil, settings.mockDown, settings.mock, settings.url, settings.token, serverState, outbox]);

  // Submit new or edited entry
  const handleSubmitEntry = useCallback(() => {
    const incomeNames = (summary?.income || []).map((c) => c.name);
    const type: TransactionType | '' = !form.category
      ? ''
      : form.category === SAVING_CAT
        ? 'Saving'
        : form.category === TRANSFER_CAT
          ? 'Transfer'
          : incomeNames.includes(form.category)
            ? 'Income'
            : 'Expense';

    const effectiveDate = (() => {
      if (form.dateMode === 'yesterday') {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        return ymd(d);
      }
      if (form.dateMode === 'pick') return form.pickedDate || ymd(new Date());
      return ymd(new Date());
    })();

    const parsed = parseAmount(form.amountRaw);
    const err = validateEntry({
      amount: parsed,
      category: form.category,
      type,
      wallet: form.wallet,
      goal: type === 'Saving' ? form.goal : '',
      to: type === 'Transfer' ? form.to : '',
      date: effectiveDate,
      notes: form.notes.trim(),
    });
    if (err || !parsed || !type) {
      setForm((prev) => ({ ...prev, formError: err?.error || 'Data belum lengkap.' }));
      return;
    }

    const clientId =
      form.editingId ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `ow-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

    const newItem: OutboxItem = {
      clientId,
      date: effectiveDate,
      amount: parsed,
      category: form.category,
      type,
      wallet: form.wallet,
      notes: form.notes.trim(),
      goal: type === 'Saving' ? form.goal : '',
      to: type === 'Transfer' ? form.to : '',
      createdAt: Date.now(),
      status: 'pending',
      error: '',
    };

    localStorage.setItem(LS.lastWallet, form.wallet);
    const wasEditing = Boolean(form.editingId);

    setOutbox((prev) => {
      const exists = prev.some((x) => x.clientId === clientId);
      const next = exists
        ? prev.map((x) => (x.clientId === clientId ? newItem : x))
        : [newItem, ...prev];
      outboxRef.current = next;
      return next;
    });

    setForm((prev) => ({
      ...prev,
      amountRaw: '',
      category: '',
      to: '',
      goal: '',
      notes: '',
      notesOpen: false,
      editingId: null,
      formError: '',
    }));

    triggerCelebrate();

    if (wasEditing) {
      showToast('Perubahan tersimpan, mengirim ke Sheet…');
      void syncAll(undefined, true);
      return;
    }

    // Hold briefly to allow Undo before syncing
    heldIdsRef.current.add(clientId);
    showToast('Tersimpan! Menunggu sinkron.', {
      ms: UNDO_MS,
      actionLabel: 'Batalkan',
      onAction: () => {
        if (heldIdsRef.current.delete(clientId)) {
          setOutbox((prev) => prev.filter((x) => x.clientId !== clientId));
          showToast('Catatan dibatalkan.');
        } else {
          showToast('Sudah terkirim ke Sheet.');
        }
      },
    });

    window.setTimeout(() => {
      if (!heldIdsRef.current.delete(clientId)) return;
      void syncAll(undefined, true);
    }, UNDO_MS);
  }, [form, summary, showToast, syncAll, triggerCelebrate]);

  const handleEditOutbox = useCallback(
    (clientId: string) => {
      const it = outbox.find((x) => x.clientId === clientId);
      if (!it) return;
      const today = ymd(new Date());
      const mode =
        it.type === 'Income'
          ? 'in'
          : it.type === 'Saving' || it.type === 'Transfer'
            ? 'move'
            : 'out';
      const dateMode =
        it.date === today ? 'today' : dayLabel(it.date, today) === 'Kemarin' ? 'yesterday' : 'pick';
      setForm({
        mode,
        amountRaw: formatAmountInput(String(it.amount)),
        category: it.category,
        wallet: it.wallet,
        to: it.to || '',
        goal: it.goal || '',
        dateMode,
        pickedDate: it.date,
        notes: it.notes || '',
        notesOpen: Boolean(it.notes),
        editingId: clientId,
        formError: it.error ? `Ditolak server: ${it.error}` : '',
      });
      navigate('catat');
    },
    [outbox, navigate],
  );

  const handleDeleteOutbox = useCallback(
    (clientId: string) => {
      heldIdsRef.current.delete(clientId);
      setOutbox((prev) => prev.filter((x) => x.clientId !== clientId));
      if (form.editingId === clientId) {
        setForm((prev) => ({ ...prev, editingId: null, formError: '' }));
      }
      showToast('Catatan dihapus dari antrean.');
    },
    [form.editingId, showToast],
  );

  const handleToggleWfh = useCallback(() => {
    setDailyOff((prev) => {
      const has = prev.includes(todayStr);
      const next = has ? prev.filter((d) => d !== todayStr) : [...prev, todayStr];
      showToast(has ? 'Mode hari ngantor diaktifkan kembali.' : 'Hari ini ditandai WFH / libur.');
      return next;
    });
  }, [todayStr, showToast]);

  const handleSaveLeftover = useCallback(
    (amount: number, date: string) => {
      const defaultGoal =
        summary?.goals.find((g) => /darurat/i.test(g.name))?.name || summary?.goals[0]?.name || 'Dana Darurat';
      setForm((prev) => ({
        ...prev,
        mode: 'move',
        category: SAVING_CAT,
        amountRaw: formatAmountInput(String(amount)),
        goal: defaultGoal,
        dateMode: 'today',
        notes: `${summary?.daily?.note || DAILY_NOTE} ${date}`,
        notesOpen: true,
        editingId: null,
        formError: '',
      }));
      navigate('catat');
    },
    [summary, navigate],
  );

  const handleQuickEntryFromWallet = useCallback(
    (walletName: string) => {
      setForm((prev) => ({ ...prev, wallet: walletName }));
      navigate('catat');
    },
    [navigate],
  );

  const handleExportCsv = useCallback(() => {
    const txs = summary?.recent || [];
    if (txs.length === 0) {
      showToast('Belum ada transaksi untuk diekspor.');
      return;
    }
    const csv = exportTransactionsToCsv(txs);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `owawink-money-tracker-${ymd(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Berhasil mengunduh ${txs.length} transaksi (format Excel CSV).`);
  }, [summary, showToast]);

  const handleImportCsvText = useCallback(
    async (csvText: string) => {
      const rows = parseImportedCsv(csvText);
      if (rows.length === 0) {
        showToast('Tidak ada baris valid yang ditemukan di file CSV.');
        return;
      }
      const newItems: OutboxItem[] = rows.map((r, idx) => ({
        clientId: `csv-${Date.now()}-${idx}`,
        date: r.date,
        amount: r.amount,
        category: r.category,
        type: r.type,
        wallet: r.wallet,
        notes: r.notes,
        goal: r.goal,
        to: r.to,
        createdAt: Date.now() + idx,
        status: 'pending',
        error: '',
      }));
      setOutbox((prev) => {
        const next = [...newItems, ...prev];
        outboxRef.current = next;
        return next;
      });
      showToast(`${newItems.length} transaksi dari CSV ditambahkan ke antrean.`);
      await syncAll(undefined, true);
    },
    [showToast, syncAll],
  );

  const handleSaveConnection = useCallback(
    async (url: string, token: string) => {
      const next: AppSettings = { ...settingsRef.current, url, token };
      setSettings(next);
      settingsRef.current = next;
      return await syncAll(next, true);
    },
    [syncAll],
  );

  const handleUpdateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      const next = { ...settingsRef.current, ...patch };
      setSettings(next);
      settingsRef.current = next;
      if ('mock' in patch) {
        void syncAll(next, true);
      }
    },
    [syncAll],
  );

  const handleResetDemo = useCallback(async () => {
    resetMockDatabase();
    setOutbox([]);
    outboxRef.current = [];
    setDailyOff([]);
    setDismissedNudges([]);
    await syncAll(undefined, true);
    showToast('Data demo OwaWink dikembalikan ke awal.');
  }, [syncAll, showToast]);

  const greetingName = firstName(summary?.user);
  const connectionCaption = settings.mock
    ? settings.mockDown
      ? 'Simulasi offline'
      : 'Mode Demo Excel'
    : settings.url && settings.token
      ? serverState === 'unreachable'
        ? 'Sheet tidak terjangkau'
        : 'Terhubung ke Sheet'
      : 'Belum terhubung Sheet';

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--ink)] flex flex-col lg:flex-row">
      {/* Desktop Persistent Sidebar (256px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[var(--surface)] border-r border-[var(--border)] px-4 py-5 z-30">
        {/* Top Brand Header: Static Minimalist 2D Owa Mark + OwaWink Wordmark */}
        <div className="px-2 pb-4 mb-4 border-b border-[var(--border)] flex items-center gap-2.5">
          <OwaWink2DMark size={36} />
          <OwaWinkLogo size="md" />
        </div>

        {/* Standardized 5-Page Navigation */}
        <nav aria-label="Menu utama" className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      active ? 'text-[var(--brand)]' : 'text-[var(--ink-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'terakhir' && outbox.length > 0 && (
                  <span className="font-num text-xs font-bold text-[var(--brand)]">
                    {outbox.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Compact User Greeting Footer Note */}
        {greetingName && (
          <div className="mt-4 mb-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] px-3.5 py-2.5">
            <p className="text-xs font-bold text-[var(--ink)]">Halo, {greetingName}</p>
            <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 leading-snug">
              Ketuk Aiko kapan saja untuk menyapa & melihat tips hemat.
            </p>
          </div>
        )}

        {/* Bottom Workspace Footer: Real Connection Caption + Theme Toggle */}
        <div className="pt-3 border-t border-[var(--border)] space-y-2.5 px-1">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)] px-2">
            <span className="truncate">{connectionCaption}</span>
            <button
              type="button"
              onClick={() => void syncAll(undefined, false)}
              disabled={syncing}
              aria-label="Sinkron sekarang"
              className="p-1.5 rounded-lg hover:bg-[var(--surface-subtle)] text-[var(--brand)] transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            className="w-full flex items-center justify-between min-h-[40px] px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors"
          >
            <span>Tema {theme === 'light' ? 'Terang' : 'Gelap'}</span>
            {theme === 'light' ? (
              <Moon className="w-3.5 h-3.5 text-[var(--brand)]" aria-hidden="true" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-[var(--brand)]" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Header (56px — Static Minimalist 2D Owa Mark + OwaWink Wordmark) */}
      <header className="lg:hidden sticky top-0 z-30 h-[56px] bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--border)] px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <OwaWink2DMark size={32} />
          <OwaWinkLogo size="sm" />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label={theme === 'light' ? 'Aktifkan tema gelap' : 'Aktifkan tema terang'}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => void syncAll(undefined, false)}
            disabled={syncing}
            aria-label="Sinkron sekarang"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--brand)] hover:bg-[var(--brand-soft)]"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {view === 'catat' && (
            <CatatView
              form={form}
              onChangeForm={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
              onSubmitEntry={handleSubmitEntry}
              onCancelEdit={() =>
                setForm((prev) => ({
                  ...prev,
                  editingId: null,
                  amountRaw: '',
                  category: '',
                  notes: '',
                  formError: '',
                }))
              }
              summary={summary}
              todayStatus={todayStatus}
              mascotMood={mascotMood}
              mascotBounce={mascotBounce}
              hideBalances={hideBalances}
              onToggleHideBalances={toggleHideBalances}
              syncing={syncing}
              onSync={() => void syncAll(undefined, false)}
              onGoto={navigate}
            />
          )}

          {view === 'ringkasan' && (
            <RingkasanView
              summary={summary}
              outboxCount={outbox.length}
              summaryAt={summaryAt}
              todayStatus={todayStatus}
              nudge={nudge}
              syncing={syncing}
              hideBalances={hideBalances}
              onToggleHideBalances={toggleHideBalances}
              onSync={() => void syncAll(undefined, false)}
              onToggleWfh={handleToggleWfh}
              onSaveLeftover={handleSaveLeftover}
              onDismissNudge={(date) => setDismissedNudges((prev) => [...prev, date])}
              onGoto={navigate}
            />
          )}

          {view === 'dompet' && (
            <DompetView
              summary={summary}
              accounts={accounts}
              hideBalances={hideBalances}
              onToggleHideBalances={toggleHideBalances}
              onGoto={navigate}
              onQuickEntryFromWallet={handleQuickEntryFromWallet}
              onToast={(msg) => showToast(msg)}
            />
          )}

          {view === 'terakhir' && (
            <TerakhirView
              summary={summary}
              outbox={outbox}
              summaryAt={summaryAt}
              syncing={syncing}
              onRetrySync={() => void syncAll(undefined, false)}
              onEditOutbox={handleEditOutbox}
              onDeleteOutbox={handleDeleteOutbox}
              onExportCsv={handleExportCsv}
              onGoto={navigate}
            />
          )}

          {view === 'settings' && (
            <PengaturanView
              settings={settings}
              accounts={accounts}
              summary={summary}
              outbox={outbox}
              theme={theme}
              onToggleTheme={setTheme}
              onSaveConnection={handleSaveConnection}
              onUpdateSettings={handleUpdateSettings}
              onSaveAccounts={setAccounts}
              onResetDemo={handleResetDemo}
              onExportCsv={handleExportCsv}
              onImportCsvText={handleImportCsvText}
              onToast={(msg) => showToast(msg)}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (60px height) */}
      <nav
        aria-label="Menu navigasi bawah"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-[60px] bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--border)] grid grid-cols-5 items-center px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[48px] gap-0.5 transition-colors relative ${
                active ? 'text-[var(--brand)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notification with Undo Support */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed z-50 left-4 right-4 bottom-[74px] lg:left-auto lg:right-6 lg:bottom-6 lg:w-auto max-w-md mx-auto bg-[#1C1714] dark:bg-[#F5F0EA] text-[#FAF8F5] dark:text-[#14110F] px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-4 text-sm font-medium"
        >
          <span>{toast.message}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={() => {
                toast.onAction?.();
                setToast(null);
              }}
              className="text-xs font-bold text-[#F0A45D] dark:text-[#B85D19] hover:underline whitespace-nowrap shrink-0"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
