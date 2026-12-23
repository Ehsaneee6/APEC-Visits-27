import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { HR_CREW_CODES, getCrewMemberName } from "@/data/crewCodes";
import { apiRequest } from "@/lib/apiClient";
import "./AdminPage.css";

export default function HRWorkloadDashboard() {
  const [workload, setWorkload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const response = await apiRequest("/api/hr/interview-workload");
      if (!response?.data?.today || !response?.data?.all_time) {
        throw new Error("The workload response is incomplete.");
      }
      setWorkload(response.data);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load the HR interview workload.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const intervalId = setInterval(refresh, 30000);
    return () => clearInterval(intervalId);
  }, [refresh]);

  const members = useMemo(
    () => HR_CREW_CODES
      .map((code) => ({
        code,
        name: getCrewMemberName(code),
        today: Number(workload?.today?.[code] || 0),
        allTime: Number(workload?.all_time?.[code] || 0),
      }))
      .sort((a, b) => b.allTime - a.allTime || b.today - a.today || a.code.localeCompare(b.code)),
    [workload],
  );
  const todayTotal = members.reduce((total, member) => total + member.today, 0);
  const allTimeTotal = members.reduce((total, member) => total + member.allTime, 0);

  return (
    <section className="admin-page">
      <div className="admin-shell">
        <header className="admin-topbar">
          <div>
            <span className="mono" style={{ color: "#ffd24a", fontSize: "0.78rem", letterSpacing: "0.2em" }}>
              APEC 27 // HR WORKLOAD
            </span>
            <h1 style={{ fontSize: "clamp(1.5rem, 3vw, 2.1rem)", fontStyle: "normal", margin: "0.25rem 0" }}>
              Interview Contribution Dashboard
            </h1>
            <p className="mono" style={{ color: "#a1a1aa", margin: 0 }}>
              Today resets at midnight Cairo time. All-time totals remain cumulative.
              {workload?.date ? ` Date: ${workload.date}` : ""}
            </p>
          </div>
          <Link to="/admin" className="admin-tab">Open Admin Dashboard</Link>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.8rem" }}>
          {[
            ["TODAY'S COMPLETED INTERVIEWS", todayTotal, "#34d399"],
            ["CUMULATIVE COMPLETED INTERVIEWS", allTimeTotal, "#ffd24a"],
          ].map(([label, count, color]) => (
            <div key={label} style={{ padding: "1.1rem 1.25rem", borderRadius: "6px", border: "1px solid #302a35", background: "#0e0b12" }}>
              <span className="mono" style={{ color: "#a1a1aa", fontSize: "0.78rem" }}>{label}</span>
              <div className="mono" style={{ marginTop: "0.35rem", color, fontSize: "2rem", fontWeight: 700 }}>{count}</div>
            </div>
          ))}
        </div>

        <section style={{ overflowX: "auto", border: "1px solid #302a35", borderRadius: "6px", background: "#0e0b12" }}>
          <table style={{ width: "100%", minWidth: "620px", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ color: "#ffd24a", background: "#151119" }}>
                {["ALL-TIME RANK", "HR CODE", "MEMBER NAME", "TODAY", "ALL TIME"].map((heading) => (
                  <th key={heading} className="mono" style={{ padding: "0.8rem 1rem", fontSize: "0.76rem", letterSpacing: "0.08em" }}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {members.map((member, index) => (
                <tr key={member.code} style={{ borderTop: "1px solid #27222c", color: "#e4e4e7" }}>
                  <td className="mono" style={{ padding: "0.8rem 1rem", color: "#a1a1aa" }}>#{index + 1}</td>
                  <td className="mono" style={{ padding: "0.8rem 1rem", color: "#ffd24a", fontWeight: 700 }}>{member.code}</td>
                  <td style={{ padding: "0.8rem 1rem" }}>{member.name}</td>
                  <td className="mono" style={{ padding: "0.8rem 1rem", color: "#34d399", fontWeight: 700 }}>{member.today}</td>
                  <td className="mono" style={{ padding: "0.8rem 1rem", color: "#ffd24a", fontWeight: 700 }}>{member.allTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <p className="mono" style={{ color: "#a1a1aa", fontSize: "0.8rem", margin: 0 }}>
          Counts include one completed evaluation per applicant and HR member. Interviews saved before interviewer codes were added are not attributed.
        </p>

        {loading && <p className="mono">Loading interview workload…</p>}
        {error && (
          <div role="alert" style={{ padding: "0.8rem 1rem", border: "1px solid #ef4444", borderRadius: "6px", color: "#fca5a5", background: "rgba(239,68,68,0.12)" }}>
            {error}
            <button type="button" className="admin-tab" onClick={refresh} style={{ marginLeft: "0.75rem" }}>Retry</button>
          </div>
        )}
      </div>
    </section>
  );
}
