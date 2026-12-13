import { useEffect, useRef, useState } from 'react';
import type { MascotMood } from '../types/finance';
// Imported (not '/src/...' strings) so Vite copies them into the production build.
import idleImg from '../assets/images/owawink_mascot_idle_cutout.png';
import pantImg from '../assets/images/owawink_mascot_pant_cutout.png';
import pantSmileImg from '../assets/images/owawink_mascot_pant_smile_cutout.png';
import happyImg from '../assets/images/owawink_mascot_happy_cutout.png';
import waveImg from '../assets/images/owawink_mascot_wave_cutout.png';
import worriedImg from '../assets/images/owawink_mascot_worried_cutout.png';
import sleepyImg from '../assets/images/owawink_mascot_sleepy_cutout.png';

const MASCOT_IMAGES: Record<MascotMood, string> = {
  idle: idleImg,
  pant: pantImg,
  pantSmile: pantSmileImg,
  happy: happyImg,
  wave: waveImg,
  worried: worriedImg,
  sleepy: sleepyImg,
};

const MOOD_LABELS: Record<MascotMood, string> = {
  idle: 'Maskot 3D Aiko siaga',
  pant: 'Maskot 3D Aiko bernafas senang heh heh heh',
  pantSmile: 'Maskot 3D Aiko bernafas heh heh heh sambil tersenyum lebar',
  happy: 'Maskot 3D Aiko mengedip senang',
  sleepy: 'Maskot 3D Aiko mengantuk saat offline',
  worried: 'Maskot 3D Aiko memasang mata khawatir',
  wave: 'Maskot 3D Aiko melambaikan kaki menyapa',
};

const PLAYFUL_QUIPS: Record<MascotMood, string[]> = {
  idle: [
    'Heh heh heh~ Catat pengeluaran hari ini biar Excel rapi!',
    'Heh heh heh~ Senyum dulu biar rezeki lancar!',
    'Wink! Klik Aiko lagi kalau mau semangat nabung!',
    'Cek budget harian sebelum jajan kopi ya!',
  ],
  pant: [
    'Heh heh heh~ Aiko selalu siap jagain saldo dompetmu!',
    'Heh heh heh~ Semangat catat keuangan hari ini!',
  ],
  pantSmile: [
    'Heh heh heh~ Senangnya lihat keuanganmu makin rapi!',
    'Heh heh heh~ Mantap! Hemat pangkal kaya!',
  ],
  happy: [
    'Yeay! Arus kas aman, Aiko ikut senang!',
    'Wink! Transaksi tercatat rapi ke Money Tracker!',
    'Heh heh heh~ Keren banget kamu hari ini!',
  ],
  wave: [
    'Halo! Yuk sambungkan Sheet atau mulai catat!',
    'Aiko siap bantu beresin keuanganmu hari ini!',
  ],
  worried: [
    'Hmm, ada budget atau dompet yang perlu dicek nih…',
    'Pelan-pelan ya, yuk kita rapikan lagi budgetnya!',
  ],
  sleepy: [
    'Zzz… lagi offline nih, catatan tetap aman di perangkat!',
    'Aiko tidur sebentar, nanti langsung kirim pas online!',
  ],
};

// Calm, natural living rhythm:
// Peacefully still (diam) -> occasional gentle "heh heh heh" pant -> happy tail-wag smile -> back to still
const LIVE_CYCLE: Array<{ mood: MascotMood; ms: number }> = [
  { mood: 'idle', ms: 6200 },
  { mood: 'pant', ms: 2600 },
  { mood: 'pantSmile', ms: 2600 },
];

const PET_REACTIONS: MascotMood[] = ['pantSmile', 'happy', 'pant', 'wave'];

interface OwaWinkMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
  bounce?: boolean;
  interactive?: boolean;
  /** Enables lightweight 60fps CSS 3D living breathing/panting cycle without heavy WebGL */
  animateLive?: boolean;
  bubblePosition?: 'top' | 'left' | 'right' | 'bottom';
  /** Optional custom bubble text when tapped */
  customTip?: string;
}

/**
 * Containerless, freestanding 3D Tricolor Dog Mascot for OwaWink.
 * Uses GPU-accelerated CSS 3D tilt + lightweight frame breathing/panting ("heh heh heh")
 * so Owa feels genuinely alive at 60fps with zero WebGL overhead.
 */
export function OwaWinkMascot({
  mood = 'idle',
  size = 80,
  className = '',
  bounce = false,
  interactive = true,
  animateLive = true,
  bubblePosition = 'top',
  customTip,
}: OwaWinkMascotProps) {
  const [petMood, setPetMood] = useState<MascotMood | null>(null);
  const [petBounce, setPetBounce] = useState(false);
  const [speech, setSpeech] = useState<string>('');
  const [quipIndex, setQuipIndex] = useState(0);
  const [liveStep, setLiveStep] = useState(0);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [imgFailed, setImgFailed] = useState(false);
  const petTimerRef = useRef<number | null>(null);

  // Preload aligned sitting frames once so living expression transitions are instant with zero flicker
  useEffect(() => {
    if (!animateLive) return;
    const toPreload: MascotMood[] = ['idle', 'pant', 'pantSmile', 'happy'];
    toPreload.forEach((m) => {
      const img = new Image();
      img.src = MASCOT_IMAGES[m];
    });
  }, [animateLive]);

  // Lightweight living cycle when resting in idle/pant/pantSmile
  useEffect(() => {
    if (!animateLive || petMood) return;
    if (mood !== 'idle' && mood !== 'pant' && mood !== 'pantSmile') return;

    const current = LIVE_CYCLE[liveStep % LIVE_CYCLE.length];
    const timer = window.setTimeout(() => {
      setLiveStep((s) => (s + 1) % LIVE_CYCLE.length);
    }, current.ms);
    return () => window.clearTimeout(timer);
  }, [animateLive, mood, petMood, liveStep]);

  const liveMood: MascotMood =
    animateLive && !petMood && (mood === 'idle' || mood === 'pant' || mood === 'pantSmile')
      ? mood === 'pant' && liveStep === 0
        ? 'pant'
        : mood === 'pantSmile' && liveStep === 0
          ? 'pantSmile'
          : LIVE_CYCLE[liveStep % LIVE_CYCLE.length].mood
      : mood;

  const activeMood = petMood || liveMood;
  const src = MASCOT_IMAGES[activeMood];

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  useEffect(() => {
    return () => {
      if (petTimerRef.current) window.clearTimeout(petTimerRef.current);
    };
  }, []);

  const handlePet = () => {
    if (!interactive) return;
    const reaction = PET_REACTIONS[quipIndex % PET_REACTIONS.length];
    setPetMood(reaction);
    setPetBounce(false);
    window.requestAnimationFrame(() => setPetBounce(true));

    const pool = customTip
      ? [customTip, ...PLAYFUL_QUIPS[reaction], ...PLAYFUL_QUIPS[mood]]
      : [...PLAYFUL_QUIPS[reaction], ...PLAYFUL_QUIPS[mood]];
    setSpeech(pool[quipIndex % pool.length]);
    setQuipIndex((i) => i + 1);

    window.setTimeout(() => setPetBounce(false), 500);
    if (petTimerRef.current) window.clearTimeout(petTimerRef.current);
    petTimerRef.current = window.setTimeout(() => {
      setPetMood(null);
      setSpeech('');
    }, 3000);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!interactive || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-12, Math.min(12, -ny * 22)),
      ry: Math.max(-14, Math.min(14, nx * 26)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const motionClass =
    bounce || petBounce
      ? 'animate-owawink-bounce'
      : animateLive && activeMood === 'pant'
        ? 'animate-owawink-pant'
        : animateLive && activeMood === 'pantSmile'
          ? 'animate-owawink-tail-wag'
          : '';

  const figureContent = imgFailed ? (
    <div
      style={{ width: size, height: size }}
      className="flex flex-col items-center justify-center text-center"
    >
      <span className="font-display text-sm font-bold text-[var(--ink)]">Aiko</span>
      <span className="text-[10px] text-[var(--brand)]">{activeMood}</span>
    </div>
  ) : (
    <div
      style={{
        width: size,
        height: size,
        transform: `perspective(420px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="relative flex items-end justify-center transition-transform duration-150 ease-out"
    >
      {/* Grounded soft ambient contact shadow underneath Owa's solid white paws */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-[66%] h-2.5 rounded-full bg-[#1C1714]/20 dark:bg-black/55 blur-[5px] transition-all duration-200 group-hover:w-[56%] group-hover:opacity-75"
      />
      <img
        src={src}
        alt={MOOD_LABELS[activeMood]}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`relative z-10 w-full h-full object-contain object-bottom select-none pointer-events-none transition-transform duration-200 drop-shadow-[0_10px_14px_rgba(28,23,20,0.22)] dark:drop-shadow-[0_12px_18px_rgba(0,0,0,0.6)] ${
          interactive ? 'group-hover:-translate-y-1 group-hover:scale-[1.05] group-active:scale-95' : ''
        } ${motionClass}`}
      />
    </div>
  );

  if (!interactive) {
    return <div className={`inline-block shrink-0 ${className}`}>{figureContent}</div>;
  }

  const bubbleClasses =
    bubblePosition === 'left'
      ? 'right-full top-1/2 -translate-y-1/2 mr-3'
      : bubblePosition === 'right'
        ? 'left-full top-1/2 -translate-y-1/2 ml-3'
        : bubblePosition === 'bottom'
          ? 'top-full left-0 mt-2.5'
          : 'bottom-full right-0 mb-2.5';

  const pointerClasses =
    bubblePosition === 'left'
      ? '-right-1 top-1/2 -translate-y-1/2'
      : bubblePosition === 'right'
        ? '-left-1 top-1/2 -translate-y-1/2'
        : bubblePosition === 'bottom'
          ? '-top-1 left-5'
          : '-bottom-1 right-6';

  return (
    <div className={`relative inline-flex flex-col items-center shrink-0 ${className}`}>
      {speech && (
        <div
          role="status"
          className={`absolute z-50 w-48 sm:w-52 px-3 py-2 rounded-xl bg-[#1C1714] dark:bg-[#F5F0EA] text-[#FAF8F5] dark:text-[#14110F] text-xs font-medium leading-snug shadow-lg pointer-events-none ${bubbleClasses}`}
        >
          {speech}
          <span
            aria-hidden="true"
            className={`absolute w-2.5 h-2.5 rotate-45 bg-[#1C1714] dark:bg-[#F5F0EA] ${pointerClasses}`}
          />
        </div>
      )}
      <button
        type="button"
        onClick={handlePet}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        title="Ketuk untuk menyapa Aiko!"
        aria-label={`${MOOD_LABELS[activeMood]} — ketuk untuk berinteraksi`}
        className="group relative bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand)] focus-visible:outline-offset-4 rounded-2xl"
      >
        {figureContent}
      </button>
    </div>
  );
}
