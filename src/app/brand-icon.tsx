/** Shared artwork for generated app icons (icon.tsx, apple-icon.tsx): navy tile, gold HA mark. */
export function BrandIconArt({ size, padded }: { size: number; padded?: boolean }) {
  const inner = padded ? size * 0.6 : size * 0.78;
  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(160deg, #1A2636, #0E1520)',
        borderRadius: padded ? 0 : size * 0.22,
      }}
    >
      <svg width={inner} height={inner} viewBox="0 0 40 40">
        <path
          d="M14.5 31V15.5a5.5 5.5 0 0 1 2.2-4.4L23 6.5l6.8 6.2V31"
          fill="none"
          stroke="#D4B788"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M10 12v19M10 21.5h10M20 15v16" stroke="#F4EFE6" strokeWidth="2.4" />
        <path
          d="M19 31l6.5-17L32 31M21.6 25h7.8"
          fill="none"
          stroke="#D4B788"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
