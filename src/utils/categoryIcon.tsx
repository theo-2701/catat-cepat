import {
  ArrowLeftRight,
  Bike,
  Briefcase,
  Compass,
  Film,
  Gift,
  HandHeart,
  HeartPulse,
  Laptop,
  Package,
  PiggyBank,
  Receipt,
  ShoppingBag,
  Tag,
  Utensils,
} from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
}

export interface CategoryStyle {
  /** Tinted icon tile styling with harmonious Light & Dark contrast */
  tile: string;
  /** Subtle selected card tint */
  selectedCard: string;
}

export function getCategoryStyle(name: string): CategoryStyle {
  const key = name.toLowerCase();
  if (key.includes('makan') || key.includes('minum') || key.includes('kopi')) {
    return {
      tile: 'bg-amber-100/90 text-amber-800 dark:bg-amber-950/75 dark:text-amber-300',
      selectedCard: 'bg-amber-50/90 border-amber-500/70 text-amber-950 dark:bg-amber-950/40 dark:border-amber-500/60 dark:text-amber-100',
    };
  }
  if (key.includes('transport') || key.includes('grab') || key.includes('krl')) {
    return {
      tile: 'bg-sky-100/90 text-sky-800 dark:bg-sky-950/75 dark:text-sky-300',
      selectedCard: 'bg-sky-50/90 border-sky-500/70 text-sky-950 dark:bg-sky-950/40 dark:border-sky-500/60 dark:text-sky-100',
    };
  }
  if (key.includes('belanja') || key.includes('shop')) {
    return {
      tile: 'bg-rose-100/90 text-rose-800 dark:bg-rose-950/75 dark:text-rose-300',
      selectedCard: 'bg-rose-50/90 border-rose-500/70 text-rose-950 dark:bg-rose-950/40 dark:border-rose-500/60 dark:text-rose-100',
    };
  }
  if (key.includes('tagihan') || key.includes('listrik')) {
    return {
      tile: 'bg-indigo-100/90 text-indigo-800 dark:bg-indigo-950/75 dark:text-indigo-300',
      selectedCard: 'bg-indigo-50/90 border-indigo-500/70 text-indigo-950 dark:bg-indigo-950/40 dark:border-indigo-500/60 dark:text-indigo-100',
    };
  }
  if (key.includes('hiburan') || key.includes('film')) {
    return {
      tile: 'bg-violet-100/90 text-violet-800 dark:bg-violet-950/75 dark:text-violet-300',
      selectedCard: 'bg-violet-50/90 border-violet-500/70 text-violet-950 dark:bg-violet-950/40 dark:border-violet-500/60 dark:text-violet-100',
    };
  }
  if (key.includes('kesehatan') || key.includes('obat')) {
    return {
      tile: 'bg-emerald-100/90 text-emerald-800 dark:bg-emerald-950/75 dark:text-emerald-300',
      selectedCard: 'bg-emerald-50/90 border-emerald-500/70 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-500/60 dark:text-emerald-100',
    };
  }
  if (key.includes('donasi') || key.includes('persembahan')) {
    return {
      tile: 'bg-teal-100/90 text-teal-800 dark:bg-teal-950/75 dark:text-teal-300',
      selectedCard: 'bg-teal-50/90 border-teal-500/70 text-teal-950 dark:bg-teal-950/40 dark:border-teal-500/60 dark:text-teal-100',
    };
  }
  if (key.includes('jalan') || key.includes('libur')) {
    return {
      tile: 'bg-cyan-100/90 text-cyan-800 dark:bg-cyan-950/75 dark:text-cyan-300',
      selectedCard: 'bg-cyan-50/90 border-cyan-500/70 text-cyan-950 dark:bg-cyan-950/40 dark:border-cyan-500/60 dark:text-cyan-100',
    };
  }
  if (key.includes('tabungan')) {
    return {
      tile: 'bg-orange-100/90 text-orange-800 dark:bg-orange-950/75 dark:text-orange-300',
      selectedCard: 'bg-orange-50/90 border-orange-500/70 text-orange-950 dark:bg-orange-950/40 dark:border-orange-500/60 dark:text-orange-100',
    };
  }
  if (key.includes('transfer')) {
    return {
      tile: 'bg-blue-100/90 text-blue-800 dark:bg-blue-950/75 dark:text-blue-300',
      selectedCard: 'bg-blue-50/90 border-blue-500/70 text-blue-950 dark:bg-blue-950/40 dark:border-blue-500/60 dark:text-blue-100',
    };
  }
  if (key.includes('gaji')) {
    return {
      tile: 'bg-green-100/90 text-green-800 dark:bg-green-950/75 dark:text-green-300',
      selectedCard: 'bg-green-50/90 border-green-500/70 text-green-950 dark:bg-green-950/40 dark:border-green-500/60 dark:text-green-100',
    };
  }
  if (key.includes('bonus')) {
    return {
      tile: 'bg-yellow-100/90 text-yellow-800 dark:bg-yellow-950/75 dark:text-yellow-300',
      selectedCard: 'bg-yellow-50/90 border-yellow-500/70 text-yellow-950 dark:bg-yellow-950/40 dark:border-yellow-500/60 dark:text-yellow-100',
    };
  }
  if (key.includes('freelance')) {
    return {
      tile: 'bg-purple-100/90 text-purple-800 dark:bg-purple-950/75 dark:text-purple-300',
      selectedCard: 'bg-purple-50/90 border-purple-500/70 text-purple-950 dark:bg-purple-950/40 dark:border-purple-500/60 dark:text-purple-100',
    };
  }
  return {
    tile: 'bg-stone-200/80 text-stone-700 dark:bg-stone-800/85 dark:text-stone-300',
    selectedCard: 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand-ink)]',
  };
}

export function CategoryIcon({ name, className = 'w-4 h-4' }: CategoryIconProps) {
  const key = name.toLowerCase();
  if (key.includes('makan') || key.includes('minum') || key.includes('kopi')) {
    return <Utensils className={className} aria-hidden="true" />;
  }
  if (key.includes('transport') || key.includes('grab') || key.includes('krl')) {
    return <Bike className={className} aria-hidden="true" />;
  }
  if (key.includes('belanja') || key.includes('shop')) {
    return <ShoppingBag className={className} aria-hidden="true" />;
  }
  if (key.includes('tagihan') || key.includes('listrik')) {
    return <Receipt className={className} aria-hidden="true" />;
  }
  if (key.includes('hiburan') || key.includes('film')) {
    return <Film className={className} aria-hidden="true" />;
  }
  if (key.includes('kesehatan') || key.includes('obat')) {
    return <HeartPulse className={className} aria-hidden="true" />;
  }
  if (key.includes('donasi') || key.includes('persembahan')) {
    return <HandHeart className={className} aria-hidden="true" />;
  }
  if (key.includes('jalan') || key.includes('libur')) {
    return <Compass className={className} aria-hidden="true" />;
  }
  if (key.includes('tabungan')) {
    return <PiggyBank className={className} aria-hidden="true" />;
  }
  if (key.includes('transfer')) {
    return <ArrowLeftRight className={className} aria-hidden="true" />;
  }
  if (key.includes('gaji')) {
    return <Briefcase className={className} aria-hidden="true" />;
  }
  if (key.includes('bonus')) {
    return <Gift className={className} aria-hidden="true" />;
  }
  if (key.includes('freelance')) {
    return <Laptop className={className} aria-hidden="true" />;
  }
  if (key.includes('lainnya')) {
    return <Package className={className} aria-hidden="true" />;
  }
  return <Tag className={className} aria-hidden="true" />;
}
