interface OwaWinkLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

interface OwaWink2DMarkProps {
  size?: number;
  className?: string;
}

/**
 * Minimalist flat 2D mascot mark of Aiko wearing her iconic puffy dark beret / graduation tam hat
 * with a warm orange tassel on the left, fluffy tricolor side fur, golden-tan cheeks,
 * crisp ivory forehead blaze & muzzle, shiny dark eyes, and gentle proud smile.
 */
export function OwaWink2DMark({ size = 36, className = '' }: OwaWink2DMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-label="Ikon maskot 2D Aiko bertopi"
      data-testid="topnav-mascot-2d"
      className={`shrink-0 select-none ${className}`}
    >
      {/* Signature orange tassel hanging cleanly from the left brim of the beret */}
      <path
        d="M8.8 21.8 V36.5"
        stroke="#E45E32"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M7.1 38 L8.8 36.4 L10.5 38 L10.8 43.2 C10.8 43.9 10.2 44.4 9.5 44.4 H8.1 C7.4 44.4 6.8 43.9 6.8 43.2 Z"
        fill="#E45E32"
      />
      <circle cx="8.8" cy="36.4" r="1.45" fill="#F2BE4E" />

      {/* Aiko's fluffy dark espresso ears & side mane peeking snugly under the beret */}
      <path
        d="M14.2 18.5 C11.4 22.8 10.6 28.4 11.4 33.4 C11.8 35.6 13.4 36.2 15.2 35.2 L17.6 33.4 L18.2 19.6 Z"
        fill="#2C221C"
      />
      <path
        d="M34.2 18.5 C37 22.8 38.2 28.4 37.6 33.4 C37.2 35.6 35.4 36.2 33.6 35.2 L31.2 33.4 L30.4 19.6 Z"
        fill="#2C221C"
      />
      {/* Cute fluffy outward cheek tufts matching the photo */}
      <path
        d="M12.2 31.2 L9.4 33.6 L13.4 34.4 Z"
        fill="#2C221C"
      />
      <path
        d="M36.4 31.2 L39.2 33.6 L35.2 34.4 Z"
        fill="#2C221C"
      />

      {/* Aiko's warm golden-tan face peeking out beneath the beret */}
      <path
        d="M14.6 24.4 C14.6 17.4 18.6 13.8 24.2 13.8 C29.8 13.8 33.8 17.4 33.8 24.4 C33.8 32.8 30.2 39.2 24.2 39.2 C18.2 39.2 14.6 32.8 14.6 24.4 Z"
        fill="#E29A4B"
      />

      {/* Aiko's slender white forehead blaze flowing into soft rounded white muzzle & chin */}
      <path
        d="M24.2 14.2 C25.2 16.8 25.5 20.6 25.3 24.6 C28.4 25.4 30.6 28 30.6 31.8 C30.6 36.2 27.8 39.2 24.2 39.2 C20.6 39.2 17.8 36.2 17.8 31.8 C17.8 28 20 25.4 23.1 24.6 C22.9 20.6 23.2 16.8 24.2 14.2 Z"
        fill="#FAF6F0"
      />

      {/* Subtle warm white chest ruff right beneath chin */}
      <path
        d="M20.2 38.4 C21.8 40.6 26.6 40.6 28.2 38.4 L27 42.2 C25.4 43.2 23 43.2 21.4 42.2 Z"
        fill="#F4EFE7"
      />

      {/* Puffy dark charcoal-navy graduation beret / tam hat tilted across Aiko's head */}
      <path
        d="M5.4 20.2 C4.6 18.4 6.2 13.2 10.6 10.2 C14.8 7.2 20.6 5.4 26.8 6.4 C33.2 7.4 39.6 9.8 42.2 12.6 C43.4 13.9 42.8 17.4 41.8 19.6 C40.8 21.8 38.2 23.6 35.8 24.4 C34.8 20.4 30.6 15.8 24.2 15.6 C17.8 15.4 13.8 19.6 12.8 24.2 C9.6 23.4 6.2 22 5.4 20.2 Z"
        fill="#232836"
      />
      {/* Soft top-left highlight facet on beret so its puffy shape reads clearly in Light & Dark mode */}
      <path
        d="M11.6 10.8 C16.2 7.6 22.8 6.8 29.4 8.2 C34.2 9.2 38.2 11 40.6 13 C36.2 12.4 30.6 11.4 24.4 11.4 C18.8 11.4 14.4 12.6 10.8 14.2 C10.4 12.8 10.8 11.4 11.6 10.8 Z"
        fill="#353D52"
        opacity="0.85"
      />

      {/* Aiko's soulful shiny dark round eyes */}
      <circle cx="19.6" cy="23.8" r="2.2" fill="#181310" />
      <circle cx="28.8" cy="23.8" r="2.2" fill="#181310" />
      <circle cx="20.3" cy="23.1" r="0.65" fill="#FFFFFF" opacity="0.88" />
      <circle cx="29.5" cy="23.1" r="0.65" fill="#FFFFFF" opacity="0.88" />

      {/* Cute rounded dark dog nose */}
      <path
        d="M21.4 28.4 C21.4 27.3 22.6 26.8 24.2 26.8 C25.8 26.8 27 27.3 27 28.4 C27 29.8 25.5 31.2 24.2 31.2 C22.9 31.2 21.4 29.8 21.4 28.4 Z"
        fill="#221B17"
      />

      {/* Aiko's sweet proud little smile from the photo */}
      <path
        d="M20.8 33.4 Q24.2 35.6 27.6 33.4"
        stroke="#3A2D25"
        strokeWidth="1.3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * Pure typographic OwaWink wordmark brand identity.
 */
export function OwaWinkLogo({
  size = 'md',
  className = '',
}: OwaWinkLogoProps) {
  const textClass =
    size === 'sm'
      ? 'text-[1.25rem]'
      : size === 'lg'
        ? 'text-[1.75rem]'
        : 'text-[1.45rem]';

  return (
    <span
      className={`inline-flex items-baseline select-none whitespace-nowrap shrink-0 font-display font-extrabold tracking-[-0.03em] leading-none ${textClass} ${className}`}
    >
      <span className="text-[var(--ink)]">Owa</span>
      <span className="text-[var(--brand)]">Wink</span>
    </span>
  );
}
