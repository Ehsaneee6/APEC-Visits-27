import './Footer.css';

const BASE = import.meta.env.BASE_URL;

// Logos live in /public (public/sponsor-alumil.png and public/sponsor-siemens.png).
// Links are the same ones APEC uses on apeceg.com.
const LOGOS = [
  {
    name: 'Alumil',
    role: 'Main partner',
    file: 'sponsor-alumil.png',
    url: 'https://www.alumil.com/egypt/homeowners',
    cls: 'footer__logo--alumil',
  },
  {
    name: 'Siemens',
    role: 'Main sponsor',
    file: 'sponsor-siemens.png',
    url: 'https://www.siemens.com/global/en.html',
    cls: 'footer__logo--siemens',
  },
];

// Contact links, taken from the Contact Us section of apeceg.com
const CONTACTS = [
  { label: '@apeceg', url: 'https://www.instagram.com/apeceg' },
  { label: '@apecans', url: 'https://twitter.com/apecans' },
  { label: 'apeceg.com', url: 'https://apeceg.com' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__row">
        <div>
          <p className="footer__label">Main partner · Main sponsor</p>
          <div className="footer__logos">
            {LOGOS.map((l) => (
              <a
                key={l.name}
                className={`footer__logo ${l.cls}`}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${l.role}: ${l.name}`}
              >
                <img src={`${BASE}${l.file}`} alt={l.name} />
              </a>
            ))}
          </div>
        </div>
        <div className="footer__contact">
          <p className="footer__label">Contact us</p>
          <p className="footer__links mono">
            {CONTACTS.map((c) => (
              <a key={c.label} href={c.url} target="_blank" rel="noopener noreferrer">
                {c.label}
              </a>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}