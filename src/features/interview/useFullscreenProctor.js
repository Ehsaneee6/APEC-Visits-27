import { useCallback, useEffect, useRef, useState } from "react";

const GRACE_MS = 10000;

function playBeep(freq = 660, duration = 0.16) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), 300);
  } catch {
    // ignore audio restrictions
  }
}

/**
 * Monitors fullscreen, tab visibility, and window focus.
 * - Every exit immediately logs a warning (calls onWarningLogged) and starts a 10s countdown.
 * - Staying outside > 10.0s fires onAutoTerminate.
 */
export function useFullscreenProctor({ active, onWarningLogged, onAutoTerminate }) {
  const [isViolationOpen, setIsViolationOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(10.0);
  const [warningsCount, setWarningsCount] = useState(0);
  const [violationReason, setViolationReason] = useState("fullscreen_exit");

  const leftAtRef = useRef(null);
  const terminatedRef = useRef(false);
  const onWarnRef = useRef(onWarningLogged);
  const onTermRef = useRef(onAutoTerminate);

  useEffect(() => {
    onWarnRef.current = onWarningLogged;
    onTermRef.current = onAutoTerminate;
  }, [onWarningLogged, onAutoTerminate]);

  const enterFullscreen = useCallback(async () => {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  const exitFullscreenSafe = useCallback(async () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  }, []);

  const triggerViolation = useCallback(
    (reason) => {
      if (!active || terminatedRef.current) return;
      if (leftAtRef.current !== null) return; // already in active grace window

      leftAtRef.current = Date.now();
      setViolationReason(reason);
      setSecondsLeft(10.0);
      setIsViolationOpen(true);
      setWarningsCount((prev) => prev + 1);
      playBeep(740, 0.22);
      onWarnRef.current?.({ type: reason });
    },
    [active],
  );

  const checkReturn = useCallback(() => {
    if (!active || terminatedRef.current || leftAtRef.current === null) return;

    const fsOk = !document.fullscreenEnabled || Boolean(document.fullscreenElement);
    const visOk = !document.hidden;
    const focusOk = document.hasFocus();

    if (fsOk && visOk && focusOk) {
      leftAtRef.current = null;
      setIsViolationOpen(false);
      setSecondsLeft(10.0);
    }
  }, [active]);

  useEffect(() => {
    if (!active) {
      leftAtRef.current = null;
      setIsViolationOpen(false);
      setSecondsLeft(10.0);
      return;
    }

    terminatedRef.current = false;

    const onFsChange = () => {
      if (document.fullscreenEnabled && !document.fullscreenElement) {
        triggerViolation("fullscreen_exit");
      } else {
        checkReturn();
      }
    };

    const onVisChange = () => {
      if (document.hidden) {
        triggerViolation("tab_hidden");
      } else {
        checkReturn();
      }
    };

    const onBlur = () => {
      triggerViolation("window_blur");
    };

    const onFocus = () => {
      checkReturn();
    };

    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("visibilitychange", onVisChange);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);

    const ticker = setInterval(() => {
      if (leftAtRef.current === null || terminatedRef.current) return;
      const elapsed = Date.now() - leftAtRef.current;
      const remaining = Math.max(0, (GRACE_MS - elapsed) / 1000);
      setSecondsLeft(Number(remaining.toFixed(1)));

      if (elapsed >= GRACE_MS) {
        terminatedRef.current = true;
        clearInterval(ticker);
        playBeep(440, 0.35);
        onTermRef.current?.();
      }
    }, 100);

    return () => {
      clearInterval(ticker);
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [active, triggerViolation, checkReturn]);

  const handleReturnToFullscreen = useCallback(async () => {
    await enterFullscreen();
    checkReturn();
  }, [enterFullscreen, checkReturn]);

  return {
    isViolationOpen,
    secondsLeft,
    warningsCount,
    violationReason,
    enterFullscreen,
    exitFullscreenSafe,
    handleReturnToFullscreen,
  };
}
