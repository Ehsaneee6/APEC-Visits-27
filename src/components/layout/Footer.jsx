import './Footer.css';

const BASE = import.meta.env.BASE_URL;

const PARTNERS = [
  {
    name: 'Alumil',
    src: `${BASE}sponsor-alumil.png`,
    href: 'https://www.alumil.com/egypt/homeowners',
  },
  {
    name: 'Siemens',
    src: `${BASE}sponsor-siemens.png`,
    href: 'https://www.siemens.com/global/en.html',
  },
];

const CONTACTS = [
  { label: '@apeceg', href: 'https://www.instagram.com/apeceg/', icon: 'instagram' },
  { label: '@apecans', href: 'https://www.facebook.com/APECeg', icon: 'facebook' },
  { label: 'apeceg.com', href: 'https://apeceg.com/', icon: 'globe' },
];

function ContactIcon({ kind }) {
  if (kind === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5H17V3.6c-.3 0-1.3-.13-2.45-.13C12.2 3.47 10.9 5 10.9 7.6v2.3H8.2V13h2.7v8h2.6Z" />
      </svg>
    );
  }

  if (kind === 'globe') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer id="contact" className="footer">
      <div className="container footer__row">
        <div className="footer__about">
          <img
            className="footer__brand"
            src={`${BASE}logos/apec-logo.png`}
            alt="APEC — In charge of change"
          />
          <p>
            APEC Visits — the field-visit edition of the Associative Power Engineering Community, a
            non-profit student organization at Ain Shams University.
          </p>
        </div>

        <div className="footer__partners">
          <p className="footer__label">Partners &amp; supporters</p>
          <ul className="footer__partner-list">
            {PARTNERS.map((partner) => (
              <li key={partner.name}>
                <a href={partner.href} target="_blank" rel="noreferrer" aria-label={partner.name}>
                  <img
                    className={partner.name === 'Siemens' ? 'footer__partner-image--siemens' : ''}
                    src={partner.src}
                    alt={partner.name}
                    loading="lazy"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__contact">
          <p className="footer__label">Contact us</p>
          <ul className="footer__contacts">
            {CONTACTS.map((contact) => (
              <li key={contact.label}>
                <a href={contact.href} target="_blank" rel="noreferrer">
                  <span className="footer__contact-icon">
                    <ContactIcon kind={contact.icon} />
                  </span>
                  {contact.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="container footer__copyright">
        © 2027 APEC · Ain Shams University · In charge of change
      </p>
    </footer>
  );
}
