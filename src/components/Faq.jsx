import Reveal from "./Reveal.jsx";
import { FAQS } from "../data.js";

export default function Faq() {
  return (
    <section id="faq" className="relative scroll-mt-16 border-t border-white/10 px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-crimson">Field notes</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold uppercase italic leading-none text-white sm:text-5xl">
            Before you cross
          </h2>
        </Reveal>
        <div className="mt-10 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/2">
          {FAQS.map((f, i) => (
            <details key={f.q} className="group px-4 py-4 sm:px-7 sm:py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-base font-bold text-white transition-[color,transform] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:translate-x-1 hover:text-crimson sm:gap-4 sm:text-xl">
                <span>
                  <span className="mr-3 font-mono text-xs text-crimson">0{i + 1}</span>
                  {f.q}
                </span>
                <span
                  aria-hidden="true"
                  className="text-lg text-crimson transition-transform duration-300 group-open:rotate-45 sm:text-xl"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-[15px] leading-snug text-white/60 sm:text-base">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
