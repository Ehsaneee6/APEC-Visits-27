import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { apiRequest } from "@/lib/apiClient";
import { isArabicText } from "@/features/interview/interviewI18n";
import YouTubeStylePlayer from "./YouTubeStylePlayer";
import InterviewNotesField from "./InterviewNotesField";
import InterviewerCodeField from "./InterviewerCodeField";
import { getEvaluationPhotoUrl, saveEvaluation } from "./evaluationApi";

export default function VideoEvaluationDrawer({ applicant, meeting, existingEval, onClose, onSaved }) {
  const [isVisible, setIsVisible] = useState(false);
  const [videoData, setVideoData] = useState(null);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [savingEval, setSavingEval] = useState(false);
  const [evalError, setEvalError] = useState("");
  const [notesPhoto, setNotesPhoto] = useState(null);
  const [seekSec, setSeekSec] = useState(null);
  const [currentPlaySec, setCurrentPlaySec] = useState(0);

  const [form, setForm] = useState({
    ethics_rating: existingEval?.ethics_rating ?? 5,
    commitment_rating: existingEval?.commitment_rating ?? 5,
    communication_rating: existingEval?.communication_rating ?? 5,
    flexibility_rating: existingEval?.flexibility_rating ?? 5,
    presentation_rating: existingEval?.presentation_rating ?? 5,
    eager_to_learn_rating: existingEval?.eager_to_learn_rating ?? 5,
    notes_text: existingEval?.notes_text || "",
    interviewer_code: existingEval?.interviewer_code || "",
    evaluation_status: existingEval?.evaluation_status || (["accepted", "waiting1", "waiting2", "rejected"].includes(applicant.status) ? applicant.status : "accepted"),
  });

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setIsVisible(true));
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleSmoothClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleSmoothClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose?.(), 240);
  };

  useEffect(() => {
    if (!meeting?.uuid) return;
    setLoadingVideo(true);
    apiRequest(`/api/interviews/${meeting.uuid}/video`)
      .then(setVideoData)
      .catch(() => setVideoData(null))
      .finally(() => setLoadingVideo(false));
  }, [meeting?.uuid]);

  const recording = videoData?.recordings?.[videoData.recordings.length - 1];
  const streamSrc = recording?.stream_url || recording?.fallback_stream_url || null;

  const seekTo = (sec) => {
    if (typeof sec === "number") {
      setSeekSec(sec + Math.random() * 0.0001);
    }
  };

  const handleRetry = async () => {
    if (!recording?.uuid) return;
    setRetrying(true);
    try {
      await apiRequest(`/api/recordings/${recording.uuid}/retry`, {
        method: "POST",
        body: { codec: "h264" },
      });
      const updated = await apiRequest(`/api/interviews/${meeting.uuid}/video`);
      setVideoData(updated);
    } finally {
      setRetrying(false);
    }
  };

  const handleSubmitEval = async (e) => {
    e.preventDefault();
    setEvalError("");
    if (!form.notes_text.trim()) {
      setEvalError("Please enter evaluation notes.");
      return;
    }
    setSavingEval(true);
    try {
      await saveEvaluation({
        id: existingEval?.id,
        formId: applicant.id,
        values: form,
        photo: notesPhoto,
      });
      onSaved?.();
      handleSmoothClose();
    } catch (err) {
      setEvalError(err.message || "Could not save evaluation.");
    } finally {
      setSavingEval(false);
    }
  };

  const formatSec = (s) => {
    if (s === null || s === undefined) return "--:--";
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  };

  return createPortal(
    <div className={`drawer-backdrop ${isVisible ? "is-open" : ""}`} onClick={handleSmoothClose}>
      <div className={`drawer-panel ${isVisible ? "is-open" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.12)", paddingBottom: "0.85rem" }}>
          <div>
            <span className="mono" style={{ color: "#ff476a", fontSize: "0.78rem" }}>APPLICANT DOSSIER &amp; REVIEW</span>
            <h2 style={{ fontSize: "1.5rem", fontStyle: "normal" }}>{applicant.name}</h2>
          </div>
          <button type="button" onClick={handleSmoothClose} className="admin-tab">✕ Close</button>
        </div>

        {/* Video Section */}
        {meeting?.uuid && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <span className="mono" style={{ fontSize: "0.82rem", color: "#ffd24a" }}>
                RECORDED INTERVIEW {recording?.codec ? `• ${recording.codec.toUpperCase()}` : ""}
              </span>
              {recording?.status === "failed" && (
                <button type="button" onClick={handleRetry} disabled={retrying} className="admin-tab is-active">
                  {retrying ? "Retrying..." : "↻ Retry Compression (H.264)"}
                </button>
              )}
            </div>

            {loadingVideo ? (
              <p className="mono">Loading video metadata…</p>
            ) : streamSrc ? (
              <YouTubeStylePlayer
                src={streamSrc}
                poster={recording?.poster_url}
                chapters={videoData?.chapters || []}
                externalSeekSec={seekSec}
                onTimeUpdate={setCurrentPlaySec}
              />
            ) : (
              <div style={{ padding: "1.25rem", borderRadius: "6px", border: "1px dashed rgba(255,255,255,0.2)", textAlign: "center", color: "rgba(255,255,255,0.68)" }}>
                {recording?.status === "ready"
                  ? "Demo sample record (record a real test interview in /interview under Test Mode to play live webcam video here)."
                  : `Recording status: ${recording?.status || "pending"}`}
              </div>
            )}

            {/* Question Timestamp Chapters */}
            {Array.isArray(videoData?.chapters) && videoData.chapters.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                <span className="mono" style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.65)" }}>
                  QUESTION CHAPTERS (Click to jump)
                </span>
                {videoData.chapters.map((ch, idx) => {
                  const isActiveChapter =
                    typeof ch.video_start_offset_sec === "number" &&
                    currentPlaySec >= ch.video_start_offset_sec &&
                    (ch.video_end_offset_sec == null || currentPlaySec <= ch.video_end_offset_sec);

                  return (
                    <button
                      key={ch.id || idx}
                      type="button"
                      className={`chapter-btn ${isActiveChapter ? "is-active" : ""}`}
                      onClick={() => seekTo(ch.video_start_offset_sec)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", color: "#ffd24a" }} className="mono">
                        <span>Q{idx + 1} • {ch.category} • P{ch.priority}</span>
                        <span>{formatSec(ch.video_start_offset_sec)} → {formatSec(ch.video_end_offset_sec)}</span>
                      </div>
                      <div
                        dir={isArabicText(ch.question_text) ? "rtl" : "ltr"}
                        style={{
                          marginTop: "0.2rem",
                          fontSize: "0.95rem",
                          textAlign: isArabicText(ch.question_text) ? "right" : "left",
                          fontFamily: isArabicText(ch.question_text) ? '"Cairo", system-ui, sans-serif' : undefined,
                          lineHeight: isArabicText(ch.question_text) ? 1.6 : undefined,
                          unicodeBidi: "plaintext",
                        }}
                      >
                        {ch.question_text}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Proctor Warnings Log */}
            {(videoData?.proctor_warnings_count > 0 || videoData?.termination_reason) && (
              <div style={{ padding: "0.75rem", borderRadius: "4px", border: "1px solid rgba(239,68,68,0.5)", background: "rgba(239,68,68,0.1)" }}>
                <strong className="mono" style={{ color: "#ff7a8a" }}>
                  ⚠ Proctor Warnings: {videoData.proctor_warnings_count}
                  {videoData.termination_reason ? ` • Terminated: ${videoData.termination_reason}` : ""}
                </strong>
              </div>
            )}
          </div>
        )}

        {/* Evaluation Form */}
        <form onSubmit={handleSubmitEval} style={{ display: "flex", flexDirection: "column", gap: "0.85rem", borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "1rem" }}>
          <h3 style={{ fontStyle: "normal", fontSize: "1.15rem", color: "#ffd24a" }}>Evaluation &amp; Final Status</h3>

          <InterviewerCodeField
            value={form.interviewer_code}
            onChange={(interviewer_code) => setForm((current) => ({ ...current, interviewer_code }))}
            disabled={Boolean(existingEval?.interviewer_code)}
          />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "0.65rem" }}>
            {[
              ["ethics_rating", "Ethics", [5, 0]],
              ["commitment_rating", "Commitment", [5, 0]],
              ["communication_rating", "Communication", [5, 4, 3, 2, 1, 0]],
              ["flexibility_rating", "Flexibility", [5, 4, 3, 2, 1, 0]],
              ["presentation_rating", "Presentation", [5, 4, 3, 2, 1, 0]],
              ["eager_to_learn_rating", "Eager to Learn", [5, 4, 3, 2, 1, 0]],
            ].map(([field, label, options]) => (
              <label key={field} style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.85rem" }}>
                <span className="mono">
                  {label} ({options.length === 2 ? "0 or 5" : "0–5"})
                </span>
                <select
                  value={form[field]}
                  onChange={(e) => setForm((f) => ({ ...f, [field]: Number(e.target.value) }))}
                  style={{ height: "38px", background: "#140a10", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "4px", padding: "0 0.5rem" }}
                >
                  {options.map((n) => (
                    <option key={n} value={n}>{n} / 5</option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <span className="mono" style={{ fontSize: "0.85rem" }}>Final Decision Status</span>
            <select
              value={form.evaluation_status}
              onChange={(e) => setForm((f) => ({ ...f, evaluation_status: e.target.value }))}
              style={{ height: "42px", background: "#140a10", color: "#fff", border: "1px solid rgba(255,71,106,0.5)", borderRadius: "4px", padding: "0 0.5rem" }}
            >
              <option value="accepted">Accepted</option>
              <option value="waiting1">Waiting 1</option>
              <option value="waiting2">Waiting 2</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>

          <InterviewNotesField
            value={form.notes_text}
            onChange={(notes_text) => setForm((current) => ({ ...current, notes_text }))}
            photo={notesPhoto}
            onPhotoChange={setNotesPhoto}
            existingPhotoUrl={getEvaluationPhotoUrl(existingEval)}
          />

          {evalError && <p style={{ color: "#ff7a8a" }}>{evalError}</p>}

          <button type="submit" disabled={savingEval} className="admin-tab is-active" style={{ padding: "0.75rem" }}>
            {savingEval ? "Saving..." : "Save Evaluation & Sync Status"}
          </button>
        </form>
      </div>
    </div>,
    document.body,
  );
}
