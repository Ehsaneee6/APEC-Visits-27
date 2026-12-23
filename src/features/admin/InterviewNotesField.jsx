import { useEffect, useState } from "react";
import { INTERVIEW_NOTES_MAX_LENGTH } from "./evaluationApi";

export default function InterviewNotesField({
  value,
  onChange,
  photo,
  onPhotoChange,
  existingPhotoUrl,
}) {
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState("");

  useEffect(() => {
    if (!photo) {
      setSelectedPhotoUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(photo);
    setSelectedPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const previewUrl = selectedPhotoUrl || existingPhotoUrl;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        <span className="mono" style={{ fontSize: "0.85rem" }}>Interviewer Notes *</span>
        <textarea
          rows={3}
          maxLength={INTERVIEW_NOTES_MAX_LENGTH}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Write your feedback on the student's answers..."
          style={{ width: "100%", padding: "0.65rem", background: "#140a10", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "4px" }}
        />
        <span className="mono" style={{ alignSelf: "flex-end", fontSize: "0.72rem", color: "#a1a1aa" }}>
          {value.length.toLocaleString()} / {INTERVIEW_NOTES_MAX_LENGTH.toLocaleString()}
        </span>
      </label>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
        <span className="mono" style={{ fontSize: "0.82rem" }}>Interview Photo (optional)</span>
        <input
          type="file"
          accept="image/*"
          aria-label="Upload interview photo"
          onChange={(event) => {
            onPhotoChange(event.target.files?.[0] || null);
            event.target.value = "";
          }}
          style={{ color: "#d4d4d8", fontSize: "0.8rem" }}
        />
        {photo && (
          <button
            type="button"
            className="admin-tab"
            onClick={() => onPhotoChange(null)}
            style={{ alignSelf: "flex-start" }}
          >
            Remove selected photo
          </button>
        )}
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Interview notes attachment"
            style={{ maxWidth: "100%", maxHeight: "220px", objectFit: "contain", objectPosition: "left", borderRadius: "4px", border: "1px solid rgba(255,255,255,0.2)" }}
          />
        )}
      </div>
    </div>
  );
}
