import Reveal from "./Reveal.jsx";
import { REGISTRATION_URL } from "../data.js";

export default function RegisterCTA() {
  return (
    <section id="register" className="relative scroll-mt-16 overflow-hidden px-5 py-24 sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 80% at 50% 100%, rgba(215,31,47,0.22), transparent 70%), #04030a",
        }}
      />
      <div className="stars opacity-30" />
      <div className="relative mx-auto max-w-4xl">
        <Reveal className="rift-frame">
          <div className="rift-gap">
            <div className="rift-inner px-6 py-14 text-center sm:px-12">
              <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-red-300">
                Registration window // Open
              </p>
              <h2 className="mt-4 font-display text-4xl font-extrabold uppercase italic leading-none text-white drop-shadow-[0_0_16px_rgba(215,31,47,0.9)] sm:text-6xl">
                Cross into the field
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-snug text-white/70 sm:text-xl">
                Four majors, twelve specialties, one visit. Register for the APEC Visits edition and
                take your engineering career out of the classroom.
              </p>
              <a
                href={REGISTRATION_URL}
                className="mt-8 inline-flex items-center gap-3 rounded-sm bg-apec px-8 py-4 font-display text-lg font-extrabold uppercase italic tracking-wide text-white shadow-[0_0_30px_rgba(215,31,47,0.65)] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:-translate-y-1 hover:shadow-[0_0_46px_rgba(239,68,68,0.95)] active:translate-y-0 active:scale-[0.98]"
              >
                Register for APEC Visits <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
