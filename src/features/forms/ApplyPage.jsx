import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './ApplyPage.css';
import SearchableSelect from '@/components/ui/SearchableSelect.jsx';
import {
  APPLY_CACHE_KEY,
  readCache,
  writeCache,
} from '@/lib/progressCache.js';
import applyOptionsData from '@/data/apply-options.json';
import { CREW_OPTIONS } from '@/data/crewCodes.js';
import majorsData from '@/data/majors.json';
import {
  isValidEmail,
  isValidName,
  isValidNationalId,
  meetsMinimumAge,
  AGE_CUTOFF_LABEL,
  sanitizeIdOrPassport,
  isValidPhone,
  sanitizeDigits,
  sanitizeName,
} from '@/lib/validators.js';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');
const ONE_TO_GO_SOUND = `${import.meta.env.BASE_URL}sounds/one-to-go.mp3`;

// The API returns { data: [{ id, name, ... }] }; keep IDs as form values.
function normalizeOptions(data) {
  if (!Array.isArray(data)) return [];
  return data.map((item) => {
    if (typeof item === "string") return { value: item, label: item };
    if (!item || typeof item !== 'object') return { value: String(item), label: String(item) };
    if (item.value !== undefined && item.label) return { value: String(item.value), label: item.label };
    if (item.id !== undefined && item.name) return { value: String(item.id), label: item.name };
    if (item.value !== undefined) return { value: String(item.value), label: item.label ?? String(item.value) };
    return { value: String(item), label: String(item) };
  });
}

const FALLBACK_YEARS = normalizeOptions(applyOptionsData.fallbackYears);
const PROGRAMS = normalizeOptions(applyOptionsData.programs);
const FALLBACK_UNIVERSITIES = normalizeOptions(applyOptionsData.fallbackUniversities);
const FALLBACK_FACULTIES = normalizeOptions(applyOptionsData.fallbackFaculties);

const FALLBACK_MAJORS = normalizeOptions(majorsData);

const ENGINEERING_FACULTY_ID = '10';
const AHLIA_PROGRAM = 'ahlia';
const AHLIA_MAJORS = normalizeOptions(applyOptionsData.ahliaMajors);
const AHLIA_YEAR_IDS = ['1', '2'];

const CATALOG_ENDPOINTS = {
  years: { path: 'years', fallback: FALLBACK_YEARS },
  universities: { path: 'universities', fallback: FALLBACK_UNIVERSITIES },
  faculties: { path: 'faculties', fallback: FALLBACK_FACULTIES },
};

async function fetchCatalog(path, signal) {
  const response = await fetch(`${API_BASE_URL}/api/${path.replace(/^\/+/, '')}`, { signal });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  const payload = await response.json();
  const records = Array.isArray(payload) ? payload : payload?.data;
  if (!Array.isArray(records)) {
    throw new Error('The API response did not contain a data list');
  }
  return normalizeOptions(records);
}

// Also used by the Edit submission page to list the companies an applicant may choose.
export async function fetchVisits({ facultyId, yearId, majorId }) {
  const query = new URLSearchParams({ faculty_id: facultyId, year_id: yearId });
  if (yearId !== '1' && majorId) query.set('major_id', majorId);

  const response = await fetch(`${API_BASE_URL}/api/visits?${query}`);
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || `Could not load matching visits (${response.status})`);
  }

  const visits = Array.isArray(payload) ? payload : payload?.data;
  if (!Array.isArray(visits)) {
    throw new Error('The visits API response did not contain a data list');
  }

  const companies = await fetchCatalog('companies').catch(() => []);
  const companyNames = new Map(companies.map((company) => [company.value, company.label]));
  return visits.map((visit) => {
    const companyName = visit.company?.name || companyNames.get(String(visit.company_id));
    if (!companyName) {
      throw new Error(`Could not resolve company name for visit ${visit.id}.`);
    }
    return { ...visit, company_name: companyName };
  });
}

export default function ApplyPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const cachedProgress = readCache(APPLY_CACHE_KEY);
  const shouldResumeChoose =
    !location.state?.submitted &&
    !location.state?.fromChoose &&
    cachedProgress?.step === 'choose' &&
    Boolean(cachedProgress?.formData) &&
    Array.isArray(cachedProgress?.availableCompanies);

  const [formData, setFormData] = useState(() => ({
    name: '',
    email: '',
    phone: '',
    nationalId: '',
    university: '',
    faculty: '',
    year: '',
    program: '',
    major: '',
    referred_by: '',
    ...cachedProgress?.formData,
    ...location.state?.formData,
  }));

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(Boolean(location.state?.submitted));
  const audioRef = useRef(null);
  const [catalogs, setCatalogs] = useState({
    years: FALLBACK_YEARS,
    universities: FALLBACK_UNIVERSITIES,
    faculties: FALLBACK_FACULTIES,
    majors: FALLBACK_MAJORS,
  });
  const [catalogErrors, setCatalogErrors] = useState({});
  const [catalogsLoading, setCatalogsLoading] = useState(true);
  const [majorsLoading, setMajorsLoading] = useState(false);
  const [visitsLoading, setVisitsLoading] = useState(false);
  const [visitLoadError, setVisitLoadError] = useState('');

  useEffect(() => {
    if (location.state?.submitted) {
      setSubmitted(true);
    }
  }, [location.state?.submitted]);

  useEffect(() => {
    if (shouldResumeChoose) {
      navigate('/choose', { replace: true });
    }
  }, [shouldResumeChoose, navigate]);

  useEffect(() => {
    if (submitted || shouldResumeChoose) return;
    const prev = readCache(APPLY_CACHE_KEY);
    writeCache(APPLY_CACHE_KEY, {
      ...prev,
      formData,
      step: 'apply',
    });
  }, [formData, submitted, shouldResumeChoose]);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all(
      Object.entries(CATALOG_ENDPOINTS).map(async ([key, { path, fallback }]) => {
        try {
          const options = await fetchCatalog(path, controller.signal);
          if (!controller.signal.aborted) {
            setCatalogs((current) => ({ ...current, [key]: options }));
          }
        } catch (error) {
          if (controller.signal.aborted) return;
          setCatalogs((current) => ({ ...current, [key]: fallback }));
          setCatalogErrors((current) => ({
            ...current,
            [key]: `Could not load ${key} from the API; showing the saved list instead.`,
          }));
        }
      }),
    ).finally(() => {
      if (!controller.signal.aborted) setCatalogsLoading(false);
    });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const facultyId = formData.faculty;
    if (!facultyId) {
      setCatalogs((current) => ({ ...current, majors: FALLBACK_MAJORS }));
      setMajorsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const fallbackMajors = normalizeOptions(
      majorsData.filter((major) => String(major.faculty_id) === String(facultyId)),
    );

    setMajorsLoading(true);
    fetchCatalog(`majors?faculty_id=${encodeURIComponent(facultyId)}`, controller.signal)
      .then((majors) => {
        if (!controller.signal.aborted) {
          setCatalogs((current) => ({ ...current, majors }));
          setCatalogErrors((current) => ({ ...current, majors: '' }));
        }
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setCatalogs((current) => ({ ...current, majors: fallbackMajors }));
        setCatalogErrors((current) => ({
          ...current,
          majors: 'Could not load majors for this faculty; showing the saved list instead.',
        }));
      })
      .finally(() => {
        if (!controller.signal.aborted) setMajorsLoading(false);
      });

    return () => controller.abort();
  }, [formData.faculty]);

  const useAhliaMajors =
    formData.program === AHLIA_PROGRAM && String(formData.faculty) === ENGINEERING_FACULTY_ID;
  const majorOptions = useAhliaMajors ? AHLIA_MAJORS : catalogs.majors;
  const yearOptions =
    formData.program === AHLIA_PROGRAM
      ? catalogs.years.filter((option) => AHLIA_YEAR_IDS.includes(String(option.value)))
      : catalogs.years;

  const playThanosSound = () => {
    const audio = audioRef.current || new Audio(ONE_TO_GO_SOUND);
    audio.currentTime = 0;
    audio.volume = 1;
    audio.play().catch(() => {});
  };

  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === 'name') value = sanitizeName(value);
    if (name === 'phone') value = sanitizeDigits(value, 11);
    if (name === 'nationalId') value = sanitizeIdOrPassport(value, 20);

    const resetsMajor = name === 'faculty' || name === 'program';

    setFormData((prev) => {
      const resetsYear =
        name === 'program' && value === AHLIA_PROGRAM && prev.year && !AHLIA_YEAR_IDS.includes(String(prev.year));

      return {
        ...prev,
        [name]: value,
        ...(resetsMajor ? { major: '' } : {}),
        ...(resetsYear ? { year: '' } : {}),
      };
    });

    if (errors[name] || (resetsMajor && errors.major)) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
        ...(resetsMajor ? { major: '' } : {}),
      }));
    }
  };

  const validateProfile = () => {
    const nextErrors = {};

    if (!isValidName(formData.name)) nextErrors.name = 'Please enter a valid name (letters only)!';
    if (!isValidEmail(formData.email)) {
      nextErrors.email = 'Please enter a valid email!';
    } else if (
      formData.email.trim().toLowerCase().endsWith('.edu') ||
      formData.email.trim().toLowerCase().includes('.edu.')
    ) {
      nextErrors.email = 'University .edu email addresses are not accepted';
    }
    if (!isValidPhone(formData.phone)) {
      nextErrors.phone = 'Phone number must be exactly 11 digits (e.g. 01012345678)';
    }
    if (!isValidNationalId(formData.nationalId)) {
      nextErrors.nationalId = 'Please enter a valid 14-digit National ID or Passport Number';
    } else if (!meetsMinimumAge(formData.nationalId)) {
      nextErrors.nationalId = `You must be at least 16 years old on ${AGE_CUTOFF_LABEL} to register`;
    }
    if (!formData.university) nextErrors.university = 'Please select your university';
    if (!formData.faculty) nextErrors.faculty = 'Please select your faculty';
    if (!formData.year) nextErrors.year = 'Please select your academic year';
    if (!formData.program) nextErrors.program = 'Please select your program';
    if (!formData.major) nextErrors.major = 'Please select your major';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleContinue = async () => {
    if (!validateProfile() || visitsLoading) return;
    setVisitLoadError('');
    setVisitsLoading(true);

    try {
      const availableCompanies = await fetchVisits({
        facultyId: formData.faculty,
        yearId: formData.year,
        majorId: formData.major,
      });
      writeCache(APPLY_CACHE_KEY, {
        formData,
        availableCompanies,
        step: 'choose',
      });
      navigate('/choose', { state: { formData, availableCompanies } });
    } catch (error) {
      setVisitLoadError(error.message || 'Could not load matching visits. Please try again.');
    } finally {
      setVisitsLoading(false);
    }
  };

  return (
    <section className="apply-page">
      <div className="stars" aria-hidden="true" />
      <div className="stars-b" aria-hidden="true" />

      <audio ref={audioRef} src={ONE_TO_GO_SOUND} preload="auto" />

      <div className="apply-content">
        {!submitted && (
          <header className="apply-heading">
            <p className="apply-heading-kicker">Visits 27</p>
            <h1 className="apply-heading-title">
              Multiple paths, <span>One to be chosen</span>
            </h1>
            <p className="apply-heading-subtitle">Registration form</p>
          </header>
        )}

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
                  Your application has entered the Nexus. Keep an eye on your email and WhatsApp —
                  the final reveal drops soon.
                </p>

                <div className="stay-tuned-actions">
                  <Link
                    to="/interview"
                    state={location.state?.student ? { fromRegistration: true, student: location.state.student } : undefined}
                    className="btn-back-nexus"
                    style={{ borderColor: '#ff476a', background: 'rgba(215, 31, 47, 0.2)' }}>
                    Start Online Interview
                  </Link>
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
              <form className="rift-inner" noValidate>
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={255}
                  autoComplete="name"
                  className={errors.name ? 'input-error' : ''}
                />
                <div className={`error-message ${errors.name ? 'show' : ''}`}>
                  {errors.name || 'Please enter your name!'}
                </div>

                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  inputMode="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={errors.email ? 'input-error' : ''}
                />
                <div className={`error-message ${errors.email ? 'show' : ''}`}>
                  {errors.email || 'Please enter your Email!'}
                </div>

                <label htmlFor="phone">Phone</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  id="phone"
                  name="phone"
                  maxLength={11}
                  placeholder="01234567890"
                  value={formData.phone}
                  onChange={handleChange}
                  className={errors.phone ? 'input-error' : ''}
                />
                <div className={`error-message ${errors.phone ? 'show' : ''}`}>
                  {errors.phone || 'Please enter a valid 11-digit phone number!'}
                </div>

                <label htmlFor="nationalId">National ID / Passport Number</label>
                <input
                  type="text"
                  id="nationalId"
                  name="nationalId"
                  value={formData.nationalId}
                  onChange={handleChange}
                  maxLength={20}
                  placeholder="14-digit National ID or Passport Number"
                  className={errors.nationalId ? 'input-error' : ''}
                />
                <div className={`error-message ${errors.nationalId ? 'show' : ''}`}>
                  {errors.nationalId || 'Please enter a valid 14-digit National ID or Passport Number'}
                </div>

                <label htmlFor="university">University</label>
                <SearchableSelect
                  id="university"
                  name="university"
                  value={formData.university}
                  onChange={handleChange}
                  options={catalogs.universities}
                  placeholder={catalogsLoading ? 'Loading universities…' : 'Select a university'}
                  hasError={Boolean(errors.university)}
                  disabled={catalogsLoading}
                />
                <div className={`error-message ${errors.university ? "show" : ""}`}>
                  {errors.university || "Please select an option"}
                </div>

                <label htmlFor="faculty">Faculty</label>
                <SearchableSelect
                  id="faculty"
                  name="faculty"
                  value={formData.faculty}
                  onChange={handleChange}
                  options={catalogs.faculties}
                  placeholder={catalogsLoading ? 'Loading faculties…' : 'Select a faculty'}
                  hasError={Boolean(errors.faculty)}
                  disabled={catalogsLoading}
                />
                <div className={`error-message ${errors.faculty ? "show" : ""}`}>
                  {errors.faculty || "Please select an option"}
                </div>

                {/* 1. YEAR */}
                <label htmlFor="year">Year</label>
                <SearchableSelect
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  options={yearOptions}
                  placeholder={catalogsLoading ? 'Loading years…' : 'Select a year'}
                  hasError={Boolean(errors.year)}
                  disabled={catalogsLoading}
                />
                <div className={`error-message ${errors.year ? 'show' : ''}`}>
                  {errors.year || 'Please select an option'}
                </div>

                {/* 2. PROGRAM */}
                <label htmlFor="program">Program</label>
                <SearchableSelect
                  id="program"
                  name="program"
                  value={formData.program}
                  onChange={handleChange}
                  options={PROGRAMS}
                  placeholder="Select a program"
                  hasError={Boolean(errors.program)}
                />
                <div className={`error-message ${errors.program ? 'show' : ''}`}>
                  {errors.program || 'Please select an option'}
                </div>

                {/* 3. MAJOR */}
                <label htmlFor="major">Major</label>
                <SearchableSelect
                  id="major"
                  name="major"
                  value={formData.major}
                  onChange={handleChange}
                  options={majorOptions}
                  placeholder={
                    catalogsLoading || (majorsLoading && !useAhliaMajors)
                      ? 'Loading majors…'
                      : formData.faculty
                        ? 'Select a major'
                        : 'Select a faculty first'
                  }
                  hasError={Boolean(errors.major)}
                  disabled={catalogsLoading || !formData.faculty || (majorsLoading && !useAhliaMajors)}
                />
                <div className={`error-message ${errors.major ? 'show' : ''}`}>
                  {errors.major || 'Please select an option'}
                </div>

                {/* 4. REFERRED BY (OPTIONAL) */}
                <label htmlFor="referred_by">Referred by (Optional)</label>
                <SearchableSelect
                  id="referred_by"
                  name="referred_by"
                  value={formData.referred_by || ''}
                  onChange={handleChange}
                  options={CREW_OPTIONS}
                  placeholder="Select crew member (Optional)"
                  hasError={false}
                  allowClear
                />

                {visitLoadError && <p className="catalog-error" role="alert">{visitLoadError}</p>}
                <button type="button" className="submit-btn" onClick={handleContinue} disabled={visitsLoading}>
                  {visitsLoading ? 'Loading matching visits…' : 'Choose your path'}
                </button>
                <p className="interview-redirect-hint">
                  Already registered? <Link to="/interview">Head to the interview</Link>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}