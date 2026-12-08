import { useEffect, useRef } from "react";
import { Pinwheel } from "./Logo.jsx";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));

// One blade of the APEC mark. Rotated four times to form the pinwheel,
// then flown outward on trigger for the clean energy split.
const BLADE_PATH = "M9 13 Q9 6 17 8 L45 14 Q47 14.5 47 17 L47 46 Q47 47 46 47 Q13 45 9 13Z";

const SPLIT_BLADES = [
  { x: -18, y: -18, r: -120 },
  { x: 18, y: -18, r: 120 },
  { x: 18, y: 18, r: 120 },
  { x: -18, y: 18, r: -120 },
];

export default function Hero() {
  const hostRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const stage = stageRef.current;
    if (!host || !stage) return;
    let raf = 0;

    const apply = () => {
      raf = 0;
      const rect = host.getBoundingClientRect();
      const total = Math.max(1, host.offsetHeight - window.innerHeight);
      const p = clamp(-rect.top / total);

      const split = seg(p, 0.08, 0.42);
      const line = seg(p, 0.22, 0.78);
      const flash = seg(p, 0.14, 0.2) * (1 - seg(p, 0.2, 0.32));

      const vars = {
        "--split": split.toFixed(4),
        "--split-opacity": (seg(p, 0.05, 0.14) * (1 - seg(p, 0.4, 0.62))).toFixed(4),
        "--pin-opacity": (1 - seg(p, 0.08, 0.34)).toFixed(4),
        "--pin-scale": (1 + split * 0.45).toFixed(4),
        "--pin-rotate": (split * 150).toFixed(2),
        "--line": line.toFixed(4),
        "--line-opacity": seg(p, 0.18, 0.3).toFixed(4),
        "--ui": (1 - seg(p, 0.02, 0.2)).toFixed(4),
        "--flash": flash.toFixed(4),
        "--ambient": (0.5 + split * 0.5).toFixed(4),
        "--hint": (1 - seg(p, 0.02, 0.12)).toFixed(4),
      };
      for (const [key, value] of Object.entries(vars)) {
        stage.style.setProperty(key, value);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="top" ref={hostRef} className="relative h-[200vh]">
      <div
        ref={stageRef}
        className="sticky top-0 h-screen overflow-hidden bg-void"
        style={{
          "--split": 0,
          "--split-opacity": 0,
          "--pin-opacity": 1,
          "--pin-scale": 1,
          "--pin-rotate": 0,
          "--line": 0,
          "--line-opacity": 0,
          "--ui": 1,
          "--flash": 0,
          "--ambient": 0.5,
          "--hint": 1,
        }}
      >
        <div className="stars" />
        <div className="stars-b" />

        {/* Ambient crimson field behind the mark */}
        <div
          className="pointer-events-none absolute left-1/2 top-[36%] h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(215,31,47,0.18), transparent 68%)",
            opacity: "var(--ambient)",
          }}
        />

        {/* Danger beacon: a slow red pulse around the untouched pinwheel */}
        <div
          className="pointer-events-none absolute left-1/2 top-[36%] h-[46vmin] w-[46vmin] -translate-x-1/2 -translate-y-1/2 sm:h-[54vmin] sm:w-[54vmin]"
          style={{ opacity: "var(--pin-opacity)" }}
          aria-hidden="true"
        >
          <span className="hero-beacon__field" />
          <span className="hero-beacon__ring" />
        </div>

        {/* Centered APEC Pinwheel + energy split */}
        <div className="group pointer-events-auto absolute left-1/2 top-[36%] z-20 h-[26vmin] w-[26vmin] -translate-x-1/2 -translate-y-1/2 will-change-transform sm:h-[30vmin] sm:w-[30vmin]">
          <div
            className="absolute inset-0 will-change-transform"
            style={{
              transform:
                "scale(var(--pin-scale)) rotate(calc(var(--pin-rotate) * 1deg))",
              opacity: "var(--pin-opacity)",
            }}
          >
            <Pinwheel
              id="pw-hero"
              className="h-full w-full drop-shadow-[0_0_30px_rgba(215,31,47,0.75)] transition-transform duration-700 ease-[cubic-bezier(0.2,0.9,0.25,1)] group-hover:rotate-180"
            />
          </div>

          {SPLIT_BLADES.map((b, i) => (
            <div
              key={i}
              className="absolute inset-0 will-change-transform"
              style={{
                transform: `translate3d(calc(var(--split) * ${b.x}vmin), calc(var(--split) * ${b.y}vmin), 0) rotate(calc(var(--split) * ${b.r}deg)) scale(calc(1 - var(--split) * 0.35))`,
                opacity: "var(--split-opacity)",
              }}
            >
              <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" aria-hidden="true">
                <path
                  d={BLADE_PATH}
                  transform={`rotate(${i * 90} 50 50)`}
                  fill="#d71f2f"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          ))}
        </div>

        {/* The energy line: starts in the pinwheel, becomes the timeline backbone */}
        <div
          className="energy-line absolute left-1/2 top-[36%] z-10 h-[78vh] w-[3px] origin-top will-change-transform"
          style={{
            transform: "translate3d(-50%, 0, 0) scaleY(var(--line))",
            opacity: "var(--line-opacity)",
          }}
          aria-hidden="true"
        />
        <div
          className="absolute left-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
          style={{
            top: "calc(36% + 78vh * var(--line))",
            opacity: "var(--line-opacity)",
            boxShadow: "0 0 18px 5px rgba(239,68,68,0.9)",
          }}
          aria-hidden="true"
        />

        {/* Split flash */}
        <div
          className="pointer-events-none absolute inset-0 z-30"
          style={{
            opacity: "var(--flash)",
            background:
              "radial-gradient(circle at 50% 36%, #ffffff 0%, rgba(255,255,255,0.55) 7%, rgba(239,68,68,0.32) 28%, transparent 58%)",
          }}
          aria-hidden="true"
        />

        {/* Title */}
        <div
          className="absolute inset-x-0 top-[58%] z-20 px-6 text-center will-change-transform"
          style={{
            opacity: "var(--ui)",
            transform: "translate3d(0, calc((1 - var(--ui)) * 16px), 0)",
          }}
        >
          <p className="text-center font-mono text-[11px] uppercase tracking-[0.35em] text-crimson">
            <span className="block sm:inline">Season 27 ·</span>{" "}
            <span className="block whitespace-nowrap sm:inline">Registration open</span>
          </p>
          <p className="mt-2 font-display text-xl font-extrabold uppercase italic tracking-[0.25em] text-crimson drop-shadow-[0_0_16px_rgba(239,68,68,0.85)] sm:text-3xl">
            DANGER!
          </p>
          <h1 className="mt-3 font-display text-[2.5rem] font-extrabold uppercase italic leading-none text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)] sm:text-7xl">
            APEC <span className="text-crimson">Visits</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] font-medium leading-snug text-white/60 sm:text-lg">
            The multiverse is fracturing, and your journey begins in the wreckage
          </p>
        </div>

        {/* Scroll hint */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-white/60"
          style={{ opacity: "var(--hint)" }}
        >
          Scroll to split the timeline
          <span className="block h-5 w-5 rotate-45 border-b-2 border-r-2 border-crimson animate-[chevron_1.6s_ease-in-out_infinite]" />
        </div>
      </div>
    </section>
  );
}
