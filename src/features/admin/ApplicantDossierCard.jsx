import { STATUS_META } from "./StatusKpiStrip";

export default function ApplicantDossierCard({
  applicant,
  meeting,
  selected,
  onToggleSelect,
  onStatusChange,
  onOpenVideo,
  catalogMaps,
}) {
  const status = applicant.status || "registered";
  const pcts = String(applicant.preference_percentage || "100:0:0").split(":").map(Number);

  const uniName = applicant.other_university || catalogMaps.universities.get(applicant.university_id) || `Uni #${applicant.university_id || "-"}`;
  const facName = applicant.other_faculty || catalogMaps.faculties.get(applicant.faculty_id) || `Faculty #${applicant.faculty_id || "-"}`;
  const majorName = catalogMaps.majors.get(applicant.major_id) || `Major #${applicant.major_id || "-"}`;
  const yearName = catalogMaps.years.get(applicant.year_id) || `Year #${applicant.year_id || "-"}`;

  const rec = meeting?.recordings?.[meeting.recordings.length - 1];
  const warnings = meeting?.proctor_warnings_count || 0;

  return (
    <article className={`dossier-card st-${status} ${status === "rejected" ? "is-rejected" : ""}`}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "0.55rem" }}>
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect(applicant.id)}
            aria-label={`Select ${applicant.name}`}
            style={{ marginTop: "0.3rem", accentColor: "#ff476a", width: "16px", height: "16px", cursor: "pointer" }}
          />
          <div>
            <h3 style={{ fontSize: "1.15rem", fontStyle: "normal", textTransform: "none", lineHeight: 1.2 }}>
              {applicant.name}
            </h3>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
              <span className="mono" style={{ fontSize: "0.72rem", padding: "0.1rem 0.45rem", borderRadius: "3px", background: "rgba(255,255,255,0.08)" }}>
                {String(applicant.program || "").toUpperCase()}
              </span>
              {applicant.referred_by && (
                <span className="mono" style={{ fontSize: "0.72rem", padding: "0.1rem 0.45rem", borderRadius: "3px", background: "rgba(255,210,74,0.14)", color: "#ffd24a" }}>
                  REF: {applicant.referred_by}
                </span>
              )}
            </div>
          </div>
        </div>

        <select
          value={status}
          onChange={(e) => onStatusChange(applicant.id, e.target.value)}
          className={`status-select st-${status}`}
          aria-label={`Change status for ${applicant.name}`}
        >
          {STATUS_META.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Academic & Contact */}
      <div style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.78)", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        <div>{uniName} · {facName}</div>
        <div style={{ color: "rgba(255,255,255,0.62)" }}>{majorName} · {yearName}</div>
        <div className="mono" style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.65)", marginTop: "0.2rem" }}>
          {applicant.email} · {applicant.phone}
        </div>
        <div className="mono" style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.5)" }}>
          NID: {applicant.national_id}
        </div>
      </div>

      {/* Preferences Bar + Chosen Companies */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: "rgba(255,255,255,0.62)", marginBottom: "0.25rem" }}>
          <span className="mono">CHOSEN COMPANIES ({applicant.preference_percentage || "100:0:0"})</span>
          <span className="mono">SLOT #{applicant.slot_id || "—"}</span>
        </div>
        <div className="pref-bar">
          <div style={{ width: `${pcts[0] || 0}%`, background: "#d71f2f" }} />
          <div style={{ width: `${pcts[1] || 0}%`, background: "#ffd24a" }} />
          <div style={{ width: `${pcts[2] || 0}%`, background: "#38bdf8" }} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.45rem" }}>
          {[
            { id: applicant.first_preference, pct: pcts[0], color: "#ff7a8a", rank: "1st" },
            { id: applicant.second_preference, pct: pcts[1], color: "#ffd24a", rank: "2nd" },
            { id: applicant.third_preference, pct: pcts[2], color: "#38bdf8", rank: "3rd" },
          ]
            .filter((p) => p.id)
            .map((p) => (
              <span
                key={p.rank}
                className="mono"
                style={{
                  fontSize: "0.72rem",
                  padding: "0.14rem 0.45rem",
                  borderRadius: "4px",
                  border: `1px solid ${p.color}55`,
                  background: "rgba(255,255,255,0.04)",
                  color: p.color,
                }}
              >
                {p.rank}: {catalogMaps.visits?.get(Number(p.id)) || `Visit #${p.id}`} ({p.pct || 0}%)
              </span>
            ))}
        </div>
      </div>

      {/* Interview & Video Footer */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "0.75rem", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: "0.4rem", alignItems: "center", flexWrap: "wrap" }}>
          <span className="mono" style={{ fontSize: "0.75rem", color: rec?.status === "ready" ? "#34d399" : rec?.status === "failed" ? "#f87171" : "rgba(255,255,255,0.6)" }}>
            {!meeting
              ? "No Interview"
              : rec?.status === "ready"
                ? `🎬 Video Ready (${rec.duration_seconds || 0}s)`
                : rec?.status === "failed"
                  ? "⚠ Conversion Failed"
                  : `⏳ ${rec?.status || meeting.status}`}
          </span>

          {warnings > 0 && (
            <span className="mono" style={{ fontSize: "0.72rem", padding: "0.1rem 0.45rem", borderRadius: "999px", background: "rgba(239,68,68,0.2)", color: "#ff7a8a" }}>
              ⚠ {warnings} Warn
            </span>
          )}
          {meeting?.termination_reason === "fullscreen_timeout_10s" && (
            <span className="mono" style={{ fontSize: "0.72rem", padding: "0.1rem 0.45rem", borderRadius: "999px", background: "rgba(239,68,68,0.3)", color: "#fff" }}>
              Auto-Ended &gt;10s
            </span>
          )}
        </div>

        <button
          type="button"
          className="eval-btn"
          onClick={() => onOpenVideo(applicant, meeting)}
        >
          {meeting ? "Watch & Evaluate" : "Evaluate"}
        </button>
      </div>
    </article>
  );
}
