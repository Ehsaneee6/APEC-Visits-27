import { useState } from "react";
import { apiRequest } from "@/lib/apiClient";

const PRIORITY_BADGES = {
  1: { label: "P1 Critical", color: "#ff476a" },
  2: { label: "P2 High", color: "#ffd24a" },
  3: { label: "P3 Medium", color: "#38bdf8" },
  4: { label: "P4 Low", color: "#9ca3af" },
};

const inputStyle = {
  height: "38px",
  padding: "0 0.65rem",
  background: "#0a070c",
  color: "#fff",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: "4px",
  width: "100%",
};

export default function QuestionBankManager({ categories, onRefresh }) {
  const [catName, setCatName] = useState("");
  const [catOrder, setCatOrder] = useState(1);
  const [catMax, setCatMax] = useState("");

  const [qForm, setQForm] = useState({
    category_id: categories[0]?.id || "",
    question_text: "",
    priority: 1,
    prep_time_seconds: 15,
    answer_time_seconds: 120,
    program: "",
  });

  const [editingCatId, setEditingCatId] = useState(null);
  const [catEditForm, setCatEditForm] = useState({ name: "", display_order: 1, max_questions_per_interview: "" });

  const [editingQId, setEditingQId] = useState(null);
  const [qEditForm, setQEditForm] = useState({
    category_id: "",
    question_text: "",
    priority: 1,
    prep_time_seconds: 15,
    answer_time_seconds: 120,
    program: "",
    is_active: true,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setError("");
    setSaving(true);
    try {
      await apiRequest("/api/question-categories", {
        method: "POST",
        body: {
          name: catName.trim(),
          display_order: Number(catOrder),
          max_questions_per_interview: catMax ? Number(catMax) : null,
        },
      });
      setCatName("");
      setCatMax("");
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEditCategory = (cat) => {
    setEditingCatId(cat.id);
    setCatEditForm({
      name: cat.name,
      display_order: cat.display_order || 1,
      max_questions_per_interview: cat.max_questions_per_interview ?? "",
    });
  };

  const handleSaveCategory = async (e, catId) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await apiRequest(`/api/question-categories/${catId}`, {
        method: "PATCH",
        body: {
          name: catEditForm.name.trim(),
          display_order: Number(catEditForm.display_order),
          max_questions_per_interview: catEditForm.max_questions_per_interview
            ? Number(catEditForm.max_questions_per_interview)
            : null,
        },
      });
      setEditingCatId(null);
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    setError("");
    try {
      await apiRequest(`/api/question-categories/${id}`, { method: "DELETE" });
      onRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    const catId = qForm.category_id || categories[0]?.id;
    if (!catId || !qForm.question_text.trim()) return;
    setError("");
    setSaving(true);
    try {
      await apiRequest("/api/interview-questions", {
        method: "POST",
        body: {
          ...qForm,
          category_id: Number(catId),
          priority: Number(qForm.priority),
          program: qForm.program || null,
        },
      });
      setQForm((f) => ({ ...f, question_text: "" }));
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEditQuestion = (q) => {
    setEditingQId(q.id);
    setQEditForm({
      category_id: q.category_id,
      question_text: q.question_text,
      priority: q.priority,
      prep_time_seconds: q.prep_time_seconds ?? 15,
      answer_time_seconds: q.answer_time_seconds ?? 120,
      program: q.program || "",
      is_active: q.is_active ?? true,
    });
  };

  const handleSaveQuestion = async (e, qId) => {
    e.preventDefault();
    if (!qEditForm.question_text.trim()) return;
    setError("");
    setSaving(true);
    try {
      await apiRequest(`/api/interview-questions/${qId}`, {
        method: "PATCH",
        body: {
          category_id: Number(qEditForm.category_id),
          question_text: qEditForm.question_text.trim(),
          priority: Number(qEditForm.priority),
          prep_time_seconds: Number(qEditForm.prep_time_seconds),
          answer_time_seconds: Number(qEditForm.answer_time_seconds),
          program: qEditForm.program || null,
          is_active: Boolean(qEditForm.is_active),
        },
      });
      setEditingQId(null);
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePriority = async (qId, priority) => {
    await apiRequest(`/api/interview-questions/${qId}`, {
      method: "PATCH",
      body: { priority: Number(priority) },
    });
    onRefresh();
  };

  const handleDeleteQuestion = async (qId) => {
    await apiRequest(`/api/interview-questions/${qId}`, { method: "DELETE" });
    onRefresh();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {error && <p style={{ color: "#ff7a8a", fontWeight: 700 }}>{error}</p>}

      {/* Add Category & Add Question Forms */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
        <form onSubmit={handleAddCategory} className="dossier-card" style={{ "--st-color": "#ffd24a" }}>
          <h3 style={{ fontStyle: "normal", color: "#ffd24a" }}>+ Add Question Category</h3>
          <input
            type="text"
            placeholder="Category name (e.g. Technical Skills)"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            style={inputStyle}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
            <input
              type="number"
              min={1}
              placeholder="Flow order"
              value={catOrder}
              onChange={(e) => setCatOrder(e.target.value)}
              title="Category display order"
              style={inputStyle}
            />
            <input
              type="number"
              min={1}
              placeholder="Max Qs / interview (optional)"
              value={catMax}
              onChange={(e) => setCatMax(e.target.value)}
              title="Max questions per interview"
              style={inputStyle}
            />
          </div>
          <button type="submit" disabled={saving} className="admin-tab is-active">
            Create Category
          </button>
        </form>

        <form onSubmit={handleAddQuestion} className="dossier-card" style={{ "--st-color": "#ff476a" }}>
          <h3 style={{ fontStyle: "normal", color: "#ff476a" }}>+ Add Interview Question</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
            <select
              value={qForm.category_id || categories[0]?.id || ""}
              onChange={(e) => setQForm((f) => ({ ...f, category_id: e.target.value }))}
              style={inputStyle}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select
              value={qForm.program}
              onChange={(e) => setQForm((f) => ({ ...f, program: e.target.value }))}
              style={inputStyle}
            >
              <option value="">All Programs</option>
              <option value="mainstream">Mainstream</option>
              <option value="credit">Credit</option>
              <option value="ahlia">Ahlia</option>
            </select>
          </div>
          <textarea
            rows={2}
            placeholder="Question text (English or العربية)..."
            value={qForm.question_text}
            onChange={(e) => setQForm((f) => ({ ...f, question_text: e.target.value }))}
            style={{ padding: "0.5rem 0.75rem", background: "#0a070c", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "4px" }}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem" }}>
            <select
              value={qForm.priority}
              onChange={(e) => setQForm((f) => ({ ...f, priority: Number(e.target.value) }))}
              style={inputStyle}
            >
              <option value={1}>P1 Critical</option>
              <option value={2}>P2 High</option>
              <option value={3}>P3 Medium</option>
              <option value={4}>P4 Low</option>
            </select>
            <input
              type="number"
              min={0}
              value={qForm.prep_time_seconds}
              onChange={(e) => setQForm((f) => ({ ...f, prep_time_seconds: Number(e.target.value) }))}
              title="Prep seconds"
              placeholder="Prep (s)"
              style={inputStyle}
            />
            <input
              type="number"
              min={15}
              value={qForm.answer_time_seconds}
              onChange={(e) => setQForm((f) => ({ ...f, answer_time_seconds: Number(e.target.value) }))}
              title="Answer seconds"
              placeholder="Answer (s)"
              style={inputStyle}
            />
          </div>
          <button type="submit" disabled={saving} className="admin-tab is-active">
            Add Question
          </button>
        </form>
      </div>

      {/* Category & Prioritized Question Cards */}
      {categories.map((cat) => (
        <div key={cat.id} className="dossier-card" style={{ "--st-color": "#38bdf8" }}>
          {editingCatId === cat.id ? (
            <form onSubmit={(e) => handleSaveCategory(e, cat.id)} style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
              <input
                type="text"
                value={catEditForm.name}
                onChange={(e) => setCatEditForm((f) => ({ ...f, name: e.target.value }))}
                style={{ ...inputStyle, flex: "1 1 220px" }}
              />
              <input
                type="number"
                min={1}
                value={catEditForm.display_order}
                onChange={(e) => setCatEditForm((f) => ({ ...f, display_order: e.target.value }))}
                style={{ ...inputStyle, width: "90px" }}
                title="Order"
              />
              <input
                type="number"
                min={1}
                placeholder="Max Qs"
                value={catEditForm.max_questions_per_interview}
                onChange={(e) => setCatEditForm((f) => ({ ...f, max_questions_per_interview: e.target.value }))}
                style={{ ...inputStyle, width: "110px" }}
                title="Max Qs per interview"
              />
              <button type="submit" disabled={saving} className="admin-tab is-active">Save</button>
              <button type="button" onClick={() => setEditingCatId(null)} className="admin-tab">Cancel</button>
            </form>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <div>
                <span className="mono" style={{ fontSize: "0.78rem", color: "#38bdf8" }}>
                  ORDER #{cat.display_order}
                  {cat.max_questions_per_interview ? ` • MAX ${cat.max_questions_per_interview} Qs` : ""}
                </span>
                <h3 style={{ fontStyle: "normal", fontSize: "1.25rem" }}>{cat.name}</h3>
              </div>
              <div style={{ display: "flex", gap: "0.45rem" }}>
                <button type="button" onClick={() => startEditCategory(cat)} className="admin-tab" style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem" }}>
                  Edit Category
                </button>
                <button type="button" onClick={() => handleDeleteCategory(cat.id)} className="admin-tab" style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem" }}>
                  Delete
                </button>
              </div>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {(cat.questions || []).map((q) => {
              const badge = PRIORITY_BADGES[q.priority] || PRIORITY_BADGES[3];

              if (editingQId === q.id) {
                return (
                  <form
                    key={q.id}
                    onSubmit={(e) => handleSaveQuestion(e, q.id)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.6rem",
                      padding: "0.85rem",
                      borderRadius: "4px",
                      border: "1px solid #ffd24a",
                      background: "rgba(255,210,74,0.06)",
                    }}
                  >
                    <textarea
                      rows={2}
                      value={qEditForm.question_text}
                      onChange={(e) => setQEditForm((f) => ({ ...f, question_text: e.target.value }))}
                      style={{ width: "100%", padding: "0.5rem 0.75rem", background: "#0a070c", color: "#fff", border: "1px solid rgba(255,255,255,0.25)", borderRadius: "4px" }}
                    />
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "0.5rem" }}>
                      <select
                        value={qEditForm.category_id}
                        onChange={(e) => setQEditForm((f) => ({ ...f, category_id: Number(e.target.value) }))}
                        style={inputStyle}
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <select
                        value={qEditForm.priority}
                        onChange={(e) => setQEditForm((f) => ({ ...f, priority: Number(e.target.value) }))}
                        style={inputStyle}
                      >
                        <option value={1}>P1 Critical</option>
                        <option value={2}>P2 High</option>
                        <option value={3}>P3 Medium</option>
                        <option value={4}>P4 Low</option>
                      </select>
                      <select
                        value={qEditForm.program}
                        onChange={(e) => setQEditForm((f) => ({ ...f, program: e.target.value }))}
                        style={inputStyle}
                      >
                        <option value="">All Programs</option>
                        <option value="mainstream">Mainstream</option>
                        <option value="credit">Credit</option>
                        <option value="ahlia">Ahlia</option>
                      </select>
                      <input
                        type="number"
                        min={0}
                        value={qEditForm.prep_time_seconds}
                        onChange={(e) => setQEditForm((f) => ({ ...f, prep_time_seconds: Number(e.target.value) }))}
                        title="Prep seconds"
                        style={inputStyle}
                      />
                      <input
                        type="number"
                        min={15}
                        value={qEditForm.answer_time_seconds}
                        onChange={(e) => setQEditForm((f) => ({ ...f, answer_time_seconds: Number(e.target.value) }))}
                        title="Answer seconds"
                        style={inputStyle}
                      />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                      <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", cursor: "pointer" }}>
                        <input
                          type="checkbox"
                          checked={qEditForm.is_active}
                          onChange={(e) => setQEditForm((f) => ({ ...f, is_active: e.target.checked }))}
                        />
                        <span className="mono" style={{ fontSize: "0.8rem" }}>Active in Interviews</span>
                      </label>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button type="submit" disabled={saving} className="admin-tab is-active" style={{ padding: "0.35rem 0.85rem", fontSize: "0.8rem" }}>
                          Save Question
                        </button>
                        <button type="button" onClick={() => setEditingQId(null)} className="admin-tab" style={{ padding: "0.35rem 0.85rem", fontSize: "0.8rem" }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={q.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.65rem",
                    padding: "0.7rem 0.85rem",
                    borderRadius: "4px",
                    border: "1px solid rgba(255,255,255,0.1)",
                    background: "rgba(4,3,10,0.65)",
                    opacity: q.is_active === false ? 0.55 : 1,
                  }}
                >
                  <div style={{ flex: "1 1 320px" }}>
                    <span className="mono" style={{ fontSize: "0.75rem", color: badge.color, marginRight: "0.6rem" }}>
                      [{badge.label}]
                    </span>
                    <span className="mono" style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.55)" }}>
                      Prep {q.prep_time_seconds}s · Ans {q.answer_time_seconds}s
                      {q.program ? ` · ${q.program.toUpperCase()}` : ""}
                      {q.is_active === false ? " · INACTIVE" : ""}
                    </span>
                    <div style={{ marginTop: "0.25rem" }}>{q.question_text}</div>
                  </div>

                  <div style={{ display: "flex", gap: "0.45rem", alignItems: "center", flexWrap: "wrap" }}>
                    <select
                      value={q.priority}
                      onChange={(e) => handleChangePriority(q.id, e.target.value)}
                      style={{ height: "32px", background: "#140a10", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "4px", fontSize: "0.8rem" }}
                    >
                      <option value={1}>P1 Critical</option>
                      <option value={2}>P2 High</option>
                      <option value={3}>P3 Medium</option>
                      <option value={4}>P4 Low</option>
                    </select>
                    <button type="button" onClick={() => startEditQuestion(q)} className="admin-tab" style={{ padding: "0.3rem 0.65rem", fontSize: "0.78rem" }}>
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDeleteQuestion(q.id)} className="admin-tab" style={{ padding: "0.3rem 0.65rem", fontSize: "0.78rem" }}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
