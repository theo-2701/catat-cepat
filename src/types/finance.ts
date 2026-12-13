export type TransactionType = 'Expense' | 'Income' | 'Saving' | 'Transfer';
export type EntryMode = 'out' | 'in' | 'move';
export type DateMode = 'today' | 'yesterday' | 'pick';
export type ViewName = 'catat' | 'ringkasan' | 'dompet' | 'terakhir' | 'settings';
export type MascotMood = 'idle' | 'pant' | 'pantSmile' | 'happy' | 'sleepy' | 'worried' | 'wave';

export interface WalletInfo {
  name: string;
  balance: number;
  uses: number;
  account?: string;
  holder?: string;
}

export interface CategoryItem {
  name: string;
  icon?: string;
}

export interface GoalItem {
  name: string;
  target: number;
  saved: number;
}

export interface TransactionItem {
  id: string;
  date: string;
  type: TransactionType;
  wallet: string;
  cat: string;
  amount: number;
  notes: string;
  goal: string;
  icon?: string;
}

export interface OutboxItem {
  clientId: string;
  date: string;
  amount: number;
  category: string;
  type: TransactionType;
  wallet: string;
  notes: string;
  goal: string;
  to: string;
  createdAt: number;
  status: 'pending' | 'error';
  error: string;
}

export interface WireTransaction {
  clientId: string;
  date: string;
  amount: number;
  category: string;
  wallet: string;
  notes: string;
  goal: string;
  to: string;
}

export interface DailyPlanItem {
  name: string;
  amount: number;
  category: string;
  wallet: string;
  ngantor: boolean;
}

export interface DailyPlanDay {
  date: string;
  budget: number;
  spent: number;
  saved: number;
  items: DailyPlanItem[];
}

export interface DailySummary {
  tab?: string;
  start: string;
  end: string;
  today: string;
  note: string;
  categories: string[];
  days: DailyPlanDay[];
}

export interface PlanCategory {
  category: string;
  planned: number;
  actual: number;
}

export interface SummaryStats {
  monthIn: number;
  monthOut: number;
  todayOut: number;
  daysSince: number | null;
}

export interface SummaryData {
  user: string;
  today: string;
  wallets: WalletInfo[];
  defaultWallet: string;
  expense: CategoryItem[];
  income: CategoryItem[];
  goals: GoalItem[];
  recent: TransactionItem[];
  stats: SummaryStats;
  plan: PlanCategory[];
  daily?: DailySummary;
}

export interface EntryDraft {
  amount: number | null;
  category: string;
  type: TransactionType | '';
  wallet: string;
  goal: string;
  to: string;
  date: string;
  notes: string;
}

export interface ValidationError {
  field: 'amount' | 'category' | 'wallet' | 'goal' | 'to' | 'date';
  short: string;
  error: string;
}

export interface DailyStatusResult {
  date: string;
  budget: number;
  spent: number;
  saved: number;
  items: DailyPlanItem[];
  off: boolean;
  canOff: boolean;
  left: number;
  over: number;
}

export interface DailyNudgeResult {
  date: string;
  amount: number;
  when: 'today' | 'yesterday';
}

export interface AppSettings {
  url: string;
  token: string;
  mock: boolean;
  mockDown: boolean;
}

export interface LocalAccountStore {
  holder: string;
  numbers: Record<string, string>;
}

export interface BatchResultItem {
  clientId: string;
  status: 'saved' | 'duplicate' | 'error';
  ids: string[];
  error?: string;
}

export interface AddResponse {
  ok: boolean;
  error?: string;
  results?: BatchResultItem[];
}

export interface SummaryResponse {
  ok: boolean;
  error?: string;
  data?: SummaryData;
}
