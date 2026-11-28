import Reveal from "./Reveal.jsx";
import { FAQS } from "../data.js";

export default function Faq() {
  return (
    <section id="faq" className="relative scroll-mt-16 border-t border-white/10 px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-time">Field notes</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase italic leading-none text-white sm:text-5xl">
            Before you cross
          </h2>
        </Reveal>
        <div className="mt-10 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/2">
          {FAQS.map((f, i) => (
            <details key={f.q} className="group px-5 py-5 sm:px-7">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold text-white transition-colors duration-200 hover:text-red-200 sm:text-xl">
                <span>
                  <span className="mr-3 font-mono text-xs text-time">0{i + 1}</span>
                  {f.q}
                </span>
                <span
                  aria-hidden="true"
                  className="text-xl text-red-300 transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-base leading-snug text-white/60">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
