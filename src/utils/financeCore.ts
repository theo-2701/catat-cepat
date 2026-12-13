import type {
  AddResponse,
  DailyNudgeResult,
  DailyStatusResult,
  DailySummary,
  EntryDraft,
  OutboxItem,
  TransactionItem,
  TransactionType,
  ValidationError,
  WireTransaction,
} from '../types/finance';

export const SAVING_CAT = 'Tabungan';
export const TRANSFER_CAT = 'Transfer';
export const DAILY_NOTE = 'Sisa harian';
export const DAILY_NUDGE_HOUR = 19;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_FULL = [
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
const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/**
 * Parses Indonesian currency shortcuts like "25000", "25.000", "25k", "25rb",
 * "1,5jt", "1.250.000,50", "Rp 30rb".
 * Returns a rounded integer, null for empty input, NaN when unreadable.
 */
export function parseAmount(raw: string | number | null | undefined): number | null {
  const s = String(raw ?? '')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/^rp\.?/, '');
  if (!s) return null;
  const m = /^([0-9.,]*[0-9][0-9.,]*)(k|rb|ribu|jt|juta)?$/.exec(s);
  if (!m) return NaN;
  const suffix = m[2];
  const mult = !suffix ? 1 : suffix === 'jt' || suffix === 'juta' ? 1e6 : 1e3;
  let num = m[1];
  const dots = (num.match(/\./g) || []).length;
  const commas = (num.match(/,/g) || []).length;

  if (dots && commas) {
    const dec = num.lastIndexOf('.') > num.lastIndexOf(',') ? '.' : ',';
    num = num.split(dec === '.' ? ',' : '.').join('').replace(dec, '.');
  } else if (dots + commas > 1) {
    const sep = dots ? '.' : ',';
    if (!new RegExp(`^\\d{1,3}(\\${sep}\\d{3})+$`).test(num)) return NaN;
    num = num.split(sep).join('');
  } else if (dots + commas === 1) {
    const [a, b] = num.split(dots ? '.' : ',');
    num = !suffix && b.length === 3 && a ? a + b : `${a || '0'}.${b || '0'}`;
  }

  const n = Number(num) * mult;
  return Number.isFinite(n) ? Math.round(n) : NaN;
}

/**
 * Formats live numeric input with Indonesian thousands dots (e.g., "150000" -> "150.000",
 * "1500000" -> "1.500.000") while leaving shorthand ("25rb", "50k", "1,5jt") untouched.
 */
export function formatAmountInput(raw: string): string {
  const trimmed = String(raw ?? '').trimStart();
  if (!trimmed) return '';
  // Preserve shorthand suffixes (rb/k/jt) or decimal commas untouched
  if (/[a-zA-Z,]/.test(trimmed)) return trimmed;
  // Format pure digits/dots/spaces with thousands separator dots
  if (/^[\d.\s]+$/.test(trimmed)) {
    const digits = trimmed.replace(/\D/g, '');
    if (!digits) return '';
    const normalized = digits.replace(/^0+(?=\d)/, '');
    return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  return trimmed;
}

export function toWire(it: OutboxItem): WireTransaction {
  return {
    clientId: it.clientId,
    date: it.date,
    amount: it.amount,
    category: it.category,
    wallet: it.wallet,
    notes: it.notes || '',
    goal: it.goal || '',
    to: it.to || '',
  };
}

export function settleBatch(
  batch: OutboxItem[],
  json: AddResponse | null | undefined,
): { sent: string[]; failed: Array<{ item: OutboxItem; error: string }>; fatal: string } {
  if (!json || !json.ok) {
    const error = (json && json.error) || 'Server menolak permintaan';
    return { sent: [], failed: batch.map((item) => ({ item, error })), fatal: error };
  }
  const byId = new Map((json.results || []).map((r) => [r.clientId, r]));
  const sent: string[] = [];
  const failed: Array<{ item: OutboxItem; error: string }> = [];
  for (const item of batch) {
    const r = byId.get(item.clientId);
    if (r && (r.status === 'saved' || r.status === 'duplicate')) {
      sent.push(item.clientId);
    } else {
      failed.push({
        item,
        error: (r && r.error) || 'Tidak ada hasil dari server untuk transaksi ini',
      });
    }
  }
  return { sent, failed, fatal: '' };
}

export function validateEntry(e: EntryDraft): ValidationError | null {
  if (e.amount === null) {
    return { field: 'amount', short: 'Isi jumlah dulu', error: 'Isi jumlah transaksi.' };
  }
  if (!Number.isFinite(e.amount) || e.amount <= 0) {
    return { field: 'amount', short: 'Jumlah tidak valid', error: 'Jumlah harus angka lebih dari 0.' };
  }
  if (!e.category) {
    return { field: 'category', short: 'Pilih kategori', error: 'Pilih kategori dulu.' };
  }
  if (!e.wallet) {
    return { field: 'wallet', short: 'Pilih dompet', error: 'Pilih dompet dulu.' };
  }
  if (e.type === 'Saving' && !e.goal) {
    return { field: 'goal', short: 'Pilih goal tabungan', error: 'Pilih atau tulis goal tabungan.' };
  }
  if (e.type === 'Transfer' && !e.to) {
    return { field: 'to', short: 'Pilih dompet tujuan', error: 'Pilih dompet tujuan.' };
  }
  if (e.type === 'Transfer' && e.to === e.wallet) {
    return {
      field: 'to',
      short: 'Dompet tujuan sama',
      error: 'Dompet asal dan tujuan tidak boleh sama.',
    };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date || '')) {
    return { field: 'date', short: 'Pilih tanggal', error: 'Pilih tanggal.' };
  }
  return null;
}

export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function parseYmd(s: string | null | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

export function dayLabel(date: string, today: string): string {
  const d = parseYmd(date);
  const t = parseYmd(today);
  if (!d || !t) return String(date || '');
  const diff = Math.round((t.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Kemarin';
  const yearSuffix = d.getFullYear() === t.getFullYear() ? '' : ` ${d.getFullYear()}`;
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}${yearSuffix}`;
}

export function monthLabel(today: string | undefined): string {
  const d = parseYmd(today) || new Date();
  return `${MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}`;
}

export function groupByDay<T extends { date: string }>(
  items: T[],
  today: string,
): Array<{ date: string; label: string; items: T[] }> {
  const groups = new Map<string, { date: string; label: string; items: T[] }>();
  const sorted = items
    .slice()
    .sort((a, b) => String(b.date).slice(0, 10).localeCompare(String(a.date).slice(0, 10)));
  for (const it of sorted) {
    const key = String(it.date).slice(0, 10);
    if (!groups.has(key)) {
      groups.set(key, { date: key, label: dayLabel(key, today), items: [] });
    }
    groups.get(key)!.items.push(it);
  }
  return [...groups.values()];
}

export function formatRp(n: number | string | null | undefined, sign?: '+' | '-'): string {
  const num = Number(n) || 0;
  const v = Math.round(Math.abs(num)).toLocaleString('id-ID');
  const neg = sign === undefined ? num < 0 : sign === '-';
  return `${neg ? '−' : sign === '+' ? '+' : ''}Rp${v}`;
}

export function formatShort(n: number): string {
  const v = Number(n) || 0;
  if (Math.abs(v) < 1e6) return formatRp(v);
  const jt = (Math.round(Math.abs(v) / 1e5) / 10).toString().replace('.', ',');
  return `${v < 0 ? '−' : ''}Rp${jt}jt`;
}

export function firstName(user: string | undefined): string {
  const word = String(user || '')
    .trim()
    .split('@')[0]
    .split(/[\s._-]+/)[0];
  return word ? word[0].toUpperCase() + word.slice(1) : '';
}

export function isValidAccount(s: string): boolean {
  return /^\+?[0-9 .-]*$/.test(String(s || '').trim());
}

export function cleanAccount(s: string): string {
  const t = String(s || '').trim();
  return (t.startsWith('+') ? '+' : '') + t.replace(/\D/g, '');
}

export function groupDigits(s: string): string {
  const c = cleanAccount(s);
  const plus = c.startsWith('+') ? '+' : '';
  return plus + (c.slice(plus.length).match(/.{1,4}/g) || []).join(' ');
}

export function dailyStatus(
  daily: DailySummary | undefined,
  date: string,
  outbox: OutboxItem[],
  off: string[],
): DailyStatusResult | null {
  if (!daily || !Array.isArray(daily.days)) return null;
  const day = daily.days.find((d) => d.date === date);
  if (!day) return null;
  const all = Array.isArray(day.items) ? day.items : [];
  const isOff = (off || []).includes(date);
  const items = all.filter((it) => !(isOff && it.ngantor));
  const budget = items.reduce((a, it) => a + (Number(it.amount) || 0), 0);
  const cats = new Set(daily.categories || []);
  const note = daily.note || DAILY_NOTE;
  let spent = Number(day.spent) || 0;
  let saved = Number(day.saved) || 0;
  for (const it of outbox || []) {
    if (it.date !== date) continue;
    if (it.type === 'Expense' && cats.has(it.category)) spent += Number(it.amount) || 0;
    if (it.type === 'Saving' && String(it.notes || '').startsWith(note)) {
      saved += Number(it.amount) || 0;
    }
  }
  return {
    date,
    budget,
    spent,
    saved,
    items,
    off: isOff,
    canOff: all.some((it) => it.ngantor),
    left: budget - spent - saved,
    over: Math.max(0, spent - budget),
  };
}

export function dailyNudge(
  daily: DailySummary | undefined,
  now: Date,
  outbox: OutboxItem[],
  off: string[],
  dismissed: string[],
): DailyNudgeResult | null {
  const skip = new Set(dismissed || []);
  const today = ymd(now);
  const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const cands: Array<[string, 'today' | 'yesterday']> = [];
  if (now.getHours() >= DAILY_NUDGE_HOUR) cands.push([today, 'today']);
  cands.push([ymd(y), 'yesterday']);
  for (const [date, when] of cands) {
    if (skip.has(date)) continue;
    const s = dailyStatus(daily, date, outbox, off);
    if (s && s.left > 0) return { date, amount: s.left, when };
  }
  return null;
}

export function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates an Excel-ready CSV matching the Money Tracker `_DATABASE` sheet columns.
 */
export function exportTransactionsToCsv(transactions: TransactionItem[]): string {
  const header = ['ID', 'Tanggal', 'Tipe', 'Dompet', 'Kategori', 'Jumlah', 'Catatan', 'Goal/Tujuan'];
  const rows = transactions.map((tx) =>
    [
      tx.id,
      tx.date,
      tx.type,
      tx.wallet,
      tx.cat,
      tx.amount,
      tx.notes,
      tx.goal,
    ]
      .map(escapeCsvCell)
      .join(','),
  );
  return `\uFEFF${header.join(',')}\n${rows.join('\n')}`;
}

export function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

export interface ImportedCsvRow {
  date: string;
  type: TransactionType;
  wallet: string;
  category: string;
  amount: number;
  notes: string;
  goal: string;
  to: string;
}

export function parseImportedCsv(csvText: string): ImportedCsvRow[] {
  const cleaned = csvText.replace(/^\uFEFF/, '').trim();
  if (!cleaned) return [];
  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const result: ImportedCsvRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 6) continue;
    const [, date, rawType, wallet, category, rawAmount, notes = '', goalOrTo = ''] = cols;
    const amount = parseAmount(rawAmount);
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !amount || amount <= 0 || !wallet || !category) {
      continue;
    }
    const type: TransactionType =
      rawType === 'Income' || rawType === 'Saving' || rawType === 'Transfer' ? rawType : 'Expense';
    result.push({
      date,
      type,
      wallet,
      category,
      amount,
      notes,
      goal: type === 'Saving' ? goalOrTo : '',
      to: type === 'Transfer' ? goalOrTo : '',
    });
  }
  return result;
}
