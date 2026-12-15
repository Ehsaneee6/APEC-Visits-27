import { useEffect, useRef, useState } from 'react';
import './FeedbackPage.css';
import SearchableSelect from '@/components/ui/SearchableSelect.jsx';
import {
  FEEDBACK_CACHE_KEY,
  clearCache,
  readCache,
  writeCache,
} from '@/lib/progressCache.js';

const LOGO = `${import.meta.env.BASE_URL}logos/apec-logo.png`;
const APEC_URL = 'https://apeceg.com';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');

const CONTACTS = [
  { label: '@apeceg', url: 'https://www.instagram.com/apeceg' },
  { label: '@apecans', url: 'https://twitter.com/apecans' },
  { label: 'apeceg.com', url: APEC_URL },
];

const SCALE = ['Excellent', 'Very Good', 'Good', 'Fair', 'Weak'];
const YES_NO = ['Yes', 'No'];

const MEMBERS_BY_TEAM = {
  BD: [
    'Omar Elserafi',
    'Youssef Khairat',
    'Rofida Mohamed Salah',
  ],
  FR: [
    'Mariam Tamer Shafiek',
    'Mohamed Awad Shawki',
    'Anas Ayman Helmy',
    'Jana Ahmed Mohamed Elsayed Mohamed Ali',
    'Mohamed Yehia Shakoura',
    'Mohamed Moataz',
    'Ammar Ramdan Ragab',
    'Belal Mohamed',
    'Ahmed Ayman Zahran',
    'Zyad Mohamed Mostafa Mohamed',
    'Faris Elsayed Said',
    'Youssef Emil',
    'Doaa Ayman Mohamed Morgan',
    'Julie Maged',
  ],
  PM: [
    'Nadine Nader',
    'Noura Muhammed Ezzat Muhammed',
    'Abdullah Mohamed Abdulmonem',
    'Amr Emad',
    'Youssef Mostafa Hamada',
    'Andrew Ashraf Kamal Sadek',
    'Kirollos Adel',
    'Ahmed Waleed Saeed Fahmy',
    'Milania Milad',
    'Virginia Joseph Galal',
  ],
  LP: [
    'Seif Ehab Elsayed Mohamed',
    'Sondos Mohamed Ali',
    'Yehia Tarek Abd EL-Fatah EL-Said',
    'John Ramzy Atya',
    'Ahmed Mostafa Saber',
    'Khaled Ahmed Fouad',
    'Ahmed Ehab Sayed Abdelmontaser',
    'Youhanna sameh adly asaad',
    'Mai Mohamed Sayed',
    'Ahmed deyaa saleh',
  ],
  IT: [
    'Ehsan EzzEldin Hossni',
    'Anas Hany',
    'Moaz Hassan Hamdy',
    'Hoda Hamdi Abdeen',
    'Hadi Mohamed Farouq Zeid',
    'Kareem Ahmed Talat Elbayoumy',
    'Zeyad Mohammed Basyouni Khattab Hamed',
    'George shenoda asaad',
    'Abdelrahman Ahmed Samir',
    'Amira Yehia Helmy Mohammed',
  ],
  HR: [
    'Kerolos Tarek Waheb Mina',
    'Merehan Ashraf Marie',
    'Jony david bahgat botros',
    'Amr Abd El Gawad Fathi',
    'Malak Waleed Moustafa Rashad Elhamady',
    'Esraa Ali Mohamed',
    'Mohab Essam Shawky',
    'Mawada Rabie Mostafa Ibrahim Mohammed Ruziek',
    'Haneen Waleed Mohamed Shalaby',
    'Rodina Youssef',
    'maram ahmed sallam',
    'Mostafa Halim',
  ],
  MM: [
    'Dalia Hussien',
    'Diaa El-Din Tarek El-Bayoumy',
    'Mohamed Ezzat Atia',
    'Heba Hassan badawy Hassan',
    'Mohamed Hatem Mohamed',
    'Alaa kassem allam',
    'Noha Ahmed Ali',
    'Yousef Tamer',
    'Nour ali mohamed',
  ],
  PR: [
    'Sara Amr Mohamed',
    'Ammar Ahmed Mostafa',
    'Verina Erian Ayad sedhom',
    'Fatma Samer Afify',
    'Adam Amr Ahmed Mohamed',
    'Youssef Samir Saad',
    'Ali Ahmed Doha',
    'Rawan Ahmed',
    'Zeyad Amr Nazih',
  ],
};

const TEAMS = Object.keys(MEMBERS_BY_TEAM);

const EMPTY = {
  team: '',
  member: '',
  communication: '',
  information: '',
  friendly: '',
  flyer: '',
  satisfied: '',
  design: '',
  location: '',
  comments: '',
};

const REQUIRED = ['team', 'member', 'communication', 'information', 'friendly', 'flyer', 'satisfied', 'design'];
const PICK = 'Pick one to continue.';

function Section({ n, title, hint, err, children }) {
  return (
    <section className="fb-section">
      <div className="fb-section-title">
        <span className="fb-num">{n}</span>
        <div>
          <h2>{title}</h2>
          {hint ? <p>{hint}</p> : null}
        </div>
      </div>
      <div className="fb-section-body">
        {children}
        {err ? (
          <p className="fb-error" role="alert">
            {err}
          </p>
        ) : null}
      </div>
    </section>
  );
}

function Scale({ field, label, value, onPick }) {
  return (
    <div className="fb-scale" role="group" aria-label={label}>
      {SCALE.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          className={value === option ? 'is-on' : ''}
          onClick={() => onPick(field, option)}
        >
          <span className="fb-scale-dot" aria-hidden="true" />
          {option}
        </button>
      ))}
    </div>
  );
}

export default function FeedbackPage() {
  const [answers, setAnswers] = useState(() => ({
    ...EMPTY,
    ...readCache(FEEDBACK_CACHE_KEY),
  }));
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [sent, setSent] = useState(false);
  const thanksRef = useRef(null);
  const leftLaserRef = useRef(null);
  const rightLaserRef = useRef(null);

  useEffect(() => {
    if (sent) return;
    writeCache(FEEDBACK_CACHE_KEY, answers);
  }, [answers, sent]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;

    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = reduced.matches ? 1 : Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const scale = (0.18 + ratio * 0.82).toFixed(4);
      if (leftLaserRef.current) leftLaserRef.current.style.transform = `scaleY(${scale})`;
      if (rightLaserRef.current) rightLaserRef.current.style.transform = `scaleY(${scale})`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    reduced.addEventListener('change', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      reduced.removeEventListener('change', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [sent]);

  const availableMembers = answers.team ? MEMBERS_BY_TEAM[answers.team] || [] : [];
  const missing = REQUIRED.filter((key) => !answers[key]);
  const missingCount = missing.length;

  const pick = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: prev[key] === value ? '' : value }));
  };

  const setField = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleTeamChange = (nextTeam) => {
    setAnswers((prev) => ({
      ...prev,
      team: nextTeam,
      member: '',
    }));
  };

  const handleSend = async () => {
    setTried(true);
    setSubmitError('');

    if (missingCount > 0 || sending) {
      return;
    }

    const payload = {
      name: answers.member,
      ushering: answers.communication,
      information: answers.information,
      friendly: answers.friendly,
      flyer: answers.flyer,
      satisfied: answers.satisfied,
      design: answers.design,
      location: answers.location,
      comments: answers.comments,
    };

    try {
      setSending(true);
      const response = await fetch(`${API_BASE_URL}/api/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || `Request failed with status ${response.status}`);
      }

      clearCache(FEEDBACK_CACHE_KEY);
      setSent(true);
    } catch (error) {
      setSubmitError(error.message || 'Could not send feedback. Please try again.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (sent && thanksRef.current) {
      thanksRef.current.scrollIntoView({ block: 'center' });
      thanksRef.current.focus({ preventScroll: true });
    }
  }, [sent]);

  const err = (key, msg) => (tried && !answers[key] ? msg : '');

  const summaryRows = [
    ['Team', answers.team],
    ['Ushering member', answers.member],
    ['Communication skills', answers.communication],
    ['Information explained clearly', answers.information],
    ['Friendly', answers.friendly],
    ["Flyer's content", answers.flyer],
    ['Satisfied with registration', answers.satisfied],
    ['Overall design', answers.design],
    ['Location', answers.location],
    ['Other comments', answers.comments],
  ].filter((row) => row[1]);

  return (
    <div className="fb-page">
      <div className="fb-stars-field" aria-hidden="true" />
      <div className="fb-orb fb-orb-a" aria-hidden="true" />
      <div className="fb-orb fb-orb-b" aria-hidden="true" />
      <div className="fb-orb fb-orb-c" aria-hidden="true" />
      <div className="fb-grid-floor" aria-hidden="true" />
      <div className="fb-grid-ceil" aria-hidden="true" />
      <div className="fb-scanlines" aria-hidden="true" />
      <div ref={leftLaserRef} className="fb-laser fb-laser-left" aria-hidden="true" />
      <div ref={rightLaserRef} className="fb-laser fb-laser-right" aria-hidden="true" />

      <header className="fb-nav">
        <a className="fb-brand" href={APEC_URL} target="_blank" rel="noopener noreferrer" aria-label="APEC website">
          <img className="fb-brand-logo" src={LOGO} alt="APEC — In charge of change" />
        </a>
      </header>

      <main className="fb-main">
        <div className="fb-hero">
          <p className="fb-kicker">
            <span /> VISITS 27 <span />
          </p>
          <h1>
            Ushering &amp; Registration <em>Feedback</em>
          </h1>
        </div>

        <div className="fb-frame">
          <i className="fb-corner fb-corner-tl" aria-hidden="true" />
          <i className="fb-corner fb-corner-tr" aria-hidden="true" />
          <i className="fb-corner fb-corner-bl" aria-hidden="true" />
          <i className="fb-corner fb-corner-br" aria-hidden="true" />

          <div className="fb-frame-bar">
            <span>
              <b aria-hidden="true">//</b> {sent ? 'RESPONSE SUBMITTED' : 'USHERING REPORT'}
            </span>
          </div>

          {sent ? (
            <section id="thanks" ref={thanksRef} tabIndex={-1} className="fb-thanks" aria-live="polite">
              <div className="fb-check" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </div>
              <p className="fb-kicker">SUBMISSION COMPLETE</p>
              <h2>Thank you.</h2>
              <p>Your feedback has been recorded.</p>
              <div className="fb-summary">
                {summaryRows.map((row) => (
                  <div key={row[0]}>
                    <span>{row[0]}</span>
                    <b>{row[1]}</b>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="fb-btn fb-btn-ghost"
                onClick={() => {
                  setAnswers(EMPTY);
                  setTried(false);
                  setSubmitError('');
                  setSent(false);
                }}
              >
                SEND ANOTHER RESPONSE <span aria-hidden="true">↗</span>
              </button>
            </section>
          ) : (
            <>
              <Section
                n="01"
                title="Team & Ushering member name"
                hint="Pick your team first, then choose your name from that team."
                err={err('team', 'Choose a team first.') || err('member', 'Choose a member to continue.')}
              >
                <div style={{ marginBottom: '12px' }}>
                  <SearchableSelect
                    id="team"
                    name="team"
                    ariaLabel="Team"
                    variant="feedback"
                    value={answers.team}
                    onChange={(e) => handleTeamChange(e.target.value)}
                    options={TEAMS.map((team) => ({ value: team, label: team }))}
                    placeholder="Choose a team"
                  />
                </div>

                <div>
                  <SearchableSelect
                    id="member"
                    name="member"
                    ariaLabel="Ushering member name"
                    variant="feedback"
                    value={answers.member}
                    disabled={!answers.team}
                    onChange={(e) => setField('member', e.target.value)}
                    options={availableMembers.map((m) => ({ value: m, label: m }))}
                    placeholder={answers.team ? `Choose a member from ${answers.team}` : 'Select a team first'}
                  />
                </div>
              </Section>

              <Section n="02" title="Communication skills?" hint="Excellent, Very Good, Good, Fair or Weak." err={err('communication', PICK)}>
                <Scale field="communication" label="Communication skills" value={answers.communication} onPick={pick} />
              </Section>

              <Section n="03" title="Information explained clearly?" err={err('information', PICK)}>
                <Scale field="information" label="Information explained clearly" value={answers.information} onPick={pick} />
              </Section>

              <Section n="04" title="Friendly?" err={err('friendly', PICK)}>
                <Scale field="friendly" label="Friendly" value={answers.friendly} onPick={pick} />
              </Section>

              <Section n="05" title="Flyer's content?" err={err('flyer', PICK)}>
                <Scale field="flyer" label="Flyer's content" value={answers.flyer} onPick={pick} />
              </Section>

              <Section n="06" title="Satisfied with registration?" err={err('satisfied', 'Pick Yes or No to continue.')}>
                <div className="fb-yesno" role="group" aria-label="Satisfied with registration">
                  {YES_NO.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={answers.satisfied === option}
                      className={answers.satisfied === option ? 'is-on' : ''}
                      onClick={() => pick('satisfied', option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </Section>

              <Section n="07" title="Overall design?" err={err('design', PICK)}>
                <Scale field="design" label="Overall design" value={answers.design} onPick={pick} />
              </Section>

              <Section n="08" title="Other comments to improve?" hint="Optional.">
                <label className="fb-field">
                  <textarea
                    id="comments"
                    aria-label="Other comments to improve"
                    rows={4}
                    placeholder="Write your answer ..."
                    value={answers.comments}
                    onChange={(e) => setField('comments', e.target.value)}
                  />
                </label>
              </Section>

              <div className="fb-submit">
                <div>
                  <p>Ready when you are.</p>
                  <span>{missingCount ? `${missingCount} of ${REQUIRED.length} answers still needed.` : 'All answers are in.'}</span>
                </div>
                <button type="button" className="fb-btn" onClick={handleSend} disabled={sending}>
                  {sending ? 'SENDING...' : 'SEND FEEDBACK'} <span aria-hidden="true">↗</span>
                </button>
              </div>

              {tried && missingCount > 0 ? (
                <p className="fb-submit-error" role="alert">
                  Answer the highlighted questions above, then send.
                </p>
              ) : null}

              {submitError ? (
                <p className="fb-submit-error" role="alert">
                  {submitError}
                </p>
              ) : null}
            </>
          )}

          <div className="fb-frame-bottom" aria-hidden="true">
            <span>APEC / IN CHARGE OF CHANGE</span>
            <span>END OF REPORT</span>
          </div>
        </div>

        <footer className="fb-footer">
          <a className="fb-footer-brand" href={APEC_URL} target="_blank" rel="noopener noreferrer" aria-label="APEC website">
            <img className="fb-footer-brand-logo" src={LOGO} alt="" />
          </a>
          <p>Small details. Better experiences.</p>
          <div className="fb-footer-links">
            {CONTACTS.map((c) => (
              <a key={c.label} href={c.url} target="_blank" rel="noopener noreferrer">
                {c.label}
              </a>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
}