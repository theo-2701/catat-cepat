import type {
  AddResponse,
  AppSettings,
  DailyPlanDay,
  DailyPlanItem,
  DailySummary,
  SummaryData,
  SummaryResponse,
  TransactionType,
  WireTransaction,
} from '../types/finance';
import { ymd } from './financeCore';

const MOCK_DB_KEY = 'owawink.mockDb.v1';

interface MockTxRow {
  id: string;
  timestamp: string;
  date: string;
  type: TransactionType;
  wallet: string;
  category: string;
  amount: number;
  notes: string;
  goal: string;
}

interface MockDatabase {
  balances: Record<string, number>;
  expense: Array<{ name: string; icon: string }>;
  income: Array<{ name: string; icon: string }>;
  goals: Array<{ name: string; target: number; saved: number }>;
  defaultWallet: string;
  plan: Record<string, number>;
  tx: MockTxRow[];
  seen: Record<string, string[]>;
  nextId: number;
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return ymd(d);
}

function txTypeOf(db: MockDatabase, category: string): TransactionType {
  if (category === 'Tabungan') return 'Saving';
  if (category === 'Transfer') return 'Transfer';
  return db.income.some((c) => c.name === category) ? 'Income' : 'Expense';
}

function makeRow(
  db: MockDatabase,
  item: {
    date: string;
    category: string;
    wallet: string;
    amount: number;
    notes?: string;
    goal?: string;
    to?: string;
  },
): MockTxRow {
  const type = txTypeOf(db, item.category);
  return {
    id: `TX-${String(db.nextId++).padStart(5, '0')}`,
    timestamp: new Date().toISOString(),
    date: item.date,
    type,
    wallet: item.wallet,
    category: item.category,
    amount: item.amount,
    notes: item.notes || '',
    goal: type === 'Transfer' ? item.to || '' : item.goal || '',
  };
}

function seedMockDb(): MockDatabase {
  const db: MockDatabase = {
    balances: {
      Superbank: 2450000,
      BCA: 5200000,
      'CIMB Niaga': 1250000,
      Seabank: 850000,
      Jago: 1500000,
      GoPay: 215000,
      OVO: 165000,
      ShopeePay: 390000,
      Cash: 350000,
    },
    expense: [
      { name: 'Makan & Minum', icon: 'utensils' },
      { name: 'Transportasi', icon: 'bike' },
      { name: 'Belanja', icon: 'shopping-bag' },
      { name: 'Tagihan', icon: 'receipt' },
      { name: 'Hiburan', icon: 'film' },
      { name: 'Kesehatan', icon: 'heart-pulse' },
      { name: 'Donasi/Persembahan', icon: 'hand-heart' },
      { name: 'Jalan-Jalan', icon: 'compass' },
      { name: 'Lainnya', icon: 'package' },
      { name: 'Tabungan', icon: 'piggy-bank' },
      { name: 'Transfer', icon: 'arrow-left-right' },
    ],
    income: [
      { name: 'Gaji', icon: 'briefcase' },
      { name: 'Bonus', icon: 'gift' },
      { name: 'Freelance', icon: 'laptop' },
    ],
    goals: [
      { name: 'Dana Darurat', target: 30000000, saved: 14500000 },
      { name: 'Liburan Jepang', target: 25000000, saved: 6200000 },
      { name: 'Upgrade Laptop', target: 18000000, saved: 7800000 },
    ],
    defaultWallet: 'Superbank',
    plan: {
      'Makan & Minum': 2500000,
      Transportasi: 800000,
      Belanja: 1000000,
      Tagihan: 1200000,
      Hiburan: 500000,
    },
    tx: [],
    seen: {},
    nextId: 1,
  };

  const sample: Array<[number, string, string, number, string, string, string]> = [
    [12, 'Gaji', 'BCA', 9500000, 'Gaji bulanan', '', ''],
    [10, 'Tagihan', 'BCA', 650000, 'Listrik & internet rumah', '', ''],
    [6, 'Tabungan', 'Superbank', 1000000, 'Setoran rutin bulan ini', 'Dana Darurat', ''],
    [4, 'Belanja', 'ShopeePay', 235000, 'Snack & kebutuhan Aiko', '', ''],
    [3, 'Transfer', 'BCA', 500000, 'Top up saldo harian', '', 'GoPay'],
    [2, 'Transportasi', 'GoPay', 38000, 'Gojek ke kantor', '', ''],
    [1, 'Makan & Minum', 'Superbank', 72000, 'Makan siang bareng tim', '', ''],
    [0, 'Makan & Minum', 'Cash', 25000, 'Kopi susu pagi', '', ''],
  ];

  for (const [ago, category, wallet, amount, notes, goal, to] of sample) {
    db.tx.push(makeRow(db, { date: daysAgo(ago), category, wallet, amount, notes, goal, to }));
  }

  return db;
}

function loadMockDb(): MockDatabase {
  try {
    const raw = localStorage.getItem(MOCK_DB_KEY);
    if (raw) return JSON.parse(raw) as MockDatabase;
  } catch {
    // Fall through to seed
  }
  const db = seedMockDb();
  saveMockDb(db);
  return db;
}

function saveMockDb(db: MockDatabase): void {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
}

function buildDailyPlan(db: MockDatabase, today: string): DailySummary {
  const [yy, mm, dd] = today.split('-').map(Number);
  const t = new Date(yy, mm - 1, dd);
  const start = new Date(t.getFullYear(), t.getMonth() - (t.getDate() >= 25 ? 0 : 1), 25);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 24);

  const ngantor: Array<[string, number, string]> = [
    ['Grab (Ngantor)', 32000, 'Transportasi'],
    ['KRL (Ngantor)', 10000, 'Transportasi'],
    ['Angkot (Ngantor)', 5000, 'Transportasi'],
  ];
  const byDay: Record<number, Array<[string, number, string]>> = {
    1: [['Jajan (Ngantor)', 15000, 'Makan & Minum']],
    2: [['Makan (Ngantor)', 25000, 'Makan & Minum']],
    3: [['Jajan (Ngantor)', 15000, 'Makan & Minum']],
    4: [['Makan (Ngantor)', 25000, 'Makan & Minum']],
    5: [['Kopi Jumat', 25000, 'Makan & Minum']],
    6: [['Makanan anjing Aiko', 30000, 'Belanja'], ['Makan akhir pekan', 45000, 'Makan & Minum']],
    0: [
      ['Grab (Gereja)', 55000, 'Transportasi'],
      ['KRL (Gereja)', 10000, 'Transportasi'],
      ['Makan/Jajan', 50000, 'Makan & Minum'],
      ['Persembahan', 25000, 'Donasi/Persembahan'],
    ],
  };

  const cats = ['Transportasi', 'Makan & Minum', 'Belanja', 'Donasi/Persembahan', 'Jalan-Jalan'];
  let sundays = 0;
  const days: DailyPlanDay[] = [];

  for (let d = new Date(start); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const w = d.getDay();
    const items: DailyPlanItem[] = [];
    if (w >= 1 && w <= 5) {
      for (const [name, amount, category] of ngantor) {
        items.push({ name, amount, category, wallet: 'Superbank', ngantor: true });
      }
    }
    for (const [name, amount, category] of byDay[w] || []) {
      items.push({ name, amount, category, wallet: 'Superbank', ngantor: false });
    }
    if (w === 0 && ++sundays <= 2) {
      items.push({ name: 'Jalan-Jalan', amount: 250000, category: 'Jalan-Jalan', wallet: 'Seabank', ngantor: false });
    }
    const date = ymd(d);
    const onDay = db.tx.filter((x) => x.date === date);
    days.push({
      date,
      budget: items.reduce((a, it) => a + it.amount, 0),
      spent: onDay
        .filter((x) => x.type === 'Expense' && cats.includes(x.category))
        .reduce((a, x) => a + x.amount, 0),
      saved: onDay
        .filter((x) => x.type === 'Saving' && String(x.notes).startsWith('Sisa harian'))
        .reduce((a, x) => a + x.amount, 0),
      items,
    });
  }

  return {
    tab: 'PLANNER Excel',
    start: ymd(start),
    end: ymd(end),
    today,
    note: 'Sisa harian',
    categories: cats,
    days,
  };
}

function buildSummary(db: MockDatabase): SummaryData {
  const today = ymd(new Date());
  const monthPrefix = today.slice(0, 7);
  const monthTx = db.tx.filter((t) => t.date.slice(0, 7) === monthPrefix);
  const sum = (list: MockTxRow[], type: TransactionType) =>
    list.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);

  const bal: Record<string, number> = { ...db.balances };
  const uses: Record<string, number> = {};
  const goalAdds: Record<string, number> = {};

  for (const t of db.tx) {
    uses[t.wallet] = (uses[t.wallet] || 0) + 1;
    if (t.type === 'Income') {
      bal[t.wallet] = (bal[t.wallet] || 0) + t.amount;
    } else if (t.type === 'Expense') {
      bal[t.wallet] = (bal[t.wallet] || 0) - t.amount;
    } else if (t.type === 'Saving') {
      bal[t.wallet] = (bal[t.wallet] || 0) - t.amount;
      if (t.goal) goalAdds[t.goal] = (goalAdds[t.goal] || 0) + t.amount;
    } else if (t.type === 'Transfer') {
      bal[t.wallet] = (bal[t.wallet] || 0) - t.amount;
      if (t.goal) bal[t.goal] = (bal[t.goal] || 0) + t.amount;
    }
  }

  const demoAccounts: Record<string, { account: string; holder?: string }> = {
    BCA: { account: '1234567890', holder: 'Theo Wijaya' },
    Superbank: { account: '900188245102', holder: 'Theo Wijaya' },
    GoPay: { account: '081234567890', holder: 'Theo Wijaya' },
  };

  const last = db.tx.reduce((a, t) => (t.date > a ? t.date : a), '');

  return {
    user: 'theo@owawink.id',
    today,
    wallets: Object.keys(db.balances).map((name) => ({
      name,
      balance: bal[name] ?? 0,
      uses: uses[name] || 0,
      ...(demoAccounts[name] || {}),
    })),
    defaultWallet: db.defaultWallet,
    expense: db.expense,
    income: db.income,
    goals: db.goals.map((g) => ({
      ...g,
      saved: g.saved + (goalAdds[g.name] || 0) - (g.name === 'Dana Darurat' ? 1000000 : 0),
    })),
    recent: db.tx
      .slice()
      .sort((a, b) => (b.date + b.timestamp).localeCompare(a.date + a.timestamp))
      .slice(0, 60)
      .map((t) => ({
        id: t.id,
        date: t.date,
        type: t.type,
        wallet: t.wallet,
        cat: t.category,
        amount: t.amount,
        notes: t.notes,
        goal: t.goal,
      })),
    stats: {
      monthIn: sum(monthTx, 'Income'),
      monthOut: sum(monthTx, 'Expense'),
      todayOut: sum(db.tx.filter((t) => t.date === today), 'Expense'),
      daysSince: last
        ? Math.round((new Date(today).getTime() - new Date(last).getTime()) / 86400000)
        : null,
    },
    plan: Object.entries(db.plan).map(([category, planned]) => ({
      category,
      planned,
      actual: monthTx
        .filter((t) => t.type === 'Expense' && t.category === category)
        .reduce((a, t) => a + t.amount, 0),
    })),
    daily: buildDailyPlan(db, today),
  };
}

function validateWireItem(db: MockDatabase, it: WireTransaction): string {
  const cats = [...db.expense, ...db.income].map((c) => c.name).concat('Tabungan', 'Transfer');
  const wallets = Object.keys(db.balances);
  if (!it || !it.clientId) return 'clientId kosong';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(it.date || '')) return 'Format tanggal harus yyyy-mm-dd';
  if (typeof it.amount !== 'number' || !(it.amount > 0)) return 'Jumlah harus angka > 0';
  if (!cats.includes(it.category)) return `Kategori "${it.category}" tidak dikenal`;
  if (!wallets.includes(it.wallet)) return `Dompet "${it.wallet}" tidak dikenal`;
  if (it.category === 'Transfer' && (!wallets.includes(it.to) || it.to === it.wallet)) {
    return 'Dompet tujuan transfer tidak valid';
  }
  if (it.category === 'Tabungan' && !it.goal) return 'Goal tabungan kosong';
  if (/#gagal/i.test(it.notes || '')) return 'Simulasi error dari server (#gagal)';
  return '';
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function resetMockDatabase(): void {
  localStorage.removeItem(MOCK_DB_KEY);
}

export async function apiFetchSummary(settings: AppSettings): Promise<SummaryResponse> {
  if (settings.mock) {
    await delay(180);
    if (!navigator.onLine || settings.mockDown) {
      throw new Error('Server tidak terjangkau (simulasi offline)');
    }
    if (settings.token === 'salah') {
      return { ok: false, error: 'Token tidak valid' };
    }
    return { ok: true, data: buildSummary(loadMockDb()) };
  }

  if (!settings.url || !settings.token) {
    throw new Error('URL Web App atau Token belum diisi di Pengaturan.');
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(settings.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'summary', token: settings.token }),
      signal: ctrl.signal,
    });
    const text = await res.text();
    try {
      return JSON.parse(text) as SummaryResponse;
    } catch {
      throw new Error(
        `Respons bukan JSON (HTTP ${res.status}). Pastikan Web App di-deploy dengan akses "Siapa saja".`,
      );
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Server terlalu lama merespons');
    }
    throw err instanceof Error ? err : new Error('Server tidak terjangkau');
  } finally {
    clearTimeout(timer);
  }
}

export async function apiAddTransactions(
  settings: AppSettings,
  items: WireTransaction[],
): Promise<AddResponse> {
  if (settings.mock) {
    await delay(200);
    if (!navigator.onLine || settings.mockDown) {
      throw new Error('Server tidak terjangkau (simulasi offline)');
    }
    if (settings.token === 'salah') {
      return { ok: false, error: 'Token tidak valid' };
    }
    const db = loadMockDb();
    const results = items.map((it) => {
      if (it && db.seen[it.clientId]) {
        return { clientId: it.clientId, status: 'duplicate' as const, ids: db.seen[it.clientId] };
      }
      const error = validateWireItem(db, it);
      if (error) {
        return { clientId: it.clientId, status: 'error' as const, ids: [], error };
      }
      const r = makeRow(db, it);
      db.tx.push(r);
      db.seen[it.clientId] = [r.id];
      return { clientId: it.clientId, status: 'saved' as const, ids: [r.id] };
    });
    saveMockDb(db);
    return { ok: true, results };
  }

  if (!settings.url || !settings.token) {
    throw new Error('URL Web App atau Token belum diisi di Pengaturan.');
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(settings.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'add', token: settings.token, items }),
      signal: ctrl.signal,
    });
    const text = await res.text();
    try {
      return JSON.parse(text) as AddResponse;
    } catch {
      throw new Error(`Respons bukan JSON (HTTP ${res.status}).`);
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Server terlalu lama merespons');
    }
    throw err instanceof Error ? err : new Error('Server tidak terjangkau');
  } finally {
    clearTimeout(timer);
  }
}
