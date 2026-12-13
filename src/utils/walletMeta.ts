// Vite sets BASE_URL ('/catat-cepat/' on GitHub Pages); plain Node tests have no import.meta.env, so fall back to '/'.
const BRAND_DIR = `${import.meta.env?.BASE_URL ?? '/'}assets/brands/`;

export type WalletBrandKey =
  | 'bca'
  | 'superbank'
  | 'seabank'
  | 'gopay'
  | 'jago'
  | 'cimbniaga'
  | 'ovo'
  | 'shopeepay'
  | 'cash'
  | 'generic';

export interface WalletCardDesign {
  brandKey: WalletBrandKey;
  kind: 'Bank' | 'Bank Digital' | 'E-Wallet' | 'Tunai';
  accountType: string;
  short: string;
  mark: string;
  subtitle: string;
  network: 'mastercard' | 'visa' | 'gpn' | 'qris' | 'idr' | 'debit';
  primaryColor: string;
  secondaryColor: string;
  background: string;
  accentOrb: string;
  ink: string;
  logoSrc?: string;
  logoHeightClass?: string;
  wordmarkClass: string;
}

const KNOWN_DESIGNS: Record<Exclude<WalletBrandKey, 'generic'>, WalletCardDesign> = {
  bca: {
    brandKey: 'bca',
    kind: 'Bank',
    accountType: 'Kartu Debit',
    short: 'BC',
    mark: 'BCA',
    subtitle: 'Rekening Utama',
    network: 'mastercard',
    primaryColor: '#185BAA',
    secondaryColor: '#0C356A',
    background: 'linear-gradient(135deg, #1E66BE 0%, #185BAA 48%, #0C356A 100%)',
    accentOrb: 'radial-gradient(circle, #60A5FA 0%, transparent 68%)',
    ink: '#FFFFFF',
    logoSrc: `${BRAND_DIR}bca.png`,
    logoHeightClass: 'h-[26px] sm:h-[28px]',
    wordmarkClass: 'font-display text-lg font-extrabold italic tracking-tight',
  },
  jago: {
    brandKey: 'jago',
    kind: 'Bank Digital',
    accountType: 'Bank Digital',
    short: 'JG',
    mark: 'Bank Jago',
    subtitle: 'Kantong Utama',
    network: 'visa',
    primaryColor: '#FFAC00',
    secondaryColor: '#E58D00',
    background: 'linear-gradient(135deg, #FFB81C 0%, #FFAC00 54%, #E58D00 100%)',
    accentOrb: 'radial-gradient(circle, #FEF08A 0%, transparent 70%)',
    ink: '#2C1D18',
    logoSrc: `${BRAND_DIR}jago.png`,
    logoHeightClass: 'h-[26px] sm:h-[28px]',
    wordmarkClass: 'font-display text-xl font-extrabold tracking-tight lowercase',
  },
  seabank: {
    brandKey: 'seabank',
    kind: 'Bank Digital',
    accountType: 'Bank Digital',
    short: 'SE',
    mark: 'SeaBank',
    subtitle: 'Tabungan Harian',
    network: 'gpn',
    primaryColor: '#EB6910',
    secondaryColor: '#C24B05',
    background: 'linear-gradient(135deg, #F4741C 0%, #EB6910 52%, #C24B05 100%)',
    accentOrb: 'radial-gradient(circle, #FDBA74 0%, transparent 68%)',
    ink: '#FFFFFF',
    logoSrc: `${BRAND_DIR}seabank.png`,
    logoHeightClass: 'h-[26px] sm:h-[28px]',
    wordmarkClass: 'font-display text-lg font-extrabold tracking-tight',
  },
  cimbniaga: {
    brandKey: 'cimbniaga',
    kind: 'Bank',
    accountType: 'Kartu Debit',
    short: 'CN',
    mark: 'CIMB Niaga',
    subtitle: 'Rekening Utama',
    network: 'mastercard',
    primaryColor: '#EB1C24',
    secondaryColor: '#8E070D',
    background: 'linear-gradient(135deg, #F0242C 0%, #DB161E 50%, #8E070D 100%)',
    accentOrb: 'radial-gradient(circle, #FDA4AF 0%, transparent 68%)',
    ink: '#FFFFFF',
    logoSrc: `${BRAND_DIR}cimb.png`,
    logoHeightClass: 'h-[20px] sm:h-[22px]',
    wordmarkClass: 'font-display text-lg font-extrabold tracking-tight',
  },
  superbank: {
    brandKey: 'superbank',
    kind: 'Bank Digital',
    accountType: 'Bank Digital',
    short: 'SB',
    mark: 'Superbank',
    subtitle: 'Saku Utama',
    network: 'visa',
    primaryColor: '#B2EE21',
    secondaryColor: '#93D40C',
    background: 'linear-gradient(135deg, #BDF42E 0%, #B2EE21 54%, #93D40C 100%)',
    accentOrb: 'radial-gradient(circle, #EEFF88 0%, transparent 70%)',
    ink: '#0E2C33',
    logoSrc: `${BRAND_DIR}superbank.png`,
    logoHeightClass: 'h-[19px] sm:h-[21px]',
    wordmarkClass: 'font-display text-lg font-extrabold tracking-tight lowercase',
  },
  gopay: {
    brandKey: 'gopay',
    kind: 'E-Wallet',
    accountType: 'E-Wallet',
    short: 'GP',
    mark: 'GoPay',
    subtitle: 'Saldo Utama',
    network: 'qris',
    primaryColor: '#00AED6',
    secondaryColor: '#007B9E',
    background: 'linear-gradient(135deg, #00BCE5 0%, #00AED6 52%, #007B9E 100%)',
    accentOrb: 'radial-gradient(circle, #7DD3FC 0%, transparent 70%)',
    ink: '#FFFFFF',
    logoSrc: `${BRAND_DIR}gopay.png`,
    logoHeightClass: 'h-[22px] sm:h-[24px]',
    wordmarkClass: 'font-display text-xl font-extrabold tracking-tight lowercase',
  },
  ovo: {
    brandKey: 'ovo',
    kind: 'E-Wallet',
    accountType: 'E-Wallet',
    short: 'OV',
    mark: 'OVO',
    subtitle: 'OVO Cash',
    network: 'qris',
    primaryColor: '#5827D8',
    secondaryColor: '#351491',
    background: 'linear-gradient(135deg, #6534E5 0%, #5827D8 50%, #351491 100%)',
    accentOrb: 'radial-gradient(circle, #A78BFA 0%, transparent 68%)',
    ink: '#FFFFFF',
    logoSrc: `${BRAND_DIR}ovo.png`,
    logoHeightClass: 'h-[21px] sm:h-[23px]',
    wordmarkClass: 'font-display text-lg font-extrabold tracking-widest',
  },
  shopeepay: {
    brandKey: 'shopeepay',
    kind: 'E-Wallet',
    accountType: 'E-Wallet',
    short: 'SP',
    mark: 'ShopeePay',
    subtitle: 'Saldo Utama',
    network: 'qris',
    primaryColor: '#ED4D2D',
    secondaryColor: '#B82B10',
    background: 'linear-gradient(135deg, #F55B3B 0%, #ED4D2D 52%, #B82B10 100%)',
    accentOrb: 'radial-gradient(circle, #FDBA74 0%, transparent 68%)',
    ink: '#FFFFFF',
    logoSrc: `${BRAND_DIR}shopeepay.png`,
    logoHeightClass: 'h-[27px] sm:h-[29px]',
    wordmarkClass: 'font-display text-base font-bold tracking-tight',
  },
  cash: {
    brandKey: 'cash',
    kind: 'Tunai',
    accountType: 'Rupiah (IDR)',
    short: 'Rp',
    mark: 'Tunai',
    subtitle: 'Dompet Fisik',
    network: 'idr',
    primaryColor: '#0F6B4E',
    secondaryColor: '#084230',
    background: 'linear-gradient(135deg, #137B5A 0%, #0F6B4E 52%, #084230 100%)',
    accentOrb: 'radial-gradient(circle, #6EE7B7 0%, transparent 70%)',
    ink: '#F7FBF8',
    wordmarkClass: 'font-display text-lg font-bold tracking-tight',
  },
};

const ALIAS_MAP: Array<[string, Exclude<WalletBrandKey, 'generic'>]> = [
  ['bca', 'bca'],
  ['jago', 'jago'],
  ['seabank', 'seabank'],
  ['cimb', 'cimbniaga'],
  ['octo', 'cimbniaga'],
  ['superbank', 'superbank'],
  ['gopay', 'gopay'],
  ['ovo', 'ovo'],
  ['shopeepay', 'shopeepay'],
  ['shopee', 'shopeepay'],
  ['cash', 'cash'],
  ['tunai', 'cash'],
];

const FALLBACK_GRADIENTS: Array<[string, string, string, string]> = [
  ['#275A9B', '#143663', 'linear-gradient(135deg, #275A9B 0%, #143663 100%)', 'radial-gradient(circle, #7DD3FC 0%, transparent 70%)'],
  ['#166B5D', '#0A3E35', 'linear-gradient(135deg, #166B5D 0%, #0A3E35 100%)', 'radial-gradient(circle, #6EE7B7 0%, transparent 70%)'],
  ['#6A44A6', '#3C2266', 'linear-gradient(135deg, #6A44A6 0%, #3C2266 100%)', 'radial-gradient(circle, #D8B4FE 0%, transparent 70%)'],
  ['#8A5328', '#4E2C12', 'linear-gradient(135deg, #8A5328 0%, #4E2C12 100%)', 'radial-gradient(circle, #FDBA74 0%, transparent 70%)'],
];

export function getWalletCardDesign(name: string): WalletCardDesign {
  const slug = String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const matched = ALIAS_MAP.find(([token]) => slug.includes(token));
  if (matched) return KNOWN_DESIGNS[matched[1]];

  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  const [primaryColor, secondaryColor, background, accentOrb] =
    FALLBACK_GRADIENTS[h % FALLBACK_GRADIENTS.length];
  const letters = String(name || 'DP')
    .trim()
    .split(/\s+/)
    .map((w) => w[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return {
    brandKey: 'generic',
    kind: 'Bank',
    accountType: 'Rekening',
    short: letters || 'DP',
    mark: name,
    subtitle: 'Rekening Pribadi',
    network: 'debit',
    primaryColor,
    secondaryColor,
    background,
    accentOrb,
    ink: '#FFFFFF',
    wordmarkClass: 'font-display text-base font-bold tracking-tight',
  };
}
