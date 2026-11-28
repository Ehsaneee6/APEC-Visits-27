// SVG recreation of the APEC pinwheel mark + wordmark (no external image needed).
export function Pinwheel({ className = "h-9 w-9", id = "pw" }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="40%" cy="38%" r="80%">
          <stop offset="0" stopColor="#e11d2e" />
          <stop offset="1" stopColor="#8f0a12" />
        </radialGradient>
      </defs>
      {[0, 90, 180, 270].map((r) => (
        <path
          key={r}
          d="M9 13 Q9 6 17 8 L45 14 Q47 14.5 47 17 L47 46 Q47 47 46 47 Q13 45 9 13Z"
          transform={`rotate(${r} 50 50)`}
          fill={`url(#${id})`}
          stroke="#fff"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

export default function Logo({ tagline = true, idSuffix = "a" }) {
  return (
    <span className="flex items-center gap-3">
      <Pinwheel id={`pw-${idSuffix}`} className="h-9 w-9 drop-shadow-[0_0_8px_rgba(215,31,47,0.7)]" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-2xl font-extrabold italic tracking-wide text-white">APEC</span>
        {tagline && (
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
            In charge of change
          </span>
        )}
      </span>
    </span>
  );
}
