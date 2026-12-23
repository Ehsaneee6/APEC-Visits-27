import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminPage.css";
import { apiRequest } from "@/lib/apiClient";
import { subscribeChannel } from "@/lib/interviewSocket";
import { isTestModeEnabled, resetTestDatabase } from "@/lib/testModeStore";
import universitiesJson from "@/data/universities.json";
import facultiesJson from "@/data/faculties.json";
import majorsJson from "@/data/majors.json";
import yearsJson from "@/data/years.json";
import TopMemberTodayCard from "./TopMemberTodayCard";
import StatusKpiStrip, { STATUS_META } from "./StatusKpiStrip";
import ApplicantDossierCard from "./ApplicantDossierCard";
import VideoEvaluationDrawer from "./VideoEvaluationDrawer";
import QuestionBankManager from "./QuestionBankManager";
import VideosLibraryTab from "./VideosLibraryTab";
import CompaniesManager from "./CompaniesManager";

function buildLookup(arr) {
  const map = new Map();
  (Array.isArray(arr) ? arr : []).forEach((item) => {
    if (item?.id != null) map.set(Number(item.id), item.name);
  });
  return map;
}

const DEFAULT_ADMIN_PASSCODE_SHA256 = "0a95ecdeb00f1839f3de77a9a7595c4fcb2e68bc8844466ce945679b0360ef31";
const ADMIN_PASSCODE_SHA256 = (
  import.meta.env.VITE_ADMIN_PASSCODE_SHA256 || DEFAULT_ADMIN_PASSCODE_SHA256
)
  .trim()
  .toLowerCase();
const ADMIN_AUTH_KEY = "apec27_admin_unlocked_v1";

async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function AdminPage({ initialTab = "applicants" }) {
  const testMode = isTestModeEnabled();
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_AUTH_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [passInput, setPassInput] = useState("");
  const [passError, setPassError] = useState("");
  const [tab, setTab] = useState(initialTab); // applicants | videos | questions | companies
  const [summary, setSummary] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [visitsList, setVisitsList] = useState([]);
  const [visitsLoadedFor, setVisitsLoadedFor] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportLabel, setExportLabel] = useState("");
  const loadingRef = useRef(false);
  const visitsLoadingRef = useRef(false);

  const [statusFilter, setStatusFilter] = useState("");
  const [programFilter, setProgramFilter] = useState("");
  const [majorFilter, setMajorFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [memberFilter, setMemberFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [majorsOptions, setMajorsOptions] = useState(() => (Array.isArray(majorsJson) ? majorsJson : []));
  const [yearsOptions, setYearsOptions] = useState(() => (Array.isArray(yearsJson) ? yearsJson : []));
  const [selectedIds, setSelectedIds] = useState([]);
  const [drawerTarget, setDrawerTarget] = useState(null);

  const catalogMaps = useMemo(
    () => {
      const companiesById = buildLookup(companies);
      const visitsMap = new Map();
      (Array.isArray(visitsList) ? visitsList : []).forEach((v) => {
        if (v?.id != null) {
          const companyName = v.company_name || companiesById.get(Number(v.company_id)) || v.visit_name;
          visitsMap.set(Number(v.id), companyName || `Visit #${v.id}`);
        }
      });

      return {
        universities: buildLookup(universitiesJson),
        faculties: buildLookup(facultiesJson),
        majors: buildLookup(majorsOptions),
        years: buildLookup(yearsOptions),
        visits: visitsMap,
      };
    },
    [visitsList, companies, majorsOptions, yearsOptions],
  );

  // Load reference majors & years from API (falling back to bundled JSON)
  useEffect(() => {
    if (!unlocked) return;
    let active = true;
    Promise.all([
      apiRequest("/api/majors").catch(() => null),
      apiRequest("/api/years").catch(() => null),
    ]).then(([majRes, yrRes]) => {
      if (!active) return;
      if (Array.isArray(majRes?.data) && majRes.data.length > 0) {
        setMajorsOptions(majRes.data);
      }
      if (Array.isArray(yrRes?.data) && yrRes.data.length > 0) {
        setYearsOptions(yrRes.data);
      }
    });
    return () => {
      active = false;
    };
  }, [unlocked]);

  const loadVisitsSequentially = useCallback(async (compData) => {
    if (!compData?.length || visitsLoadingRef.current) return;
    const compKey = compData.map((c) => `${c.id}:${c.visits_count ?? ""}`).join("|");
    if (compKey === visitsLoadedFor) return;

    visitsLoadingRef.current = true;
    setVisitsLoadedFor(compKey);
    try {
      const merged = [];
      for (const c of compData) {
        try {
          const r = await apiRequest(`/api/companies/${c.id}/visits`);
          const rows = Array.isArray(r?.data) ? r.data : [];
          rows.forEach((v) => merged.push({ ...v, company_name: c.name }));
        } catch {
          // continue loading remaining companies
        }
      }
      if (merged.length > 0) setVisitsList(merged);
    } finally {
      visitsLoadingRef.current = false;
    }
  }, [visitsLoadedFor]);

  const loadAll = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError("");
    try {
      const sumRes = await apiRequest("/api/applicants/status/summary");
      const lbRes = await apiRequest("/api/applicants/referrals/leaderboard");
      const appRes = await apiRequest("/api/applicants", {
        query: {
          status: statusFilter,
          program: programFilter,
          major_id: majorFilter,
          year_id: yearFilter,
          referred_by: memberFilter,
          search: searchTerm,
        },
      });
      const [mtRes, evalRes, catRes, compRes] = await Promise.all([
        apiRequest("/api/interviews"),
        apiRequest("/api/evaluations"),
        apiRequest("/api/question-categories", { query: { include_questions: 1 } }),
        apiRequest("/api/companies").catch(() => ({ data: [] })),
      ]);

      setSummary(sumRes);
      setLeaderboard(lbRes);
      setApplicants(appRes?.data?.data || appRes?.data || []);
      const meetingRows = Array.isArray(mtRes?.data) ? mtRes.data : mtRes?.data?.data;
      setMeetings(Array.isArray(meetingRows) ? meetingRows : []);
      setEvaluations(evalRes?.data?.data || []);
      setCategories(catRes?.data || []);
      const compData = compRes?.data || [];
      setCompanies(compData);

      // Load company visit mappings sequentially in background to avoid Hostinger concurrency limits
      loadVisitsSequentially(compData);
    } catch (err) {
      setError(err.message || "Could not load dashboard data.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [statusFilter, programFilter, majorFilter, yearFilter, memberFilter, searchTerm, loadVisitsSequentially]);

  useEffect(() => {
    if (!unlocked) return;
    loadAll();
  }, [loadAll, unlocked]);

  useEffect(() => {
    if (!unlocked) return;
    const unsub = subscribeChannel("private-admin.interviews", {
      onEvent: () => loadAll(),
    });

    // Pure HTTP REST live auto-refresh every 30s when not in Test Mode
    const poll = !testMode
      ? setInterval(() => {
          loadAll();
        }, 30000)
      : null;

    return () => {
      unsub();
      if (poll) clearInterval(poll);
    };
  }, [loadAll, testMode, unlocked]);

  const meetingByApplicant = useMemo(() => {
    const map = new Map();
    meetings.forEach((m) => map.set(Number(m.applicant_id), m));
    return map;
  }, [meetings]);

  const evalByApplicant = useMemo(() => {
    const map = new Map();
    evaluations.forEach((e) => map.set(Number(e.form_id), e));
    return map;
  }, [evaluations]);

  // Also apply major/year filters client-side in case the backend endpoint ignores them.
  const filteredApplicants = useMemo(() => {
    return applicants.filter((a) => {
      if (majorFilter && String(a.major_id) !== String(majorFilter)) return false;
      if (yearFilter && String(a.year_id) !== String(yearFilter)) return false;
      return true;
    });
  }, [applicants, majorFilter, yearFilter]);

  const handleSingleStatusChange = async (applicantId, newStatus) => {
    await apiRequest(`/api/applicants/${applicantId}/status`, {
      method: "PATCH",
      body: { status: newStatus },
    });
    loadAll();
  };

  const handleBulkStatusChange = async (newStatus) => {
    if (selectedIds.length === 0) return;
    await apiRequest("/api/applicants/status/bulk", {
      method: "PATCH",
      body: { applicant_ids: selectedIds, status: newStatus },
    });
    setSelectedIds([]);
    loadAll();
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleResetDemo = () => {
    resetTestDatabase();
    setSelectedIds([]);
    loadAll();
  };

  const handleExportCsv = async () => {
    if (exportingCsv) return;
    setExportingCsv(true);
    setExportLabel("Preparing...");
    setError("");
    try {
      // Ensure visit -> company names map is loaded before building CSV
      let visitsMap = catalogMaps.visits;
      if ((!visitsMap || visitsMap.size === 0) && companies.length > 0) {
        const tempMap = new Map();
        for (const c of companies) {
          try {
            const r = await apiRequest(`/api/companies/${c.id}/visits`);
            (r?.data || []).forEach((v) => tempMap.set(Number(v.id), c.name));
          } catch {
            // ignore individual company error
          }
        }
        visitsMap = tempMap;
      }

      const allRows = [];
      let page = 1;
      while (true) {
        setExportLabel(`Page ${page}...`);
        const res = await apiRequest("/api/applicants", { query: { page } });
        const pageObj = res?.data;
        const rows = Array.isArray(pageObj?.data) ? pageObj.data : Array.isArray(pageObj) ? pageObj : [];
        if (rows.length === 0) break;
        allRows.push(...rows);
        if (!pageObj?.next_page_url) break;
        page += 1;
      }

      const esc = (val) => {
        const s = val == null ? "" : String(val);
        return `"${s.replace(/"/g, '""')}"`;
      };

      const headers = [
        "ID",
        "Name",
        "Email",
        "Phone",
        "National_ID_Passport",
        "Program",
        "Status",
        "University",
        "Faculty",
        "Major",
        "Year",
        "First_Preference",
        "Second_Preference",
        "Third_Preference",
        "Preference_Percentage",
        "Slot_ID",
        "Referred_By",
        "Heard_About_Us",
        "Created_At",
      ];

      const lines = [headers.map(esc).join(",")];
      allRows.forEach((a) => {
        const univ = catalogMaps.universities.get(Number(a.university_id)) || a.other_university || "";
        const fac = catalogMaps.faculties.get(Number(a.faculty_id)) || a.other_faculty || "";
        const maj = catalogMaps.majors.get(Number(a.major_id)) || "";
        const yr = catalogMaps.years.get(Number(a.year_id)) || "";
        const prefName = (id) => {
          if (!id) return "";
          return visitsMap.get(Number(id)) || `Visit #${id}`;
        };

        lines.push(
          [
            a.id,
            a.name,
            a.email,
            a.phone ? `'${a.phone}` : "",
            a.national_id ? `'${a.national_id}` : "",
            a.program,
            a.status,
            univ,
            fac,
            maj,
            yr,
            prefName(a.first_preference),
            prefName(a.second_preference),
            prefName(a.third_preference),
            a.preference_percentage,
            a.slot_id ?? "",
            a.referred_by ?? "",
            a.heard_about_us ?? "",
            a.created_at ?? "",
          ]
            .map(esc)
            .join(","),
        );
      });

      // UTF-8 BOM ensures Arabic names open cleanly in Excel
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const today = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `apec27_students_${today}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Could not export students CSV.");
    } finally {
      setExportingCsv(false);
      setExportLabel("");
    }
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    try {
      const hashed = await sha256Hex(passInput.trim());
      if (hashed === ADMIN_PASSCODE_SHA256) {
        setPassError("");
        setPassInput("");
        try {
          sessionStorage.setItem(ADMIN_AUTH_KEY, "1");
        } catch {
          // ignore storage errors
        }
        setUnlocked(true);
      } else {
        setPassError("Incorrect passcode. Please try again.");
      }
    } catch {
      setPassError("Could not verify passcode in this browser.");
    }
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // ignore storage errors
    }
    setUnlocked(false);
    setPassInput("");
    setPassError("");
  };

  if (!unlocked) {
    return (
      <section className="admin-page" style={{ display: "grid", placeItems: "center", minHeight: "100vh", padding: "6rem 1.25rem 3rem" }}>
        <form
          onSubmit={handleUnlock}
          style={{
            width: "100%",
            maxWidth: "420px",
            padding: "2rem 1.75rem",
            borderRadius: "8px",
            border: "1px solid #26222b",
            borderTop: "3px solid #d71f2f",
            background: "#0e0c12",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <div>
            <span className="mono" style={{ color: "#ff476a", fontSize: "0.74rem", letterSpacing: "0.2em" }}>
              APEC 27 // RESTRICTED ACCESS
            </span>
            <h1 style={{ fontSize: "1.65rem", fontStyle: "normal", margin: "0.3rem 0 0", color: "#fff" }}>
              Admin Dashboard Login
            </h1>
            <p style={{ color: "#a1a1aa", fontSize: "0.95rem", marginTop: "0.35rem" }}>
              Enter the admin passcode to continue.
            </p>
          </div>

          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={passInput}
            onChange={(e) => {
              setPassInput(e.target.value);
              if (passError) setPassError("");
            }}
            placeholder="Enter passcode"
            style={{
              height: "44px",
              padding: "0 0.9rem",
              borderRadius: "4px",
              border: passError ? "1px solid #ef4444" : "1px solid #2b2633",
              background: "#070509",
              color: "#fff",
              fontSize: "1.05rem",
              letterSpacing: "0.18em",
            }}
          />

          {passError && (
            <p className="mono" style={{ color: "#ff7a8a", fontSize: "0.8rem", margin: 0 }}>
              {passError}
            </p>
          )}

          <button type="submit" className="admin-tab is-active" style={{ height: "44px", width: "100%", fontSize: "0.9rem" }}>
            Unlock Dashboard →
          </button>
          <Link to="/admin/hr" className="mono" style={{ color: "#ffd24a", textAlign: "center", fontSize: "0.85rem" }}>
            HR Workload Dashboard
          </Link>
        </form>
      </section>
    );
  }

  return (
    <section className="admin-page">
      <div className="admin-shell">
        {/* Top Command Bar */}
        <div className="admin-topbar">
          <div>
            <span className="mono" style={{ color: "#ff476a", fontSize: "0.78rem", letterSpacing: "0.2em" }}>
              APEC 27 // COMMAND DASHBOARD
            </span>
            <h1 style={{ fontSize: "clamp(1.5rem, 3vw, 2.1rem)", fontStyle: "normal" }}>
              Applicants, Status &amp; Online Interviews
            </h1>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", alignItems: "center" }}>
            {testMode && (
              <button type="button" onClick={handleResetDemo} className="admin-tab">
                ↻ Reset Demo Data
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={exportingCsv}
              className="admin-tab"
              style={{ borderColor: "#22c55e", color: "#86efac" }}
              title="Export all students to CSV"
            >
              {exportingCsv ? `Exporting ${exportLabel}` : "⬇ Export CSV"}
            </button>
            <Link to="/interview" className="admin-tab is-active">
              🎥 Launch Student Interview
            </Link>
            <Link to="/admin/hr" className="admin-tab">
              HR Workload
            </Link>
            <button type="button" onClick={handleLock} className="admin-tab" title="Lock admin dashboard">
              Lock
            </button>
          </div>
        </div>

        {/* Workspace Tabs */}
        <div className="admin-tabs">
          <button type="button" className={`admin-tab ${tab === "applicants" ? "is-active" : ""}`} onClick={() => setTab("applicants")}>
            Applicants &amp; Status Cards
          </button>
          <button type="button" className={`admin-tab ${tab === "videos" ? "is-active" : ""}`} onClick={() => setTab("videos")}>
            Interviews Videos ({meetings.length})
          </button>
          <button type="button" className={`admin-tab ${tab === "questions" ? "is-active" : ""}`} onClick={() => setTab("questions")}>
            Question Bank &amp; Priorities
          </button>
          <button type="button" className={`admin-tab ${tab === "companies" ? "is-active" : ""}`} onClick={() => setTab("companies")}>
            Companies ({companies.length})
          </button>
        </div>

        {error && (
          <div style={{ padding: "0.9rem 1rem", borderRadius: "6px", border: "1px solid #ef4444", background: "rgba(239,68,68,0.14)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <span>{error}</span>
          </div>
        )}

        <div key={tab} className="tab-panel-enter">
        {tab === "applicants" && (
          <>
            {/* Top Member Code Today Spotlight Card */}
            <TopMemberTodayCard
              leaderboard={leaderboard}
              activeMemberFilter={memberFilter}
              onSelectMember={setMemberFilter}
            />

            {/* 9 Interactive Status KPI Cards */}
            <StatusKpiStrip
              summary={summary}
              activeStatus={statusFilter}
              onSelectStatus={setStatusFilter}
            />

            {/* Search, Program, Year & Major Filter Bar */}
            <div className="filter-bar">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name, email, phone, National ID, or Passport..."
                style={{ flex: "1 1 260px", height: "40px", padding: "0 0.85rem", background: "#070306", color: "#fff", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "4px" }}
              />
              <select
                className="filter-select"
                aria-label="Filter by year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                <option value="">All Years</option>
                {yearsOptions.map((y) => (
                  <option key={y.id} value={String(y.id)}>
                    {y.name}
                  </option>
                ))}
              </select>
              <select
                className="filter-select"
                aria-label="Filter by major"
                value={majorFilter}
                onChange={(e) => setMajorFilter(e.target.value)}
              >
                <option value="">All Majors</option>
                {majorsOptions.map((m) => (
                  <option key={m.id} value={String(m.id)}>
                    {m.name}
                  </option>
                ))}
              </select>
              <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                {["", "mainstream", "credit", "ahlia"].map((prog) => (
                  <button
                    key={prog || "all"}
                    type="button"
                    className={`admin-tab ${programFilter === prog ? "is-active" : ""}`}
                    style={{ padding: "0.4rem 0.75rem", fontSize: "0.8rem" }}
                    onClick={() => setProgramFilter(prog)}
                  >
                    {prog ? prog.toUpperCase() : "ALL PROGRAMS"}
                  </button>
                ))}
              </div>
            </div>

            {/* Student Dossier Cards Grid */}
            {loading ? (
              <p className="mono">Loading student dossiers…</p>
            ) : filteredApplicants.length === 0 ? (
              <p className="mono" style={{ color: "rgba(255,255,255,0.6)" }}>No applicants match the current filters.</p>
            ) : (
              <div className="dossier-grid">
                {filteredApplicants.map((applicant) => (
                  <ApplicantDossierCard
                    key={applicant.id}
                    applicant={applicant}
                    meeting={meetingByApplicant.get(Number(applicant.id))}
                    selected={selectedIds.includes(applicant.id)}
                    onToggleSelect={toggleSelect}
                    onStatusChange={handleSingleStatusChange}
                    onOpenVideo={(app, mt) => setDrawerTarget({ applicant: app, meeting: mt })}
                    catalogMaps={catalogMaps}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "videos" && (
          <VideosLibraryTab
            meetings={meetings}
            applicants={applicants}
            evaluations={evaluations}
            onRefresh={loadAll}
          />
        )}

        {tab === "questions" && (
          <QuestionBankManager categories={categories} onRefresh={loadAll} />
        )}

        {tab === "companies" && (
          <CompaniesManager companies={companies} onRefresh={loadAll} />
        )}
        </div>
      </div>

      {/* Floating Bulk Status Dock */}
      {selectedIds.length > 0 && (
        <div className="bulk-dock">
          <span className="mono" style={{ color: "#ffd24a", fontWeight: 700 }}>
            {selectedIds.length} SELECTED →
          </span>
          {STATUS_META.filter((s) => ["accepted", "waiting1", "waiting2", "rejected", "slot_booked"].includes(s.key)).map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => handleBulkStatusChange(s.key)}
              className="admin-tab"
              style={{ padding: "0.35rem 0.7rem", fontSize: "0.78rem" }}
            >
              {s.label}
            </button>
          ))}
          <button type="button" onClick={() => setSelectedIds([])} className="admin-tab" style={{ padding: "0.35rem 0.7rem", fontSize: "0.78rem" }}>
            Clear
          </button>
        </div>
      )}

      {/* Video Review & Evaluation Drawer */}
      {drawerTarget && (
        <VideoEvaluationDrawer
          applicant={drawerTarget.applicant}
          meeting={drawerTarget.meeting}
          existingEval={evalByApplicant.get(Number(drawerTarget.applicant.id))}
          onClose={() => setDrawerTarget(null)}
          onSaved={loadAll}
        />
      )}
    </section>
  );
}
