import { apiRequest } from "./apiClient";

const DB_NAME = "apec27_interview_chunks";
const STORE_NAME = "segments";

function openChunkDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return resolve(null);
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveSegmentToIdb(key, record) {
  try {
    const db = await openChunkDb();
    if (!db) return;
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put({ key, ...record });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // non-fatal if storage restricted
  }
}

async function getSegmentFromIdb(key) {
  try {
    const db = await openChunkDb();
    if (!db) return null;
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function deleteRecordingFromIdb(recordingUuid) {
  try {
    const db = await openChunkDb();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          if (String(cursor.key).startsWith(`${recordingUuid}:`)) {
            cursor.delete();
          }
          cursor.continue();
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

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
 * Manages MediaRecorder 5s segmented uploads with IndexedDB persistence,
 * exponential-backoff retries, and missing-segment reconciliation on complete.
 */
export function createSegmentedUploader({ meetingUuid, recordingUuid, interviewToken, onProgress }) {
  let nextIndex = 0;
  let uploadedCount = 0;
  let pendingCount = 0;
  const inFlight = new Set();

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
      await saveSegmentToIdb(`${recordingUuid}:${index}`, { blob, durationMs, sha256 });
      await uploadWithRetry(index, blob, durationMs, sha256);
    })()
      .catch(() => {
        // Missing chunks are reconciled on complete()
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
      await deleteRecordingFromIdb(recordingUuid);
      return res;
    } catch (err) {
      if (err?.status === 422 && Array.isArray(err.data?.missing_segments)) {
        for (const missingIdx of err.data.missing_segments) {
          const cached = await getSegmentFromIdb(`${recordingUuid}:${missingIdx}`);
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
        await deleteRecordingFromIdb(recordingUuid);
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
