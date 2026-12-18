export const STATUS_META = [
  { key: "registered", label: "Registered" },
  { key: "slot_booked", label: "Slot Booked" },
  { key: "interview_in_progress", label: "Live Interview" },
  { key: "interviewed", label: "Interviewed" },
  { key: "accepted", label: "Accepted" },
  { key: "waiting1", label: "Waiting 1" },
  { key: "waiting2", label: "Waiting 2" },
  { key: "rejected", label: "Rejected" },
];

export default function StatusKpiStrip({ summary, activeStatus, onSelectStatus }) {
  const total = summary?.total || 0;
  const byStatus = summary?.by_status || {};

  return (
    <div className="kpi-grid">
      <button
        type="button"
        className={`kpi-card ${activeStatus === "" ? "is-selected" : ""}`}
        style={{ "--st-color": "#ffffff", "--st-bg": "rgba(255,255,255,0.06)" }}
        onClick={() => onSelectStatus("")}
      >
        <span className="mono" style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.75)" }}>
          ALL APPLICANTS
        </span>
        <span className="kpi-count">{String(total).padStart(3, "0")}</span>
        <div className="kpi-bar">
          <div className="kpi-bar-fill" style={{ width: "100%" }} />
        </div>
      </button>

      {STATUS_META.map(({ key, label }) => {
        const count = byStatus[key] || 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <button
            key={key}
            type="button"
            className={`kpi-card st-${key} ${activeStatus === key ? "is-selected" : ""}`}
            onClick={() => onSelectStatus(activeStatus === key ? "" : key)}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <span className="mono" style={{ fontSize: "0.7rem", color: "var(--st-color)", textTransform: "uppercase" }}>
                {key === "interview_in_progress" ? "● " : ""}
                {label}
              </span>
              <span className="mono" style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.6)" }}>
                {pct}%
              </span>
            </div>
            <span className="kpi-count">{String(count).padStart(3, "0")}</span>
            <div className="kpi-bar">
              <div className="kpi-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </button>
        );
      })}
    </div>
  );
}
