import { useEffect, useRef } from "react";
import { isArabicText } from "./interviewI18n";

function wrapText(ctx, text, maxWidth) {
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

/**
 * Composites the live webcam feed + active question lower-third HUD onto an
 * offscreen 1280x720 <canvas> so the question being answered is burned directly
 * into the recorded video stream.
 */
export function useCanvasQuestionCompositor({
  sourceStream,
  question,
  questionNumber,
  totalQuestions,
  phase,
  phaseSecondsLeft,
  studentName,
}) {
  const canvasRef = useRef(null);
  const videoElRef = useRef(null);
  const compositedStreamRef = useRef(null);
  const stateRef = useRef({
    question,
    questionNumber,
    totalQuestions,
    phase,
    phaseSecondsLeft,
    studentName,
  });

  useEffect(() => {
    stateRef.current = {
      question,
      questionNumber,
      totalQuestions,
      phase,
      phaseSecondsLeft,
      studentName,
    };
  }, [question, questionNumber, totalQuestions, phase, phaseSecondsLeft, studentName]);

  useEffect(() => {
    if (!sourceStream) return;

    if (!canvasRef.current) {
      const c = document.createElement("canvas");
      c.width = 1280;
      c.height = 720;
      canvasRef.current = c;
    }

    if (!videoElRef.current) {
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      videoElRef.current = v;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const videoEl = videoElRef.current;
    videoEl.srcObject = sourceStream;
    videoEl.play().catch(() => {});

    const timer = setInterval(() => {
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;

      // Background + mirrored webcam feed
      ctx.fillStyle = "#04030a";
      ctx.fillRect(0, 0, w, h);

      if (videoEl.readyState >= 2) {
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoEl, 0, 0, w, h);
        ctx.restore();
      }

      const st = stateRef.current;

      // Top broadcast HUD bar
      ctx.fillStyle = "rgba(4, 3, 10, 0.72)";
      ctx.fillRect(0, 0, w, 54);
      ctx.fillStyle = "#d71f2f";
      ctx.fillRect(0, 52, w, 2);

      ctx.fillStyle = "#ff476a";
      ctx.beginPath();
      ctx.arc(28, 27, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "700 18px 'Share Tech Mono', monospace";
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      ctx.direction = "ltr";
      const headerLeft = `APEC 27 REC  |  ${st.studentName || "Applicant"}  |  Q${st.questionNumber || 1}/${st.totalQuestions || 1}`;
      ctx.fillText(headerLeft, 46, 33);

      const phaseLabel = st.phase === "prep" ? "PREP" : "ANSWERING";
      ctx.fillStyle = st.phase === "prep" ? "#ffd24a" : "#34d399";
      ctx.textAlign = "right";
      ctx.fillText(`${phaseLabel}  ${String(st.phaseSecondsLeft ?? 0).padStart(2, "0")}s`, w - 24, 33);

      // Bottom lower-third question banner burned onto video
      const qText = st.question?.question_text;
      if (qText) {
        const isAr = isArabicText(qText);
        ctx.fillStyle = "rgba(4, 3, 10, 0.84)";
        ctx.fillRect(24, h - 156, w - 48, 132);

        // Crimson accent bar
        ctx.fillStyle = "#d71f2f";
        ctx.fillRect(isAr ? w - 30 : 24, h - 156, 6, 132);

        // Category + Priority eyebrow
        ctx.font = "700 15px 'Share Tech Mono', monospace";
        ctx.fillStyle = "#ffd24a";
        ctx.textAlign = isAr ? "right" : "left";
        ctx.direction = "ltr";
        const catLine = `${(st.question.category || "INTERVIEW").toUpperCase()}  •  P${st.question.priority || 1}`;
        ctx.fillText(catLine, isAr ? w - 48 : 48, h - 126);

        // Question text (EN or AR)
        ctx.font = isAr ? "700 24px 'Cairo', sans-serif" : "600 23px 'Rajdhani', sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.direction = isAr ? "rtl" : "ltr";
        ctx.textAlign = isAr ? "right" : "left";

        const lines = wrapText(ctx, qText, w - 110);
        lines.forEach((line, idx) => {
          ctx.fillText(line, isAr ? w - 48 : 48, h - 92 + idx * 30);
        });
      }
    }, 1000 / 24);

    return () => clearInterval(timer);
  }, [sourceStream]);

  const getRecordingStream = () => {
    if (!sourceStream) return null;
    const canvas = canvasRef.current;
    if (canvas && typeof canvas.captureStream === "function") {
      const canvasStream = canvas.captureStream(24);
      const audioTracks = sourceStream.getAudioTracks();
      const combined = new MediaStream([...canvasStream.getVideoTracks(), ...audioTracks]);
      compositedStreamRef.current = combined;
      return combined;
    }
    return sourceStream;
  };

  return { getRecordingStream, previewCanvasRef: canvasRef };
}
