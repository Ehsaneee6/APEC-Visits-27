import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./InterviewPage.css";
import { apiRequest } from "@/lib/apiClient";
import { subscribeChannel } from "@/lib/interviewSocket";
import { createSegmentedUploader, pickSupportedRecorderMime } from "@/lib/segmentedVideoUploader";
import { isTestModeEnabled, setTestModeEnabled } from "@/lib/testModeStore";
import { INTERVIEW_I18N, isArabicText } from "./interviewI18n";
import { useFullscreenProctor } from "./useFullscreenProctor";
import { useMediaStudio } from "./useMediaStudio";
import { useCanvasQuestionCompositor } from "./useCanvasQuestionCompositor";

export default function InterviewPage() {
  const [testMode, setTestMode] = useState(() => isTestModeEnabled());
  const [stage, setStage] = useState("lookup"); // lookup | rules | studio | live | completing | completed | terminated
  const [identifier, setIdentifier] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);

  const [student, setStudent] = useState(null);
  const [session, setSession] = useState(null);
  const [question, setQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(1);
  const [phase, setPhase] = useState("prep"); // prep | answering
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(15);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [uploadStats, setUploadStats] = useState({ totalCreated: 0, uploadedCount: 0, pendingCount: 0 });
  const [actionBusy, setActionBusy] = useState(false);
  const [statusError, setStatusError] = useState("");

  const previewVideoRef = useRef(null);
  const liveVideoRef = useRef(null);
  const recorderRef = useRef(null);
  const uploaderRef = useRef(null);
  const sessionRef = useRef(null);
  const advancingRef = useRef(false);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const toggleTestMode = () => {
    const next = !testMode;
    setTestModeEnabled(next);
    setTestMode(next);
  };

  const logProctorEvent = useCallback(
    async ({ type, details = null }) => {
      const s = sessionRef.current;
      if (!s) return;
      try {
        await apiRequest(`/api/interviews/${s.meeting_uuid}/proctor-event`, {
          method: "POST",
          interviewToken: s.interview_token,
          body: {
            type,
            question_number: questionNumber,
            video_offset_sec: elapsedSeconds,
            details,
          },
        });
      } catch {
        // non-blocking
      }
    },
    [questionNumber, elapsedSeconds],
  );

  const media = useMediaStudio({
    monitorActive: stage === "live",
    isAnsweringPhase: stage === "live" && phase === "answering",
    onDeviceLost: () => logProctorEvent({ type: "device_disconnected", details: "Camera or microphone interrupted" }),
  });

  const compositor = useCanvasQuestionCompositor({
    sourceStream: media.stream,
    question,
    questionNumber,
    totalQuestions,
    phase,
    phaseSecondsLeft,
    studentName: student?.name || "Applicant",
  });

  const finishInterview = useCallback(
    async (terminationReason = null) => {
      setStage(terminationReason ? "terminated" : "completing");

      try {
        if (recorderRef.current && recorderRef.current.state !== "inactive") {
          await new Promise((resolve) => {
            recorderRef.current.onstop = resolve;
            recorderRef.current.stop();
          });
        }
        if (uploaderRef.current) {
          await uploaderRef.current.finalize({ terminationReason });
        }
      } catch (err) {
        setStatusError(err?.message || "Failed to finalize recording.");
      } finally {
        media.stopStream();
        if (!terminationReason) setStage("completed");
      }
    },
    [media],
  );

  const proctor = useFullscreenProctor({
    active: stage === "studio" || stage === "live",
    onWarningLogged: (info) => logProctorEvent(info),
    onAutoTerminate: () => finishInterview("fullscreen_timeout_10s"),
  });

  // Attach media stream to visible video elements
  useEffect(() => {
    if (previewVideoRef.current && media.stream) {
      previewVideoRef.current.srcObject = media.stream;
    }
    if (liveVideoRef.current && media.stream) {
      liveVideoRef.current.srcObject = media.stream;
    }
  }, [media.stream, stage]);

  // Warn before closing tab while chunks are flushing
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (stage === "live" || uploadStats.pendingCount > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [stage, uploadStats.pendingCount]);

  // Subscribe to interview WebSocket channel if configured
  useEffect(() => {
    if (!session?.meeting_uuid) return;
    return subscribeChannel(session.websocket_channel, {
      interviewToken: session.interview_token,
      onEvent: (eventName, payload) => {
        if (eventName === "interview.question_presented" && payload?.item) {
          setQuestion(payload.item);
          setQuestionNumber(payload.question_number);
          setTotalQuestions(payload.total_questions);
        }
      },
    });
  }, [session?.meeting_uuid, session?.websocket_channel, session?.interview_token]);

  const applyQuestionState = useCallback((q, qNum, total) => {
    setQuestion(q);
    setQuestionNumber(qNum);
    setTotalQuestions(total);
    const initialPhase = q?.status === "answering" || (q?.prep_time_seconds ?? 0) === 0 ? "answering" : "prep";
    setPhase(initialPhase);
    setPhaseSecondsLeft(
      initialPhase === "prep" ? Number(q?.prep_time_seconds ?? 15) : Number(q?.answer_time_seconds ?? 120),
    );
  }, []);

  const handleLookup = async (e) => {
    e.preventDefault();
    const val = identifier.trim();
    if (!val) return;
    setLookupError("");
    setLookupLoading(true);

    try {
      const payload = val.includes("@")
        ? { email: val }
        : /^01\d{9}$/.test(val)
          ? { phone: val }
          : { national_id: val };

      const res = await apiRequest("/api/applicants/check-status", {
        method: "POST",
        body: payload,
      });

      if (!res.can_start_interview) {
        throw new Error(`Your current status is "${res.status}". Interview is already completed.`);
      }

      setStudent(res);
      setStage("rules");
    } catch (err) {
      setLookupError(err.message || "Could not verify applicant.");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleAgreeFullscreen = async () => {
    await proctor.enterFullscreen();
    setStage("studio");
    await media.startMedia();
  };

  const handleStartInterview = async () => {
    if (!media.stream || !student) return;
    setActionBusy(true);
    setStatusError("");

    try {
      const mimeType = pickSupportedRecorderMime();
      const startRes = await apiRequest("/api/interviews/start", {
        method: "POST",
        body: {
          applicant_id: student.applicant_id,
          mime_type: mimeType || "video/webm",
        },
      });

      setSession(startRes);
      applyQuestionState(startRes.current_question, startRes.question_number, startRes.total_questions);
      setElapsedSeconds(0);

      const uploader = createSegmentedUploader({
        meetingUuid: startRes.meeting_uuid,
        recordingUuid: startRes.recording_uuid,
        interviewToken: startRes.interview_token,
        onProgress: setUploadStats,
      });
      uploaderRef.current = uploader;

      const recStream = compositor.getRecordingStream() || media.stream;
      const recorder = new MediaRecorder(recStream, {
        ...(mimeType ? { mimeType } : {}),
        videoBitsPerSecond: 750000,
        audioBitsPerSecond: 48000,
      });

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          uploader.enqueueBlob(ev.data, 5000);
        }
      };

      recorder.start(5000);
      recorderRef.current = recorder;
      setStage("live");
    } catch (err) {
      setStatusError(err.message || "Failed to start interview.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleStartSpeaking = useCallback(async () => {
    if (!session || phase !== "prep") return;
    setPhase("answering");
    setPhaseSecondsLeft(Number(question?.answer_time_seconds ?? 120));
    try {
      await apiRequest(`/api/interviews/${session.meeting_uuid}/start-speaking`, {
        method: "POST",
        interviewToken: session.interview_token,
      });
    } catch {
      // keep local timer running
    }
  }, [session, phase, question]);

  const handleNextQuestion = useCallback(
    async (timedOut = false) => {
      if (!session || advancingRef.current) return;
      advancingRef.current = true;
      setActionBusy(true);

      try {
        const res = await apiRequest(`/api/interviews/${session.meeting_uuid}/advance`, {
          method: "POST",
          interviewToken: session.interview_token,
          body: { timed_out: timedOut },
        });

        if (res.all_questions_answered) {
          await finishInterview(null);
        } else if (res.current_question) {
          applyQuestionState(res.current_question, res.question_number, res.total_questions);
        }
      } catch (err) {
        setStatusError(err.message || "Could not advance to next question.");
      } finally {
        advancingRef.current = false;
        setActionBusy(false);
      }
    },
    [session, finishInterview, applyQuestionState],
  );

  // Question Prep/Answer countdown + total recording clock
  useEffect(() => {
    if (stage !== "live") return;
    const id = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      setPhaseSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        if (phase === "prep") {
          handleStartSpeaking();
          return Number(question?.answer_time_seconds ?? 120);
        }
        handleNextQuestion(true);
        return 0;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage, phase, question, handleStartSpeaking, handleNextQuestion]);

  const formatClock = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const en = INTERVIEW_I18N.en;
  const ar = INTERVIEW_I18N.ar;
  const isFinalQuestion = questionNumber >= totalQuestions;
  const qIsArabic = isArabicText(question?.question_text);
  const totalPhaseDuration =
    phase === "prep" ? Math.max(1, Number(question?.prep_time_seconds || 1)) : Math.max(1, Number(question?.answer_time_seconds || 1));
  const phasePct = Math.min(100, Math.max(0, Math.round((phaseSecondsLeft / totalPhaseDuration) * 100)));

  return (
    <section className="interview-page">
      <div className="interview-shell">
        {/* Live No-DB Sandbox Bar */}
        <div className="sandbox-banner">
          <span>
            {testMode
              ? "🧪 SANDBOX TEST MODE (No DB — Real Webcam + LocalStorage)"
              : "🌐 LIVE API MODE"}
          </span>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <button type="button" className="btn-secondary-ghost" style={{ padding: "0.3rem 0.7rem", fontSize: "0.8rem" }} onClick={toggleTestMode}>
              Switch to {testMode ? "Live API" : "No-DB Test Mode"}
            </button>
            <Link to="/admin" className="btn-secondary-ghost" style={{ padding: "0.3rem 0.7rem", fontSize: "0.8rem" }}>
              Admin Dashboard →
            </Link>
          </div>
        </div>

        {/* STAGE 1: IDENTITY LOOKUP */}
        {stage === "lookup" && (
          <div className="rift-card">
            <p className="mono" style={{ color: "#ff476a", fontSize: "0.8rem", letterSpacing: "0.2em" }}>{en.kicker}</p>
            <div className="bilingual-grid" style={{ marginTop: "1rem" }}>
              <div>
                <h1 style={{ fontSize: "1.9rem", fontStyle: "normal" }}>{en.lookupTitle}</h1>
                <p style={{ color: "rgba(255,255,255,0.72)", marginTop: "0.4rem" }}>{en.lookupSub}</p>
              </div>
              <div className="ar-text">
                <h2 style={{ fontSize: "1.6rem", fontStyle: "normal", fontFamily: "Cairo" }}>{ar.lookupTitle}</h2>
                <p style={{ color: "rgba(255,255,255,0.72)", marginTop: "0.4rem" }}>{ar.lookupSub}</p>
              </div>
            </div>

            <form onSubmit={handleLookup} style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={en.lookupPlaceholder}
                style={{
                  width: "100%",
                  height: "48px",
                  padding: "0 1rem",
                  background: "rgba(10,7,12,0.85)",
                  border: "1px solid rgba(255,71,106,0.4)",
                  borderRadius: "4px",
                  color: "#fff",
                  fontSize: "1.05rem",
                }}
              />
              {testMode && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
                  <span className="mono" style={{ fontSize: "0.8rem", color: "#ffd24a" }}>{en.sampleHint}</span>
                  <button
                    type="button"
                    className="btn-secondary-ghost"
                    style={{ padding: "0.25rem 0.65rem", fontSize: "0.8rem" }}
                    onClick={() => setIdentifier("youssef.mansour@gmail.com")}
                  >
                    Auto-Fill Demo Student
                  </button>
                </div>
              )}
              {lookupError && <p style={{ color: "#ff7a8a", fontWeight: 600 }}>{lookupError}</p>}
              <div>
                <button type="submit" className="btn-primary-red" disabled={lookupLoading}>
                  {lookupLoading ? "Checking..." : `${en.lookupBtn} / ${ar.lookupBtn}`}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STAGE 2: BILINGUAL (EN + AR) FULLSCREEN & 10s WARNING RULES MODAL */}
        {stage === "rules" && (
          <div className="rift-card">
            <p className="mono" style={{ color: "#ffd24a", fontSize: "0.85rem" }}>
              APPLICANT: {student?.name} ({student?.program?.toUpperCase()})
            </p>
            <div className="bilingual-grid" style={{ marginTop: "1rem" }}>
              <div className="bilingual-pane">
                <h2 style={{ fontSize: "1.45rem", fontStyle: "normal", color: "#ff476a" }}>{en.modalTitle}</h2>
                <div className="rule-list">
                  <div className="rule-item">
                    <strong>1. {en.rule1Title}</strong>
                    <p style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.95rem" }}>{en.rule1Desc}</p>
                  </div>
                  <div className="rule-item">
                    <strong style={{ color: "#ffd24a" }}>2. {en.rule2Title}</strong>
                    <p style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.95rem" }}>{en.rule2Desc}</p>
                  </div>
                  <div className="rule-item">
                    <strong>3. {en.rule3Title}</strong>
                    <p style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.95rem" }}>{en.rule3Desc}</p>
                  </div>
                </div>
              </div>

              <div className="bilingual-pane ar-text">
                <h2 style={{ fontSize: "1.45rem", fontStyle: "normal", fontFamily: "Cairo", color: "#ff476a" }}>
                  {ar.modalTitle}
                </h2>
                <div className="rule-list">
                  <div className="rule-item">
                    <strong>١. {ar.rule1Title}</strong>
                    <p style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.95rem" }}>{ar.rule1Desc}</p>
                  </div>
                  <div className="rule-item">
                    <strong style={{ color: "#ffd24a" }}>٢. {ar.rule2Title}</strong>
                    <p style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.95rem" }}>{ar.rule2Desc}</p>
                  </div>
                  <div className="rule-item">
                    <strong>٣. {ar.rule3Title}</strong>
                    <p style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.95rem" }}>{ar.rule3Desc}</p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "center" }}>
              <button type="button" className="btn-primary-red" onClick={handleAgreeFullscreen}>
                {en.agreeBtn} / {ar.agreeBtn}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: CAMERA & MICROPHONE STUDIO CHECK */}
        {stage === "studio" && (
          <div className="rift-card">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              <div>
                <h2 style={{ fontSize: "1.5rem", fontStyle: "normal" }}>{en.studioTitle}</h2>
                <p style={{ color: "rgba(255,255,255,0.72)" }}>{en.studioSub}</p>
              </div>
              <div className="ar-text" style={{ textAlign: "right" }}>
                <h2 style={{ fontSize: "1.35rem", fontStyle: "normal", fontFamily: "Cairo" }}>{ar.studioTitle}</h2>
                <p style={{ color: "rgba(255,255,255,0.72)", fontSize: "0.95rem" }}>{ar.studioSub}</p>
              </div>
            </div>

            <div className="studio-grid">
              <div className="viewfinder-wrap">
                <video ref={previewVideoRef} autoPlay muted playsInline className="viewfinder-video" />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <label className="mono" style={{ fontSize: "0.8rem", color: "#ff7a8a" }}>{en.camLabel} / {ar.camLabel}</label>
                  <select
                    value={media.selectedCam}
                    onChange={(e) => {
                      media.setSelectedCam(e.target.value);
                      media.startMedia({ camId: e.target.value });
                    }}
                    style={{ width: "100%", height: "42px", background: "#0a070c", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "4px", padding: "0 0.5rem", marginTop: "0.3rem" }}
                  >
                    {media.devices.cameras.map((c, idx) => (
                      <option key={c.deviceId || idx} value={c.deviceId}>{c.label || `Camera ${idx + 1}`}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mono" style={{ fontSize: "0.8rem", color: "#ff7a8a" }}>{en.micLabel} / {ar.micLabel}</label>
                  <select
                    value={media.selectedMic}
                    onChange={(e) => {
                      media.setSelectedMic(e.target.value);
                      media.startMedia({ micId: e.target.value });
                    }}
                    style={{ width: "100%", height: "42px", background: "#0a070c", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "4px", padding: "0 0.5rem", marginTop: "0.3rem" }}
                  >
                    {media.devices.mics.map((m, idx) => (
                      <option key={m.deviceId || idx} value={m.deviceId}>{m.label || `Microphone ${idx + 1}`}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.35rem" }}>
                    <span className="mono">{en.micLevelLabel}</span>
                    <span className="mono" style={{ color: "#34d399" }}>{media.micLevel}%</span>
                  </div>
                  <div className="mic-meter">
                    {Array.from({ length: 16 }).map((_, idx) => {
                      const threshold = (idx + 1) * (100 / 16);
                      const lit = media.micLevel >= threshold;
                      return (
                        <div
                          key={idx}
                          className={`mic-bar ${lit ? (idx > 12 ? "is-hot" : "is-lit") : ""}`}
                        />
                      );
                    })}
                  </div>
                </div>

                {media.error && <p style={{ color: "#ff7a8a", fontWeight: 600 }}>{media.error}</p>}
                {statusError && <p style={{ color: "#ff7a8a", fontWeight: 600 }}>{statusError}</p>}

                <div className={`hud-pill ${media.health.cameraOk && media.health.micOk ? "hud-pill--ok" : "hud-pill--warn"}`}>
                  {media.health.cameraOk && media.health.micOk ? `✓ ${en.hwReady} / ${ar.hwReady}` : en.hwMissing}
                </div>

                <button
                  type="button"
                  className="btn-primary-red"
                  disabled={!media.health.cameraOk || !media.health.micOk || actionBusy}
                  onClick={handleStartInterview}
                >
                  {actionBusy ? "Starting..." : `${en.startBtn} / ${ar.startBtn}`}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 4: LIVE QUESTION ANSWERING HUD */}
        {stage === "live" && (
          <>
            <div className="live-hud-strip">
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
                <span className="hud-pill hud-pill--live">● REC {formatClock(elapsedSeconds)}</span>
                <span className={`hud-pill ${media.health.cameraOk && media.health.micOk && !media.health.cameraDark && !media.health.micSilent ? "hud-pill--ok" : "hud-pill--warn"}`}>
                  {media.health.cameraDark
                    ? `⚠ ${en.camDarkWarn}`
                    : media.health.micSilent
                      ? `⚠ ${en.micSilentWarn}`
                      : `✓ ${en.camMicOk}`}
                </span>
                <span className="hud-pill">
                  ↑ {uploadStats.uploadedCount}/{uploadStats.totalCreated} chunks saved
                </span>
              </div>

              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                <span className={`hud-pill ${proctor.warningsCount > 0 ? "hud-pill--warn" : "hud-pill--ok"}`}>
                  🛡 Warnings: {proctor.warningsCount}
                </span>
                <span className="hud-pill">
                  Q {questionNumber} / {totalQuestions}
                </span>
              </div>
            </div>

            <div className="question-stage">
              <div className={`question-box ${proctor.isViolationOpen ? "is-blurred" : ""}`}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                    <span className="mono" style={{ color: "#ffd24a", fontSize: "0.85rem", letterSpacing: "0.14em" }}>
                      {(question?.category || "INTERVIEW").toUpperCase()} • P{question?.priority || 1} ({question?.priority_label || "Priority"})
                    </span>
                    <span className="mono" style={{ color: phase === "prep" ? "#ffd24a" : "#34d399", fontWeight: 700 }}>
                      {phase === "prep" ? en.prepPhase : en.answeringPhase} • {phaseSecondsLeft}s
                    </span>
                  </div>

                  <div className="timer-bar-track" style={{ marginTop: "0.75rem" }}>
                    <div
                      className="timer-bar-fill"
                      style={{
                        width: `${phasePct}%`,
                        background: phase === "prep" ? "#ffd24a" : phaseSecondsLeft <= 15 ? "#ef4444" : "#34d399",
                      }}
                    />
                  </div>

                  <div
                    className={qIsArabic ? "ar-text" : ""}
                    style={{
                      marginTop: "1.5rem",
                      fontSize: "clamp(1.35rem, 2.5vw, 1.85rem)",
                      fontWeight: 700,
                      lineHeight: 1.45,
                    }}
                  >
                    {question?.question_text}
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "1.25rem" }}>
                  {phase === "prep" && (
                    <button type="button" className="btn-secondary-ghost" onClick={handleStartSpeaking}>
                      {en.startSpeakingBtn} / {ar.startSpeakingBtn}
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn-primary-red"
                    disabled={actionBusy}
                    onClick={() => handleNextQuestion(false)}
                    style={{ marginLeft: "auto" }}
                  >
                    {isFinalQuestion ? `${en.finishBtn} / ${ar.finishBtn}` : `${en.nextQuestionBtn} / ${ar.nextQuestionBtn}`}
                  </button>
                </div>
              </div>

              {/* Docked Self-View + Mic Meter */}
              <div className="rift-card" style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <div className="viewfinder-wrap">
                  <video ref={liveVideoRef} autoPlay muted playsInline className="viewfinder-video" />
                  <div
                    style={{
                      position: "absolute",
                      bottom: "8px",
                      left: "8px",
                      right: "8px",
                      padding: "0.4rem 0.65rem",
                      background: "rgba(4,3,10,0.82)",
                      borderLeft: "3px solid #d71f2f",
                      fontSize: "0.75rem",
                      color: "#fff",
                    }}
                  >
                    <span className="mono" style={{ color: "#ffd24a", display: "block" }}>BURNED ON VIDEO:</span>
                    <span className={qIsArabic ? "ar-text" : ""} style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {question?.question_text}
                    </span>
                  </div>
                </div>

                <div className="mic-meter">
                  {Array.from({ length: 16 }).map((_, idx) => {
                    const lit = media.micLevel >= (idx + 1) * (100 / 16);
                    return <div key={idx} className={`mic-bar ${lit ? (idx > 12 ? "is-hot" : "is-lit") : ""}`} />;
                  })}
                </div>
                {statusError && <p style={{ color: "#ff7a8a", fontSize: "0.9rem" }}>{statusError}</p>}
              </div>
            </div>

            {/* Hardware Disconnect Overlay */}
            {media.health.disconnected && (
              <div className="proctor-overlay" style={{ zIndex: 9998 }}>
                <div className="proctor-modal" style={{ borderColor: "#ffd24a", maxWidth: "620px", textAlign: "center" }}>
                  <h2 style={{ color: "#ffd24a", fontStyle: "normal" }}>{en.hwLostTitle}</h2>
                  <p style={{ marginTop: "0.5rem" }}>{en.hwLostDesc}</p>
                  <p className="ar-text" style={{ marginTop: "0.75rem", color: "#ffd24a", fontWeight: 700 }}>{ar.hwLostTitle}</p>
                  <p className="ar-text">{ar.hwLostDesc}</p>
                </div>
              </div>
            )}
          </>
        )}

        {/* STAGE 5: COMPLETING / COMPLETED / TERMINATED */}
        {(stage === "completing" || stage === "completed" || stage === "terminated") && (
          <div className="rift-card" style={{ textAlign: "center" }}>
            {stage === "completing" && (
              <>
                <h2 style={{ fontStyle: "normal" }}>Uploading & Finalizing Video…</h2>
                <p className="mono" style={{ marginTop: "0.5rem", color: "#ffd24a" }}>
                  Pending chunks: {uploadStats.pendingCount}
                </p>
              </>
            )}

            {stage === "completed" && (
              <div className="bilingual-grid">
                <div>
                  <h2 style={{ color: "#34d399", fontStyle: "normal" }}>{en.completedTitle}</h2>
                  <p style={{ marginTop: "0.5rem", color: "rgba(255,255,255,0.8)" }}>{en.completedDesc}</p>
                </div>
                <div className="ar-text">
                  <h2 style={{ color: "#34d399", fontStyle: "normal", fontFamily: "Cairo" }}>{ar.completedTitle}</h2>
                  <p style={{ marginTop: "0.5rem", color: "rgba(255,255,255,0.8)" }}>{ar.completedDesc}</p>
                </div>
              </div>
            )}

            {stage === "terminated" && (
              <div className="bilingual-grid">
                <div>
                  <h2 style={{ color: "#ef4444", fontStyle: "normal" }}>{en.terminatedTitle}</h2>
                  <p style={{ marginTop: "0.5rem", color: "rgba(255,255,255,0.8)" }}>{en.terminatedDesc}</p>
                </div>
                <div className="ar-text">
                  <h2 style={{ color: "#ef4444", fontStyle: "normal", fontFamily: "Cairo" }}>{ar.terminatedTitle}</h2>
                  <p style={{ marginTop: "0.5rem", color: "rgba(255,255,255,0.8)" }}>{ar.terminatedDesc}</p>
                </div>
              </div>
            )}

            {stage !== "completing" && (
              <div style={{ marginTop: "1.5rem", display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
                <Link to="/admin" className="btn-primary-red">{en.goAdminBtn} / {ar.goAdminBtn}</Link>
                <Link to="/" className="btn-secondary-ghost">{en.goHomeBtn} / {ar.goHomeBtn}</Link>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 10-SECOND FULLSCREEN PROCTORING WARNING OVERLAY */}
      {proctor.isViolationOpen && (stage === "studio" || stage === "live") && (
        <div className="proctor-overlay" role="alertdialog" aria-modal="true">
          <div className="proctor-modal">
            <div className="proctor-countdown">{proctor.secondsLeft.toFixed(1)}s</div>
            <p className="mono" style={{ textAlign: "center", color: "#ff7a8a", marginBottom: "1rem" }}>
              {en.proctorCountdownLabel} • Warnings Logged: {proctor.warningsCount}
            </p>

            <div className="bilingual-grid">
              <div>
                <h3 style={{ color: "#ef4444", fontStyle: "normal", fontSize: "1.25rem" }}>⚠️ {en.proctorTitle}</h3>
                <p style={{ marginTop: "0.5rem", color: "rgba(255,255,255,0.85)" }}>{en.proctorBody}</p>
              </div>
              <div className="ar-text">
                <h3 style={{ color: "#ef4444", fontStyle: "normal", fontFamily: "Cairo", fontSize: "1.25rem" }}>
                  ⚠️ {ar.proctorTitle}
                </h3>
                <p style={{ marginTop: "0.5rem", color: "rgba(255,255,255,0.85)" }}>{ar.proctorBody}</p>
              </div>
            </div>

            <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "center" }}>
              <button type="button" className="btn-primary-red" onClick={proctor.handleReturnToFullscreen}>
                {en.proctorReturnBtn} / {ar.proctorReturnBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
