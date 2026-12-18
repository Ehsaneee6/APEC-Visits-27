// Single source of truth for APEC 27 crew referral codes.
// Fill in `name` for any code (e.g. "HR 1": "Full Name") to display real names
// in the Admin Dashboard leaderboard & student dossier cards.
export const CREW_CODE_MAP = {
  // HR
  "HR 1": { team: "HR", name: "" },
  "HR 2": { team: "HR", name: "" },
  "HR 3": { team: "HR", name: "" },
  "HR 4": { team: "HR", name: "" },
  "HR 5": { team: "HR", name: "" },
  "HR 6": { team: "HR", name: "" },
  "HR 7": { team: "HR", name: "" },
  "HR 8": { team: "HR", name: "" },

  // IT
  "IT 1": { team: "IT", name: "" },
  "IT 2": { team: "IT", name: "" },
  "IT 3": { team: "IT", name: "" },
  "IT 4": { team: "IT", name: "" },
  "IT 5": { team: "IT", name: "" },
  "IT 6": { team: "IT", name: "" },
  "IT 7": { team: "IT", name: "" },
  "IT 8": { team: "IT", name: "" },
  "IT 9": { team: "IT", name: "" },

  // FR
  "FR 1": { team: "FR", name: "" },
  "FR 2": { team: "FR", name: "" },
  "FR 3": { team: "FR", name: "" },
  "FR 4": { team: "FR", name: "" },
  "FR 5": { team: "FR", name: "" },
  "FR 6": { team: "FR", name: "" },
  "FR 7": { team: "FR", name: "" },
  "FR 8": { team: "FR", name: "" },
  "FR 9": { team: "FR", name: "" },
  "FR 10": { team: "FR", name: "" },
  "FR 11": { team: "FR", name: "" },
  "FR 12": { team: "FR", name: "" },

  // PR
  "PR 1": { team: "PR", name: "" },
  "PR 2": { team: "PR", name: "" },
  "PR 3": { team: "PR", name: "" },
  "PR 4": { team: "PR", name: "" },
  "PR 5": { team: "PR", name: "" },
  "PR 6": { team: "PR", name: "" },
  "PR 7": { team: "PR", name: "" },

  // MM
  "MM 1": { team: "MM", name: "" },
  "MM 2": { team: "MM", name: "" },
  "MM 3": { team: "MM", name: "" },
  "MM 4": { team: "MM", name: "" },
  "MM 5": { team: "MM", name: "" },
  "MM 6": { team: "MM", name: "" },

  // PM
  "PM 1": { team: "PM", name: "" },
  "PM 2": { team: "PM", name: "" },
  "PM 3": { team: "PM", name: "" },
  "PM 4": { team: "PM", name: "" },
  "PM 5": { team: "PM", name: "" },
  "PM 6": { team: "PM", name: "" },
  "PM 7": { team: "PM", name: "" },
  "PM 8": { team: "PM", name: "" },

  // LP
  "LP 1": { team: "LP", name: "" },
  "LP 2": { team: "LP", name: "" },
  "LP 3": { team: "LP", name: "" },
  "LP 4": { team: "LP", name: "" },
  "LP 5": { team: "LP", name: "" },
  "LP 6": { team: "LP", name: "" },
  "LP 7": { team: "LP", name: "" },
  "LP 8": { team: "LP", name: "" },
};

export const APEC_CREW_CODES = Object.keys(CREW_CODE_MAP);

export const CREW_OPTIONS = APEC_CREW_CODES.map((code) => ({
  value: code,
  label: code,
}));

export function getCrewMemberName(code) {
  const entry = CREW_CODE_MAP[String(code || "").trim()];
  return entry?.name?.trim() || "";
}
