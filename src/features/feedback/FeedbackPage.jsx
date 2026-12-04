import { useEffect, useRef, useState } from 'react';
import './FeedbackPage.css';

// Logo lives in the /public folder (public/apec-logo.png).
const LOGO = `${import.meta.env.BASE_URL}apec-logo.png`;
const YEAR = "'27";

const APEC_URL = 'https://apeceg.com';

// Contact links, taken from the Contact Us section of apeceg.com
const CONTACTS = [
  { label: '@apeceg', url: 'https://www.instagram.com/apeceg' },
  { label: '@apecans', url: 'https://twitter.com/apecans' },
  { label: 'apeceg.com', url: APEC_URL },
];

const SCALE = ['Excellent', 'Very Good', 'Good', 'Fair', 'Weak'];
const YES_NO = ['Yes', 'No'];

const TEAMS = [
  { team: 'PR', members: [] },
  { team: 'PM', members: [] },
  { team: 'IT', members: [] },
  { team: 'MM', members: [] },
  { team: 'LR', members: []},
  { team: 'FR', members: [] },
];

const EMPTY = {
  member: '',
  communication: '',
  information: '',
  friendly: '',
  flyer: '',
  flyerDesign: '',
  satisfied: '',
  design: '',
  comments: '',
};
const REQUIRED = ['member', 'communication', 'information', 'friendly', 'flyer', 'flyerDesign', 'satisfied', 'design'];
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

function LogoMark({ small = false, alt = 'APEC logo' }) {
  return (
    <span className={small ? 'fb-mark fb-mark-sm' : 'fb-mark'}>
      <img src={LOGO} alt={alt} />
    </span>
  );
}

export default function FeedbackPage() {
  const [answers, setAnswers] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const thanksRef = useRef(null);

  const missing = REQUIRED.filter((key) => !answers[key]);
  const missingCount = missing.length;

  // Clicking the selected option again un-selects it (same behaviour as the original design)
  const pick = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: prev[key] === value ? '' : value }));
  };

  const setField = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleSend = () => {
    setTried(true);
    if (missingCount === 0) {
      // TODO: send `answers` to the backend / Firebase / API the team uses.
      setSent(true);
    }
  };

  // After sending, bring the thank-you card into view
  useEffect(() => {
    if (sent && thanksRef.current) {
      thanksRef.current.scrollIntoView({ block: 'center' });
      thanksRef.current.focus({ preventScroll: true });
    }
  }, [sent]);

  const err = (key, msg) => (tried && !answers[key] ? msg : '');

  const summaryRows = [
    ['Ushering member', answers.member],
    ['Communication skills', answers.communication],
    ['Information explained clearly', answers.information],
    ['Friendly', answers.friendly],
    ["Flyer's content", answers.flyer],
    ['Flyer design', answers.flyerDesign],
    ['Satisfied with registration', answers.satisfied],
    ['Overall design', answers.design],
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
      <div className="fb-laser fb-laser-left" aria-hidden="true" />
      <div className="fb-laser fb-laser-right" aria-hidden="true" />

      <header className="fb-nav">
        <a className="fb-brand" href={APEC_URL} target="_blank" rel="noopener noreferrer" aria-label="APEC website">
          <LogoMark />
          <div className="fb-brand-text">
            <b>
              APEC<span>{YEAR}</span>
            </b>
            <i>IN CHARGE OF CHANGE</i>
          </div>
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
              <b aria-hidden="true">//</b> {sent ? 'RESPONSE PREVIEW' : 'USHERING REPORT'}
            </span>
            <span className="fb-frame-status">
              <i /> INTERACTIVE PROTOTYPE
            </span>
          </div>

          {sent ? (
            <section id="thanks" ref={thanksRef} tabIndex={-1} className="fb-thanks" aria-live="polite">
              <div className="fb-check" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </div>
              <p className="fb-kicker">PREVIEW COMPLETE</p>
              <h2>Thank you.</h2>
              <p>
                This is how the confirmation will look.
                <br />
                This prototype has not sent or saved your answers.
              </p>
              <div className="fb-summary">
                {summaryRows.map((row) => (
                  <div key={row[0]}>
                    <span>{row[0]}</span>
                    <b>{row[1]}</b>
                  </div>
                ))}
              </div>
              <button type="button" className="fb-btn fb-btn-ghost" onClick={() => setSent(false)}>
                EDIT RESPONSE <span aria-hidden="true">↗</span>
              </button>
            </section>
          ) : (
            <>
              <Section n="01" title="Ushering member name" hint="Pick your name from the list." err={err('member', 'Choose a member to continue.')}>
                <div className="fb-select-wrap">
                  <select
                    className="fb-select"
                    id="member"
                    aria-label="Ushering member name"
                    value={answers.member}
                    onChange={(e) => setField('member', e.target.value)}
                  >
                    <option value="" disabled hidden>
                      Choose a member
                    </option>
                    {TEAMS.map((t) => (
                      <optgroup key={t.team} label={t.team}>
                        {t.members.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <span className="fb-select-caret" aria-hidden="true" />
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

              <Section n="06" title="Flyer design?" err={err('flyerDesign', PICK)}>
                <Scale field="flyerDesign" label="Flyer design" value={answers.flyerDesign} onPick={pick} />
              </Section>

              <Section n="07" title="Satisfied with registration?" err={err('satisfied', 'Pick Yes or No to continue.')}>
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

              <Section n="08" title="Overall design?" err={err('design', PICK)}>
                <Scale field="design" label="Overall design" value={answers.design} onPick={pick} />
              </Section>

              <Section n="09" title="Other comments to improve?" hint="Optional.">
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
                <button type="button" className="fb-btn" onClick={handleSend}>
                  SEND FEEDBACK <span aria-hidden="true">↗</span>
                </button>
              </div>

              {tried && missingCount > 0 ? (
                <p className="fb-submit-error" role="alert">
                  Answer the highlighted questions above, then send.
                </p>
              ) : null}

              <p className="fb-prototype-note">Design prototype only. Answers are not sent or saved.</p>
            </>
          )}

          <div className="fb-frame-bottom" aria-hidden="true">
            <span>APEC / IN CHARGE OF CHANGE</span>
            <span>END OF REPORT</span>
          </div>
        </div>

        <footer className="fb-footer">
          <a className="fb-footer-brand" href={APEC_URL} target="_blank" rel="noopener noreferrer" aria-label="APEC website">
            <LogoMark small alt="" />
            <span className="fb-footer-word">
              APEC<span>{YEAR}</span>
            </span>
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