import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import "@/features/forms/ApplyPage.css";

const PREFERENCES = [
  { key: "pref1", label: "First preference" },
  { key: "pref2", label: "Second preference" },
  { key: "pref3", label: "Third preference" },
];

const ONE_TO_GO_SOUND = `${import.meta.env.BASE_URL}sounds/one-to-go.mp3`;
const PREFERENCE_RATIOS = ["100:0:0", "80:20:0", "60:40:0", "60:20:20", "40:40:20"];

export default function ChoosePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const formData = location.state?.formData;
  const availableCompanies = location.state?.availableCompanies;
  const [preferences, setPreferences] = useState({
    pref1: "",
    pref2: "",
    pref3: "",
    preferencePercentage: "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!formData || !Array.isArray(availableCompanies)) {
    return <Navigate to="/apply" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setPreferences((current) => ({
      ...current,
      [name]: value,
      ...(PREFERENCES.some((preference) => preference.key === name) ? { preferencePercentage: "" } : {}),
    }));
    if (errors[name] || errors.preferencePercentage || errors.percentTotal) {
      setErrors((current) => ({ ...current, [name]: "", preferencePercentage: "", percentTotal: "" }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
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

    if (preferences.pref3 && !preferences.pref2) {
      nextErrors.pref3 = "Select a second preference before the third";
    }

    const activePreferenceCount = PREFERENCES.filter(({ key }) => preferences[key]).length;
    const validRatios = PREFERENCE_RATIOS.filter(
      (ratio) => ratio.split(":").filter((part) => Number(part) > 0).length <= activePreferenceCount,
    );
    if (activePreferenceCount > 0 && !validRatios.includes(preferences.preferencePercentage)) {
      nextErrors.preferencePercentage = "Select a valid preference ratio";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitError("");
    setIsSubmitting(true);

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      major_id: Number(formData.major),
      year_id: Number(formData.year),
      first_preference: Number(preferences.pref1),
      second_preference: preferences.pref2 ? Number(preferences.pref2) : null,
      third_preference: preferences.pref3 ? Number(preferences.pref3) : null,
      university_id: Number(formData.university),
      faculty_id: Number(formData.faculty),
      preference_percentage: preferences.preferencePercentage,
      university_code: formData.universityCode.trim(),
      program: formData.program,
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}/api/applicants`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const validationMessages = result?.errors
          ? Object.values(result.errors).flat().join(" ")
          : "";
        throw new Error(validationMessages || result?.message || `Registration failed (${response.status}).`);
      }

      const audio = new Audio(ONE_TO_GO_SOUND);
      audio.play().catch((err) => {
        console.error("Audio playback failed:", err.name, err.message);
      });
      navigate("/apply", {
        state: { submitted: true, formData, preferences, applicantId: result?.id },
      });
    } catch (error) {
      setSubmitError(error.message || "Could not complete registration. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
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
                } AVAILABLE`}
              </p>
            ) : (
              <p className="track-hint is-empty">// NO COMPANIES AVAILABLE FOR THIS COMBINATION</p>
            )}

            {PREFERENCES.map(({ key, label }) => {
              const chosenElsewhere = PREFERENCES
                .map((preference) => preferences[preference.key])
                .filter((value) => value && value !== preferences[key]);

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
                      {availableCompanies.length === 0 ? "No companies available" : "Select a company"}
                    </option>
                    {availableCompanies.map((visit) => (
                      <option
                        key={visit.id}
                        value={String(visit.id)}
                        disabled={chosenElsewhere.includes(String(visit.id))}
                      >
                        {visit.company_name}
                      </option>
                    ))}
                  </select>
                  <div className={`error-message ${errors[key] ? "show" : ""}`}>
                    {errors[key] || "Please select an option"}
                  </div>
                </div>
              );
            })}

            <div className="preference-ratio-field">
              <label htmlFor="preferencePercentage">Preference ratio (1st:2nd:3rd)</label>
              <select
                id="preferencePercentage"
                name="preferencePercentage"
                value={preferences.preferencePercentage}
                onChange={handleChange}
                disabled={!preferences.pref1}
                className={errors.preferencePercentage ? "input-error" : ""}
              >
                <option value="">Select a preference ratio</option>
                {PREFERENCE_RATIOS.filter(
                  (ratio) =>
                    ratio.split(":").filter((part) => Number(part) > 0).length <=
                    PREFERENCES.filter(({ key }) => preferences[key]).length,
                ).map((ratio) => (
                  <option key={ratio} value={ratio}>
                    {ratio}
                  </option>
                ))}
              </select>
              <div className={`error-message ${errors.preferencePercentage ? "show" : ""}`}>
                {errors.preferencePercentage || "Choose how to distribute 100% across your preferences"}
              </div>
            </div>

            {submitError && <p className="catalog-error" role="alert">{submitError}</p>}
            <button type="submit" className="submit-btn" disabled={availableCompanies.length === 0 || isSubmitting}>
              {isSubmitting ? "Submitting application…" : availableCompanies.length === 0 ? 'No companies to book' : 'Book your slot'}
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
