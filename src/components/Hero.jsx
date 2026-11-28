import { useEffect, useRef } from "react";
import { Pinwheel } from "./Logo.jsx";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));

const SHARD_COLORS = ["#d71f2f", "#ef4444", "#f87171", "#2dff8a"];
const SHARDS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2 + Math.sin(i * 12.9898) * 0.35;
  const d = 26 + Math.abs(Math.sin(i * 78.233)) * 34;
  return {
    dx: `${(Math.cos(a) * d).toFixed(1)}vw`,
    dy: `${(Math.sin(a) * d * 0.8).toFixed(1)}vh`,
    rot: `${Math.round(Math.sin(i * 3.7) * 540)}deg`,
    size: 14 + ((i * 11) % 30),
    color: SHARD_COLORS[i % 3],
  };
});

const RINGS = [
  { k: 3.2, c: "#2dff8a" },
  { k: 5, c: "#ef4444" },
  { k: 7, c: "#fb7185" },
];

const CRACKS = [
  "M0 0 L14 -22 L8 -38 L26 -58 L20 -78 L34 -98",
  "M0 0 L24 10 L44 4 L60 24 L82 18 L98 36",
  "M0 0 L-12 24 L-4 44 L-24 64 L-16 84 L-30 98",
  "M0 0 L-26 -8 L-44 -2 L-62 -26 L-80 -20 L-98 -38",
  "M0 0 L2 -30 L-10 -52 L2 -76 L-8 -98",
];

export default function Hero() {
  const hostRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const stage = stageRef.current;
    if (!host || !stage) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const apply = () => {
      raf = 0;
      const rect = host.getBoundingClientRect();
      const total = Math.max(1, host.offsetHeight - window.innerHeight);
      const p = reduce ? 1 : clamp(-rect.top / total);

      const approach = Math.pow(seg(p, 0, 0.38), 2.1); // accelerating into the collision
      const impact = seg(p, 0.38, 0.55);
      const reveal = 1 - Math.pow(1 - seg(p, 0.5, 0.8), 3);
      const quote = seg(p, 0.7, 0.9);
      const flash = seg(p, 0.35, 0.4) * (1 - seg(p, 0.4, 0.56));

      // Pre-combined values keep the CSS in simple, cheap var() lookups.
      const vars = {
        "--approach": approach,
        "--impact": impact,
        "--reveal": reveal,
        "--quote": quote,
        "--flash": flash,
        "--world-opacity": (0.6 + approach * 0.4) * (1 - reveal),
        "--charge-opacity": approach * (1 - reveal),
        "--ring-opacity": impact * (1 - impact) * 4,
        "--fracture-opacity": impact * (1 - reveal) * 1.4,
        "--intro-opacity": 1 - approach * 4,
        "--hint-opacity": 1 - approach * 6,
      };
      for (const [key, value] of Object.entries(vars)) {
        stage.style.setProperty(key, clamp(value).toFixed(4));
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
    <section id="top" ref={hostRef} className="relative h-[320vh]">
      <div
        ref={stageRef}
        className="sticky top-0 h-screen overflow-hidden bg-void"
        style={{
          "--approach": 0,
          "--impact": 0,
          "--reveal": 0,
          "--quote": 0,
          "--flash": 0,
          "--world-opacity": 0.6,
          "--charge-opacity": 0,
          "--ring-opacity": 0,
          "--fracture-opacity": 0,
          "--intro-opacity": 1,
          "--hint-opacity": 1,
        }}
      >
        <div className="stars" />
        <div className="stars-b" />

        {/* Universe A — the classroom */}
        <div
          className="world-a absolute inset-y-0 left-0 z-10 w-[58%] will-change-transform"
          style={{
            transform:
              "translate3d(calc((1 - var(--approach)) * -30vw + var(--impact) * -14vw), 0, 0) scale(calc(1 + var(--impact) * 0.12))",
            opacity: "var(--world-opacity)",
            clipPath:
              "polygon(0 0, 100% 0, 93% 16%, 100% 33%, 89% 51%, 98% 69%, 91% 85%, 100% 100%, 0 100%)",
          }}
        >
          <div className="absolute right-[18%] top-1/2 h-[28vmin] w-[28vmin] -translate-y-1/2">
            <div className="h-full w-full rounded-full bg-[radial-gradient(circle_at_35%_35%,#c4b5fd,#6d28d9_55%,#1e1b4b)] shadow-[0_0_80px_rgba(139,92,246,0.7)]" />
            <p className="absolute left-1/2 top-full mt-5 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.3em] text-violet-200/80 sm:text-xs">
              Universe ∞-A · Academic
            </p>
          </div>
          <div className="absolute right-[10%] top-1/2 h-[10vmin] w-[44vmin] -translate-y-1/2 -rotate-18 rounded-[50%] border border-violet-300/50" />
        </div>

        {/* Universe B — the industry */}
        <div
          className="world-b absolute inset-y-0 right-0 z-10 w-[58%] will-change-transform"
          style={{
            transform:
              "translate3d(calc((1 - var(--approach)) * 30vw + var(--impact) * 14vw), 0, 0) scale(calc(1 + var(--impact) * 0.12))",
            opacity: "var(--world-opacity)",
            clipPath:
              "polygon(0 0, 100% 0, 100% 100%, 0 100%, 9% 85%, 2% 69%, 11% 51%, 0 33%, 7% 16%)",
          }}
        >
          <div className="absolute left-[18%] top-1/2 h-[28vmin] w-[28vmin] -translate-y-1/2">
            <div className="h-full w-full rounded-full bg-[radial-gradient(circle_at_65%_35%,#fdba74,#dc2626_55%,#450a0a)] shadow-[0_0_80px_rgba(239,68,68,0.7)]" />
            <p className="absolute left-1/2 top-full mt-5 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.3em] text-orange-200/80 sm:text-xs">
              Universe ∞-B · Workfield
            </p>
          </div>
          <div className="absolute left-[10%] top-1/2 h-[10vmin] w-[44vmin] -translate-y-1/2 rotate-18 rounded-[50%] border border-orange-300/50" />
        </div>

        {/* Seam */}
        <div
          className="absolute left-1/2 top-0 z-10 h-full w-px"
          style={{
            opacity: "calc(var(--approach) * (1 - var(--impact)))",
            background: "linear-gradient(transparent, #fff, transparent)",
          }}
        />

        {/* Charging core */}
        <div
          className="absolute left-1/2 top-1/2 z-20 h-[34vmin] w-[34vmin] rounded-full will-change-transform"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(45,255,138,0.55) 30%, transparent 70%)",
            transform:
              "translate3d(-50%, -50%, 0) scale(calc(var(--approach) * 0.9 + var(--impact) * 2.2))",
            opacity: "var(--charge-opacity)",
          }}
        />

        {/* Shockwave rings */}
        {RINGS.map((r, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-1/2 z-20 h-[20vmin] w-[20vmin] rounded-full will-change-transform"
            style={{
              border: `2px solid ${r.c}`,
              boxShadow: `0 0 30px ${r.c}`,
              transform: `translate3d(-50%, -50%, 0) scale(calc(var(--impact) * ${r.k}))`,
              opacity: "var(--ring-opacity)",
            }}
          />
        ))}

        {/* Fracture lines */}
        <svg
          viewBox="-100 -100 200 200"
          className="absolute left-1/2 top-1/2 z-20 h-[90vmin] w-[90vmin] will-change-transform"
          style={{
            transform: "translate3d(-50%, -50%, 0) scale(calc(0.4 + var(--impact) * 1.3))",
            opacity: "var(--fracture-opacity)",
          }}
          aria-hidden="true"
        >
          <g fill="none" strokeLinejoin="round" strokeLinecap="round">
            {CRACKS.map((d, i) => (
              <g key={i}>
                <path d={d} stroke="#2dff8a" strokeWidth="3" opacity="0.5" />
                <path d={d} stroke="#fff" strokeWidth="1" />
              </g>
            ))}
          </g>
        </svg>

        {/* Incursion shards */}
        {SHARDS.map((s, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 z-20 will-change-transform"
            style={{
              width: s.size,
              height: s.size * 1.4,
              marginLeft: -s.size / 2,
              marginTop: -s.size * 0.7,
              background: `linear-gradient(135deg, #fff, ${s.color})`,
              clipPath: "polygon(50% 0, 100% 100%, 0 72%)",
              transform: `translate3d(calc(var(--impact) * ${s.dx}), calc(var(--impact) * ${s.dy}), 0) rotate(calc(var(--impact) * ${s.rot}))`,
              opacity: "var(--fracture-opacity)",
            }}
          />
        ))}

        {/* THE TIMELINE — Time Stone */}
        <div
          className="absolute inset-x-0 top-1/2 z-20 h-56 -translate-y-1/2"
          style={{
            background: "radial-gradient(60% 50% at 50% 50%, rgba(45,255,138,0.22), transparent 70%)",
            opacity: "var(--reveal)",
          }}
        />
        <div
          className="absolute inset-x-0 top-1/2 z-20 h-1 will-change-transform"
          style={{
            transform: "translate3d(0, -50%, 0) scaleX(var(--reveal))",
            background:
              "linear-gradient(90deg, transparent, #2dff8a 12%, #d9ffe9 50%, #2dff8a 88%, transparent)",
            boxShadow: "0 0 14px 2px rgba(45,255,138,0.85), 0 0 60px 8px rgba(45,255,138,0.4)",
          }}
        />
        <div
          className="absolute inset-x-0 top-1/2 z-20 h-5 will-change-transform"
          style={{
            transform: "translate3d(0, -50%, 0) scaleX(var(--reveal))",
            opacity: 0.45,
            background: "repeating-linear-gradient(90deg, rgba(45,255,138,0.9) 0 1px, transparent 1px 64px)",
          }}
        />
        <div
          className="absolute left-1/2 top-1/2 z-30"
          style={{
            transform: "translate3d(-50%, -50%, 0) scale(var(--reveal))",
            opacity: "var(--reveal)",
          }}
        >
          <div className="stone" />
        </div>

        <p
          className="absolute inset-x-0 top-1/2 z-30 -mt-24 px-6 text-center text-[11px] font-bold uppercase tracking-[0.35em] text-time sm:text-xs"
          style={{ opacity: "var(--reveal)" }}
        >
          A new timeline has revealed!
        </p>

        {/* The quote */}
        <div
          className="absolute inset-x-0 top-1/2 z-30 mt-20 px-6 text-center will-change-transform"
          style={{
            opacity: "var(--quote)",
            transform: "translate3d(0, calc((1 - var(--quote)) * 24px), 0)",
          }}
        >
          <a
            href="#timeline"
            className="mt-7 inline-flex items-center gap-2 border border-time/60 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-200 transition-colors hover:bg-time/10 sm:text-xs"
          >
            Follow the Visits timeline <span aria-hidden="true">↓</span>
          </a>
        </div>

        {/* Intro */}
        <div
          className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-6 pt-10 text-center"
          style={{ opacity: "var(--intro-opacity)" }}
        >
          <Pinwheel id="pw-hero" className="h-16 w-16 drop-shadow-[0_0_24px_rgba(215,31,47,0.8)] sm:h-20 sm:w-20" />
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.35em] text-time sm:text-xs">
            Visits edition · Season 27
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase italic leading-[1.02] text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)] sm:text-6xl md:text-7xl">
            DANGER!
          </h1>
          <p className="mt-4 max-w-xl text-base font-medium text-white/75 drop-shadow-[0_2px_12px_rgba(0,0,0,1)] sm:text-lg">
            The multiverse is fracturing, and your journey begins in the wreckage
          </p>
        </div>

        {/* Scroll hints */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-8 z-30 flex flex-col items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-white/70"
          style={{ opacity: "var(--hint-opacity)" }}
        >
          Scroll to collide the worlds
          <span className="block h-5 w-5 rotate-45 border-b-2 border-r-2 border-time animate-[chevron_1.6s_ease-in-out_infinite]" />
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-8 z-30 flex flex-col items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-time"
          style={{ opacity: "var(--quote)" }}
        >
          Follow the branches
          <span className="block h-5 w-5 rotate-45 border-b-2 border-r-2 border-time animate-[chevron_1.6s_ease-in-out_infinite]" />
        </div>

        {/* Impact flash */}
        <div
          className="pointer-events-none absolute inset-0 z-40"
          style={{
            opacity: "var(--flash)",
            background:
              "radial-gradient(circle at 50% 50%, #fff 0%, rgba(190,255,220,0.9) 25%, rgba(45,255,138,0.3) 60%, transparent 85%)",
          }}
        />
      </div>
    </section>
  );
}
