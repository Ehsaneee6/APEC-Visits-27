import Logo from "./Logo.jsx";
import { PARTNERS } from "../data.js";
import "./layout/Footer.css";

const CONTACTS = [
  { label: "@apeceg", href: "https://www.instagram.com/apeceg/", icon: "instagram" },
  { label: "APEC", href: "https://www.facebook.com/APECeg", icon: "facebook" },
  { label: "apeceg.com", href: "https://apeceg.com/", icon: "globe" },
];

function ContactIcon({ kind }) {
  if (kind === "facebook") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
    <footer id="contact" className="apec-footer">
      <div className="apec-footer__grid">
        <div>
          <Logo />
          <p className="apec-footer__desc">
            APEC Visits — the field-visit edition of the Associative Power Engineering Community, a
            non-profit student organization at Ain Shams University.
          </p>
        </div>

        <div>
          <p className="apec-footer__heading">Partners &amp; supporters</p>
          <ul className="apec-footer__partners">
            {PARTNERS.map((p) => (
              <li
                key={p.name}
                className={`apec-footer__partner-item`}
              >
                <div className={`apec-footer__partner apec-footer__partner--${p.name.toLowerCase()}`}>
                  <a href={p.href} target="_blank" rel="noreferrer">
                    <img src={p.src} alt={p.name} loading="lazy" />
                  </a>
                </div>
                {p.role && <span className="apec-footer__partner-role">{p.role}</span>}
              </li>
            ))}
          </ul>
        </div>

        <div className="apec-footer__contact-col">
          <p className="apec-footer__heading">Contact us</p>
          <ul className="apec-footer__contacts">
            {CONTACTS.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="apec-footer__contact-link"
                >
                  <span className="apec-footer__contact-icon">
                    <ContactIcon kind={c.icon} />
                  </span>
                  <span>{c.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="apec-footer__copy">
        © 2027 APEC · Ain Shams University · In charge of change
      </p>
    </footer>
  );
}