import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./LeaderboardPage.css";
import { apiRequest } from "@/lib/apiClient";
import { CREW_CODE_MAP, getCrewMemberName } from "@/data/crewCodes";

const TEAMS = ["ALL", "FR", "IT", "HR", "PR", "MM", "PM", "LP"];

export default function LeaderboardPage({ allowAllTime = false }) {
  const [mode, setMode] = useState("today"); // today | all_time (used when allowAllTime is true)
  const effectiveMode = allowAllTime ? mode : "today";
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [showUnranked, setShowUnranked] = useState(true);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const fetchBoard = useCallback(async () => {
    setError("");
    try {
      const res = await apiRequest("/api/applicants/referrals/leaderboard");
      setData(res);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch (err) {
      setError(err.message || "Could not load referral rankings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBoard();
    const timer = setInterval(fetchBoard, 30000);
    return () => clearInterval(timer);
  }, [fetchBoard]);

  const rawList = useMemo(() => {
    const activeRows =
      effectiveMode === "today" ? data?.today_leaderboard || [] : data?.all_time_leaderboard || [];

    const countByCode = new Map();
    activeRows.forEach((row) => {
      countByCode.set(String(row.member_code).trim(), Number(row.count || 0));
    });

    const combined = activeRows.map((row) => ({
      member_code: String(row.member_code).trim(),
      team: row.team || CREW_CODE_MAP[row.member_code]?.team || "CREW",
      name: getCrewMemberName(row.member_code),
      count: Number(row.count || 0),
    }));

    if (showUnranked) {
      Object.entries(CREW_CODE_MAP).forEach(([code, meta]) => {
        if (!countByCode.has(code)) {
          combined.push({
            member_code: code,
            team: meta.team,
            name: meta.name,
            count: 0,
          });
        }
      });
    }

    combined.sort((a, b) => b.count - a.count || a.member_code.localeCompare(b.member_code));

    return combined.map((item, idx) => ({
      ...item,
      rank: item.count > 0 ? idx + 1 : null,
    }));
  }, [data, effectiveMode, showUnranked]);

  const teamStats = useMemo(() => {
    const map = new Map();
    ["FR", "IT", "HR", "PR", "MM", "PM", "LP"].forEach((t) => map.set(t, 0));
    const activeRows =
      effectiveMode === "today" ? data?.today_leaderboard || [] : data?.all_time_leaderboard || [];

    activeRows.forEach((row) => {
      const t = (row.team || CREW_CODE_MAP[row.member_code]?.team || "").toUpperCase();
      if (map.has(t)) map.set(t, map.get(t) + Number(row.count || 0));
    });

    return [...map.entries()]
      .map(([team, total]) => ({ team, total }))
      .sort((a, b) => b.total - a.total);
  }, [data, effectiveMode]);

  const filteredList = useMemo(() => {
    return rawList.filter((item) => {
      if (teamFilter !== "ALL" && item.team !== teamFilter) return false;
      if (search.trim()) {
        const term = search.toLowerCase();
        const hay = `${item.member_code} ${item.name} ${item.team}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [rawList, teamFilter, search]);

  const top3 = useMemo(() => rawList.filter((r) => r.count > 0).slice(0, 3), [rawList]);

  // Olympic-style Top 3 podium for today
  const podiumSlots = useMemo(() => {
    const sorted = rawList.filter((r) => r.count > 0).slice(0, 3);
    return [1, 2, 3].map((rank) => {
      const m = sorted[rank - 1];
      return m ? { ...m, rank } : { rank, empty: true, member_code: "—", team: "", name: "Open spot", count: 0 };
    });
  }, [rawList]);

  // Display order on the Olympic stage: #2 (left), #1 (center), #3 (right)
  const olympicStage = [podiumSlots[1], podiumSlots[0], podiumSlots[2]];

  const leaderCount = top3[0]?.count || 1;
  const totalReferrals = useMemo(
    () => rawList.reduce((acc, r) => acc + r.count, 0),
    [rawList],
  );

  const pushMessage = useMemo(() => {
    if (!top3.length) {
      return "The board is wide open! Share your referral code now and claim #1.";
    }
    if (top3.length === 1) {
      return `${top3[0].member_code} leads with ${top3[0].count}. Who is taking #2?`;
    }
    const gap = top3[0].count - top3[1].count;
    if (gap === 0) {
      return `Dead tie for #1 between ${top3[0].member_code} and ${top3[1].member_code}! One more form breaks the tie.`;
    }
    return `Only ${gap + 1} more ${gap + 1 === 1 ? "form" : "forms"} to pass #1 (${top3[0].member_code}) — keep pushing!`;
  }, [top3]);

  return (
    <section className="lb-page">
      <div className="lb-shell">
        {/* Header */}
        <header className="lb-header">
          <div>
            <span className="mono" style={{ color: "#ff476a", fontSize: "0.78rem", letterSpacing: "0.18em" }}>
              {allowAllTime ? "APEC 27 // HIGHBOARD" : "APEC 27 // LIVE REFERRAL RACE"}
            </span>
            <h1 className="lb-title">{allowAllTime ? "Highboard" : "Crew Referral Leaderboard"}</h1>
            <p style={{ color: "#a1a1aa", marginTop: "0.3rem", fontSize: "1rem" }}>
              {totalReferrals} total {effectiveMode === "today" ? "referrals today" : "referrals overall"}
              {lastUpdated ? ` · Updated ${lastUpdated}` : ""}
            </p>
          </div>

          <div className="lb-controls">
            {allowAllTime ? (
              <>
                <button
                  type="button"
                  className={`lb-btn ${effectiveMode === "today" ? "is-active" : ""}`}
                  onClick={() => setMode("today")}
                >
                  Today ({data?.date || "Live"})
                </button>
                <button
                  type="button"
                  className={`lb-btn ${effectiveMode === "all_time" ? "is-active" : ""}`}
                  onClick={() => setMode("all_time")}
                >
                  All-Time
                </button>
              </>
            ) : (
              <span className="lb-btn is-active" style={{ cursor: "default" }}>
                Today ({data?.date || "Live"})
              </span>
            )}
            <button type="button" className="lb-btn" onClick={fetchBoard}>
              ↻ Refresh
            </button>
          </div>
        </header>

        {/* Motivational Push Banner */}
        <div className="lb-push-banner">
          <div style={{ fontSize: "1.02rem", fontWeight: 600, color: "#fef3c7" }}>
            {pushMessage}
          </div>
          <Link to="/apply" className="lb-btn is-active" style={{ borderColor: "#eab308", background: "#231d0c", color: "#facc15" }}>
            Open Registration Form →
          </Link>
        </div>

        {error && (
          <div style={{ padding: "0.85rem 1rem", borderRadius: "6px", border: "1px solid #ef4444", background: "#231014", color: "#fca5a5" }}>
            {error}
          </div>
        )}

        {/* Olympic-Style Top 3 Podium */}
        {!loading && (
          <section className="lb-olympic-section" aria-label={effectiveMode === "today" ? "Today's Top 3 Podium" : "All-Time Top 3 Podium"}>
            <div className="lb-olympic-head">
              <span className="mono" style={{ color: "#facc15", fontSize: "0.75rem", letterSpacing: "0.18em" }}>
                {effectiveMode === "today" ? "TODAY'S PODIUM // TOP 3 OF ALL MEMBERS" : "OVERALL PODIUM // TOP 3 OF ALL MEMBERS"}
              </span>
              <span className="mono" style={{ color: "#71717a", fontSize: "0.72rem" }}>
                {effectiveMode === "today" ? `TODAY · ${data?.date || "LIVE"}` : "ALL-TIME STANDINGS"}
              </span>
            </div>

            <div className="lb-olympic-stage">
              {olympicStage.map((m) => {
                const isFirst = m.rank === 1;
                const isSecond = m.rank === 2;
                const medalColor = isFirst ? "#facc15" : isSecond ? "#e2e8f0" : "#fb923c";
                const medalTitle = isFirst ? "GOLD · 1ST" : isSecond ? "SILVER · 2ND" : "BRONZE · 3RD";

                return (
                  <article key={`podium-${m.rank}`} className={`lb-olympic-slot rank-${m.rank} ${m.empty ? "is-empty" : ""}`}>
                    <div className="lb-olympic-card">
                      <div className="lb-olympic-medal" style={{ borderColor: medalColor, color: medalColor }}>
                        <span>{m.rank}</span>
                      </div>
                      <span className="mono lb-olympic-title" style={{ color: medalColor }}>
                        {isFirst ? "👑 " : ""}{medalTitle}
                      </span>

                      <div className="lb-olympic-code">{m.member_code}</div>
                      <div className="lb-olympic-name">{m.name || "Crew Member"}</div>
                      {m.team && (
                        <span className="mono lb-olympic-team">TEAM {m.team}</span>
                      )}

                      <div className="lb-olympic-score">
                        <span className="lb-olympic-count" style={{ color: medalColor }}>
                          {m.count}
                        </span>
                        <span className="mono" style={{ fontSize: "0.72rem", color: "#a1a1aa" }}>
                          {m.count === 1 ? "REFERRAL" : "REFERRALS"}
                        </span>
                      </div>
                    </div>

                    <div className="lb-olympic-pedestal" style={{ borderTopColor: medalColor }}>
                      <span className="lb-pedestal-num" style={{ color: medalColor }}>
                        {m.rank}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Committee Team Race */}
        <div>
          <span className="mono" style={{ fontSize: "0.74rem", color: "#a1a1aa", letterSpacing: "0.14em" }}>
            COMMITTEE RACE (CLICK TO FILTER)
          </span>
          <div className="lb-teams-grid" style={{ marginTop: "0.5rem" }}>
            {teamStats.map(({ team, total }, idx) => (
              <button
                key={team}
                type="button"
                className={`lb-team-card ${teamFilter === team ? "is-selected" : ""}`}
                onClick={() => setTeamFilter(teamFilter === team ? "ALL" : team)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="mono" style={{ fontSize: "0.75rem", color: idx === 0 && total > 0 ? "#facc15" : "#d4d4d8", fontWeight: 700 }}>
                    {team}
                  </span>
                  <span className="mono" style={{ fontSize: "0.68rem", color: "#71717a" }}>
                    #{idx + 1}
                  </span>
                </div>
                <div className="mono" style={{ fontSize: "1.35rem", fontWeight: 700, color: "#fff", marginTop: "0.2rem" }}>
                  {total}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="lb-filter-bar">
          <input
            type="search"
            className="lb-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your name or code (e.g. FR 4, Hoda)..."
          />
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center" }}>
            {TEAMS.map((t) => (
              <button
                key={t}
                type="button"
                className={`lb-btn ${teamFilter === t ? "is-active" : ""}`}
                style={{ padding: "0.35rem 0.65rem", fontSize: "0.72rem" }}
                onClick={() => setTeamFilter(t)}
              >
                {t}
              </button>
            ))}
            <button
              type="button"
              className={`lb-btn ${showUnranked ? "is-active" : ""}`}
              style={{ padding: "0.35rem 0.65rem", fontSize: "0.72rem" }}
              onClick={() => setShowUnranked((v) => !v)}
            >
              {showUnranked ? "Hide 0s" : "Show 0s"}
            </button>
          </div>
        </div>

        {/* Full Ranked List */}
        {loading ? (
          <p className="mono" style={{ color: "#a1a1aa" }}>Loading live rankings...</p>
        ) : filteredList.length === 0 ? (
          <p className="mono" style={{ color: "#a1a1aa" }}>No members match your filter.</p>
        ) : (
          <div className="lb-list">
            {filteredList.map((member) => {
              const pct = leaderCount > 0 ? Math.round((member.count / leaderCount) * 100) : 0;
              const isLeader = member.rank === 1 && member.count > 0;
              return (
                <div
                  key={member.member_code}
                  className={`lb-row ${isLeader ? "is-top" : ""} ${member.count === 0 ? "is-zero" : ""}`}
                >
                  <div className="lb-row-rank" style={{ color: isLeader ? "#facc15" : undefined }}>
                    {member.rank ? `#${member.rank}` : "—"}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "1.05rem", color: "#fff" }}>{member.member_code}</strong>
                      <span className="mono" style={{ fontSize: "0.7rem", padding: "0.08rem 0.4rem", borderRadius: "3px", background: "#18141d", color: "#a1a1aa" }}>
                        {member.team}
                      </span>
                    </div>
                    {member.name && (
                      <div style={{ fontSize: "0.88rem", color: "#a1a1aa", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {member.name}
                      </div>
                    )}
                  </div>
                  <div className="lb-row-bar-wrap">
                    <div className="lb-row-bar">
                      <div
                        className={`lb-row-bar-fill ${isLeader ? "is-gold" : ""}`}
                        style={{ width: `${member.count > 0 ? Math.max(6, pct) : 0}%` }}
                      />
                    </div>
                  </div>
                  <div className="lb-row-count" style={{ color: isLeader ? "#facc15" : member.count === 0 ? "#71717a" : "#fff" }}>
                    {member.count}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
