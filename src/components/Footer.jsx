import Logo from "./Logo.jsx";
import { PARTNERS } from "../data.js";

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-white/10 bg-black px-5 py-14 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo idSuffix="foot" />
          <p className="mt-5 max-w-sm text-base leading-snug text-white/55">
            APEC Visits — the field-visit edition of the Associative Power Engineering Community, a
            non-profit student organization at Ain Shams University.
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/70">Partners &amp; supporters</p>
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {PARTNERS.map((p) => (
              <li
                key={p.name}
                className="grid h-16 place-items-center rounded-lg border border-white/10 bg-white/3 p-2 transition-[transform,border-color,background-color] duration-300 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:-translate-y-1 hover:border-apec/60 hover:bg-white/6"
              >
                <img
                  src={p.src}
                  alt={p.name}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain opacity-70 transition-[opacity,filter] duration-300 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:opacity-100 hover:drop-shadow-[0_0_12px_rgba(215,31,47,0.65)]"
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="md:text-right">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/70">Contact us</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-base font-bold tracking-wide text-white md:justify-end">
            <span>@apeceg</span>
            <span>@apecans</span>
            <span>apeceg.com</span>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-6xl border-t border-white/10 pt-6 text-xs uppercase tracking-[0.2em] text-white/35">
        © {new Date().getFullYear()} APEC · Ain Shams University · In charge of change
      </p>
    </footer>
  );
}
