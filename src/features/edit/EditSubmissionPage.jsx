import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "@/features/forms/ApplyPage.css";
import { fetchVisits } from "@/features/forms/ApplyPage.jsx";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, "");

const LOCKED_MESSAGES = {
  slot_assigned:
    "A visit slot has already been assigned to you, so your companies can't be changed online. Please contact the APEC team.",
  interview_started:
    "You've already started your interview, so your companies can't be changed online. Please contact the APEC team.",
};

/** Email or Egyptian mobile number, or null if it is neither. */
function parseContact(value) {
  const contact = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(contact)) return { email: contact };
  if (/^01[0125]\d{8}$/.test(contact)) return { phone: contact };
  return null;
}

/**
 * Applicants confirm who they are (email or phone, plus national ID or passport),
 * then change their companies on the company page.
 */
export default function EditSubmissionPage() {
  const navigate = useNavigate();
  const [contact, setContact] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null); // { kind: 'not_found' | 'locked' | 'error', message }
  const [isChecking, setIsChecking] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isChecking) return;

    const contactFields = parseContact(contact);
    const id = nationalId.trim().toUpperCase();
    const nextErrors = {};
    if (!contactFields) nextErrors.contact = "Enter the email or mobile number you registered with (e.g. 01012345678)";
    if (!id) nextErrors.nationalId = "Enter your National ID or Passport Number";
    setErrors(nextErrors);
    setResult(null);
    if (Object.keys(nextErrors).length > 0) return;

    const identity = { ...contactFields, national_id: id };
    setIsChecking(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/applicants/edit/lookup`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(identity),
      });
      const data = await response.json().catch(() => null);

      if (response.status === 404) {
        setResult({ kind: "not_found" });
        return;
      }
      if (response.status === 429) {
        throw new Error("Too many attempts. Please wait a minute and try again.");
      }
      if (!response.ok) {
        const fieldErrors = data?.errors ? Object.values(data.errors).flat().join(" ") : "";
        throw new Error(fieldErrors || data?.message || `Could not check your details (${response.status}).`);
      }
      if (!data.can_edit) {
        setResult({ kind: "locked", message: LOCKED_MESSAGES[data.lock_reason] || LOCKED_MESSAGES.interview_started });
        return;
      }

      const availableCompanies = await fetchVisits({
        facultyId: String(data.faculty_id ?? ""),
        yearId: String(data.year_id ?? ""),
        majorId: data.major_id ? String(data.major_id) : "",
      });
      const toChoice = (value) => (value ? String(value) : "");

      navigate("/choose", {
        state: {
          mode: "edit",
          identity,
          applicantName: data.name,
          availableCompanies,
          currentPreferences: {
            pref1: toChoice(data.first_preference),
            pref2: toChoice(data.second_preference),
            pref3: toChoice(data.third_preference),
            preferencePercentage: data.preference_percentage || "",
          },
        },
      });
    } catch (error) {
      setResult({ kind: "error", message: error.message || "Could not check your details. Please try again." });
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <section className="apply-page">
      <div className="stars" aria-hidden="true" />
      <div className="stars-b" aria-hidden="true" />

      <div className="apply-content">
        <header className="apply-heading">
          <p className="apply-heading-kicker">Visits 27</p>
          <h1 className="apply-heading-title">
            Edit <span>your submission</span>
          </h1>
          <p className="apply-heading-subtitle">Change your companies</p>
        </header>

        <div className="rift-frame">
          <div className="rift-gap">
            <form className="rift-inner" onSubmit={handleSubmit} noValidate>
              <p className="track-hint">Enter the details you registered with</p>

              <label htmlFor="editContact">Email or phone</label>
              <input
                type="text"
                id="editContact"
                name="contact"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                autoComplete="email"
                placeholder="Email or 01xxxxxxxxx"
                className={errors.contact ? "input-error" : ""}
              />
              <div className={`error-message ${errors.contact ? "show" : ""}`}>{errors.contact}</div>

              <label htmlFor="editNationalId">National ID / Passport Number</label>
              <input
                type="text"
                id="editNationalId"
                name="nationalId"
                value={nationalId}
                onChange={(event) => setNationalId(event.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 20))}
                autoComplete="off"
                placeholder="14-digit National ID or Passport Number"
                className={errors.nationalId ? "input-error" : ""}
              />
              <div className={`error-message ${errors.nationalId ? "show" : ""}`}>{errors.nationalId}</div>

              {result?.kind === "not_found" && (
                <div className="registered-notice" role="alert">
                  <h2>You&apos;re not registered</h2>
                  <p>
                    We couldn&apos;t find a registration with these details. Check them for a typing mistake, or{" "}
                    <Link to="/apply">register now</Link>.
                  </p>
                </div>
              )}
              {result?.kind === "locked" && (
                <div className="registered-notice" role="alert">
                  <h2>Your companies can&apos;t be changed</h2>
                  <p>{result.message}</p>
                </div>
              )}
              {result?.kind === "error" && (
                <p className="catalog-error" role="alert">
                  {result.message}
                </p>
              )}

              <button type="submit" className="submit-btn" disabled={isChecking}>
                {isChecking ? "Checking…" : "Verify & Continue"}
              </button>
              <p className="interview-redirect-hint">
                Not registered yet? <Link to="/apply">Register now</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
