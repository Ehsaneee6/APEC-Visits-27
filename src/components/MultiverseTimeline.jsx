import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal.jsx";
import { DISCIPLINES } from "../data.js";

const GREEN = "#2dff8a";
const RED = "#ef4444";
const EASE = "cubic-bezier(0.2, 0.9, 0.25, 1)";

// Short elbow connecting the main (green) timeline to the Visits branch card.
function Connector() {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute top-16 -left-8 h-0.5 w-8 xl:-left-[72px] xl:top-1/2 xl:w-[72px]"
        style={{
          background: `linear-gradient(90deg, ${GREEN}, ${RED})`,
          boxShadow: `0 0 12px ${RED}`,
        }}
      />
      <span
        aria-hidden="true"
        className="absolute top-16 -left-10 -mt-[7px] h-4 w-4 rounded-full border-2 bg-black xl:-left-20 xl:top-1/2"
        style={{ borderColor: GREEN, boxShadow: `0 0 14px ${GREEN}` }}
      />
    </>
  );
}

export default function MultiverseTimeline() {
  const [active, setActive] = useState(null);
  const pointerType = useRef("mouse");
  const trackRef = useRef(null);
  const fillRef = useRef(null);

  // Main timeline "charges up" as it scrolls through the viewport.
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

  const handleClick = (i, e) => {
    if (pointerType.current === "mouse" && e.detail > 0) setActive(i);
    else setActive((cur) => (cur === i ? null : i));
  };

  return (
    <section id="timeline" className="relative scroll-mt-16 overflow-hidden bg-void px-5 pb-28 pt-24 sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 30% at 80% 18%, rgba(215,31,47,0.18), transparent 70%), radial-gradient(40% 30% at 10% 70%, rgba(45,255,138,0.08), transparent 70%)",
        }}
      />
      <div className="stars opacity-40" />

      <div className="relative mx-auto max-w-6xl">
        <Reveal className="mb-16 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-time">Season map // Prime timeline</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase italic leading-none text-white sm:text-6xl">
            One timeline.
            <br />
            Many universes.
          </h2>
          <p className="mt-5 text-lg leading-snug text-white/65 sm:text-xl">
            The Time Stone opens a single path: <span className="font-bold text-red-300">APEC Visits</span>.
            Hover or tap a major to reveal the departments inside it.
          </p>
        </Reveal>

        <div ref={trackRef} className="relative pl-[60px] xl:pl-[130px]">
          {/* Main glowing green timeline */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[26px] top-0 w-[3px] rounded-full bg-time/10 xl:left-14"
          >
            <div
              ref={fillRef}
              className="h-full w-full origin-top rounded-full will-change-transform"
              style={{
                transform: "scaleY(0)",
                background: `linear-gradient(180deg, ${GREEN}, #b6ffd6)`,
                boxShadow: `0 0 12px 2px ${GREEN}, 0 0 40px 6px rgba(45,255,138,0.35)`,
              }}
            />
          </div>

          {/* Origin */}
          <Reveal className="relative mb-14">
            <span
              aria-hidden="true"
              className="absolute -left-[41px] top-1 h-5 w-5 rotate-45 rounded-[3px] bg-time xl:-left-[81px]"
              style={{ boxShadow: `0 0 20px 4px ${GREEN}` }}
            />
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-time">Origin point</p>
            <p className="mt-1 font-display text-xl font-bold italic text-white">Season begins</p>
          </Reveal>

          {/* ACTIVE ANOMALY — APEC VISITS */}
          <Reveal id="disciplines" className="relative mb-24 scroll-mt-24">
            <Connector />
            <div className="xl:flex xl:items-stretch">
              {/* Rift card: spinning red border + black void gap */}
              <div className="xl:flex xl:w-[310px] xl:shrink-0 xl:items-center">
                <div className="rift-frame w-full transition-transform duration-300 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:scale-[1.015]">
                  <div className="rift-gap">
                    <div className="rift-inner p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-red-300">
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="absolute inset-0 rounded-full bg-red-400 animate-[pulse-soft_1.4s_ease-in-out_infinite]" />
                            <span className="relative h-2.5 w-2.5 rounded-full bg-red-300" />
                          </span>
                          Active anomaly
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">S-01</span>
                      </div>
                      <h3 className="mt-3 font-display text-4xl font-extrabold uppercase italic leading-none text-white drop-shadow-[0_0_16px_rgba(239,68,68,0.95)]">
                        APEC
                        <br />
                        Visits
                      </h3>
                      <p className="mt-3 text-lg leading-snug text-white/70">
                        Field visits that take students inside factories, software hubs and engineering
                        sites across every discipline.
                      </p>
                      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-red-300/90">
                        4 majors · 12 specialties
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fan of dotted branches (desktop) */}
              <div className="relative hidden w-[110px] shrink-0 xl:block" aria-hidden="true">
                <span
                  className="absolute left-0 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-red-400"
                  style={{ boxShadow: "0 0 14px 3px #ef4444" }}
                />
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                  {DISCIPLINES.map((d, i) => {
                    const y = (i + 0.5) * 25;
                    const on = active === i;
                    const dim = active !== null && !on;
                    return (
                      <path
                        key={d.id}
                        d={`M0 50 C 55 50, 45 ${y} 100 ${y}`}
                        fill="none"
                        stroke={d.color}
                        strokeWidth={on ? 3.5 : 2.5}
                        strokeLinecap="round"
                        strokeDasharray="1 8"
                        vectorEffect="non-scaling-stroke"
                        style={{
                          opacity: on ? 1 : dim ? 0.2 : 0.6,
                          transition: `opacity .2s ease, filter .2s ease`,
                          filter: on ? `drop-shadow(0 0 7px ${d.color})` : "none",
                        }}
                      />
                    );
                  })}
                </svg>
              </div>

              {/* Four majors + their floating sub-departments */}
              <div
                className="relative max-xl:ml-5 max-xl:mt-5 max-xl:space-y-4 max-xl:border-l-2 max-xl:border-dotted max-xl:border-red-400/50 max-xl:pl-6 xl:grid xl:h-[368px] xl:w-[200px] xl:shrink-0 xl:grid-rows-4"
                onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setActive(null);
                }}
                onKeyDown={(e) => e.key === "Escape" && setActive(null)}
              >
                {DISCIPLINES.map((d, i) => {
                  const isOn = active === i;
                  return (
                    <div
                      key={d.id}
                      className={`group relative xl:flex xl:items-center ${isOn ? "z-30" : "z-10"}`}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    >
                      {/* dotted stub (mobile) */}
                      <span
                        aria-hidden="true"
                        className="absolute -left-6 top-7 w-6 border-t-2 border-dotted xl:hidden"
                        style={{ borderColor: `${RED}aa` }}
                      />
                      <button
                        type="button"
                        aria-expanded={isOn}
                        aria-controls={`subs-${d.id}`}
                        onFocus={(e) => {
                          if (e.target.matches(":focus-visible")) setActive(i);
                        }}
                        onPointerDown={(e) => (pointerType.current = e.pointerType)}
                        onClick={(e) => handleClick(i, e)}
                        className="flex w-full cursor-pointer select-none items-center gap-3 rounded-2xl border bg-[#07050d] px-3 py-2.5 text-left will-change-transform transition-[transform,box-shadow,border-color,filter] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:[--hover-x:5px] hover:brightness-110 active:[--press-x:-2px]"
                        style={{
                          "--active-x": isOn ? "9px" : "0px",
                          transform:
                            "translate3d(calc(var(--active-x, 0px) + var(--hover-x, 0px) + var(--press-x, 0px)), 0, 0)",
                          borderColor: isOn ? d.color : `${d.color}66`,
                          backgroundColor: isOn ? `${d.color}14` : "#07050d",
                          boxShadow: isOn
                            ? `0 0 34px ${d.color}99, inset 0 0 18px ${d.color}2e`
                            : "0 0 0 rgba(0,0,0,0)",
                          outlineColor: d.color,
                        }}
                      >
                        <span
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border font-display text-xs font-extrabold transition-transform duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] group-hover:scale-110"
                          style={{ color: d.color, borderColor: d.color, background: `${d.color}18` }}
                        >
                          {d.code}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
                            Major 0{i + 1}
                          </span>
                          <span className="block truncate font-display text-lg font-bold uppercase text-white">
                            {d.name}
                          </span>
                        </span>
                        <span
                          className="text-xs font-bold transition-transform duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] group-hover:scale-125"
                          style={{ color: d.color }}
                          aria-hidden="true"
                        >
                          +{d.subs.length}
                        </span>
                      </button>

                      {/* Glowing floating nodes */}
                      <div
                        id={`subs-${d.id}`}
                        className={`transition-[opacity,max-height] duration-200 ease-out max-xl:overflow-hidden max-xl:pl-4 xl:absolute xl:left-full xl:top-1/2 xl:w-[250px] xl:-translate-y-1/2 xl:pl-5 ${
                          isOn
                            ? "opacity-100 max-xl:max-h-56 xl:pointer-events-auto"
                            : "pointer-events-none opacity-0 max-xl:max-h-0"
                        }`}
                      >
                        <ul className="m-0 flex list-none flex-col gap-2 p-0 max-xl:pt-3">
                          {d.subs.map((s, j) => (
                            <li
                              key={s}
                              className="flex cursor-default items-center will-change-transform hover:[--item-scale:1.06] hover:[--item-x:6px]"
                              style={{
                                "--enter-x": isOn ? "0px" : "-14px",
                                "--enter-scale": isOn ? "1" : "0.94",
                                transform:
                                  "translate3d(calc(var(--enter-x) + var(--item-x, 0px)), 0, 0) scale(calc(var(--enter-scale) * var(--item-scale, 1)))",
                                transition: `transform .28s ${EASE}, opacity .18s ease`,
                                transitionDelay: isOn ? `${45 + j * 40}ms` : "0ms",
                                opacity: isOn ? 1 : 0,
                              }}
                            >
                              <span
                                aria-hidden="true"
                                className="mr-2 w-5 shrink-0 border-t-2 border-dotted"
                                style={{ borderColor: `${d.color}aa` }}
                              />
                              <span
                                className="inline-block cursor-default whitespace-nowrap rounded-full border bg-black/90 px-3.5 py-1.5 text-base font-semibold text-white transition-[filter] duration-200 hover:brightness-125"
                                style={{
                                  borderColor: d.color,
                                  boxShadow: `0 0 18px ${d.color}a8, inset 0 0 10px ${d.color}25`,
                                  animation: isOn
                                    ? `float-y ${2.6 + j * 0.4}s ease-in-out ${j * 0.2}s infinite`
                                    : "none",
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  className="mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle"
                                  style={{ background: d.color, boxShadow: `0 0 8px ${d.color}` }}
                                />
                                {s}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* End of the single Visits branch */}
          <Reveal className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[39px] top-1 h-3 w-3 rounded-full bg-time xl:-left-[79px]"
              style={{ boxShadow: `0 0 16px 4px ${GREEN}` }}
            />
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">
              ∞ End of the Visits branch · Registration open
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
