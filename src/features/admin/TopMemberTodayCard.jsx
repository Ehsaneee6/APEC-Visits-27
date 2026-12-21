import { useState } from "react";
import { Link } from "react-router-dom";
import { getCrewMemberName } from "@/data/crewCodes";

export default function TopMemberTodayCard({ leaderboard, activeMemberFilter, onSelectMember }) {
  const [showAll, setShowAll] = useState(false);

  const topToday = leaderboard?.top_today;
  const runnersUp = (leaderboard?.today_leaderboard || []).slice(1, 4);
  const allTime = leaderboard?.all_time_leaderboard || [];

  return (
    <div className="spotlight-card">
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.75rem" }}>
        <div>
          <span className="mono" style={{ color: "#ffd24a", fontSize: "0.78rem", letterSpacing: "0.18em" }}>
            🏆 TOP MEMBER CODE TODAY ({leaderboard?.date || "TODAY"})
          </span>
          {topToday ? (
            <div style={{ display: "flex", alignItems: "baseline", gap: "0.85rem", marginTop: "0.4rem", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => onSelectMember(activeMemberFilter === topToday.member_code ? "" : topToday.member_code)}
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  color: "#ffd24a",
                  fontFamily: "Exo 2, sans-serif",
                  fontSize: "clamp(1.75rem, 3vw, 2.4rem)",
                  fontWeight: 800,
                }}
                title="Click to filter students referred by this member"
              >
                {topToday.member_code}
                {getCrewMemberName(topToday.member_code) ? ` — ${getCrewMemberName(topToday.member_code)}` : ""}
              </button>
              <span className="mono" style={{ padding: "0.2rem 0.6rem", borderRadius: "999px", background: "rgba(255,210,74,0.16)", color: "#ffd24a", fontSize: "0.85rem" }}>
                TEAM {topToday.team}
              </span>
              <span className="mono" style={{ color: "#34d399", fontSize: "1.05rem", fontWeight: 700 }}>
                {topToday.count} {topToday.count === 1 ? "form" : "forms"} today
              </span>
            </div>
          ) : (
            <p style={{ color: "rgba(255,255,255,0.65)", marginTop: "0.5rem" }}>
              No member referral codes submitted today yet.
            </p>
          )}
        </div>

        {activeMemberFilter && (
          <div>
            <button
              type="button"
              className="member-pill"
              onClick={() => onSelectMember("")}
              style={{ borderColor: "#ff476a", background: "rgba(215,31,47,0.18)" }}
            >
              Filtering by: <strong>{activeMemberFilter}</strong> ✕ Clear
            </button>
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.65rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="mono" style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.65)" }}>
            TODAY&apos;S RUNNERS-UP
          </span>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            <Link
              to="/ranking"
              className="member-pill"
              style={{ padding: "0.25rem 0.6rem", fontSize: "0.78rem", textDecoration: "none" }}
            >
              Open Ranking Page →
            </Link>
            <button
              type="button"
              className="member-pill"
              style={{ padding: "0.25rem 0.6rem", fontSize: "0.78rem" }}
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll ? "Hide Full Board" : "Full Leaderboard"}
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {runnersUp.length > 0 ? (
              runnersUp.map((m) => {
                const fullName = getCrewMemberName(m.member_code);
                return (
                  <button
                    key={m.member_code}
                    type="button"
                    className="member-pill"
                    onClick={() => onSelectMember(activeMemberFilter === m.member_code ? "" : m.member_code)}
                    title={fullName || m.member_code}
                  >
                    <span className="mono" style={{ color: "#ffd24a" }}>#{m.rank}</span>
                    <strong>{m.member_code}</strong>
                    {fullName && <span style={{ color: "#d4d4d8", fontSize: "0.85rem" }}>— {fullName}</span>}
                    <span className="mono" style={{ color: "#34d399" }}>({m.count})</span>
                  </button>
                );
              })
          ) : (
            <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.9rem" }}>—</span>
          )}
        </div>

        {showAll && (
          <div style={{ marginTop: "0.4rem", paddingTop: "0.65rem", borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            <span className="mono" style={{ width: "100%", fontSize: "0.75rem", color: "rgba(255,255,255,0.6)" }}>
              ALL-TIME TOP CODES:
            </span>
            {allTime.map((m) => {
              const fullName = getCrewMemberName(m.member_code);
              return (
                <button
                  key={m.member_code}
                  type="button"
                  className="member-pill"
                  style={{ padding: "0.2rem 0.55rem", fontSize: "0.8rem" }}
                  onClick={() => onSelectMember(activeMemberFilter === m.member_code ? "" : m.member_code)}
                >
                  #{m.rank} {m.member_code}{fullName ? ` — ${fullName}` : ""} ({m.count})
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
