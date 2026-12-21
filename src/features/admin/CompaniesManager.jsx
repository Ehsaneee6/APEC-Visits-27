import { useMemo, useState } from "react";
import { apiRequest } from "@/lib/apiClient";
import facultiesJson from "@/data/faculties.json";
import majorsJson from "@/data/majors.json";
import yearsJson from "@/data/years.json";

const inputStyle = {
  width: "100%",
  height: "38px",
  padding: "0 0.7rem",
  background: "#0a070c",
  color: "#fff",
  border: "1px solid #2b2633",
  borderRadius: "4px",
  fontSize: "0.9rem",
};

const labelStyle = {
  display: "block",
  fontSize: "0.72rem",
  color: "#a1a1aa",
  marginBottom: "0.28rem",
  fontFamily: "Share Tech Mono, monospace",
  textTransform: "uppercase",
  letterSpacing: "0.06em",
};

const SHORT_MAJOR_NAMES = {
  1000: "Civil",
  1001: "Arch",
  1002: "Mech Power",
  1003: "Production",
  1004: "Automotive",
  1005: "Elec Power",
  1006: "Comm",
  1007: "Computer",
  1008: "Mechatronics",
  1009: "Biomedical",
  1010: "Petroleum",
  1011: "Chemical",
  1012: "Nuclear",
  1013: "Aerospace",
  1014: "Marine",
  1015: "Urban Plan",
  1016: "Energy",
  1017: "Construction",
};

function getInitials(name) {
  return String(name || "CO")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function pairKey(yearId, majorId) {
  return `${yearId}:${majorId}`;
}

export default function CompaniesManager({ companies = [], onRefresh }) {
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", logo_url: "" });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", logo_url: "" });

  // Visits / Majors Matrix Editor state
  const [matrixCompany, setMatrixCompany] = useState(null);
  const [matrixFacultyId, setMatrixFacultyId] = useState(10); // Engineering default
  const [matrixVisitName, setMatrixVisitName] = useState("");
  const [matrixDescription, setMatrixDescription] = useState("");
  const [matrixSelected, setMatrixSelected] = useState(() => new Set());
  const [matrixVisitsRaw, setMatrixVisitsRaw] = useState([]);
  const [matrixLoading, setMatrixLoading] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const availableYears = useMemo(
    () => (Array.isArray(yearsJson) ? yearsJson.filter((y) => Number(y.id) !== 9) : []),
    [],
  );

  const facultyMajors = useMemo(() => {
    const list = (Array.isArray(majorsJson) ? majorsJson : []).filter(
      (m) => Number(m.faculty_id) === Number(matrixFacultyId) && Number(m.id) !== 999,
    );
    return list.sort((a, b) => Number(a.id) - Number(b.id));
  }, [matrixFacultyId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...companies]
      .sort((a, b) => Number(a.id) - Number(b.id))
      .filter((c) => {
        if (!q) return true;
        return (
          String(c.name || "").toLowerCase().includes(q) ||
          String(c.id || "").includes(q)
        );
      });
  }, [companies, search]);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 4000);
  };

  const applyFacultyVisits = (visitsList, facultyId, company) => {
    const matching = visitsList.filter((v) => Number(v.target_faculty_id) === Number(facultyId));
    const nextSet = new Set();
    matching.forEach((v) => nextSet.add(pairKey(v.target_year_id, v.target_major_id)));
    setMatrixSelected(nextSet);
    setMatrixVisitName(matching[0]?.visit_name || company?.name || "");
    setMatrixDescription(matching[0]?.description || `Field visit to ${company?.name || "company"}.`);
  };

  const openMatrixEditor = async (company) => {
    setError("");
    setEditingId(null);
    setMatrixCompany(company);
    setMatrixLoading(true);
    try {
      const res = await apiRequest(`/api/companies/${company.id}/visits`);
      const list = Array.isArray(res?.data) ? res.data : [];
      setMatrixVisitsRaw(list);
      const firstFac = list.length > 0 ? Number(list[0].target_faculty_id) : 10;
      setMatrixFacultyId(firstFac);
      applyFacultyVisits(list, firstFac, company);
    } catch (err) {
      setError(err.message || "Could not load company visits. Make sure the updated backend CompanyController is uploaded.");
      setMatrixVisitsRaw([]);
      setMatrixSelected(new Set());
      setMatrixVisitName(company.name || "");
      setMatrixDescription(`Field visit to ${company.name || "company"}.`);
    } finally {
      setMatrixLoading(false);
    }
  };

  const handleFacultyChange = (nextFacId) => {
    const id = Number(nextFacId);
    setMatrixFacultyId(id);
    applyFacultyVisits(matrixVisitsRaw, id, matrixCompany);
  };

  const toggleCell = (yearId, majorId) => {
    const key = pairKey(yearId, majorId);
    setMatrixSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleYearRow = (yearId) => {
    const allChecked = facultyMajors.every((m) => matrixSelected.has(pairKey(yearId, m.id)));
    setMatrixSelected((prev) => {
      const next = new Set(prev);
      facultyMajors.forEach((m) => {
        const key = pairKey(yearId, m.id);
        if (allChecked) next.delete(key);
        else next.add(key);
      });
      return next;
    });
  };

  const toggleMajorCol = (majorId) => {
    const allChecked = availableYears.every((y) => matrixSelected.has(pairKey(y.id, majorId)));
    setMatrixSelected((prev) => {
      const next = new Set(prev);
      availableYears.forEach((y) => {
        const key = pairKey(y.id, majorId);
        if (allChecked) next.delete(key);
        else next.add(key);
      });
      return next;
    });
  };

  const handleSaveMatrix = async () => {
    if (!matrixCompany) return;
    setError("");
    setSaving(true);
    try {
      const assignments = [...matrixSelected].map((key) => {
        const [y, m] = key.split(":");
        return { target_year_id: Number(y), target_major_id: Number(m) };
      });
      const res = await apiRequest(`/api/companies/${matrixCompany.id}/visits`, {
        method: "PUT",
        body: {
          faculty_id: Number(matrixFacultyId),
          visit_name: matrixVisitName.trim() || matrixCompany.name,
          description: matrixDescription.trim() || `Field visit to ${matrixCompany.name}.`,
          assignments,
        },
      });
      setMatrixVisitsRaw(Array.isArray(res?.data) ? res.data : []);
      showNotice(res?.message || `Updated visits & majors for "${matrixCompany.name}".`);
      await onRefresh?.();
    } catch (err) {
      setError(err.message || "Could not save company visits.");
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    const name = form.name.trim();
    const logoUrl = form.logo_url.trim();
    if (!name) {
      setError("Company name is required.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest("/api/companies", {
        method: "POST",
        body: {
          name,
          logo_url: logoUrl || null,
        },
      });
      setForm({ name: "", logo_url: "" });
      showNotice(`Added "${name}".`);
      await onRefresh?.();
    } catch (err) {
      setError(err.message || "Could not add company.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (company) => {
    setError("");
    setEditingId(company.id);
    setEditForm({
      name: company.name || "",
      logo_url: company.logo_url || "",
    });
  };

  const handleUpdate = async (e, id) => {
    e.preventDefault();
    setError("");
    const name = editForm.name.trim();
    const logoUrl = editForm.logo_url.trim();
    if (!name) {
      setError("Company name is required.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest(`/api/companies/${id}`, {
        method: "PUT",
        body: {
          name,
          logo_url: logoUrl || null,
        },
      });
      setEditingId(null);
      if (matrixCompany?.id === id) {
        setMatrixCompany((prev) => (prev ? { ...prev, name, logo_url: logoUrl } : prev));
      }
      showNotice(`Updated "${name}".`);
      await onRefresh?.();
    } catch (err) {
      setError(err.message || "Could not update company.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (company) => {
    setError("");
    if (!window.confirm(`Delete company "${company.name}"? This cannot be undone.`)) {
      return;
    }

    setSaving(true);
    try {
      await apiRequest(`/api/companies/${company.id}`, {
        method: "DELETE",
      });
      if (matrixCompany?.id === company.id) setMatrixCompany(null);
      showNotice(`Deleted "${company.name}".`);
      await onRefresh?.();
    } catch (err) {
      setError(err.message || "Could not delete company (it may still have visits linked to it).");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
      {/* Add New Company Card */}
      <form
        onSubmit={handleCreate}
        style={{
          padding: "1.15rem",
          borderRadius: "6px",
          border: "1px solid #26222b",
          borderTop: "2px solid #d71f2f",
          background: "#0e0c12",
          display: "flex",
          flexDirection: "column",
          gap: "0.8rem",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
          <h3 className="mono" style={{ fontSize: "0.88rem", color: "#ffd24a", letterSpacing: "0.08em", margin: 0 }}>
            + ADD NEW COMPANY
          </h3>
          <span className="meta-tag">{companies.length} TOTAL</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem", alignItems: "end" }}>
          <div>
            <label style={labelStyle}>Company Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Hitachi Energy"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Logo URL (Optional)</label>
            <input
              type="url"
              value={form.logo_url}
              onChange={(e) => setForm((f) => ({ ...f, logo_url: e.target.value }))}
              placeholder="https://example.com/logo.png"
              style={inputStyle}
            />
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="submit"
              disabled={saving}
              className="admin-tab is-active"
              style={{ height: "38px", padding: "0 1.25rem", width: "100%" }}
            >
              {saving ? "Saving..." : "+ Add Company"}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div style={{ padding: "0.8rem 1rem", borderRadius: "6px", border: "1px solid #ef4444", background: "#231014", color: "#fca5a5" }}>
          {error}
        </div>
      )}

      {notice && (
        <div style={{ padding: "0.75rem 1rem", borderRadius: "6px", border: "1px solid #16a34a", background: "#0d2215", color: "#86efac" }}>
          {notice}
        </div>
      )}

      {/* Majors & Years Matrix Editor Panel */}
      {matrixCompany && (
        <div
          style={{
            padding: "1.2rem",
            borderRadius: "6px",
            border: "1px solid #eab308",
            background: "#12100d",
            display: "flex",
            flexDirection: "column",
            gap: "0.95rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.65rem" }}>
            <div>
              <span className="mono" style={{ fontSize: "0.72rem", color: "#facc15", letterSpacing: "0.14em" }}>
                MANAGE VISITS, MAJORS &amp; YEARS
              </span>
              <h3 style={{ margin: "0.15rem 0 0", fontSize: "1.3rem", fontStyle: "normal", color: "#fff" }}>
                {matrixCompany.name}
                <span className="mono" style={{ marginLeft: "0.65rem", fontSize: "0.8rem", color: "#34d399" }}>
                  {matrixSelected.size} selected
                </span>
              </h3>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <button
                type="button"
                disabled={saving || matrixLoading}
                onClick={handleSaveMatrix}
                className="admin-tab is-active"
                style={{ padding: "0.45rem 1rem", borderColor: "#22c55e", color: "#86efac", background: "#0d2215" }}
              >
                {saving ? "Saving..." : "Save Majors & Visits"}
              </button>
              <button
                type="button"
                onClick={() => setMatrixCompany(null)}
                className="admin-tab"
                style={{ padding: "0.45rem 0.9rem" }}
              >
                Close
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.7rem" }}>
            <div>
              <label style={labelStyle}>Target Faculty</label>
              <select
                value={matrixFacultyId}
                onChange={(e) => handleFacultyChange(e.target.value)}
                style={inputStyle}
              >
                {(Array.isArray(facultiesJson) ? facultiesJson : []).map((fac) => (
                  <option key={fac.id} value={fac.id}>
                    {fac.name} (#{fac.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Visit Name</label>
              <input
                type="text"
                value={matrixVisitName}
                onChange={(e) => setMatrixVisitName(e.target.value)}
                placeholder={matrixCompany.name}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Visit Description</label>
              <input
                type="text"
                value={matrixDescription}
                onChange={(e) => setMatrixDescription(e.target.value)}
                placeholder={`Field visit to ${matrixCompany.name}`}
                style={inputStyle}
              />
            </div>
          </div>

          {matrixLoading ? (
            <p className="mono" style={{ color: "#a1a1aa" }}>Loading visits matrix...</p>
          ) : facultyMajors.length === 0 ? (
            <p className="mono" style={{ color: "#a1a1aa" }}>No majors found for this faculty.</p>
          ) : (
            <div style={{ overflowX: "auto", border: "1px solid #26222b", borderRadius: "6px", background: "#09080c" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "780px" }}>
                <thead>
                  <tr style={{ background: "#141118" }}>
                    <th
                      className="mono"
                      style={{
                        padding: "0.6rem 0.7rem",
                        textAlign: "left",
                        fontSize: "0.72rem",
                        color: "#facc15",
                        borderBottom: "1px solid #26222b",
                        position: "sticky",
                        left: 0,
                        background: "#141118",
                        zIndex: 1,
                      }}
                    >
                      YEAR \ MAJOR
                    </th>
                    {facultyMajors.map((major) => (
                      <th
                        key={major.id}
                        style={{
                          padding: "0.5rem 0.35rem",
                          borderBottom: "1px solid #26222b",
                          textAlign: "center",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleMajorCol(major.id)}
                          title={`Toggle all years for ${major.name}`}
                          className="mono"
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#d4d4d8",
                            fontSize: "0.68rem",
                            cursor: "pointer",
                            lineHeight: 1.2,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {SHORT_MAJOR_NAMES[major.id] || major.name.slice(0, 12)}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {availableYears.map((yr) => {
                    const rowCount = facultyMajors.filter((m) => matrixSelected.has(pairKey(yr.id, m.id))).length;
                    return (
                      <tr key={yr.id} style={{ borderBottom: "1px solid #1b1822" }}>
                        <td
                          style={{
                            padding: "0.55rem 0.7rem",
                            position: "sticky",
                            left: 0,
                            background: "#0e0c12",
                            zIndex: 1,
                            whiteSpace: "nowrap",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => toggleYearRow(yr.id)}
                            title={`Toggle all majors for ${yr.name}`}
                            className="mono"
                            style={{
                              background: "transparent",
                              border: "none",
                              color: rowCount > 0 ? "#fff" : "#a1a1aa",
                              fontSize: "0.78rem",
                              cursor: "pointer",
                              fontWeight: 700,
                              padding: 0,
                            }}
                          >
                            {yr.name}{" "}
                            <span style={{ color: rowCount > 0 ? "#34d399" : "#71717a", fontWeight: 400 }}>
                              ({rowCount})
                            </span>
                          </button>
                        </td>
                        {facultyMajors.map((major) => {
                          const checked = matrixSelected.has(pairKey(yr.id, major.id));
                          return (
                            <td key={major.id} style={{ textAlign: "center", padding: "0.35rem" }}>
                              <button
                                type="button"
                                onClick={() => toggleCell(yr.id, major.id)}
                                aria-label={`${yr.name} - ${major.name}`}
                                aria-pressed={checked}
                                style={{
                                  width: "28px",
                                  height: "28px",
                                  borderRadius: "4px",
                                  border: checked ? "1px solid #22c55e" : "1px solid #2b2633",
                                  background: checked ? "#143522" : "#0b090e",
                                  color: checked ? "#86efac" : "#3f3a47",
                                  fontWeight: 800,
                                  fontSize: "0.85rem",
                                  cursor: "pointer",
                                  display: "inline-grid",
                                  placeItems: "center",
                                  transition: "all 0.14s ease",
                                }}
                              >
                                {checked ? "✓" : ""}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <p className="mono" style={{ fontSize: "0.72rem", color: "#a1a1aa", margin: 0 }}>
            Tip: Click any <strong>Year</strong> name to toggle an entire row, or any <strong>Major</strong> name to toggle an entire column. Existing applicant preference links are protected automatically.
          </p>
        </div>
      )}

      {/* Search & Refresh */}
      <div className="filter-bar">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search companies by name or ID..."
          style={{ flex: "1 1 260px", height: "40px", padding: "0 0.85rem", background: "#070306", color: "#fff", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "4px" }}
        />
        <button type="button" onClick={() => onRefresh?.()} className="admin-tab" style={{ height: "40px" }}>
          ↻ Refresh
        </button>
      </div>

      {/* Companies Grid */}
      {filtered.length === 0 ? (
        <p className="mono" style={{ color: "#a1a1aa" }}>No companies found.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
            gap: "0.85rem",
          }}
        >
          {filtered.map((company) => {
            const isEditing = editingId === company.id;

            if (isEditing) {
              return (
                <form
                  key={company.id}
                  onSubmit={(e) => handleUpdate(e, company.id)}
                  style={{
                    padding: "1rem",
                    borderRadius: "6px",
                    border: "1px solid #eab308",
                    background: "#14110b",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.65rem",
                  }}
                >
                  <div className="mono" style={{ fontSize: "0.75rem", color: "#facc15" }}>
                    EDITING COMPANY #{company.id}
                  </div>
                  <div>
                    <label style={labelStyle}>Company Name *</label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Logo URL (Optional)</label>
                    <input
                      type="url"
                      value={editForm.logo_url}
                      onChange={(e) => setEditForm((f) => ({ ...f, logo_url: e.target.value }))}
                      placeholder="https://example.com/logo.png"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                    <button type="submit" disabled={saving} className="admin-tab is-active" style={{ padding: "0.35rem 0.85rem", fontSize: "0.8rem" }}>
                      Save
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="admin-tab" style={{ padding: "0.35rem 0.85rem", fontSize: "0.8rem" }}>
                      Cancel
                    </button>
                  </div>
                </form>
              );
            }

            const isMatrixOpen = matrixCompany?.id === company.id;

            return (
              <div
                key={company.id}
                style={{
                  padding: "1rem",
                  borderRadius: "6px",
                  border: isMatrixOpen ? "1px solid #eab308" : "1px solid #26222b",
                  background: isMatrixOpen ? "#13110d" : "#0e0c12",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "0.85rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", minWidth: 0 }}>
                  {company.logo_url ? (
                    <img
                      src={company.logo_url}
                      alt={company.name}
                      style={{
                        width: "46px",
                        height: "46px",
                        borderRadius: "6px",
                        objectFit: "contain",
                        background: "#18141f",
                        border: "1px solid #2b2633",
                        padding: "4px",
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <div
                      className="mono"
                      style={{
                        width: "46px",
                        height: "46px",
                        borderRadius: "6px",
                        background: "#18141f",
                        border: "1px solid #2b2633",
                        display: "grid",
                        placeItems: "center",
                        color: "#facc15",
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        flexShrink: 0,
                      }}
                    >
                      {getInitials(company.name)}
                    </div>
                  )}

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="mono" style={{ fontSize: "0.7rem", color: "#71717a", display: "flex", gap: "0.5rem", alignItems: "center" }}>
                      <span>ID #{company.id}</span>
                      {typeof company.visits_count === "number" && (
                        <span style={{ color: company.visits_count > 0 ? "#34d399" : "#facc15" }}>
                          · {company.visits_count} visits
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: "1.12rem",
                        fontWeight: 700,
                        color: "#fff",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {company.name}
                    </div>
                    <div className="mono" style={{ fontSize: "0.7rem", color: company.logo_url ? "#34d399" : "#71717a" }}>
                      {company.logo_url ? "Logo set" : "No logo URL"}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #1e1a24", paddingTop: "0.65rem" }}>
                  <button
                    type="button"
                    onClick={() => openMatrixEditor(company)}
                    className={`admin-tab ${isMatrixOpen ? "is-active" : ""}`}
                    style={{ padding: "0.3rem 0.7rem", fontSize: "0.76rem", borderColor: isMatrixOpen ? "#eab308" : undefined, color: isMatrixOpen ? "#facc15" : undefined }}
                  >
                    Majors &amp; Years
                  </button>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button
                      type="button"
                      onClick={() => startEdit(company)}
                      className="admin-tab"
                      style={{ padding: "0.3rem 0.7rem", fontSize: "0.76rem" }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleDelete(company)}
                      className="admin-tab"
                      style={{ padding: "0.3rem 0.7rem", fontSize: "0.76rem", borderColor: "rgba(239,68,68,0.45)", color: "#ff7a8a" }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
