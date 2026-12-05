import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import CrtPanel from '@/components/ui/CrtPanel';
import './ChoosePage.css';

// partner companies list
const companies = [
  {
    id: 'company-01',
    keyCode: '01',
    shortCode: 'TECH',
    menuLabel: '1. VODAFONE INTELLIGENT SOLUTIONS',
    companyName: 'VODAFONE (_VOIS) CAIRO',
    sector: 'SOFTWARE, CLOUD & TELECOM',
    mascotTip: 'SIGNAL LOCKED! TOUR CLOUD & SOFTWARE TEAMS AT _VOIS!',
    description:
      'Step inside one of Egypt’s largest technology and telecom hubs. Ain Shams Engineering students tour agile software squads, cloud operations centers, and graduate tech academies.',
  },
  {
    id: 'company-02',
    keyCode: '02',
    shortCode: 'CONST',
    menuLabel: '2. HASSAN ALLAM HOLDING',
    companyName: 'HASSAN ALLAM ENGINEERING',
    sector: 'CIVIL, BIM & MEGA-PROJECTS',
    mascotTip: 'HARD HATS READY! EXPLORE MEGA-INFRASTRUCTURE SITES!',
    description:
      'Connect Ain Shams Civil, Architectural, and Mechanical engineers with leaders behind Egypt’s landmark national infrastructure, smart cities, and digital BIM engineering hubs.',
  },
  {
    id: 'company-03',
    keyCode: '03',
    shortCode: 'AUTO',
    menuLabel: '3. VALEO EGYPT',
    companyName: 'VALEO AUTOMOTIVE R&D',
    sector: 'EMBEDDED SYSTEMS & MECHATRONICS',
    mascotTip: 'ENGINES PRIMED! EMBEDDED AI & AUTONOMOUS TECH AWAIT!',
    description:
      'Discover how Ain Shams Mechatronics, Computer, and Electronics engineers build next-generation autonomous driving software and smart vehicle sensors for global automakers.',
  },
  {
    id: 'company-04',
    keyCode: '04',
    shortCode: 'PWR',
    menuLabel: '4. SIEMENS ENERGY',
    companyName: 'SIEMENS ENERGY EGYPT',
    sector: 'ELECTRICAL POWER & AUTOMATION',
    mascotTip: 'GRID ONLINE! SMART POWER & INDUSTRIAL AUTOMATION!',
    description:
      'Tour high-tech power automation labs and grid control facilities. Meet Ain Shams Electrical Power and Mechanical alumni driving sustainable energy solutions.',
  },
];

const ticks = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export default function ChoosePage() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const audioRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const activeCompany = companies[selectedIndex];

  // simple button click sound
  const playClick = (index) => {
    if (!soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioRef.current) {
        audioRef.current = new AudioCtx();
      }
      const ctx = audioRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 500 + index * 60;

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch {
      // ignore audio errors
    }
  };

  const handleSelect = (index) => {
    setSelectedIndex(index);
    playClick(index);
  };

  const handlePrev = () => {
    const prev = (selectedIndex - 1 + companies.length) % companies.length;
    handleSelect(prev);
  };

  const handleNext = () => {
    const next = (selectedIndex + 1) % companies.length;
    handleSelect(next);
  };

  return (
    <main className="choose-page">
      <header className="choose-page__header">
        <div>
          <p className="choose-page__eyebrow">
            &gt; APEC PORTABLE DISPATCHER // AIN SHAMS COMPANY SELECTOR
          </p>
          <h1 className="choose-page__title">CHOOSE YOUR COMPANY</h1>
        </div>
        <p className="choose-page__subtitle">
          Use the TemPad screen menu, rotary dial, or tactile keypad to choose which
          partner company you want to visit with APEC.
        </p>
      </header>

      <section className="tempad">
        <div className="tempad__top-bar">
          <span>&gt; APEC FIELD UNIT // MODEL-27 // DESTINATION SELECTOR</span>
          <button
            type="button"
            onClick={() => setSoundOn(!soundOn)}
            className="tempad__audio-btn"
          >
            {soundOn ? '🔊 KEYPAD SFX: ON' : '🔇 KEYPAD SFX: OFF'}
          </button>
        </div>

        <CrtPanel className="tempad__screen">
          <div className="tempad__screen-grid">
            {/* clock mascot */}
            <div className="tempad__mascot-box">
              <motion.svg
                viewBox="0 0 160 150"
                className="tempad__mascot-svg"
                animate={
                  reduceMotion
                    ? undefined
                    : { y: [0, -4, 0], rotate: [-1.5, 1.5, -1.5] }
                }
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* waving left arm */}
                <motion.g
                  animate={reduceMotion ? undefined : { rotate: [-8, 10, -8] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '42px 76px' }}
                >
                  <path
                    d="M 42 76 Q 23 70, 19 52"
                    fill="none"
                    stroke="var(--c-gold)"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 11 49 C 8 44, 10 35, 13 35 C 15 35, 15 41, 16 41 C 16 33, 19 32, 21 33 C 22 34, 21 41, 22 41 C 24 35, 27 35, 28 37 C 29 39, 26 45, 26 48 C 29 46, 32 47, 32 50 C 32 52, 27 54, 24 55 L 13 55 C 11 53, 11 51, 11 49 Z"
                    fill="var(--c-text)"
                    stroke="var(--c-bg)"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <line
                    x1="15"
                    y1="46"
                    x2="16"
                    y2="51"
                    stroke="var(--c-bg)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="20"
                    y1="46"
                    x2="20"
                    y2="51"
                    stroke="var(--c-bg)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </motion.g>

                {/* pointing right arm */}
                <motion.g
                  key={activeCompany.id}
                  initial={reduceMotion ? false : { x: -4, rotate: -6 }}
                  animate={{ x: 0, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                  style={{ transformOrigin: '118px 76px' }}
                >
                  <path
                    d="M 118 76 Q 130 74, 137 64"
                    fill="none"
                    stroke="var(--c-gold)"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 134 61 C 134 57, 138 54, 141 55 C 142 56, 141 58, 142 58 L 154 53 C 156 52, 158 54, 156 56 L 146 62 C 149 62, 150 65, 147 66 C 149 67, 148 70, 145 70 L 137 70 C 134 69, 133 65, 134 61 Z"
                    fill="var(--c-text)"
                    stroke="var(--c-bg)"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </motion.g>

                {/* legs and boots */}
                <path
                  d="M 65 112 L 62 131 M 95 112 L 98 131"
                  stroke="var(--c-gold)"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 49 135 C 49 130, 56 128, 65 129 L 66 137 L 49 137 Z"
                  fill="var(--c-text)"
                  stroke="var(--c-bg)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M 94 129 C 103 128, 110 130, 110 135 L 110 137 L 93 137 Z"
                  fill="var(--c-text)"
                  stroke="var(--c-bg)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                {/* clock body */}
                <circle
                  cx="80"
                  cy="74"
                  r="42"
                  fill="var(--c-surface)"
                  stroke="var(--c-gold)"
                  strokeWidth="4"
                />
                <circle
                  cx="80"
                  cy="74"
                  r="36"
                  fill="none"
                  stroke="var(--c-gold)"
                  strokeWidth="1.5"
                  strokeDasharray="2 3"
                />

                {ticks.map((deg) => (
                  <line
                    key={deg}
                    x1="80"
                    y1="34"
                    x2="80"
                    y2="40"
                    stroke="var(--c-gold)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    transform={`rotate(${deg} 80 74)`}
                  />
                ))}

                {/* clock hands */}
                <motion.line
                  x1="80"
                  y1="74"
                  x2="80"
                  y2="45"
                  stroke="var(--c-red-300)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  animate={{ rotate: selectedIndex * 90 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 18 }}
                  style={{ transformOrigin: '80px 74px' }}
                />
                <line
                  x1="80"
                  y1="74"
                  x2="99"
                  y2="62"
                  stroke="var(--c-red-300)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* face */}
                <ellipse
                  cx="67"
                  cy="66"
                  rx="7"
                  ry="10"
                  fill="var(--c-text)"
                  stroke="var(--c-bg)"
                  strokeWidth="1.5"
                />
                <ellipse
                  cx="93"
                  cy="66"
                  rx="7"
                  ry="10"
                  fill="var(--c-text)"
                  stroke="var(--c-bg)"
                  strokeWidth="1.5"
                />
                <ellipse cx="69.5" cy="66" rx="3.4" ry="5.6" fill="var(--c-bg)" />
                <ellipse cx="95.5" cy="66" rx="3.4" ry="5.6" fill="var(--c-bg)" />
                <circle cx="68" cy="63" r="1.5" fill="var(--c-text)" />
                <circle cx="94" cy="63" r="1.5" fill="var(--c-text)" />

                <path
                  d="M 60 58 L 56 53 M 66 56 L 65 51 M 71 57 L 72 52"
                  stroke="var(--c-gold)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 89 57 L 88 52 M 94 56 L 95 51 M 100 58 L 104 53"
                  stroke="var(--c-gold)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                <circle cx="80" cy="75" r="2.8" fill="var(--c-gold)" />
                <ellipse cx="57" cy="79" rx="3.8" ry="2.2" fill="var(--c-red-400)" opacity="0.75" />
                <ellipse cx="103" cy="79" rx="3.8" ry="2.2" fill="var(--c-red-400)" opacity="0.75" />
                <path
                  d="M 64 84 Q 80 99, 96 84 Z"
                  fill="var(--c-text)"
                  stroke="var(--c-bg)"
                  strokeWidth="1.5"
                />
              </motion.svg>

              <p className="tempad__mascot-caption">{activeCompany.mascotTip}</p>

              <div className="tempad__coords">
                <span>ASU // CAIRO</span>
                <span>DEST {activeCompany.keyCode}</span>
              </div>
            </div>

            {/* company menu */}
            <div className="tempad__menu-box">
              <div>
                <p className="tempad__menu-header">
                  ACTION LIST //// SELECT COMPANY
                </p>

                <div className="tempad__action-list">
                  {companies.map((company, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <button
                        key={company.id}
                        type="button"
                        onClick={() => handleSelect(idx)}
                        className={`tempad__action-item ${isSelected ? 'is-active' : ''}`}
                      >
                        <span>{company.menuLabel}</span>
                        <span>{isSelected ? '◄ SELECTED' : company.shortCode}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="tempad__screen-footer">
                <span>STATUS: DESTINATION LOCKED</span>
                <span className="tempad__stamp">APEC</span>
              </div>
            </div>
          </div>
        </CrtPanel>

        <div className="tempad__hinge">
          <div className="tempad__hinge-bar" />
          <span className="tempad__hinge-label">AIN SHAMS ENGINEERING // HINGE-27</span>
          <div className="tempad__hinge-bar" />
        </div>

        <div className="tempad__deck">
          {/* dial */}
          <div className="tempad__dial-bay">
            <motion.div
              className="tempad__dial"
              animate={{ rotate: selectedIndex * 90 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            >
              <div className="tempad__dial-ring">{activeCompany.shortCode}</div>
            </motion.div>

            <div className="tempad__dial-controls">
              <button type="button" onClick={handlePrev} className="tempad__mini-btn">
                &larr; PREV
              </button>
              <button type="button" onClick={handleNext} className="tempad__mini-btn">
                NEXT &rarr;
              </button>
            </div>
          </div>

          {/* keypad */}
          <div className="tempad__keypad">
            {companies.map((company, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={company.id}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  className={`tempad__key ${isSelected ? 'is-active' : ''}`}
                >
                  <span>{company.keyCode}</span>
                  <span className="tempad__key-sub">{company.shortCode}</span>
                </button>
              );
            })}
          </div>

          {/* selected company details */}
          <motion.div
            key={activeCompany.id}
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className="tempad__result"
          >
            <div>
              <p className="tempad__result-tag">
                &gt; SELECTED COMPANY // {activeCompany.sector}
              </p>
              <h2 className="tempad__result-title">{activeCompany.companyName}</h2>
              <p className="tempad__result-desc">{activeCompany.description}</p>
            </div>

            <div className="tempad__result-bottom">
              <span className="tempad__company-pill">
                AIN SHAMS VISIT // SEATS AVAILABLE
              </span>
              <Link to="/apply" className="tempad__cta">
                APPLY FOR THIS COMPANY &rarr;
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}