import Logo from "./Logo.jsx";
import { PARTNERS } from "../data.js";

const CONTACTS = [
  { label: "@apeceg", href: "https://www.instagram.com/apeceg/", icon: "instagram" },
  { label: "@apecans", href: "https://www.facebook.com/APECeg", icon: "facebook" },
  { label: "apeceg.com", href: "https://apeceg.com/", icon: "globe" },
];

function ContactIcon({ kind }) {
  if (kind === "facebook") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5H17V3.6c-.3 0-1.3-.13-2.45-.13C12.2 3.47 10.9 5 10.9 7.6v2.3H8.2V13h2.7v8h2.6Z" />
      </svg>
    );
  }

  if (kind === "globe") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-white/10 bg-void px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto grid max-w-6xl gap-8 sm:gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-[15px] leading-snug text-white/55 sm:text-base">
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
                className="group/partner grid h-14 place-items-center rounded-lg border border-white/10 bg-white/3 p-2 transition-[transform,border-color,background-color] duration-300 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:-translate-y-1 hover:border-apec/60 hover:bg-white/6 sm:h-16"
              >
                <a
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  className="grid h-full w-full place-items-center"
                >
                  <img
                    src={p.src}
                    alt={p.name}
                    loading="lazy"
                    className="h-10 w-full object-contain opacity-70 transition-[opacity,filter] duration-300 ease-[cubic-bezier(0.2,0.9,0.25,1)] group-hover/partner:opacity-100 group-hover/partner:drop-shadow-[0_0_12px_rgba(215,31,47,0.65)] sm:h-12"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:text-right">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/70">Contact us</p>
          <ul className="mt-4 flex w-full flex-col gap-2.5 text-sm font-bold tracking-wide text-white sm:text-base md:ml-auto md:w-fit">
            {CONTACTS.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group/contact grid w-full grid-cols-[1.75rem_1fr] items-center gap-3 transition-[color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:text-crimson active:translate-y-0 sm:grid-cols-[2rem_1fr]"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-crimson/40 bg-crimson/10 text-crimson transition-[transform,border-color,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/contact:scale-110 group-hover/contact:border-crimson group-hover/contact:bg-crimson/20 sm:h-8 sm:w-8">
                    <ContactIcon kind={c.icon} />
                  </span>
                  <span>{c.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-6xl border-t border-white/10 pt-6 text-xs uppercase tracking-[0.2em] text-white/35 sm:mt-12">
        © 2027 APEC · Ain Shams University · In charge of change
      </p>
    </footer>
  );
}
