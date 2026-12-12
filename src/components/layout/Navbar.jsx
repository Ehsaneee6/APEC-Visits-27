import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Logo from "../Logo.jsx";
import "./Navbar.css";

const LINKS = [
  { to: "/nexus", label: "Timeline" },
  { to: "/choose", label: "Choose" },
  { to: "/multiverse", label: "Multiverse" },
  { to: "/results", label: "Results" },
];

export default function Navbar() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);

  return (
    <header className={`apec-header ${solid || open ? "is-solid" : ""}`}>
      <div className="apec-header__inner">
        <Link to="/" onClick={close} aria-label="APEC Visits home">
          <Logo />
        </Link>

        <nav className="apec-nav" aria-label="Primary">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={close}
              className={({ isActive }) =>
                `apec-nav__link ${isActive ? "is-active" : ""}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <Link to="/apply" onClick={close} className="apec-nav__cta">
            Enter the Nexus
          </Link>
        </nav>

        <button
          type="button"
          className="apec-burger"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`apec-burger__box ${open ? "is-open" : ""}`}>
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>

      {open && (
        <nav className="apec-mobile-nav" aria-label="Mobile">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={close}
              className={({ isActive }) =>
                `apec-mobile-nav__link ${isActive ? "is-active" : ""}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <Link to="/apply" onClick={close} className="apec-mobile-nav__cta">
            Enter the Nexus
          </Link>
        </nav>
      )}
    </header>
  );
}