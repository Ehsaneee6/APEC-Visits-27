import { useState } from "react";
import { getCrewMemberName } from "@/data/crewCodes";
import { STATUS_META } from "./StatusKpiStrip";

function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ApplicantDossierCard({
  applicant,
  meeting,
  selected,
  onToggleSelect,
  onStatusChange,
  onOpenVideo,
  catalogMaps,
}) {
  const [copiedField, setCopiedField] = useState("");
  const status = applicant.status || "registered";
  const pcts = String(applicant.preference_percentage || "100:0:0").split(":").map(Number);

  const uniName = applicant.other_university || catalogMaps.universities.get(applicant.university_id) || `Uni #${applicant.university_id || "-"}`;
  const facName = applicant.other_faculty || catalogMaps.faculties.get(applicant.faculty_id) || `Faculty #${applicant.faculty_id || "-"}`;
  const majorName = catalogMaps.majors.get(applicant.major_id) || `Major #${applicant.major_id || "-"}`;
  const yearName = catalogMaps.years.get(applicant.year_id) || `Year #${applicant.year_id || "-"}`;

  const rec = meeting?.recordings?.[meeting.recordings.length - 1];
  const warnings = meeting?.proctor_warnings_count || 0;

  const copyValue = (key, val) => {
    if (!val || !navigator.clipboard) return;
    navigator.clipboard.writeText(String(val)).then(() => {
      setCopiedField(key);
      setTimeout(() => setCopiedField(""), 1400);
    }).catch(() => {});
  };

  return (
    <article className={`dossier-card st-${status} ${status === "rejected" ? "is-rejected" : ""}`}>
      {/* Header: Checkbox + Avatar + Name + Status Pill */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.65rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect(applicant.id)}
            aria-label={`Select ${applicant.name}`}
            style={{ accentColor: "#d71f2f", width: "16px", height: "16px", cursor: "pointer", flexShrink: 0 }}
          />
          <div className="dossier-avatar" aria-hidden="true">
            {getInitials(applicant.name)}
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ fontSize: "1.1rem", fontStyle: "normal", textTransform: "none", lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {applicant.name}
            </h3>
            <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
              <span className="meta-tag">
                {String(applicant.program || "").toUpperCase()}
              </span>
              {applicant.referred_by && (
                <span className="meta-tag meta-tag--gold" title={getCrewMemberName(applicant.referred_by) || applicant.referred_by}>
                  REF {applicant.referred_by}
                  {getCrewMemberName(applicant.referred_by) ? ` · ${getCrewMemberName(applicant.referred_by)}` : ""}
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

      {/* Academic Summary */}
      <div className="dossier-meta-box">
        <div className="dossier-meta-row">
          <span className="dossier-meta-label">ACADEMIC</span>
          <span className="dossier-meta-val">{uniName} · {facName}</span>
        </div>
        <div className="dossier-meta-row">
          <span className="dossier-meta-label">TRACK</span>
          <span className="dossier-meta-val">{majorName} · {yearName}</span>
        </div>
        <div className="dossier-copy-row">
          <button type="button" className="copy-chip" onClick={() => copyValue("email", applicant.email)} title="Copy Email">
            {copiedField === "email" ? "✓ Copied" : applicant.email}
          </button>
          <button type="button" className="copy-chip" onClick={() => copyValue("phone", applicant.phone)} title="Copy Phone">
            {copiedField === "phone" ? "✓ Copied" : applicant.phone}
          </button>
          <button type="button" className="copy-chip" onClick={() => copyValue("nid", applicant.national_id)} title="Copy National ID / Passport">
            {copiedField === "nid" ? "✓ Copied" : `ID ${applicant.national_id}`}
          </button>
        </div>
      </div>

      {/* Preferences Bar + Chosen Companies */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.74rem", color: "#a1a1aa", marginBottom: "0.3rem" }}>
          <span className="mono">CHOSEN COMPANIES ({applicant.preference_percentage || "100:0:0"})</span>
          <span className="mono">SLOT #{applicant.slot_id || "—"}</span>
        </div>
        <div className="pref-bar">
          <div style={{ width: `${pcts[0] || 0}%`, background: "#d71f2f" }} />
          <div style={{ width: `${pcts[1] || 0}%`, background: "#eab308" }} />
          <div style={{ width: `${pcts[2] || 0}%`, background: "#71717a" }} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.45rem" }}>
          {[
            { id: applicant.first_preference, pct: pcts[0], dot: "#d71f2f", rank: "1st" },
            { id: applicant.second_preference, pct: pcts[1], dot: "#eab308", rank: "2nd" },
            { id: applicant.third_preference, pct: pcts[2], dot: "#71717a", rank: "3rd" },
          ]
            .filter((p) => p.id)
            .map((p) => (
              <span key={p.rank} className="company-chip mono">
                <span className="company-dot" style={{ background: p.dot }} />
                <span>{p.rank}: {catalogMaps.visits?.get(Number(p.id)) || `Visit #${p.id}`}</span>
                <span style={{ color: "#a1a1aa" }}>({p.pct || 0}%)</span>
              </span>
            ))}
        </div>
      </div>

      {/* Interview & Video Footer */}
      <div className="dossier-footer">
        <div style={{ display: "flex", gap: "0.4rem", alignItems: "center", flexWrap: "wrap" }}>
          <span className="mono" style={{ fontSize: "0.76rem", color: rec?.status === "ready" ? "#6ee7b7" : rec?.status === "failed" ? "#fca5a5" : "#a1a1aa" }}>
            {!meeting
              ? "No Interview"
              : rec?.status === "ready"
                ? `Video Ready (${rec.duration_seconds || 0}s)`
                : rec?.status === "failed"
                  ? "Conversion Failed"
                  : `${rec?.status || meeting.status}`}
          </span>

          {warnings > 0 && (
            <span className="meta-tag meta-tag--warn">
              ⚠ {warnings} Warn
            </span>
          )}
          {meeting?.termination_reason === "fullscreen_timeout_10s" && (
            <span className="meta-tag meta-tag--warn">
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
