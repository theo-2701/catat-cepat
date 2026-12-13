import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Moon,
  RotateCcw,
  Sun,
  Upload,
} from 'lucide-react';
import type {
  AppSettings,
  LocalAccountStore,
  OutboxItem,
  SummaryData,
} from '../types/finance';
import { isValidAccount, toWire } from '../utils/financeCore';
import { OwaWinkSwitch } from './OwaWinkControls';
import { OwaWinkMascot } from './OwaWinkMascot';
import { PageHeader } from './PageHeader';

interface PengaturanViewProps {
  settings: AppSettings;
  accounts: LocalAccountStore;
  summary: SummaryData | null;
  outbox: OutboxItem[];
  theme: 'light' | 'dark';
  onToggleTheme: (theme: 'light' | 'dark') => void;
  onSaveConnection: (url: string, token: string) => Promise<{ ok: boolean; message: string }>;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSaveAccounts: (next: LocalAccountStore) => void;
  onResetDemo: () => Promise<void>;
  onExportCsv: () => void;
  onImportCsvText: (csvText: string) => Promise<void>;
  onToast: (msg: string) => void;
}

export function PengaturanView({
  settings,
  accounts,
  summary,
  outbox,
  theme,
  onToggleTheme,
  onSaveConnection,
  onUpdateSettings,
  onSaveAccounts,
  onResetDemo,
  onExportCsv,
  onImportCsvText,
  onToast,
}: PengaturanViewProps) {
  const [url, setUrl] = useState(settings.url);
  const [token, setToken] = useState(settings.token);
  const [showToken, setShowToken] = useState(false);
  const [testing, setTesting] = useState(false);
  const [connResult, setConnResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [connError, setConnError] = useState('');

  const [holder, setHolder] = useState(accounts.holder);
  const [numbers, setNumbers] = useState<Record<string, string>>(accounts.numbers);
  const [accError, setAccError] = useState('');
  const [accSaved, setAccSaved] = useState(false);

  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const wallets = summary?.wallets?.length
    ? summary.wallets.map((w) => w.name)
    : ['Superbank', 'BCA', 'CIMB Niaga', 'Seabank', 'Jago', 'GoPay', 'OVO', 'ShopeePay', 'Cash'];

  const handleTestConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    setConnError('');
    setConnResult(null);

    const trimmedUrl = url.trim();
    const trimmedToken = token.trim();
    if (!settings.mock) {
      if (!trimmedUrl) {
        setConnError('Tempel URL Web App Apps Script (/exec) terlebih dahulu.');
        return;
      }
      if (!/^https:\/\/script\.google\.com\//i.test(trimmedUrl)) {
        setConnError('URL harus berasal dari https://script.google.com/macros/s/…/exec');
        return;
      }
      if (!trimmedToken) {
        setConnError('Tempel token rahasia dari spreadsheet.');
        return;
      }
    }

    setTesting(true);
    try {
      const res = await onSaveConnection(trimmedUrl, trimmedToken);
      setConnResult(res);
    } finally {
      setTesting(false);
    }
  };

  const handleAccountsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAccError('');
    for (const w of wallets) {
      const val = (numbers[w] || '').trim();
      if (val && !isValidAccount(val)) {
        setAccError(`Nomor untuk ${w} hanya boleh berisi angka, spasi, tanda hubung, atau +.`);
        return;
      }
    }
    const cleanNumbers: Record<string, string> = {};
    for (const w of wallets) {
      const val = (numbers[w] || '').trim();
      if (val) cleanNumbers[w] = val;
    }
    onSaveAccounts({ holder: holder.trim(), numbers: cleanNumbers });
    setAccSaved(true);
    onToast('Nomor rekening & e-wallet tersimpan di perangkat ini.');
    setTimeout(() => setAccSaved(false), 2000);
  };

  const handleCopyOutbox = async () => {
    const data = JSON.stringify(outbox.map(toWire), null, 2);
    try {
      await navigator.clipboard.writeText(data);
      onToast(`${outbox.length} catatan antrean disalin ke clipboard.`);
    } catch {
      onToast('Gagal mengakses clipboard di browser ini.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    await onImportCsvText(text);
    e.target.value = '';
  };

  return (
    <div className="w-full">
      <PageHeader
        section="Pengaturan"
        title="Koneksi Sheet & Preferensi"
        subtitle="Hubungkan OwaWink ke Money Tracker Excel / Google Sheet, atur nomor rekening, dan tampilan."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Sheet Connection + Excel CSV Bridge */}
        <div className="lg:col-span-7 space-y-6">
          {/* 3-Step Spreadsheet Connection Card */}
          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-4 pb-5 mb-5 border-b border-[var(--border)]">
              <OwaWinkMascot
                mood={connResult ? (connResult.ok ? 'happy' : 'worried') : 'wave'}
                size={64}
              />
              <div>
                <h2 className="text-lg font-bold text-[var(--ink)]">
                  Sambungkan ke Money Tracker Sheet
                </h2>
                <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                  Cukup 3 langkah, sekali saja. Token selalu dikirim via POST, tidak pernah masuk URL.
                </p>
              </div>
            </div>

            <form onSubmit={handleTestConnection} noValidate className="space-y-5">
              {/* Step 1 */}
              <div className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] font-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div className="flex-1 min-w-0">
                  <label htmlFor="ow-url" className="block text-sm font-semibold text-[var(--ink)]">
                    Tempel URL Web App Apps Script
                  </label>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5 mb-2">
                    Dari Apps Script menu Deploy (akses Siapa saja). Berakhiran <code className="font-num">/exec</code>.
                  </p>
                  <input
                    id="ow-url"
                    type="url"
                    placeholder="https://script.google.com/macros/s/…/exec"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--brand)]"
                  />
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] font-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div className="flex-1 min-w-0">
                  <label htmlFor="ow-token" className="block text-sm font-semibold text-[var(--ink)]">
                    Tempel token rahasia
                  </label>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5 mb-2">
                    Diambil dari menu spreadsheet Money Tracker. Jangan dibagikan ke orang lain.
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      id="ow-token"
                      type={showToken ? 'text' : 'password'}
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="Token rahasia spreadsheet"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-sm text-[var(--ink)] font-num focus:outline-none focus:border-[var(--brand)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowToken((v) => !v)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)] whitespace-nowrap shrink-0"
                    >
                      {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      <span>{showToken ? 'Sembunyikan' : 'Lihat'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] font-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div className="flex-1 min-w-0 space-y-3">
                  <span className="block text-sm font-semibold text-[var(--ink)]">
                    Simpan & tes koneksi
                  </span>

                  {connError && (
                    <p role="alert" className="text-xs font-medium text-[var(--negative)]">
                      {connError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={testing}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-[var(--brand-on)] text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-60"
                  >
                    {testing ? 'Menghubungkan…' : 'Simpan & tes koneksi'}
                  </button>

                  {connResult && (
                    <div
                      role="status"
                      className={`p-3.5 rounded-xl text-sm font-medium ${
                        connResult.ok
                          ? 'bg-[var(--positive-soft)] text-[var(--positive)]'
                          : 'bg-[var(--negative-soft)] text-[var(--negative)]'
                      }`}
                    >
                      {connResult.message}
                    </div>
                  )}
                </div>
              </div>
            </form>
          </section>

          {/* Excel CSV Export / Import Card */}
          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-2">
              <FileSpreadsheet className="w-5 h-5 text-[var(--brand)]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[var(--ink)]">Ekspor & Impor Excel (CSV)</h2>
            </div>
            <p className="text-xs text-[var(--ink-secondary)] mb-4">
              Unduh seluruh transaksi dengan format kolom <code className="font-num">_DATABASE</code> agar siap langsung dibuka atau ditempel ke workbook Money Tracker Excel, atau impor catatan CSV ke antrean.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--brand)] text-[var(--brand-on)] text-sm font-semibold hover:bg-[var(--brand-hover)] transition-all whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Unduh Excel (.csv)</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-sm font-semibold text-[var(--ink)] hover:border-[var(--brand)] transition-all whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
                <span>Impor dari CSV</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Account Numbers + Appearance & Demo Controls */}
        <div className="lg:col-span-5 space-y-6">
          {/* Local Account Numbers */}
          <form
            onSubmit={handleAccountsSubmit}
            noValidate
            className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div>
              <h2 className="text-lg font-bold text-[var(--ink)]">Nomor Rekening & E-Wallet</h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                Tampil di halaman Dompet agar mudah disalin 1 ketuk. Disimpan lokal di perangkat ini saja.
              </p>
            </div>

            <div>
              <label htmlFor="ow-holder" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Atas nama (opsional)
              </label>
              <input
                id="ow-holder"
                type="text"
                placeholder="Nama di rekening"
                value={holder}
                onChange={(e) => setHolder(e.target.value)}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--brand)]"
              />
            </div>

            <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
              {wallets.map((name) => {
                const sheetAcc = summary?.wallets.find((w) => w.name === name)?.account;
                return (
                  <div key={name}>
                    <label
                      htmlFor={`ow-acc-${name}`}
                      className="block text-xs font-semibold text-[var(--ink)] mb-1"
                    >
                      {name}
                    </label>
                    <input
                      id={`ow-acc-${name}`}
                      type="tel"
                      placeholder={sheetAcc ? `Dari Sheet: ${sheetAcc}` : 'No. rekening / no. HP'}
                      value={numbers[name] || ''}
                      onChange={(e) => setNumbers((prev) => ({ ...prev, [name]: e.target.value }))}
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] font-num text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--brand)]"
                    />
                  </div>
                );
              })}
            </div>

            {accError && (
              <p role="alert" className="text-xs font-medium text-[var(--negative)]">
                {accError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-[var(--brand-on)] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all"
            >
              {accSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Nomor tersimpan</span>
                </>
              ) : (
                <span>Simpan nomor rekening</span>
              )}
            </button>
          </form>

          {/* Appearance & Demo Mode Card */}
          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[var(--ink)]">Tampilan & Mode Demo</h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                Tema konsisten di seluruh halaman OwaWink.
              </p>
            </div>

            {/* Theme Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--surface-subtle)] rounded-xl">
              <button
                type="button"
                onClick={() => onToggleTheme('light')}
                aria-pressed={theme === 'light'}
                className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                  theme === 'light'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs border border-[var(--border)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Sun className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
                <span>Terang</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                  theme === 'dark'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs border border-[var(--border)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Moon className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
                <span>Gelap</span>
              </button>
            </div>

            {/* Custom OwaWink Branded Switches (No raw HTML checkboxes) */}
            <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
              <OwaWinkSwitch
                checked={settings.mock}
                onChange={(checked) => onUpdateSettings({ mock: checked })}
                label="Mode Demo Excel"
                description="Pakai data contoh tanpa menyentuh spreadsheet asli."
              />

              {settings.mock && (
                <OwaWinkSwitch
                  checked={settings.mockDown}
                  onChange={(checked) => onUpdateSettings({ mockDown: checked })}
                  label="Simulasi server offline"
                  description="Uji antrean catatan saat koneksi sedang terputus."
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border)]">
              {settings.mock && (
                confirmReset ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        setConfirmReset(false);
                        await onResetDemo();
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[var(--negative)] text-white text-xs font-semibold"
                    >
                      Konfirmasi reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--border)] text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-all whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset data demo</span>
                  </button>
                )
              )}

              <button
                type="button"
                onClick={handleCopyOutbox}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-all whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salin JSON antrean ({outbox.length})</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
