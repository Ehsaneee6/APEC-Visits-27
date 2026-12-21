import { useMemo, useState } from "react";
import { apiRequest } from "@/lib/apiClient";
import { isArabicText } from "@/features/interview/interviewI18n";

const PRIORITY_BADGES = {
  1: { label: "P1 Critical (Must Ask)", short: "P1 Critical", color: "#ff476a" },
  2: { label: "P2 High", short: "P2 High", color: "#facc15" },
  3: { label: "P3 Medium", short: "P3 Medium", color: "#7dd3fc" },
  4: { label: "P4 Low (Optional)", short: "P4 Low", color: "#a1a1aa" },
};

const inputStyle = {
  height: "38px",
  padding: "0 0.65rem",
  background: "#0a070c",
  color: "#fff",
  border: "1px solid #2b2633",
  borderRadius: "4px",
  width: "100%",
};

const labelStyle = {
  display: "block",
  fontFamily: '"Share Tech Mono", monospace',
  fontSize: "0.7rem",
  color: "#a1a1aa",
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  marginBottom: "0.25rem",
};

export default function QuestionBankManager({ categories, onRefresh }) {
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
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
  const [catEditForm, setCatEditForm] = useState({ name: "", description: "", display_order: 1, max_questions_per_interview: "" });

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

  const stats = useMemo(() => {
    let totalQ = 0;
    let activeQ = 0;
    let estSec = 0;

    categories.forEach((c) => {
      const qs = c.questions || [];
      totalQ += qs.length;
      const activeList = qs.filter((q) => q.is_active !== false).sort((a, b) => a.priority - b.priority);
      activeQ += activeList.length;
      const picked = c.max_questions_per_interview ? activeList.slice(0, c.max_questions_per_interview) : activeList;
      picked.forEach((q) => {
        estSec += Number(q.prep_time_seconds || 0) + Number(q.answer_time_seconds || 0);
      });
    });

    return {
      categoriesCount: categories.length,
      totalQuestions: totalQ,
      activeQuestions: activeQ,
      estMinutes: Math.max(1, Math.round(estSec / 60)),
    };
  }, [categories]);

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
          description: catDesc.trim() || null,
          display_order: Number(catOrder),
          max_questions_per_interview: catMax ? Number(catMax) : null,
        },
      });
      setCatName("");
      setCatDesc("");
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
      description: cat.description || "",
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
          description: catEditForm.description.trim() || null,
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
    <div style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
      {/* Instructions & Live Overview Card */}
      <div className="dossier-card" style={{ borderTopColor: "#71717a", gap: "0.75rem" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
          <div>
            <span className="mono" style={{ fontSize: "0.75rem", color: "#facc15", letterSpacing: "0.14em" }}>
              INTERVIEW FLOW GUIDE &amp; LIVE SUMMARY
            </span>
            <h3 style={{ fontStyle: "normal", fontSize: "1.15rem", marginTop: "0.15rem" }}>
              How Questions Are Selected Automatically
            </h3>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
            <span className="meta-tag">{stats.categoriesCount} Categories</span>
            <span className="meta-tag">{stats.activeQuestions} / {stats.totalQuestions} Active Questions</span>
            <span className="meta-tag meta-tag--gold">~{stats.estMinutes} min Max Interview</span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.65rem" }}>
          <div className="dossier-meta-box">
            <span className="mono" style={{ fontSize: "0.72rem", color: "#7dd3fc" }}>1. CATEGORY FLOW ORDER</span>
            <p style={{ fontSize: "0.86rem", color: "#d4d4d8" }}>
              Students progress from Order #1 → #2 → #3. Use Max Qs to cap how many questions are pulled per category.
            </p>
          </div>
          <div className="dossier-meta-box">
            <span className="mono" style={{ fontSize: "0.72rem", color: "#ff476a" }}>2. PRIORITY RANKING (P1 → P4)</span>
            <p style={{ fontSize: "0.86rem", color: "#d4d4d8" }}>
              <strong>P1 Critical</strong> questions are always asked first, followed by P2 High, P3 Medium, and P4 Low.
            </p>
          </div>
          <div className="dossier-meta-box">
            <span className="mono" style={{ fontSize: "0.72rem", color: "#facc15" }}>3. PREP &amp; ANSWER TIMERS</span>
            <p style={{ fontSize: "0.86rem", color: "#d4d4d8" }}>
              <strong>Prep (sec)</strong> gives reading time before speaking; <strong>Answer (sec)</strong> auto-advances when time ends.
            </p>
          </div>
        </div>
      </div>

      {error && <p style={{ color: "#fca5a5", fontWeight: 700 }}>{error}</p>}

      {/* Add Category & Add Question Forms */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1rem" }}>
        <form onSubmit={handleAddCategory} className="dossier-card" style={{ borderTopColor: "#eab308" }}>
          <h3 style={{ fontStyle: "normal", color: "#facc15" }}>+ Add Question Category</h3>

          <div>
            <label style={labelStyle}>Category Name</label>
            <input
              type="text"
              placeholder="e.g. Technical Skills, Motivation"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Description (Optional)</label>
            <input
              type="text"
              placeholder="Short note for reviewers about this section"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
            <div>
              <label style={labelStyle}>Flow Order (1 = First)</label>
              <input
                type="number"
                min={1}
                value={catOrder}
                onChange={(e) => setCatOrder(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Max Questions / Interview</label>
              <input
                type="number"
                min={1}
                placeholder="Blank = All active"
                value={catMax}
                onChange={(e) => setCatMax(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="admin-tab is-active">
            Create Category
          </button>
        </form>

        <form onSubmit={handleAddQuestion} className="dossier-card">
          <h3 style={{ fontStyle: "normal", color: "#ff476a" }}>+ Add Interview Question</h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
            <div>
              <label style={labelStyle}>Category</label>
              <select
                value={qForm.category_id || categories[0]?.id || ""}
                onChange={(e) => setQForm((f) => ({ ...f, category_id: e.target.value }))}
                style={inputStyle}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Target Program</label>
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
          </div>

          <div>
            <label style={labelStyle}>Question Text</label>
            <textarea
              rows={2}
              dir="auto"
              placeholder="Write the exact question shown to the student on screen & burned on video..."
              value={qForm.question_text}
              onChange={(e) => setQForm((f) => ({ ...f, question_text: e.target.value }))}
              style={{
                width: "100%",
                padding: "0.5rem 0.75rem",
                background: "#0a070c",
                color: "#fff",
                border: "1px solid #2b2633",
                borderRadius: "4px",
                unicodeBidi: "plaintext",
                textAlign: isArabicText(qForm.question_text) ? "right" : "left",
                fontFamily: isArabicText(qForm.question_text) ? '"Cairo", system-ui, sans-serif' : undefined,
              }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.9fr 0.9fr", gap: "0.6rem" }}>
            <div>
              <label style={labelStyle}>Priority</label>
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
            </div>
            <div>
              <label style={labelStyle}>Prep Time (sec)</label>
              <input
                type="number"
                min={0}
                value={qForm.prep_time_seconds}
                onChange={(e) => setQForm((f) => ({ ...f, prep_time_seconds: Number(e.target.value) }))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Answer Time (sec)</label>
              <input
                type="number"
                min={15}
                value={qForm.answer_time_seconds}
                onChange={(e) => setQForm((f) => ({ ...f, answer_time_seconds: Number(e.target.value) }))}
                style={inputStyle}
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="admin-tab is-active">
            Add Question
          </button>
        </form>
      </div>

      {/* Category & Prioritized Question Cards */}
      {categories.map((cat) => {
        const catQuestions = cat.questions || [];
        const activeCount = catQuestions.filter((q) => q.is_active !== false).length;

        return (
          <div key={cat.id} className="dossier-card" style={{ borderTopColor: "#3f3847" }}>
            {editingCatId === cat.id ? (
              <form onSubmit={(e) => handleSaveCategory(e, cat.id)} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "0.6rem", alignItems: "end" }}>
                <div>
                  <label style={labelStyle}>Category Name</label>
                  <input
                    type="text"
                    value={catEditForm.name}
                    onChange={(e) => setCatEditForm((f) => ({ ...f, name: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Description</label>
                  <input
                    type="text"
                    value={catEditForm.description}
                    onChange={(e) => setCatEditForm((f) => ({ ...f, description: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Flow Order</label>
                  <input
                    type="number"
                    min={1}
                    value={catEditForm.display_order}
                    onChange={(e) => setCatEditForm((f) => ({ ...f, display_order: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Max Qs / Interview</label>
                  <input
                    type="number"
                    min={1}
                    placeholder="All"
                    value={catEditForm.max_questions_per_interview}
                    onChange={(e) => setCatEditForm((f) => ({ ...f, max_questions_per_interview: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
                <div style={{ display: "flex", gap: "0.4rem" }}>
                  <button type="submit" disabled={saving} className="admin-tab is-active">Save</button>
                  <button type="button" onClick={() => setEditingCatId(null)} className="admin-tab">Cancel</button>
                </div>
              </form>
            ) : (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", alignItems: "center" }}>
                    <span className="meta-tag" style={{ color: "#7dd3fc" }}>ORDER #{cat.display_order}</span>
                    <span className="meta-tag">{activeCount} Active / {catQuestions.length} Total</span>
                    {cat.max_questions_per_interview && (
                      <span className="meta-tag meta-tag--gold">CAP: MAX {cat.max_questions_per_interview} Qs</span>
                    )}
                  </div>
                  <h3 style={{ fontStyle: "normal", fontSize: "1.2rem", marginTop: "0.35rem" }}>{cat.name}</h3>
                  {cat.description && (
                    <p style={{ color: "#a1a1aa", fontSize: "0.88rem", marginTop: "0.15rem" }}>{cat.description}</p>
                  )}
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
              {catQuestions.length === 0 ? (
                <p className="mono" style={{ fontSize: "0.8rem", color: "#71717a" }}>
                  No questions in this category yet.
                </p>
              ) : (
                catQuestions.map((q) => {
                  const badge = PRIORITY_BADGES[q.priority] || PRIORITY_BADGES[3];

                  if (editingQId === q.id) {
                    return (
                      <form
                        key={q.id}
                        onSubmit={(e) => handleSaveQuestion(e, q.id)}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.65rem",
                          padding: "0.9rem",
                          borderRadius: "4px",
                          border: "1px solid #eab308",
                          background: "#14110b",
                        }}
                      >
                        <div>
                          <label style={labelStyle}>Question Text</label>
                          <textarea
                            rows={2}
                            dir="auto"
                            value={qEditForm.question_text}
                            onChange={(e) => setQEditForm((f) => ({ ...f, question_text: e.target.value }))}
                            style={{
                              width: "100%",
                              padding: "0.5rem 0.75rem",
                              background: "#0a070c",
                              color: "#fff",
                              border: "1px solid #2b2633",
                              borderRadius: "4px",
                              unicodeBidi: "plaintext",
                              textAlign: isArabicText(qEditForm.question_text) ? "right" : "left",
                              fontFamily: isArabicText(qEditForm.question_text) ? '"Cairo", system-ui, sans-serif' : undefined,
                            }}
                          />
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "0.5rem" }}>
                          <div>
                            <label style={labelStyle}>Category</label>
                            <select
                              value={qEditForm.category_id}
                              onChange={(e) => setQEditForm((f) => ({ ...f, category_id: Number(e.target.value) }))}
                              style={inputStyle}
                            >
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label style={labelStyle}>Priority</label>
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
                          </div>
                          <div>
                            <label style={labelStyle}>Target Program</label>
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
                          </div>
                          <div>
                            <label style={labelStyle}>Prep Time (sec)</label>
                            <input
                              type="number"
                              min={0}
                              value={qEditForm.prep_time_seconds}
                              onChange={(e) => setQEditForm((f) => ({ ...f, prep_time_seconds: Number(e.target.value) }))}
                              style={inputStyle}
                            />
                          </div>
                          <div>
                            <label style={labelStyle}>Answer Time (sec)</label>
                            <input
                              type="number"
                              min={15}
                              value={qEditForm.answer_time_seconds}
                              onChange={(e) => setQEditForm((f) => ({ ...f, answer_time_seconds: Number(e.target.value) }))}
                              style={inputStyle}
                            />
                          </div>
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
                        padding: "0.75rem 0.9rem",
                        borderRadius: "4px",
                        border: "1px solid #1f1b24",
                        background: "#0a090d",
                        opacity: q.is_active === false ? 0.55 : 1,
                      }}
                    >
                      <div style={{ flex: "1 1 340px" }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", alignItems: "center" }}>
                          <span className="meta-tag" style={{ color: badge.color }}>{badge.short}</span>
                          <span className="meta-tag">Prep: {q.prep_time_seconds}s</span>
                          <span className="meta-tag">Answer: {q.answer_time_seconds}s</span>
                          <span className="meta-tag">{q.program ? q.program.toUpperCase() : "ALL PROGRAMS"}</span>
                          {q.is_active === false && <span className="meta-tag meta-tag--warn">INACTIVE</span>}
                        </div>
                        <div
                          dir={isArabicText(q.question_text) ? "rtl" : "ltr"}
                          style={{
                            marginTop: "0.4rem",
                            fontSize: "1rem",
                            color: "#f4f4f5",
                            textAlign: isArabicText(q.question_text) ? "right" : "left",
                            fontFamily: isArabicText(q.question_text) ? '"Cairo", system-ui, sans-serif' : undefined,
                            lineHeight: isArabicText(q.question_text) ? 1.65 : undefined,
                            unicodeBidi: "plaintext",
                          }}
                        >
                          {q.question_text}
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "0.45rem", alignItems: "center", flexWrap: "wrap" }}>
                        <select
                          value={q.priority}
                          onChange={(e) => handleChangePriority(q.id, e.target.value)}
                          style={{ height: "32px", background: "#141018", color: "#fff", border: "1px solid #2b2633", borderRadius: "4px", fontSize: "0.8rem" }}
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
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
