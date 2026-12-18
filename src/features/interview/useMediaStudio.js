import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Manages 720p@24fps camera + echo-cancelled microphone capture, live mic RMS meter,
 * device selection, and periodic hardware watchdog (disconnect, covered lens, dead mic).
 */
export function useMediaStudio({ monitorActive = false, isAnsweringPhase = false, onDeviceLost } = {}) {
  const [stream, setStream] = useState(null);
  const [devices, setDevices] = useState({ cameras: [], mics: [] });
  const [selectedCam, setSelectedCam] = useState("");
  const [selectedMic, setSelectedMic] = useState("");
  const [micLevel, setMicLevel] = useState(0);
  const [error, setError] = useState("");
  const [health, setHealth] = useState({
    cameraOk: false,
    micOk: false,
    cameraDark: false,
    micSilent: false,
    disconnected: false,
  });

  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const probeVideoRef = useRef(null);
  const darkSinceRef = useRef(null);
  const silentSinceRef = useRef(null);
  const onLostRef = useRef(onDeviceLost);

  useEffect(() => {
    onLostRef.current = onDeviceLost;
  }, [onDeviceLost]);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices({
        cameras: all.filter((d) => d.kind === "videoinput"),
        mics: all.filter((d) => d.kind === "audioinput"),
      });
    } catch {
      // ignore
    }
  }, []);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStream(null);
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  const setupAudioMeter = useCallback((mediaStream) => {
    try {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(mediaStream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
    } catch {
      // ignore audio meter init failure
    }
  }, []);

  const startMedia = useCallback(
    async ({ camId = selectedCam, micId = selectedMic } = {}) => {
      setError("");
      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }

        const constraints = {
          video: {
            ...(camId ? { deviceId: { exact: camId } } : {}),
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 24, max: 30 },
          },
          audio: {
            ...(micId ? { deviceId: { exact: micId } } : {}),
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        };

        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = mediaStream;
        setStream(mediaStream);
        setupAudioMeter(mediaStream);
        await refreshDevices();

        setHealth((h) => ({ ...h, cameraOk: true, micOk: true, disconnected: false }));
        return mediaStream;
      } catch (err) {
        setError(err?.message || "Could not access camera and microphone.");
        setHealth((h) => ({ ...h, cameraOk: false, micOk: false }));
        return null;
      }
    },
    [selectedCam, selectedMic, refreshDevices, setupAudioMeter],
  );

  // Live audio RMS meter loop
  useEffect(() => {
    if (!stream) {
      setMicLevel(0);
      return;
    }

    const buf = new Uint8Array(128);
    const id = setInterval(() => {
      const analyser = analyserRef.current;
      if (!analyser) return;
      analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / buf.length);
      const pct = Math.min(100, Math.round(rms * 360));
      setMicLevel(pct);
    }, 100);

    return () => clearInterval(id);
  }, [stream]);

  // Periodic Hardware Watchdog (tracks + covered camera + dead mic)
  useEffect(() => {
    if (!stream) return;

    const handleEnded = () => {
      setHealth((h) => ({ ...h, disconnected: true, cameraOk: false, micOk: false }));
      if (monitorActive) {
        onLostRef.current?.();
        startMedia();
      }
    };

    stream.getTracks().forEach((track) => {
      track.addEventListener("ended", handleEnded);
    });

    if (!probeVideoRef.current) {
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      probeVideoRef.current = v;
    }
    probeVideoRef.current.srcObject = stream;
    probeVideoRef.current.play().catch(() => {});

    const probeCanvas = document.createElement("canvas");
    probeCanvas.width = 32;
    probeCanvas.height = 18;
    const probeCtx = probeCanvas.getContext("2d", { willReadFrequently: true });

    const watchdog = setInterval(() => {
      const vTrack = stream.getVideoTracks()[0];
      const aTrack = stream.getAudioTracks()[0];

      const camLive = Boolean(vTrack && vTrack.readyState === "live" && vTrack.enabled && !vTrack.muted);
      const micLive = Boolean(aTrack && aTrack.readyState === "live" && aTrack.enabled && !aTrack.muted);

      if ((!camLive || !micLive) && monitorActive) {
        setHealth((h) => ({ ...h, cameraOk: camLive, micOk: micLive, disconnected: true }));
        onLostRef.current?.();
        startMedia();
        return;
      }

      let isDark = false;
      if (probeCtx && probeVideoRef.current?.readyState >= 2) {
        try {
          probeCtx.drawImage(probeVideoRef.current, 0, 0, 32, 18);
          const pixels = probeCtx.getImageData(0, 0, 32, 18).data;
          let totalLuma = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            totalLuma += (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
          }
          const avg = totalLuma / (pixels.length / 4);
          if (avg < 4) {
            darkSinceRef.current = darkSinceRef.current || Date.now();
            isDark = Date.now() - darkSinceRef.current > 4000;
          } else {
            darkSinceRef.current = null;
          }
        } catch {
          // ignore
        }
      }

      let isSilent = false;
      if (monitorActive && isAnsweringPhase && micLevel < 2) {
        silentSinceRef.current = silentSinceRef.current || Date.now();
        isSilent = Date.now() - silentSinceRef.current > 6000;
      } else {
        silentSinceRef.current = null;
      }

      setHealth({
        cameraOk: camLive,
        micOk: micLive,
        cameraDark: isDark,
        micSilent: isSilent,
        disconnected: false,
      });
    }, 1500);

    return () => {
      clearInterval(watchdog);
      stream.getTracks().forEach((track) => {
        track.removeEventListener("ended", handleEnded);
      });
    };
  }, [stream, monitorActive, isAnsweringPhase, micLevel, startMedia]);

  useEffect(() => () => stopStream(), [stopStream]);

  return {
    stream,
    devices,
    selectedCam,
    setSelectedCam,
    selectedMic,
    setSelectedMic,
    micLevel,
    error,
    health,
    startMedia,
    stopStream,
  };
}
