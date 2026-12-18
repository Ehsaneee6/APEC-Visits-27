import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal.jsx";
import { DISCIPLINES } from "../data.js";

const RED = "#d71f2f";
const CRIMSON = "#ef4444";
const WHITE = "#ffffff";
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};

const alpha = (hex, a) => `rgba(${rgb(hex)}, ${a})`;

// Runway above the four majors where their branch paths fan out.
const BAND = 180;
// Branch path colours in DISCIPLINES order: Electrical, Mechanical, Civil, Architecture.
const BRANCH_COLORS = [RED, CRIMSON, WHITE, WHITE];
// Terminal fork: one trunk opens into three symmetric pathways.
const SPLIT_PATHS = [
  "M 180 3 C 176 58 118 96 76 194",
  "M 180 3 C 180 66 180 128 180 194",
  "M 180 3 C 184 58 242 96 284 194",
];

export default function MultiverseTimeline() {
  const [active, setActive] = useState(null);
  const [toastOpen, setToastOpen] = useState(false);
  const [gridBox, setGridBox] = useState({ w: 0, h: 0, cardH: 0, gap: 0 });
  const gridRef = useRef(null);
  const trackRef = useRef(null);
  const fillRef = useRef(null);
  const splitRef = useRef(null);
  const toastTimerRef = useRef(null);

  // Measure the majors grid so the branch paths can land exactly on each card.
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const measure = () => {
      const card = el.querySelector("[aria-expanded]");
      const gap = parseFloat(window.getComputedStyle(el).rowGap) || 32;
      const cardH = card ? card.getBoundingClientRect().height : 70;
      const w = el.clientWidth;
      const h = el.clientHeight;
      setGridBox((prev) =>
        prev.w === w && prev.h === h && prev.cardH === cardH && prev.gap === gap
          ? prev
          : { w, h, cardH, gap },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Clicking anywhere outside the majors closes the open specialty tree.
  useEffect(() => {
    if (active === null) return;
    const onDown = (event) => {
      if (!gridRef.current?.contains(event.target)) setActive(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [active]);

  // The backbone charges up as the section scrolls through the viewport.
  useEffect(() => {
    const track = trackRef.current;
    const fill = fillRef.current;
    if (!track || !fill) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const r = track.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - r.top) / r.height));
      fill.style.transform = `scaleY(${p.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // The terminal fork draws itself as it travels up the viewport.
  useEffect(() => {
    const el = splitRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const update = () => {
      raf = 0;
      if (reduced.matches) {
        el.style.setProperty("--draw", "1");
        return;
      }
      const r = el.getBoundingClientRect();
      const start = window.innerHeight * 0.9;
      const end = window.innerHeight * 0.55;
      const travel = Math.max(1, start - end + r.height);
      const p = Math.min(1, Math.max(0, (start - r.top) / travel));
      el.style.setProperty("--draw", p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onMotionChange = () => onScroll();

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    reduced.addEventListener("change", onMotionChange);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reduced.removeEventListener("change", onMotionChange);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = () => {
    setToastOpen(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastOpen(false);
    }, 3500);
  };

  const handleClick = (i) => {
    setActive((cur) => (cur === i ? null : i));
    showToast();
  };

  // Branch paths fan out of the active node and land on the top-centre of each card.
  const mid = gridBox.w / 2;
  const colW = (gridBox.w - gridBox.gap) / 2;
  const leftCenter = colW / 2;
  const rightCenter = gridBox.w - colW / 2;
  const rowGapMid = gridBox.cardH + gridBox.gap / 2;
  const row2Top = gridBox.cardH + gridBox.gap;
  const corner = 10;
  const leftSpine = mid - 9;
  const rightSpine = mid + 9;
  const branches =
    gridBox.w > 0
      ? [
          {
            c: BRANCH_COLORS[0],
            d: `M ${mid} ${-BAND} C ${mid - gridBox.w * 0.03} ${-BAND / 2}, ${leftCenter} ${-BAND * 0.61}, ${leftCenter} 0`,
          },
          {
            c: BRANCH_COLORS[1],
            d: `M ${mid} ${-BAND} C ${mid + gridBox.w * 0.03} ${-BAND / 2}, ${rightCenter} ${-BAND * 0.61}, ${rightCenter} 0`,
          },
          {
            c: BRANCH_COLORS[2],
            d: `M ${mid} ${-BAND} C ${mid - 5} ${-BAND + 45}, ${leftSpine} ${-BAND + 65}, ${leftSpine} ${-BAND + 95} L ${leftSpine} ${rowGapMid - corner} Q ${leftSpine} ${rowGapMid} ${leftSpine - corner} ${rowGapMid} L ${leftCenter + corner} ${rowGapMid} Q ${leftCenter} ${rowGapMid} ${leftCenter} ${rowGapMid + corner} L ${leftCenter} ${row2Top}`,
          },
          {
            c: BRANCH_COLORS[3],
            d: `M ${mid} ${-BAND} C ${mid + 5} ${-BAND + 45}, ${rightSpine} ${-BAND + 65}, ${rightSpine} ${-BAND + 95} L ${rightSpine} ${rowGapMid - corner} Q ${rightSpine} ${rowGapMid} ${rightSpine + corner} ${rowGapMid} L ${rightCenter - corner} ${rowGapMid} Q ${rightCenter} ${rowGapMid} ${rightCenter} ${rowGapMid + corner} L ${rightCenter} ${row2Top}`,
          },
        ]
      : [];

  return (
    <section id="timeline" className="relative scroll-mt-16 overflow-hidden bg-void px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 28% at 50% 12%, rgba(215,31,47,0.2), transparent 70%), radial-gradient(40% 30% at 50% 92%, rgba(239,68,68,0.08), transparent 70%)",
        }}
      />
      <div className="stars opacity-40" />

      <div className="relative mx-auto max-w-6xl">
        <Reveal className="relative mx-auto mb-16 max-w-2xl text-center lg:max-w-3xl">
          <div className="intro-frame">
            <div className="intro-frame__inner px-5 py-6 sm:px-10 sm:py-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-crimson">
                A new timeline has revealed!
              </p>
              <h2 className="mt-3 font-display text-[1.35rem] font-extrabold uppercase italic leading-none text-white min-[360px]:text-2xl sm:text-4xl md:text-5xl lg:text-6xl">
                One opportunity.{" "}
                <span className="whitespace-nowrap">Multiple Realities.</span>
              </h2>
              <p className="mt-5 text-base leading-snug text-white/60 sm:text-xl">
                Every visit is an alternate timeline taking students inside a different engineering
                company. Follow a branch to see where it leads.
              </p>
            </div>
          </div>
          <span className="intro-connector" aria-hidden="true" />
        </Reveal>

        <div ref={trackRef} className="relative">
          {/* The same red energy line from the hero, now the vertical backbone */}
          <div className="absolute bottom-0 left-1/2 top-0 w-[3px] -translate-x-1/2 bg-crimson/10">
            <div
              ref={fillRef}
              className="energy-line h-full w-full origin-top will-change-transform"
              style={{ transform: "scaleY(0)" }}
              aria-hidden="true"
            />
          </div>

          {/* Entry node */}
          <div className="relative z-10 flex justify-center">
            <span
              className="h-4 w-4 rotate-45 border-2 border-crimson bg-void"
              style={{ boxShadow: "0 0 18px 3px rgba(215,31,47,0.9)" }}
              aria-hidden="true"
            />
          </div>

          {/* ACTIVE NODE — APEC VISITS, wrapped by the glowing red border */}
          <Reveal id="disciplines" className="relative z-10 mx-auto mt-12 max-w-lg scroll-mt-24">
            <div className="rift-frame transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.015]">
              <div className="rift-gap">
                <div className="rift-inner px-5 py-6 text-center sm:px-10 sm:py-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-crimson">
                    Active node // S-01
                  </p>
                  <h3 className="mt-3 whitespace-nowrap font-display text-[2rem] font-extrabold uppercase italic leading-none text-white drop-shadow-[0_0_18px_rgba(215,31,47,0.9)] min-[360px]:text-4xl sm:text-6xl">
                    APEC Visits
                  </h3>
                  <p className="mx-auto mt-4 max-w-sm text-[15px] leading-snug text-white/65 sm:text-base">
                    Field visits that take students inside factories, software hubs and engineering
                    sites across every discipline.
                  </p>
                  <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                    4 majors · 12 specialties
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Runway above the majors for the desktop branch fan */}
          <div className="mt-10 hidden h-[180px] md:block" aria-hidden="true" />

          {/* Four dotted branches + their sub-departments */}
          <div
            ref={gridRef}
            className="relative z-10 mx-auto mt-10 grid max-w-4xl gap-5 sm:gap-6 md:mt-0 md:grid-cols-2 md:gap-8"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setActive(null);
            }}
            onKeyDown={(e) => e.key === "Escape" && setActive(null)}
          >
            {gridBox.w > 0 && (
            <svg
              viewBox={`0 0 ${gridBox.w} ${gridBox.h}`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible md:block"
              aria-hidden="true"
            >
              {branches.map((b, i) => {
                const on = active === i;
                const dim = active !== null && !on;
                return (
                  <g key={i}>
                    <path
                      d={b.d}
                      fill="none"
                      stroke={b.c}
                      strokeWidth={7}
                      strokeLinecap="round"
                      strokeDasharray="1 9"
                      vectorEffect="non-scaling-stroke"
                      style={{ opacity: on ? 0.28 : 0, transition: "opacity .38s ease" }}
                    />
                    <path
                      d={b.d}
                      fill="none"
                      stroke={b.c}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeDasharray="1 9"
                      vectorEffect="non-scaling-stroke"
                      style={{
                        opacity: on ? 1 : dim ? 0.16 : 0.5,
                        transition: "opacity .38s ease",
                      }}
                    />
                  </g>
                );
              })}
            </svg>
            )}

            {DISCIPLINES.map((d, i) => {
              const isOn = active === i;
              return (
                <div
                  key={d.id}
                  className={`group relative ${isOn ? "z-30" : "z-10"}`}
                >
                  <button
                    type="button"
                    aria-expanded={isOn}
                    aria-controls={`subs-${d.id}`}
                    title={isOn ? `Hide ${d.name} specialties` : `Show ${d.name} specialties`}
                    onFocus={(e) => {
                      if (e.target.matches(":focus-visible")) setActive(i);
                    }}
                    onClick={() => handleClick(i)}
                    className="flex w-full cursor-pointer select-none items-center gap-2.5 rounded-2xl border bg-white/3 px-3.5 py-2.5 text-left backdrop-blur-sm will-change-transform transition-[transform,box-shadow,border-color,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:[--hover-x:6px] hover:[--hover-scale:1.015] hover:[--glow-alpha:0.18] hover:border-crimson/70 active:[--press-x:-2px] active:[--press-scale:0.995] active:[--glow-alpha:0.12] sm:gap-3 sm:px-4 sm:py-3"
                    style={{
                      "--active-x": isOn ? "10px" : "0px",
                      "--active-scale": isOn ? "1.015" : "1",
                      transform:
                        "translate3d(calc(var(--active-x, 0px) + var(--hover-x, 0px) + var(--press-x, 0px)), 0, 0) scale(calc(var(--active-scale, 1) * var(--hover-scale, 1) * var(--press-scale, 1)))",
                      borderColor: isOn ? alpha(d.color, 0.72) : alpha(d.color, 0.3),
                      backgroundColor: isOn ? alpha(d.color, 0.07) : "rgba(255,255,255,0.03)",
                      boxShadow: `0 0 32px rgba(${rgb(d.color)}, var(--glow-alpha, ${isOn ? 0.3 : 0})), inset 0 0 18px rgba(${rgb(d.color)}, var(--inner-alpha, ${isOn ? 0.07 : 0}))`,
                      outlineColor: d.color,
                    }}
                  >
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border font-display text-xs font-extrabold transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:rotate-3 sm:h-11 sm:w-11"
                      style={{
                        color: d.color,
                        borderColor: alpha(d.color, 0.75),
                        background: alpha(d.color, 0.12),
                      }}
                    >
                      {d.code}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-steel">
                        Branch 0{i + 1}
                      </span>
                      <span className="block truncate font-display text-base font-bold uppercase text-white sm:text-lg">
                        {d.name}
                      </span>
                    </span>
                    <span
                      className="text-xs font-bold transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-125"
                      style={{ color: d.color }}
                      aria-hidden="true"
                    >
                      +{d.subs.length}
                    </span>
                  </button>

                  {/* Sub-department tree — fanned beside a trunk on desktop,
                      a single connected branch column on mobile */}
                  <div
                    id={`subs-${d.id}`}
                    className={`sub-tree ${isOn ? "is-open" : ""}`}
                    style={{ "--branch": d.color }}
                    aria-hidden={!isOn}
                  >
                    <span className="sub-tree__stem" aria-hidden="true" />
                    <span className="sub-tree__trunk" aria-hidden="true" />
                    <ul className="sub-tree__list">
                      {d.subs.map((s, j) => {
                        const side = j % 2 === 0 ? "left" : "right";
                        const solo = d.subs.length % 2 === 1 && j === d.subs.length - 1;
                        return (
                          <li
                            key={s}
                            className={`sub-tree__item is-${side}${solo ? " is-solo" : ""} cursor-default will-change-transform`}
                            style={{
                              "--enter-x": isOn ? "0px" : side === "right" ? "18px" : "-18px",
                              "--enter-scale": isOn ? "1" : "0.96",
                              transform:
                                "translate3d(var(--enter-x), 0, 0) scale(var(--enter-scale))",
                              transition: `transform .36s ${EASE}, opacity .24s ease`,
                              transitionDelay: isOn ? `${45 + j * 38}ms` : "0ms",
                              opacity: isOn ? 1 : 0,
                            }}
                          >
                            <span className="sub-tree__link" aria-hidden="true" />
                            <span
                              className="sub-tree__pill"
                              style={{
                                borderColor: alpha(d.color, 0.6),
                                boxShadow: `0 0 18px ${alpha(d.color, isOn ? 0.26 : 0)}`,
                              }}
                            >
                              <span
                                aria-hidden="true"
                                className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ background: d.color, boxShadow: `0 0 8px ${d.color}` }}
                              />
                              {s}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Terminal divergence — three pathways draw themselves as you scroll */}
          <div
            ref={splitRef}
            className="timeline-split relative z-10 mt-16 lg:mt-40"
            style={{ "--draw": "0" }}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 360 200"
              fill="none"
              className="mx-auto block h-auto w-[min(82vw,360px)] overflow-visible"
            >
              <defs>
                <linearGradient
                  id="split-stroke"
                  x1="180"
                  y1="0"
                  x2="180"
                  y2="200"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
                  <stop offset="0.22" stopColor="#ef4444" />
                  <stop offset="1" stopColor="#d71f2f" />
                </linearGradient>
              </defs>
              {SPLIT_PATHS.map((d, i) => (
                <path
                  key={`split-glow-${i}`}
                  d={d}
                  stroke="#d71f2f"
                  strokeOpacity="0.32"
                  strokeWidth="9"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1"
                  style={{ strokeDashoffset: "calc(1 - var(--draw))" }}
                />
              ))}
              {SPLIT_PATHS.map((d, i) => (
                <path
                  key={`split-line-${i}`}
                  d={d}
                  stroke="url(#split-stroke)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1"
                  style={{ strokeDashoffset: "calc(1 - var(--draw))" }}
                />
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Scroll-hint toast shown when clicking a major */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          toastOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <div className="flex items-center gap-2.5 rounded-full border border-crimson/55 bg-void/90 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_rgba(215,31,47,0.35)] backdrop-blur-md">
          <span
            aria-hidden="true"
            className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson opacity-75" />
            <span className="relative inline-flex h-2 w-2 animate-pulse rounded-full bg-crimson shadow-[0_0_8px_#ef4444]" />
          </span>
          <span>Keep scrolling to reach your opportunity</span>
        </div>
      </div>
    </section>
  );
}
