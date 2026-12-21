import { apiRequest } from "./apiClient";

export function pickSupportedRecorderMime() {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4",
  ];
  return candidates.find((mime) => MediaRecorder.isTypeSupported(mime)) || "";
}

async function computeSha256(blob) {
  if (!crypto?.subtle) return null;
  try {
    const buf = await blob.arrayBuffer();
    const hash = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return null;
  }
}

/**
 * Uploads MediaRecorder 5s video segments directly to the backend server storage API
 * with in-memory retry & missing-segment reconciliation (no browser IndexedDB storage).
 */
export function createSegmentedUploader({ meetingUuid, recordingUuid, interviewToken, onProgress }) {
  let nextIndex = 0;
  let uploadedCount = 0;
  let pendingCount = 0;
  const inFlight = new Set();
  const pendingRetryBuffers = new Map();

  const notify = () => {
    onProgress?.({ totalCreated: nextIndex, uploadedCount, pendingCount });
  };

  async function uploadWithRetry(index, blob, durationMs, sha256) {
    const delays = [1000, 3000, 8000, 15000];
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        const form = new FormData();
        form.append("segment", blob, `part_${index}.webm`);
        form.append("segment_index", String(index));
        form.append("duration_ms", String(durationMs));
        if (sha256) form.append("sha256", sha256);

        await apiRequest(`/api/interviews/${meetingUuid}/recordings/${recordingUuid}/segments`, {
          method: "POST",
          body: form,
          interviewToken,
        });
        uploadedCount += 1;
        pendingRetryBuffers.delete(index);
        return;
      } catch (err) {
        if (attempt === delays.length) throw err;
        await new Promise((r) => setTimeout(r, delays[attempt]));
      }
    }
  }

  function enqueueBlob(blob, durationMs = 5000) {
    if (!blob || blob.size === 0) return;
    const index = nextIndex++;
    pendingCount += 1;
    notify();

    const task = (async () => {
      const sha256 = await computeSha256(blob);
      pendingRetryBuffers.set(index, { blob, durationMs, sha256 });
      await uploadWithRetry(index, blob, durationMs, sha256);
    })()
      .catch(() => {
        // Missing chunks are reconciled from memory on finalize()
      })
      .finally(() => {
        pendingCount = Math.max(0, pendingCount - 1);
        inFlight.delete(task);
        notify();
      });

    inFlight.add(task);
  }

  async function finalize({ terminationReason = null } = {}) {
    await Promise.allSettled([...inFlight]);

    if (nextIndex === 0) {
      return { totalSegments: 0 };
    }

    try {
      const res = await apiRequest(`/api/interviews/${meetingUuid}/complete`, {
        method: "POST",
        interviewToken,
        body: {
          recording_uuid: recordingUuid,
          total_segments: nextIndex,
          termination_reason: terminationReason,
        },
      });
      pendingRetryBuffers.clear();
      return res;
    } catch (err) {
      if (err?.status === 422 && Array.isArray(err.data?.missing_segments)) {
        for (const missingIdx of err.data.missing_segments) {
          const cached = pendingRetryBuffers.get(missingIdx);
          if (cached?.blob) {
            await uploadWithRetry(missingIdx, cached.blob, cached.durationMs || 5000, cached.sha256);
          }
        }
        const retryRes = await apiRequest(`/api/interviews/${meetingUuid}/complete`, {
          method: "POST",
          interviewToken,
          body: {
            recording_uuid: recordingUuid,
            total_segments: nextIndex,
            allow_partial: true,
            termination_reason: terminationReason,
          },
        });
        pendingRetryBuffers.clear();
        return retryRes;
      }
      throw err;
    }
  }

  return {
    enqueueBlob,
    finalize,
    getStats: () => ({ totalCreated: nextIndex, uploadedCount, pendingCount }),
  };
}
