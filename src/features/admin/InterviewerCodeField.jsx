import { HR_CREW_CODES } from "@/data/crewCodes";

export default function InterviewerCodeField({ value, onChange, disabled = false }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
      <span className="mono" style={{ fontSize: "0.85rem" }}>Interviewer Code *</span>
      <select
        required={!disabled}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Interviewer code"
        style={{
          height: "42px",
          background: "#140a10",
          color: "#fff",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: "4px",
          padding: "0 0.5rem",
        }}
      >
        <option value="" disabled>Select your HR code</option>
        {HR_CREW_CODES.map((code) => (
          <option key={code} value={code}>{code}</option>
        ))}
      </select>
    </label>
  );
}
