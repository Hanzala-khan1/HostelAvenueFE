/** Shared artwork for generated app icons (icon.tsx, apple-icon.tsx). */
export function BrandIconArt({ size, padded }: { size: number; padded?: boolean }) {
  const inner = padded ? size * 0.62 : size * 0.72;
  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0F766E, #0891B2)',
        borderRadius: padded ? 0 : size * 0.22,
      }}
    >
      <svg width={inner} height={inner} viewBox="0 0 32 32">
        <path d="M6 27V11.5L16 5l10 6.5V27h-6.5v-7h-7v7H6Z" fill="#ffffff" />
        <circle cx="16" cy="13.5" r="2.2" fill="#F59E0B" />
      </svg>
    </div>
  );
}
