// SVG pinwheel used by the hero; the navbar/footer use the official APEC lockup image.
export function Pinwheel({ className = "h-9 w-9", id = "pw" }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ef4444" />
          <stop offset="1" stopColor="#d71f2f" />
        </linearGradient>
      </defs>
      {[0, 90, 180, 270].map((r) => (
        <path
          key={r}
          d="M9 13 Q9 6 17 8 L45 14 Q47 14.5 47 17 L47 46 Q47 47 46 47 Q13 45 9 13Z"
          transform={`rotate(${r} 50 50)`}
          fill={`url(#${id})`}
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="group/logo inline-flex items-center">
      <img
        src="/logos/apec-logo.png"
        alt="APEC — In charge of change"
        className="h-9 w-auto origin-center drop-shadow-[0_0_10px_rgba(215,31,47,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover/logo:scale-[1.04] sm:h-10"
      />
    </span>
  );
}
