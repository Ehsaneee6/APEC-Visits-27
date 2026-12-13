import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import "@/features/forms/ApplyPage.css";

const PREFERENCES = [
  { key: "pref1", label: "First preference" },
  { key: "pref2", label: "Second preference" },
  { key: "pref3", label: "Third preference" },
];

export default function ChoosePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const formData = location.state?.formData;
  const availableCompanies = location.state?.availableCompanies;
  const [preferences, setPreferences] = useState({
    pref1: "",
    pref2: "",
    pref3: "",
  });
  const [errors, setErrors] = useState({});

  if (!formData || !Array.isArray(availableCompanies)) {
    return <Navigate to="/apply" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setPreferences((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: "" }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (availableCompanies.length > 0 && !preferences.pref1) {
      nextErrors.pref1 = "Please select your first preference";
    }
    if (availableCompanies.length > 1 && !preferences.pref2) {
      nextErrors.pref2 = "Please select your second preference";
    }
    if (preferences.pref1 && preferences.pref2 && preferences.pref1 === preferences.pref2) {
      nextErrors.pref2 = "Preferences must be different";
    }
    if (
      preferences.pref3 &&
      (preferences.pref3 === preferences.pref1 || preferences.pref3 === preferences.pref2)
    ) {
      nextErrors.pref3 = "Preferences must be different";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const audio = new Audio("/sounds/one-to-go.mp3");
    audio.play().catch((err) => {
      console.error("Audio playback failed:", err.name, err.message);
    });
    navigate("/apply", { state: { submitted: true } });
  };

  return (
    <section className="apply-page">
      <div className="stars" aria-hidden="true" />
      <div className="stars-b" aria-hidden="true" />

      <div className="rift-frame">
        <div className="rift-gap">
          <form className="rift-inner" onSubmit={handleSubmit} noValidate>
            <p className="stay-tuned-tag">Choose your path // Preferences</p>

            {availableCompanies.length > 0 ? (
              <p className="track-hint">
                {`// ${availableCompanies.length} CONFIRMED ${
                  availableCompanies.length === 1 ? "COMPANY" : "COMPANIES"
                } AVAILABLE FOR YOUR YEAR & MAJOR`}
              </p>
            ) : (
              <p className="track-hint">// NO COMPANIES AVAILABLE FOR THIS COMBINATION</p>
            )}

            {PREFERENCES.map(({ key, label }) => {
              const chosenElsewhere = Object.values(preferences).filter(
                (value) => value && value !== preferences[key]
              );

              return (
                <div key={key}>
                  <label htmlFor={key}>{label}</label>
                  <select
                    id={key}
                    name={key}
                    value={preferences[key]}
                    onChange={handleChange}
                    disabled={availableCompanies.length === 0}
                    className={errors[key] ? "input-error" : ""}
                  >
                    <option value="">
                      {availableCompanies.length === 0
                        ? "No companies available"
                        : "Select a company"}
                    </option>
                    {availableCompanies.map((company) => (
                      <option
                        key={company.name}
                        value={company.name}
                        disabled={chosenElsewhere.includes(company.name)}
                      >
                        {company.name}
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
            <div className="stay-tuned-actions">
              <Link to="/apply" state={{ formData }} className="btn-back-nexus">
                Back to application
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
