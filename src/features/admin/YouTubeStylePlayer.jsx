import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const SPEEDS = [0.5, 1, 1.25, 1.5, 2];

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function YouTubeStylePlayer({ src, poster, chapters = [], externalSeekSec = null, onTimeUpdate }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPct, setBufferedPct] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoverInfo, setHoverInfo] = useState(null); // { pct, time, chapterTitle }

  useEffect(() => {
    if (externalSeekSec !== null && externalSeekSec !== undefined && videoRef.current) {
      videoRef.current.currentTime = externalSeekSec;
      videoRef.current.play().catch(() => {});
    }
  }, [externalSeekSec]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const activeChapter = useMemo(() => {
    if (!chapters.length) return null;
    let current = chapters[0];
    for (const ch of chapters) {
      if (typeof ch.video_start_offset_sec === "number" && currentTime >= ch.video_start_offset_sec) {
        current = ch;
      }
    }
    return current;
  }, [chapters, currentTime]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, []);

  const skip = useCallback((delta) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(v.duration || duration || 0, v.currentTime + delta));
  }, [duration]);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    setMuted(next);
  }, [muted]);

  const handleVolumeChange = (e) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setMuted(val === 0);
    }
  };

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(speed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setSpeed(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // ignore
    }
  };

  const togglePiP = async () => {
    const v = videoRef.current;
    if (!v || !document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await v.requestPictureInPicture();
      }
    } catch {
      // ignore
    }
  };

  const getSeekTimeFromEvent = (e) => {
    const bar = progressRef.current;
    if (!bar || !duration) return { pct: 0, time: 0 };
    const rect = bar.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    return { pct: pct * 100, time: pct * duration };
  };

  const handleSeekClick = (e) => {
    const { time } = getSeekTimeFromEvent(e);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleProgressHover = (e) => {
    const { pct, time } = getSeekTimeFromEvent(e);
    let chLabel = "";
    for (let i = 0; i < chapters.length; i++) {
      if (typeof chapters[i].video_start_offset_sec === "number" && time >= chapters[i].video_start_offset_sec) {
        chLabel = `Q${i + 1}: ${chapters[i].category || "Question"}`;
      }
    }
    setHoverInfo({ pct, time, chapterTitle: chLabel });
  };

  const handleKeyDown = (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    if (e.key === " " || e.key.toLowerCase() === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "j") {
      e.preventDefault();
      skip(-10);
    } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "l") {
      e.preventDefault();
      skip(10);
    } else if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      toggleMute();
    } else if (e.key.toLowerCase() === "f") {
      e.preventDefault();
      toggleFullscreen();
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      className={`yt-player ${playing ? "is-playing" : "is-paused"}`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        playsInline
        className="yt-video"
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          const d = e.currentTarget.duration;
          setCurrentTime(t);
          if (Number.isFinite(d) && d > 0) {
            setDuration(d);
            const buf = e.currentTarget.buffered;
            if (buf.length > 0) {
              setBufferedPct(Math.min(100, (buf.end(buf.length - 1) / d) * 100));
            }
          }
          onTimeUpdate?.(t);
        }}
      />

      {/* Big Center Play Button when paused */}
      {!playing && (
        <button type="button" className="yt-center-play" onClick={togglePlay} aria-label="Play video">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      )}

      {/* Bottom YouTube Controls Overlay */}
      <div className="yt-controls" onClick={(e) => e.stopPropagation()}>
        {/* Scrubbing Bar with Chapter Markers */}
        <div
          ref={progressRef}
          className="yt-progress-wrap"
          onClick={handleSeekClick}
          onMouseMove={handleProgressHover}
          onMouseLeave={() => setHoverInfo(null)}
        >
          {hoverInfo && (
            <div className="yt-hover-tooltip" style={{ left: `${hoverInfo.pct}%` }}>
              <span className="mono">{formatTime(hoverInfo.time)}</span>
              {hoverInfo.chapterTitle && <span> • {hoverInfo.chapterTitle}</span>}
            </div>
          )}

          <div className="yt-progress-track">
            <div className="yt-progress-buffer" style={{ width: `${bufferedPct}%` }} />
            <div className="yt-progress-fill" style={{ width: `${progressPct}%` }} />
            {duration > 0 &&
              chapters.map((ch, idx) => {
                if (typeof ch.video_start_offset_sec !== "number" || ch.video_start_offset_sec === 0) return null;
                const leftPct = Math.min(99, (ch.video_start_offset_sec / duration) * 100);
                return <div key={ch.id || idx} className="yt-chapter-tick" style={{ left: `${leftPct}%` }} />;
              })}
            <div className="yt-progress-thumb" style={{ left: `${progressPct}%` }} />
          </div>
        </div>

        {/* Control Buttons Row */}
        <div className="yt-btn-row">
          <div className="yt-btn-group">
            <button type="button" className="yt-btn" onClick={togglePlay} title="Play / Pause (Space)">
              {playing ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button type="button" className="yt-btn mono" onClick={() => skip(-10)} title="Rewind 10s (J)">
              -10s
            </button>
            <button type="button" className="yt-btn mono" onClick={() => skip(10)} title="Forward 10s (L)">
              +10s
            </button>

            <div className="yt-volume-wrap">
              <button type="button" className="yt-btn" onClick={toggleMute} title="Mute (M)">
                {muted || volume === 0 ? "🔇" : volume < 0.5 ? "🔉" : "🔊"}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={handleVolumeChange}
                className="yt-volume-slider"
                aria-label="Volume"
              />
            </div>

            <span className="yt-time mono">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            {activeChapter && (
              <span className="yt-active-chapter">
                • {activeChapter.category}
              </span>
            )}
          </div>

          <div className="yt-btn-group">
            <button type="button" className="yt-btn mono" onClick={cycleSpeed} title="Playback Speed">
              {speed}x
            </button>
            {document.pictureInPictureEnabled && (
              <button type="button" className="yt-btn" onClick={togglePiP} title="Picture in Picture">
                ⧉
              </button>
            )}
            <button type="button" className="yt-btn" onClick={toggleFullscreen} title="Fullscreen (F)">
              {isFullscreen ? "⤢" : "⛶"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
