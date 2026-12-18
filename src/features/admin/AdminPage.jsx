import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminPage.css";
import { apiRequest } from "@/lib/apiClient";
import { subscribeChannel } from "@/lib/interviewSocket";
import { isTestModeEnabled, resetTestDatabase, setTestModeEnabled } from "@/lib/testModeStore";
import universitiesJson from "@/data/universities.json";
import facultiesJson from "@/data/faculties.json";
import majorsJson from "@/data/majors.json";
import yearsJson from "@/data/years.json";
import TopMemberTodayCard from "./TopMemberTodayCard";
import StatusKpiStrip, { STATUS_META } from "./StatusKpiStrip";
import ApplicantDossierCard from "./ApplicantDossierCard";
import VideoEvaluationDrawer from "./VideoEvaluationDrawer";
import QuestionBankManager from "./QuestionBankManager";

function buildLookup(arr) {
  const map = new Map();
  (Array.isArray(arr) ? arr : []).forEach((item) => {
    if (item?.id != null) map.set(Number(item.id), item.name);
  });
  return map;
}

export default function AdminPage() {
  const [testMode, setTestMode] = useState(() => isTestModeEnabled());
  const [tab, setTab] = useState("applicants"); // applicants | questions
  const [summary, setSummary] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [visitsList, setVisitsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [programFilter, setProgramFilter] = useState("");
  const [memberFilter, setMemberFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [drawerTarget, setDrawerTarget] = useState(null);

  const catalogMaps = useMemo(
    () => {
      const visitsMap = new Map();
      (Array.isArray(visitsList) ? visitsList : []).forEach((v) => {
        if (v?.id != null) {
          visitsMap.set(Number(v.id), v.company_name || v.visit_name || `Visit #${v.id}`);
        }
      });

      return {
        universities: buildLookup(universitiesJson),
        faculties: buildLookup(facultiesJson),
        majors: buildLookup(majorsJson),
        years: buildLookup(yearsJson),
        visits: visitsMap,
      };
    },
    [visitsList],
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [sumRes, lbRes, appRes, mtRes, evalRes, catRes, visitsRes] = await Promise.all([
        apiRequest("/api/applicants/status/summary"),
        apiRequest("/api/applicants/referrals/leaderboard"),
        apiRequest("/api/applicants", {
          query: {
            status: statusFilter,
            program: programFilter,
            referred_by: memberFilter,
            search: searchTerm,
          },
        }),
        apiRequest("/api/interviews"),
        apiRequest("/api/evaluations"),
        apiRequest("/api/question-categories", { query: { include_questions: 1 } }),
        apiRequest("/api/visits").catch(() => ({ data: [] })),
      ]);

      setSummary(sumRes);
      setLeaderboard(lbRes);
      setApplicants(appRes?.data?.data || appRes?.data || []);
      setMeetings(mtRes?.data?.data || []);
      setEvaluations(evalRes?.data?.data || []);
      setCategories(catRes?.data || []);
      setVisitsList(visitsRes?.data || []);
    } catch (err) {
      setError(err.message || "Could not load dashboard data. Try enabling No-DB Test Mode.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, programFilter, memberFilter, searchTerm]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const unsub = subscribeChannel("private-admin.interviews", {
      onEvent: () => loadAll(),
    });

    // Pure HTTP REST live auto-refresh every 15s when not in Test Mode
    const poll = !testMode
      ? setInterval(() => {
          loadAll();
        }, 15000)
      : null;

    return () => {
      unsub();
      if (poll) clearInterval(poll);
    };
  }, [loadAll, testMode]);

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

  const toggleTestMode = () => {
    const next = !testMode;
    setTestModeEnabled(next);
    setTestMode(next);
    setSelectedIds([]);
  };

  const handleResetDemo = () => {
    resetTestDatabase();
    setSelectedIds([]);
    loadAll();
  };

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
            <button
              type="button"
              onClick={toggleTestMode}
              className={`admin-tab ${testMode ? "is-active" : ""}`}
              style={testMode ? { borderColor: "#ffd24a", color: "#ffd24a" } : {}}
            >
              {testMode ? "🧪 No-DB Test Mode: ON" : "🌐 Live API Mode"}
            </button>
            {testMode && (
              <button type="button" onClick={handleResetDemo} className="admin-tab">
                ↻ Reset Demo Data
              </button>
            )}
            <Link to="/interview" className="admin-tab is-active">
              🎥 Launch Student Interview
            </Link>
          </div>
        </div>

        {/* Workspace Tabs */}
        <div className="admin-tabs">
          <button type="button" className={`admin-tab ${tab === "applicants" ? "is-active" : ""}`} onClick={() => setTab("applicants")}>
            Applicants &amp; Status Cards
          </button>
          <button type="button" className={`admin-tab ${tab === "questions" ? "is-active" : ""}`} onClick={() => setTab("questions")}>
            Question Bank &amp; Priorities
          </button>
        </div>

        {error && (
          <div style={{ padding: "0.9rem 1rem", borderRadius: "6px", border: "1px solid #ef4444", background: "rgba(239,68,68,0.14)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <span>{error}</span>
            {!testMode && (
              <button type="button" onClick={toggleTestMode} className="admin-tab is-active">
                Switch to No-DB Test Mode
              </button>
            )}
          </div>
        )}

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

            {/* Search & Program Filter Bar */}
            <div className="filter-bar">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name, email, phone, or National ID..."
                style={{ flex: "1 1 260px", height: "40px", padding: "0 0.85rem", background: "#070306", color: "#fff", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "4px" }}
              />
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
            ) : applicants.length === 0 ? (
              <p className="mono" style={{ color: "rgba(255,255,255,0.6)" }}>No applicants match the current filters.</p>
            ) : (
              <div className="dossier-grid">
                {applicants.map((applicant) => (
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

        {tab === "questions" && (
          <QuestionBankManager categories={categories} onRefresh={loadAll} />
        )}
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
