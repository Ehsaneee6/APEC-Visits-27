import Reveal from "./Reveal.jsx";
import { Link } from "react-router-dom";
import { REGISTRATION_URL } from "../data.js";

export default function RegisterCTA() {
  return (
    <section id="register" className="relative scroll-mt-16 overflow-hidden px-5 py-16 sm:px-8 sm:py-24">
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
            <div className="rift-inner px-5 py-10 text-center sm:px-12 sm:py-14">
              <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-crimson">
                Registration window // Open
              </p>
              <h2 className="mt-4 font-display text-3xl font-extrabold uppercase italic leading-none text-white drop-shadow-[0_0_16px_rgba(215,31,47,0.9)] sm:text-6xl">
                Cross into the field
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-base leading-snug text-white/70 sm:text-xl">
                Four majors, thirteen specialties, one visit. Register for the APEC Visits edition and
                take your engineering career out of the classroom.
              </p>
              <Link
                to={REGISTRATION_URL}
                className="mt-8 inline-flex items-center gap-2 rounded-sm bg-apec px-6 py-3.5 font-display text-base font-extrabold uppercase italic tracking-wide text-white shadow-[0_0_30px_rgba(215,31,47,0.65)] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:-translate-y-1 hover:shadow-[0_0_46px_rgba(239,68,68,0.95)] active:translate-y-0 active:scale-[0.98] sm:gap-3 sm:px-8 sm:py-4 sm:text-lg"
              >
                Register for APEC Visits <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
