import { Banknote, Wifi } from 'lucide-react';
import { formatRp, formatShort, groupDigits } from '../utils/financeCore';
import { getWalletCardDesign, type WalletCardDesign } from '../utils/walletMeta';
import { displayRp } from './BalanceMaskToggle';

interface RealisticWalletCardProps {
  name: string;
  balance: number;
  accountNumber?: string;
  holderName?: string;
  hideBalance?: boolean;
  selected?: boolean;
  compact?: boolean;
  /** Shows compact balance in the 64px top-right safe zone for cards tucked behind in a vertical stack */
  stackedHeader?: boolean;
  /** Optimizes the left 120px safe zone for cards fanned in a horizontal stack */
  horizontalPeek?: boolean;
  shine?: boolean;
  /** Optional interactive glare state for the 3D glass modal */
  glare?: { x: number; y: number; rotX?: number; rotY?: number; active: boolean };
  onClick?: () => void;
}

/** Realistic brushed gold EMV contact chip matching DompetKit specs */
function EmvChip({ compact }: { compact?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`${compact ? 'w-8 h-[22px]' : 'w-9 h-[26px] sm:w-10 sm:h-7'} rounded-[5px] border relative overflow-hidden shrink-0`}
      style={{
        background: 'linear-gradient(135deg, #F6E5B1 0%, #DBB966 48%, #B48E38 100%)',
        borderColor: 'rgba(105, 76, 20, 0.42)',
        boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.68)',
      }}
    >
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#6E5018]/45" />
      <div className="absolute inset-y-0 left-[34%] w-[1px] bg-[#6E5018]/45" />
      <div className="absolute inset-y-0 right-[34%] w-[1px] bg-[#6E5018]/45" />
      <div className="absolute inset-x-[34%] inset-y-[24%] border border-[#6E5018]/45 rounded-[2px]" />
    </div>
  );
}

/** Authentic network emblem bottom-right matching DompetKit catalog */
function NetworkBadge({
  network,
  ink,
  mutedInk,
  subtleBorder,
}: {
  network: WalletCardDesign['network'];
  ink: string;
  mutedInk: string;
  subtleBorder: string;
}) {
  if (network === 'mastercard') {
    return (
      <div className="inline-flex items-center shrink-0" aria-hidden="true">
        <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#EB001B]/95" />
        <span className="w-5 h-5 sm:w-6 sm:h-6 -ml-2 sm:-ml-2.5 rounded-full bg-[#F79E1B]/90" />
      </div>
    );
  }
  if (network === 'visa') {
    return (
      <span
        aria-hidden="true"
        style={{ color: ink }}
        className="font-display text-[14px] sm:text-[15px] font-black italic tracking-[-0.03em] leading-none shrink-0 opacity-90"
      >
        VISA
      </span>
    );
  }
  if (network === 'gpn' || network === 'qris') {
    return (
      <span
        aria-hidden="true"
        style={{ borderColor: subtleBorder, color: ink }}
        className="inline-flex items-center px-2 py-0.5 rounded-[5px] border text-[9px] sm:text-[10px] font-bold tracking-[0.12em] uppercase leading-none shrink-0 bg-white/8"
      >
        {network.toUpperCase()}
      </span>
    );
  }
  if (network === 'idr') {
    return (
      <span
        aria-hidden="true"
        style={{ color: mutedInk }}
        className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.12em] uppercase leading-none shrink-0"
      >
        <Banknote className="w-3.5 h-3.5 opacity-85" />
        <span>IDR</span>
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      style={{ color: mutedInk }}
      className="text-[10px] font-bold uppercase tracking-[0.14em] shrink-0"
    >
      DEBIT
    </span>
  );
}

/** Official transparent brand logo extracted directly from the DompetKit asset pack */
function OfficialBrandLogo({
  design,
  compact,
}: {
  design: WalletCardDesign;
  compact?: boolean;
}) {
  if (design.logoSrc) {
    // Slightly scale down in compact grid tiles so logos never crowd the top-right meta text
    const sizeClass = compact
      ? design.brandKey === 'cimbniaga' || design.brandKey === 'superbank'
        ? 'h-[16px] sm:h-[18px]'
        : design.brandKey === 'ovo' || design.brandKey === 'gopay'
          ? 'h-[18px] sm:h-[20px]'
          : 'h-[22px] sm:h-[24px]'
      : design.logoHeightClass || 'h-[24px] sm:h-[26px]';

    return (
      <img
        src={design.logoSrc}
        alt={design.mark}
        draggable={false}
        className={`${sizeClass} w-auto max-w-[148px] object-contain object-left select-none pointer-events-none shrink-0`}
      />
    );
  }

  if (design.brandKey === 'cash') {
    return (
      <div className="inline-flex items-center gap-2 shrink-0">
        <span className="inline-flex items-center justify-center px-2 py-1 rounded-md border border-white/35 bg-white/10 font-display text-[11px] font-extrabold tracking-tight text-[#F7FBF8] leading-none">
          Rp
        </span>
        <span className="font-display text-[15px] sm:text-[16px] font-bold tracking-tight text-[#F7FBF8] leading-none">
          Tunai
        </span>
      </div>
    );
  }

  return (
    <span className={`${design.wordmarkClass} leading-none truncate`}>
      {design.mark}
    </span>
  );
}

/** Authentic DompetKit surface signature watermarks for all 9 brands */
function DompetKitCardPattern({ brandKey }: { brandKey: WalletCardDesign['brandKey'] }) {
  switch (brandKey) {
    case 'bca':
      // Biru royal khas BCA dengan gelombang diagonal halus dan aksen perak
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 368 232"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <g fill="none" stroke="#FFFFFF" strokeLinecap="round">
            <path d="M132 248 Q228 158 392 94" strokeWidth="1.8" strokeOpacity="0.22" />
            <path d="M170 252 Q262 170 404 118" strokeWidth="1.4" strokeOpacity="0.18" />
            <path d="M214 256 Q298 186 412 146" strokeWidth="1.1" strokeOpacity="0.14" />
          </g>
          <path
            d="M150 232 C225 162 292 122 368 96 L368 232 Z"
            fill="#FFFFFF"
            fillOpacity="0.06"
          />
        </svg>
      );

    case 'jago':
      // Amber cerah dengan motif tiga titik serta lengkung senyum khas Jago
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 368 232"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <circle cx="318" cy="186" r="88" fill="#FFF7CC" fillOpacity="0.24" />
          <g fill="#2C1D18" fillOpacity="0.12">
            <circle cx="282" cy="116" r="4.8" />
            <circle cx="297" cy="116" r="4.8" />
            <circle cx="312" cy="116" r="4.8" />
          </g>
          <path
            d="M278 134 C278 152 314 152 314 134"
            fill="none"
            stroke="#2C1D18"
            strokeOpacity="0.14"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'seabank':
      // Oranye hangat dengan garis riak gelombang laut dinamis dan cincin koin SeaBank
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 368 232"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <circle cx="312" cy="108" r="46" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.16" />
          <circle cx="312" cy="108" r="32" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.14" />
          <path
            d="M168 188 C212 162 248 206 296 178 C328 160 350 174 382 160"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeOpacity="0.22"
            strokeLinecap="round"
          />
          <path
            d="M192 210 C236 184 274 224 322 198 C346 185 364 192 384 182"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeOpacity="0.16"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'cimbniaga':
      // Merah crimson dengan bidang chevron geometris berlapis dan gradasi marun elegan
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 368 232"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <polygon points="212,56 300,56 346,124 258,124" fill="#FF6B70" fillOpacity="0.16" />
          <polygon points="258,124 346,124 300,192 212,192" fill="#4A0206" fillOpacity="0.28" />
          <polygon points="264,26 368,26 368,124 316,124" fill="#FFFFFF" fillOpacity="0.06" />
        </svg>
      );

    case 'superbank':
      // Hijau limau neon khas neobank dengan tinta petrol gelap dan garis panah kinetik
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 368 232"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <path
            d="M236 220 C236 136 264 106 332 106"
            fill="none"
            stroke="#0E2C33"
            strokeOpacity="0.11"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M306 78 L342 106 L306 134"
            fill="none"
            stroke="#0E2C33"
            strokeOpacity="0.11"
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="308" cy="186" r="56" fill="none" stroke="#0E2C33" strokeOpacity="0.06" strokeWidth="2" />
        </svg>
      );

    case 'gopay':
      // Biru cyan cerah dengan siluet lengkung dompet ramah
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 368 232"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <rect
            x="248"
            y="84"
            width="102"
            height="78"
            rx="22"
            fill="#FFFFFF"
            fillOpacity="0.12"
          />
          <rect
            x="306"
            y="108"
            width="44"
            height="30"
            rx="12"
            fill="#006A8A"
            fillOpacity="0.22"
          />
          <circle cx="322" cy="123" r="4.5" fill="#FFFFFF" fillOpacity="0.28" />
        </svg>
      );

    case 'ovo':
      // Ungu royal dengan cincin garis ganda konsentris yang menggemakan tipografi OVO
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 368 232"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <g fill="none" stroke="#FFFFFF">
            <circle cx="316" cy="146" r="68" strokeWidth="1.5" strokeOpacity="0.18" />
            <circle cx="316" cy="146" r="54" strokeWidth="1.5" strokeOpacity="0.18" />
            <circle cx="316" cy="146" r="38" strokeWidth="1.2" strokeOpacity="0.12" />
          </g>
        </svg>
      );

    case 'shopeepay':
      // Merah koral khas ShopeePay dengan lipatan geometris dompet dan kilau diagonal hangat
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 368 232"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <rect
            x="260"
            y="90"
            width="92"
            height="72"
            rx="16"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeOpacity="0.22"
          />
          <path
            d="M276 90 L332 76 C340 74 346 80 346 88 V92"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeOpacity="0.2"
            strokeLinecap="round"
          />
          <path
            d="M316 116 H352 V136 H316 C310 136 306 131.5 306 126 C306 120.5 310 116 316 116 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeOpacity="0.22"
          />
        </svg>
      );

    case 'cash':
      // Hijau zamrud uang kertas dengan ukiran guilloché halus, garis keamanan, dan aksen emas
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 368 232"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Banknote dashed inner frame */}
          <rect
            x="10"
            y="10"
            width="348"
            height="212"
            rx="13"
            fill="none"
            stroke="#D6B97A"
            strokeWidth="1"
            strokeOpacity="0.26"
            strokeDasharray="4 4"
          />
          {/* Vertical dashed security thread */}
          <line
            x1="214"
            y1="14"
            x2="214"
            y2="218"
            stroke="#D6B97A"
            strokeWidth="1.2"
            strokeOpacity="0.28"
            strokeDasharray="5 5"
          />
          {/* Intricate guilloché rosette on right */}
          <g
            transform="translate(294 128)"
            fill="none"
            stroke="#E5CE99"
            strokeOpacity="0.22"
            strokeWidth="1"
          >
            <circle r="54" />
            <circle r="44" />
            <ellipse rx="52" ry="22" transform="rotate(0)" />
            <ellipse rx="52" ry="22" transform="rotate(30)" />
            <ellipse rx="52" ry="22" transform="rotate(60)" />
            <ellipse rx="52" ry="22" transform="rotate(90)" />
            <ellipse rx="52" ry="22" transform="rotate(120)" />
            <ellipse rx="52" ry="22" transform="rotate(150)" />
          </g>
        </svg>
      );

    default:
      return null;
  }
}

/**
 * Full-body ISO ID-1 (1.586:1) financial card following the DompetKit asset system:
 * - Official extracted transparent PNG logos
 * - Exact brand gradients, contrast inks, and signature surface watermarks
 * - 64px vertical safe zone & 120px horizontal safe zone for stacked previews
 */
export function RealisticWalletCard({
  name,
  balance,
  accountNumber,
  holderName,
  hideBalance = false,
  selected = false,
  compact = false,
  stackedHeader = false,
  horizontalPeek = false,
  shine = false,
  glare,
  onClick,
}: RealisticWalletCardProps) {
  const design = getWalletCardDesign(name);
  const isLightInk = design.ink === '#FFFFFF' || design.ink === '#F7FBF8';
  const mutedInk = isLightInk ? 'rgba(255,255,255,0.78)' : 'rgba(28, 34, 34, 0.72)';
  const subtleBorder = isLightInk ? 'rgba(255,255,255,0.34)' : 'rgba(14, 44, 51, 0.28)';

  const shownFullBalance = displayRp(formatRp(balance), hideBalance);
  const shownShortBalance = displayRp(formatShort(balance), hideBalance);
  const lastFour = accountNumber ? accountNumber.replace(/\D/g, '').slice(-4) : '';
  const isBankCard = design.kind === 'Bank' || design.kind === 'Bank Digital';

  const inner = (
    <div
      style={{
        background: design.background,
        color: design.ink,
        boxShadow: selected
          ? '0 22px 44px -14px rgba(15, 20, 28, 0.44), inset 0 1px 0 rgba(255,255,255,0.34)'
          : '0 10px 24px -10px rgba(15, 20, 28, 0.34), inset 0 1px 0 rgba(255,255,255,0.24)',
      }}
      className={`relative w-full aspect-[1.586/1] rounded-[20px] overflow-hidden select-none flex flex-col justify-between ${
        compact ? 'p-4' : 'px-5 py-4 sm:px-6 sm:py-5'
      } ${shine ? 'card-shine-active' : ''}`}
    >
      {/* Signature DompetKit vector surface watermark */}
      <DompetKitCardPattern brandKey={design.brandKey} />

      {/* Ambient specular glow */}
      <div
        aria-hidden="true"
        style={{ background: design.accentOrb }}
        className="absolute -right-12 -top-12 w-48 h-48 rounded-full blur-2xl opacity-35 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-white/14 via-transparent to-black/14 pointer-events-none"
      />

      {/* Dynamic interactive 3D metallic sheen + spotlight that tracks tilt live at 60fps */}
      {glare && (() => {
        const tiltY = glare.rotY ?? 0;
        const tiltX = glare.rotX ?? 0;
        const sheenCenter = Math.max(-12, Math.min(112, glare.x));
        const sheenAngle = 114 + tiltY * 0.48 - tiltX * 0.35;
        return (
          <div
            aria-hidden="true"
            style={{
              opacity: glare.active ? 1 : 0,
              backgroundImage: [
                `linear-gradient(${sheenAngle}deg, rgba(255,255,255,0) ${Math.max(0, sheenCenter - 26)}%, rgba(255,255,255,0.12) ${Math.max(0, sheenCenter - 12)}%, rgba(255,255,255,0.36) ${sheenCenter}%, rgba(255,255,255,0.12) ${Math.min(100, sheenCenter + 12)}%, rgba(255,255,255,0) ${Math.min(100, sheenCenter + 26)}%)`,
                `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 34%, rgba(255,255,255,0) 68%)`,
              ].join(', '),
            }}
            className="absolute inset-0 pointer-events-none transition-opacity duration-200"
          />
        );
      })()}

      {/* TOP 64px SAFE ZONE: Official Brand Logo + Type & Pocket/Stacked Balance */}
      <div className="relative z-10 flex items-start justify-between gap-2.5 min-h-[34px]">
        <OfficialBrandLogo design={design} compact={compact || horizontalPeek} />

        {!horizontalPeek && (
          <div className="text-right shrink-0 leading-tight">
            <span
              style={{ color: mutedInk }}
              className="block text-[10px] sm:text-[11px] font-medium tracking-wide"
            >
              {design.accountType}
            </span>
            <span
              className={`block ${
                stackedHeader
                  ? 'font-num text-[13px] sm:text-[14px] font-bold tracking-tight mt-0.5'
                  : 'text-[11px] sm:text-[12px] font-semibold mt-0.5'
              }`}
            >
              {stackedHeader ? shownShortBalance : design.subtitle}
            </span>
          </div>
        )}
      </div>

      {/* MIDDLE AREA: Chip/Verification Tag + Saldo Tersedia (Big Tabular Balance) */}
      <div className="relative z-10 my-auto py-1">
        {horizontalPeek ? (
          <div className="space-y-1.5 max-w-[116px]">
            {isBankCard ? (
              <div className="flex items-center gap-1.5">
                <EmvChip compact />
                <Wifi className="w-3.5 h-3.5 rotate-90 opacity-75" aria-hidden="true" />
              </div>
            ) : (
              <span
                style={{ color: mutedInk }}
                className="block text-[10px] font-bold uppercase tracking-wider"
              >
                {design.network === 'idr' ? 'IDR' : 'QRIS'}
              </span>
            )}
            <div>
              <span style={{ color: mutedInk }} className="block text-[9.5px] font-medium">
                Saldo
              </span>
              <span className="block font-num text-[13px] font-bold tracking-tight truncate">
                {shownShortBalance}
              </span>
            </div>
          </div>
        ) : (
          <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
            {isBankCard ? (
              <div className="flex items-center gap-2">
                <EmvChip compact={compact} />
                <Wifi className="w-3.5 h-3.5 sm:w-4 sm:h-4 rotate-90 opacity-75" aria-hidden="true" />
              </div>
            ) : (
              <p
                style={{ color: mutedInk }}
                className="text-[10px] sm:text-[11px] font-medium tracking-wide"
              >
                {design.kind === 'E-Wallet'
                  ? 'Dompet Digital Terverifikasi'
                  : 'Pecahan Rupiah · Kas Fisik'}
              </p>
            )}

            <div>
              <p
                style={{ color: mutedInk }}
                className="text-[9.5px] sm:text-[10.5px] font-medium leading-none"
              >
                {design.kind === 'Tunai' ? 'Total Uang Tunai' : 'Saldo Tersedia'}
              </p>
              <p
                className={`font-num font-bold tracking-tight leading-tight mt-0.5 ${
                  compact ? 'text-[17px] sm:text-[19px]' : 'text-[20px] sm:text-[23px]'
                }`}
              >
                {shownFullBalance}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM ROW: Account Number + Uppercase Holder + Authentic Network Mark */}
      <div className="relative z-10 flex items-end justify-between gap-3">
        {horizontalPeek ? (
          <p
            style={{ color: mutedInk }}
            className="font-num text-[10.5px] font-semibold tracking-wider truncate"
          >
            {lastFour ? `•• ${lastFour}` : design.kind === 'Tunai' ? 'IDR' : '••••'}
          </p>
        ) : (
          <>
            <div className="min-w-0">
              <p
                style={{ color: mutedInk }}
                className="font-num text-[10.5px] sm:text-[11.5px] font-medium tracking-[0.12em] truncate"
              >
                {design.kind === 'Tunai'
                  ? 'SERI IDR · UANG TUNAI'
                  : accountNumber
                    ? groupDigits(accountNumber)
                    : '••••  ••••  ••••'}
              </p>
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] truncate mt-0.5 opacity-95">
                {design.kind === 'Tunai'
                  ? 'KAS & DOMPET FISIK'
                  : holderName || name}
              </p>
            </div>

            <NetworkBadge
              network={design.network}
              ink={design.ink}
              mutedInk={mutedInk}
              subtleBorder={subtleBorder}
            />
          </>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Kartu ${name} · ${shownFullBalance}`}
        className="w-full text-left block rounded-[20px] focus-visible:outline-2 focus-visible:outline-[var(--brand)] focus-visible:outline-offset-3"
      >
        {inner}
      </button>
    );
  }

  return inner;
}
