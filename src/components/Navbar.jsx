import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Logo from "./Logo.jsx";
import { REGISTRATION_URL } from "../data.js";
import { getDynamicBaseUrl } from "../lib/basePath.js";

const LINKS = [
  { href: "#timeline", label: "Timeline" },
  { href: "#disciplines", label: "Majors" },
  { href: "#register", label: "Register" },
  { href: "#faq", label: "FAQ" },
];
const APP_BASE_URL = getDynamicBaseUrl();

export default function Navbar() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const isHomePage = useLocation().pathname === "/";

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        solid || open
          ? "border-white/10 bg-void/85 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="flex h-14 w-full items-center justify-between px-6 sm:h-16 sm:px-10 lg:px-14">
        <a href={isHomePage ? "#top" : `${APP_BASE_URL}#top`} aria-label="APEC Visits home">
          <Logo />
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={isHomePage ? l.href : `${APP_BASE_URL}${l.href}`}
              className="relative text-sm font-bold uppercase tracking-[0.18em] text-white/70 transition-[color,transform] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:-translate-y-0.5 hover:text-crimson after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-crimson after:transition-[width] after:duration-200 after:content-[''] hover:after:w-full"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/interview"
            className="relative text-sm font-bold uppercase tracking-[0.18em] text-white/85 transition-[color,transform] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:-translate-y-0.5 hover:text-crimson after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-crimson after:transition-[width] after:duration-200 after:content-[''] hover:after:w-full"
          >
            Interview
          </Link>
          <Link
            to={REGISTRATION_URL}
            className="rounded-sm bg-apec px-5 py-2.5 text-sm font-bold uppercase tracking-[0.18em] text-white shadow-[0_0_22px_rgba(215,31,47,0.55)] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:-translate-y-0.5 hover:shadow-[0_0_32px_rgba(239,68,68,0.9)] active:translate-y-0 active:scale-[0.98]"
          >
            Register now
          </Link>
        </nav>

        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-md border border-white/20 sm:h-10 sm:w-10 lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative block h-3.5 w-5">
            <span
              className={`absolute left-0 top-0 h-0.5 w-5 bg-white transition-transform ${
                open ? "translate-y-1.5 rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-1.5 h-0.5 w-5 bg-white transition-opacity ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-3 h-0.5 w-5 bg-white transition-transform ${
                open ? "-translate-y-1.5 -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-white/10 px-5 pb-4 pt-2 sm:pb-5 sm:pt-3 lg:hidden" aria-label="Mobile">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={isHomePage ? l.href : `${APP_BASE_URL}${l.href}`}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2.5 text-sm font-bold uppercase tracking-[0.18em] text-white/80 transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:translate-x-1 hover:bg-white/5 hover:text-crimson sm:py-3"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/interview"
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-2.5 text-sm font-bold uppercase tracking-[0.18em] text-white/85 transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:translate-x-1 hover:bg-white/5 hover:text-crimson sm:py-3"
          >
            Interview
          </Link>
          <Link
            to={REGISTRATION_URL}
            onClick={() => setOpen(false)}
            className="mt-2 rounded-sm bg-apec px-5 py-2.5 text-center text-sm font-bold uppercase tracking-[0.18em] text-white transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.9,0.25,1)] hover:-translate-y-0.5 hover:shadow-[0_0_28px_rgba(239,68,68,0.8)] active:translate-y-0 active:scale-[0.98] sm:py-3"
          >
            Register now
          </Link>
        </nav>
      )}
    </header>
  );
}
