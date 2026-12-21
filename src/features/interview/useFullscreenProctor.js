import { useCallback, useEffect, useRef, useState } from "react";

const GRACE_MS = 10000;

function isMobileBrowser() {
  if (typeof navigator === "undefined") return false;
  return (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") ||
    (typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches))
  );
}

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
 * Monitors fullscreen, tab visibility, and (on desktop) window focus using an
 * in-site warning modal. On phones (where browser fullscreen APIs are limited
 * or trigger false blurs), it relies on actual site/tab leaves (visibilitychange)
 * and only enforces fullscreenchange if native fullscreen was entered.
 */
export function useFullscreenProctor({ active, onWarningLogged, onAutoTerminate }) {
  const [isViolationOpen, setIsViolationOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(10.0);
  const [warningsCount, setWarningsCount] = useState(0);
  const [violationReason, setViolationReason] = useState("fullscreen_exit");

  const leftAtRef = useRef(null);
  const terminatedRef = useRef(false);
  const enteredNativeFsRef = useRef(false);
  const blurTimerRef = useRef(null);
  const baseViewportHeightRef = useRef(0);
  const baseViewportWidthRef = useRef(0);
  const onWarnRef = useRef(onWarningLogged);
  const onTermRef = useRef(onAutoTerminate);
  const mobile = isMobileBrowser();

  useEffect(() => {
    onWarnRef.current = onWarningLogged;
    onTermRef.current = onAutoTerminate;
  }, [onWarningLogged, onAutoTerminate]);

  const enterFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenEnabled && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        enteredNativeFsRef.current = true;
      }
      return true;
    } catch {
      enteredNativeFsRef.current = false;
      return true; // fall back to in-site fullscreen layout on phones
    }
  }, []);

  const exitFullscreenSafe = useCallback(async () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    } finally {
      enteredNativeFsRef.current = false;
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

  const isSplitScreen = useCallback(() => {
    if (!mobile || typeof window === "undefined") return false;
    const activeTag = document.activeElement?.tagName;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(activeTag)) return false;

    const baseH = baseViewportHeightRef.current || window.innerHeight;
    const baseW = baseViewportWidthRef.current || window.innerWidth;
    const heightShrank = baseH > 0 && window.innerHeight < baseH * 0.68;
    const widthShrank = baseW > 0 && window.innerWidth < baseW * 0.72;

    return heightShrank || widthShrank;
  }, [mobile]);

  const checkReturn = useCallback(() => {
    if (!active || terminatedRef.current || leftAtRef.current === null) return;

    const requireNativeFs = !mobile
      ? Boolean(document.fullscreenEnabled)
      : Boolean(document.fullscreenEnabled && enteredNativeFsRef.current);

    const fsOk = !requireNativeFs || Boolean(document.fullscreenElement);
    const visOk = !document.hidden;
    const focusOk = document.hasFocus();
    const splitOk = !isSplitScreen();

    if (fsOk && visOk && focusOk && splitOk) {
      leftAtRef.current = null;
      setIsViolationOpen(false);
      setSecondsLeft(10.0);
    }
  }, [active, mobile, isSplitScreen]);

  useEffect(() => {
    if (!active) {
      leftAtRef.current = null;
      setIsViolationOpen(false);
      setSecondsLeft(10.0);
      return;
    }

    terminatedRef.current = false;
    baseViewportHeightRef.current = Math.max(window.innerHeight, baseViewportHeightRef.current);
    baseViewportWidthRef.current = Math.max(window.innerWidth, baseViewportWidthRef.current);

    const onFsChange = () => {
      if (document.fullscreenElement) {
        enteredNativeFsRef.current = true;
        checkReturn();
        return;
      }

      if (!mobile && document.fullscreenEnabled) {
        triggerViolation("fullscreen_exit");
      } else if (mobile && enteredNativeFsRef.current) {
        triggerViolation("fullscreen_exit");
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
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
      // Debounce briefly on phones to ignore transient UI taps while catching split-screen app switches
      blurTimerRef.current = setTimeout(() => {
        if (!document.hasFocus()) {
          triggerViolation("window_blur");
        }
      }, mobile ? 350 : 0);
    };

    const onFocus = () => {
      if (blurTimerRef.current) {
        clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
      checkReturn();
    };

    const onResize = () => {
      if (isSplitScreen()) {
        triggerViolation("split_screen_detected");
      } else {
        checkReturn();
      }
    };

    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("visibilitychange", onVisChange);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    window.addEventListener("resize", onResize);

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
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("resize", onResize);
    };
  }, [active, mobile, triggerViolation, checkReturn, isSplitScreen]);

  const handleReturnToFullscreen = useCallback(async () => {
    await enterFullscreen();
    // On phones where native fullscreen isn't supported, dismiss the in-site warning cleanly
    if (mobile && !document.hidden) {
      leftAtRef.current = null;
      setIsViolationOpen(false);
      setSecondsLeft(10.0);
      return;
    }
    checkReturn();
  }, [enterFullscreen, checkReturn, mobile]);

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
