import { memo } from 'react';

interface NeuroBenchLogoProps {
  size?: number;
  className?: string;
}

/**
 * Geometric hexagonal neural-prism mark for NeuroBench.
 * Uses semantic theme CSS variables so it adapts cleanly across all 4 color themes.
 */
export const NeuroBenchLogo = memo(function NeuroBenchLogo({
  size = 26,
  className = '',
}: NeuroBenchLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <polygon
        points="32,6 54.5,19 54.5,45 32,58 9.5,45 9.5,19"
        stroke="var(--accent-primary)"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <polygon
        points="32,16 45.8,24 45.8,40 32,48 18.2,40 18.2,24"
        fill="var(--accent-soft)"
        stroke="var(--accent-hover)"
        strokeWidth="1.6"
      />
      <line
        x1="32"
        y1="16"
        x2="32"
        y2="48"
        stroke="var(--accent-hover)"
        strokeOpacity="0.7"
        strokeWidth="1.5"
      />
      <line
        x1="18.2"
        y1="24"
        x2="45.8"
        y2="40"
        stroke="var(--accent-hover)"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      <line
        x1="45.8"
        y1="24"
        x2="18.2"
        y2="40"
        stroke="var(--accent-hover)"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      <circle cx="32" cy="16" r="2.6" fill="var(--text-primary)" />
      <circle cx="45.8" cy="24" r="2.2" fill="var(--accent-primary)" />
      <circle cx="45.8" cy="40" r="2.2" fill="var(--accent-primary)" />
      <circle cx="32" cy="48" r="2.6" fill="var(--text-primary)" />
      <circle cx="18.2" cy="40" r="2.2" fill="var(--accent-primary)" />
      <circle cx="18.2" cy="24" r="2.2" fill="var(--accent-primary)" />
      <circle
        cx="32"
        cy="32"
        r="4.5"
        fill="var(--bg-canvas)"
        stroke="var(--text-primary)"
        strokeWidth="2.2"
      />
    </svg>
  );
});
