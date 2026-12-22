import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import "@/features/forms/ApplyPage.css";
import SearchableSelect from "@/components/ui/SearchableSelect.jsx";
import {
  APPLY_CACHE_KEY,
  CHOOSE_CACHE_KEY,
  clearCache,
  readCache,
  writeCache,
} from "@/lib/progressCache.js";

const PREFERENCES = [
  { key: "pref1", label: "First preference" },
  { key: "pref2", label: "Second preference" },
  { key: "pref3", label: "Third preference" },
];

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, "");
const ONE_TO_GO_SOUND = `${import.meta.env.BASE_URL}sounds/one-to-go.mp3`;
const PREFERENCE_RATIOS = ["100:0:0", "80:20:0", "60:40:0", "60:20:20", "40:40:20"];

// Laravel's "unique" rule reports each duplicate as "The <field> has already been taken."
const DUPLICATE_FIELDS = ["email", "phone", "national_id"];
const isTakenMessage = (message) => /already been taken/i.test(String(message));

export default function ChoosePage() {
  const location = useLocation();
  const navigate = useNavigate();
  // Read once: a successful submit clears this cache, and re-reading it on the next render
  // would send the applicant to a blank form instead of the confirmation page.
  const [cachedApply] = useState(() => readCache(APPLY_CACHE_KEY));
  const formData = location.state?.formData || cachedApply?.formData;
  const availableCompanies = location.state?.availableCompanies || cachedApply?.availableCompanies;
  const [preferences, setPreferences] = useState(() => ({
    pref1: "",
    pref2: "",
    pref3: "",
    preferencePercentage: "",
    ...readCache(CHOOSE_CACHE_KEY),
  }));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!formData || !Array.isArray(availableCompanies)) return;
    writeCache(CHOOSE_CACHE_KEY, preferences);
  }, [preferences, formData, availableCompanies]);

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
    setAlreadyRegistered(false);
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
      national_id: (formData.nationalId || "").trim(),
      program: formData.program,
      referred_by: (formData.referred_by || "").trim() || null,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/applicants`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const fieldErrors = result?.errors || {};
        const duplicate = DUPLICATE_FIELDS.some((field) => [fieldErrors[field]].flat().some(isTakenMessage));
        // Other problems (an invalid field, say) are still shown so they can be fixed.
        const validationMessages = Object.values(fieldErrors)
          .flat()
          .filter((message) => !isTakenMessage(message))
          .join(" ");
        if (duplicate) {
          setAlreadyRegistered(true);
          setSubmitError(validationMessages);
          return;
        }
        throw new Error(validationMessages || result?.message || `Registration failed (${response.status}).`);
      }

      const audio = new Audio(ONE_TO_GO_SOUND);
      audio.play().catch(() => {});
      clearCache(APPLY_CACHE_KEY);
      clearCache(CHOOSE_CACHE_KEY);
      // replace: Back must not reopen the form that was just submitted.
      navigate("/apply", {
        replace: true,
        state: {
          submitted: true,
          formData,
          preferences,
          applicantId: result?.id,
          // Passed on by the Stay Tuned page's interview button, so the applicant skips the lookup.
          student: {
            applicant_id: result?.id,
            name: payload.name,
            email: payload.email,
            phone: payload.phone,
            national_id: payload.national_id,
            program: payload.program,
            status: "registered",
            can_start_interview: true,
          },
        },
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
            <p className="stay-tuned-tag">Choose your path</p>

            {availableCompanies.length > 0 ? (
              <p className="track-hint">
                {`${availableCompanies.length} CONFIRMED ${
                  availableCompanies.length === 1 ? "COMPANY" : "COMPANIES"
                } AVAILABLE`}
              </p>
            ) : (
              <p className="track-hint is-empty">NO COMPANIES AVAILABLE FOR THIS COMBINATION</p>
            )}

            {PREFERENCES.map(({ key, label }) => {
              const chosenElsewhere = PREFERENCES
                .map((preference) => preferences[preference.key])
                .filter((value) => value && value !== preferences[key]);

              const companyOptions = availableCompanies.map((visit) => ({
                value: String(visit.id),
                label: visit.company_name,
                disabled: chosenElsewhere.includes(String(visit.id)),
              }));

              return (
                <div key={key}>
                  <label htmlFor={key}>{label}</label>
                  <SearchableSelect
                    id={key}
                    name={key}
                    value={preferences[key]}
                    onChange={handleChange}
                    options={companyOptions}
                    placeholder={availableCompanies.length === 0 ? "No companies available" : "Select a company"}
                    disabled={availableCompanies.length === 0}
                    hasError={Boolean(errors[key])}
                    allowClear={key !== "pref1"}
                  />
                  <div className={`error-message ${errors[key] ? "show" : ""}`}>
                    {errors[key] || "Please select an option"}
                  </div>
                </div>
              );
            })}

            <div className="preference-ratio-field">
              <label htmlFor="preferencePercentage">Preference ratio (1st:2nd:3rd)</label>
              <SearchableSelect
                id="preferencePercentage"
                name="preferencePercentage"
                value={preferences.preferencePercentage}
                onChange={handleChange}
                options={PREFERENCE_RATIOS.filter(
                  (ratio) =>
                    ratio.split(":").filter((part) => Number(part) > 0).length <=
                    PREFERENCES.filter(({ key }) => preferences[key]).length,
                ).map((ratio) => ({ value: ratio, label: ratio }))}
                placeholder="Select a preference ratio"
                disabled={!preferences.pref1}
                hasError={Boolean(errors.preferencePercentage)}
              />
              <div className={`error-message ${errors.preferencePercentage ? "show" : ""}`}>
                {errors.preferencePercentage || "Choose how to distribute 100% across your preferences"}
              </div>
            </div>

            {alreadyRegistered && (
              <div className="registered-notice" role="alert">
                <h2>You&apos;re already registered</h2>
                <p>
                  Your email, phone or ID is already registered, so you don&apos;t need to register again.
                  If you never registered, go back to your application and check for a typing mistake.
                </p>
              </div>
            )}
            {submitError && <p className="catalog-error" role="alert">{submitError}</p>}
            {/* Hidden once the applicant is known to be registered: sending again would fail the same way. */}
            {!alreadyRegistered && (
              <button type="submit" className="submit-btn" disabled={availableCompanies.length === 0 || isSubmitting}>
                {isSubmitting ? "Submitting application…" : availableCompanies.length === 0 ? 'No companies to book' : 'Send application'}
              </button>
            )}
            <div className="stay-tuned-actions">
              <Link
                to="/apply"
                state={{ formData, fromChoose: true }}
                className="btn-back-nexus"
              >
                Back to application
              </Link>
            </div>
            <p className="interview-redirect-hint">
              Already chose your companies? <Link to="/interview">Head to the interview</Link>
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
