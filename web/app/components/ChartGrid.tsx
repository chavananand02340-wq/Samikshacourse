// The North Indian birth-chart grid (twelve houses), drawn as thin lines.
// Used as the hero motif and as a quiet frame. It draws itself once on load.
export function ChartGrid({ className, animate = true }: { className?: string; animate?: boolean }) {
  const lines = [
    { d: "M10 10H390V390H10Z", len: 1520 },
    { d: "M10 10L390 390", len: 540 },
    { d: "M390 10L10 390", len: 540 },
    { d: "M200 10L390 200L200 390L10 200Z", len: 1080 },
  ];
  return (
    <svg viewBox="0 0 400 400" fill="none" className={className} aria-hidden="true">
      {lines.map((l, i) => (
        <path
          key={l.d}
          d={l.d}
          stroke="currentColor"
          strokeWidth="1.1"
          className={animate ? "draw-line" : undefined}
          style={animate ? ({ "--len": l.len, animationDelay: `${i * 0.35}s` } as React.CSSProperties) : undefined}
        />
      ))}
      <circle cx="200" cy="200" r="3" fill="currentColor" />
    </svg>
  );
}

// Small mark for the wordmark and favicon.
export function YantraMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
      <rect x="4" y="4" width="32" height="32" />
      <path d="M4 4L36 36M36 4L4 36M20 4L36 20L20 36L4 20Z" />
    </svg>
  );
}
