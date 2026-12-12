import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./ApplyPage.css";

const CONFIRMED_COMPANIES = [
  { name: "ihomefuture", years: ["Senior", "Senior 2"], majors: ["Electrical Power", "Mechatronics"] },
  { name: "MAM Electric", years: ["Junior", "Senior", "Senior 2"], majors: ["Electrical Power", "Mechanical Power", "Energy"] },
  { name: "Alumil", years: ["All levels"], majors: ["Civil", "Architecture"] },
  { name: "CRC Dorra", years: ["Freshmen", "Sophomore", "Junior", "Senior", "Senior 2"], majors: ["All Departments"] },
  { name: "Korra-Energi", years: ["Junior", "Senior", "Senior 2"], majors: ["All Departments"] },
  { name: "GAS", years: ["All levels"], majors: ["Mechatronics", "Mechanical Power", "Production", "Automotive"] },
  { name: "Hitachi Energy", years: ["Senior", "Senior 2"], majors: ["Electrical Power"] },
  { name: "Infinity", years: ["Junior", "Senior", "Senior 2"], majors: ["Electrical Power", "Energy"] },
  { name: "Systel", years: ["All levels"], majors: ["Communication"] },
  { name: "3Brothers", years: ["All levels"], majors: ["Electrical Power"] },
  { name: "Mixel", years: ["Junior", "Senior", "Senior 2"], majors: ["Computer", "Communication"] },
  { name: "Wilo company", years: ["Senior", "Senior 2"], majors: ["Mechanical Power", "Electrical Power"] },
  { name: "SLB", years: ["Junior", "Senior", "Senior 2"], majors: ["All Departments"] },
  { name: "Teknetic", years: ["Senior", "Senior 2"], majors: ["All Departments"] },
  { name: "Electrolux", years: ["Senior", "Senior 2"], majors: ["Production", "Mechatronics"] },
];

const YEARS = [
  { value: "Freshmen", label: "Freshmen (Prep)" },
  { value: "Sophomore", label: "Sophomore" },
  { value: "Junior", label: "Junior" },
  { value: "Senior", label: "Senior 1" },
  { value: "Senior 2", label: "Senior 2" },
];

const PROGRAMS = [
  "Mainstream",
  "Credit Hours (CHEP / I-CHEP)",
];

const MAJORS = [
  "Architecture",
  "Civil",
  "Computer",
  "Communication",
  "Electrical Power",
  "Energy",
  "Mechatronics",
  "Mechanical Power",
  "Production",
  "Automotive",
  "General / Prep",
];

function filterCompanies(year, major) {
  if (!year || !major) return [];
  return CONFIRMED_COMPANIES.filter((company) => {
    const yearMatch = company.years.includes("All levels") || company.years.includes(year);
    const majorMatch = company.majors.includes("All Departments") || company.majors.includes(major);
    return yearMatch && majorMatch;
  });
}

export default function ApplyPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    university: "",
    faculty: "",
    year: "",
    program: "",
    major: "",
    pref1: "",
    pref2: "",
    pref3: "",
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const audioRef = useRef(null);

  const availableCompanies = useMemo(
    () => filterCompanies(formData.year, formData.major),
    [formData.year, formData.major]
  );

  const playThanosSound = () => {
    const audio = audioRef.current || new Audio("/sounds/one-to-go.mp3");
    audio.currentTime = 0;
    audio.volume = 1;
    audio.play().catch((err) => {
      console.error("Audio playback failed:", err.name, err.message);
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const next = { ...prev, [name]: value };

      if (name === "year" || name === "major") {
        const nextAllowed = new Set(
          filterCompanies(next.year, next.major).map((c) => c.name)
        );
        if (next.pref1 && !nextAllowed.has(next.pref1)) next.pref1 = "";
        if (next.pref2 && !nextAllowed.has(next.pref2)) next.pref2 = "";
        if (next.pref3 && !nextAllowed.has(next.pref3)) next.pref3 = "";
      }

      return next;
    });

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.name.trim()) nextErrors.name = "Please enter your name!";
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email!";
    }
    if (!/^01[0-2,5]{1}[0-9]{8}$/.test(formData.phone.trim())) {
      nextErrors.phone = "Please enter a valid 11-digit phone number!";
    }
    if (!formData.university) nextErrors.university = "Please select your university";
    if (!formData.faculty) nextErrors.faculty = "Please select your faculty";
    if (!formData.year) nextErrors.year = "Please select your academic year";
    if (!formData.program) nextErrors.program = "Please select your program";
    if (!formData.major) nextErrors.major = "Please select your major";

    if (availableCompanies.length > 0 && !formData.pref1) {
      nextErrors.pref1 = "Please select your first preference";
    }
    if (availableCompanies.length > 1 && !formData.pref2) {
      nextErrors.pref2 = "Please select your second preference";
    }
    if (formData.pref1 && formData.pref2 && formData.pref1 === formData.pref2) {
      nextErrors.pref2 = "Preferences must be different";
    }
    if (
      formData.pref3 &&
      (formData.pref3 === formData.pref1 || formData.pref3 === formData.pref2)
    ) {
      nextErrors.pref3 = "Preferences must be different";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    playThanosSound();
    setSubmitted(true);
  };

  const isTrackReady = Boolean(formData.year && formData.major);

  return (
    <section className="apply-page">
      <div className="stars" aria-hidden="true" />
      <div className="stars-b" aria-hidden="true" />

      <audio ref={audioRef} src="/sounds/one-to-go.mp3" preload="auto" />

      <div className="rift-frame">
        <div className="rift-gap">
          {submitted ? (
            <div className="rift-inner stay-tuned-box">
              <div className="stone-pulse" aria-hidden="true">
                <span />
              </div>

              <p className="stay-tuned-tag">SLOT LOCKED // NEXUS TRANSMISSION</p>

              <h1 className="stay-tuned-title">
                ONE TO GO... <span>STAY TUNED.</span>
              </h1>

              <p className="stay-tuned-desc">
                Your application has entered the Nexus. Keep an eye on your email
                and WhatsApp — the final reveal drops soon.
              </p>

              <div className="stay-tuned-actions">
                <Link to="/" className="btn-back-nexus">
                  Back to Home
                </Link>

                <button
                  type="button"
                  onClick={playThanosSound}
                  className="btn-replay-sound"
                  aria-label="Replay One to go sound"
                  title="Replay sound"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                </button>
              </div>
            </div>
          ) : (
            <form className="rift-inner" onSubmit={handleSubmit} noValidate>
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? "input-error" : ""}
              />
              <div className={`error-message ${errors.name ? "show" : ""}`}>
                {errors.name || "Please enter your name!"}
              </div>

              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? "input-error" : ""}
              />
              <div className={`error-message ${errors.email ? "show" : ""}`}>
                {errors.email || "Please enter your Email!"}
              </div>

              <label htmlFor="phone">Phone</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                placeholder="01234567890"
                value={formData.phone}
                onChange={handleChange}
                className={errors.phone ? "input-error" : ""}
              />
              <div className={`error-message ${errors.phone ? "show" : ""}`}>
                {errors.phone || "Please enter valid phone number!"}
              </div>

              <label htmlFor="university">University</label>
              <select
                id="university"
                name="university"
                value={formData.university}
                onChange={handleChange}
                className={errors.university ? "input-error" : ""}
              >
                <option value="">Select a university</option>
                <option value="Ain Shams University">Ain Shams University</option>
                <option value="Helwan University">Helwan University</option>
                <option value="Cairo University">Cairo University</option>
                <option value="Nile University">Nile University</option>
                <option value="Suez University">Suez University</option>
                <option value="Al Azhar University">Al Azhar University</option>
                <option value="Other">Other</option>
              </select>
              <div className={`error-message ${errors.university ? "show" : ""}`}>
                {errors.university || "Please select an option"}
              </div>

              <label htmlFor="faculty">Faculty</label>
              <select
                id="faculty"
                name="faculty"
                value={formData.faculty}
                onChange={handleChange}
                className={errors.faculty ? "input-error" : ""}
              >
                <option value="">Select a faculty</option>
                <option value="Faculty of Engineering">Faculty of Engineering</option>
                <option value="Faculty of Business">Faculty of Business</option>
                <option value="Faculty of Sciences">Faculty of Sciences</option>
                <option value="Other">Other</option>
              </select>
              <div className={`error-message ${errors.faculty ? "show" : ""}`}>
                {errors.faculty || "Please select an option"}
              </div>

              {/* 1. YEAR */}
              <label htmlFor="year">Year</label>
              <select
                id="year"
                name="year"
                value={formData.year}
                onChange={handleChange}
                className={errors.year ? "input-error" : ""}
              >
                <option value="">Select a year</option>
                {YEARS.map((y) => (
                  <option key={y.value} value={y.value}>
                    {y.label}
                  </option>
                ))}
              </select>
              <div className={`error-message ${errors.year ? "show" : ""}`}>
                {errors.year || "Please select an option"}
              </div>

              {/* 2. PROGRAM */}
              <label htmlFor="program">Program</label>
              <select
                id="program"
                name="program"
                value={formData.program}
                onChange={handleChange}
                className={errors.program ? "input-error" : ""}
              >
                <option value="">Select a program</option>
                {PROGRAMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <div className={`error-message ${errors.program ? "show" : ""}`}>
                {errors.program || "Please select an option"}
              </div>

              {/* 3. MAJOR */}
              <label htmlFor="major">Major</label>
              <select
                id="major"
                name="major"
                value={formData.major}
                onChange={handleChange}
                className={errors.major ? "input-error" : ""}
              >
                <option value="">Select a major</option>
                {MAJORS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <div className={`error-message ${errors.major ? "show" : ""}`}>
                {errors.major || "Please select an option"}
              </div>

              {isTrackReady && (
                <p className="track-hint">
                  {availableCompanies.length > 0
                    ? `// ${availableCompanies.length} CONFIRMED ${
                        availableCompanies.length === 1 ? "COMPANY" : "COMPANIES"
                      } AVAILABLE FOR YOUR YEAR & MAJOR`
                    : "// NO COMPANIES AVAILABLE FOR THIS COMBINATION"}
                </p>
              )}

              {/* 4. PREFERENCES */}
              {[
                { key: "pref1", label: "First preference" },
                { key: "pref2", label: "Second preference" },
                { key: "pref3", label: "Third preference" },
              ].map(({ key, label }) => {
                const chosenElsewhere = [formData.pref1, formData.pref2, formData.pref3].filter(
                  (v) => v && v !== formData[key]
                );

                return (
                  <div key={key}>
                    <label htmlFor={key}>{label}</label>
                    <select
                      id={key}
                      name={key}
                      value={formData[key]}
                      onChange={handleChange}
                      disabled={!isTrackReady || availableCompanies.length === 0}
                      className={errors[key] ? "input-error" : ""}
                    >
                      <option value="">
                        {!isTrackReady
                          ? "Select year & major first"
                          : availableCompanies.length === 0
                          ? "No companies available"
                          : "Select a company"}
                      </option>
                      {availableCompanies.map((c) => (
                        <option
                          key={c.name}
                          value={c.name}
                          disabled={chosenElsewhere.includes(c.name)}
                        >
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <div className={`error-message ${errors[key] ? "show" : ""}`}>
                      {errors[key] || "Please select an option"}
                    </div>
                  </div>
                );
              })}

              <button type="submit" className="submit-btn">
                Book your slot
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}