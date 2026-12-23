// Single source of truth for APEC 27 crew referral codes & names (from All Members sheet).
export const CREW_CODE_MAP = {
  // HR
  "HR 1": { team: "HR", name: "Malak Waleed Moustafa Rashad Elhamady" },
  "HR 2": { team: "HR", name: "Esraa Ali Mohamed" },
  "HR 3": { team: "HR", name: "Mohab Essam Shawky" },
  "HR 4": { team: "HR", name: "Mawada Rabie Mostafa Ibrahim Mohammed Ruziek" },
  "HR 5": { team: "HR", name: "Haneen Waleed Mohamed Shalaby" },
  "HR 6": { team: "HR", name: "Rodina Youssef" },
  "HR 7": { team: "HR", name: "maram ahmed sallam" },
  "HR 8": { team: "HR", name: "Mostafa Halim" },

  // IT
  "IT 1": { team: "IT", name: "Anas Hany" },
  "IT 2": { team: "IT", name: "Moaz Hassan Hamdy" },
  "IT 3": { team: "IT", name: "Hoda Hamdi Abdeen" },
  "IT 4": { team: "IT", name: "Hadi Mohamed Farouq Zeid" },
  "IT 5": { team: "IT", name: "Kareem Ahmed Talat Elbayoumy" },
  "IT 6": { team: "IT", name: "Zeyad Mohammed Basyouni Khattab Hamed" },
  "IT 7": { team: "IT", name: "George shenoda asaad" },
  "IT 8": { team: "IT", name: "Abdelrahman Ahmed Samir" },
  "IT 9": { team: "IT", name: "Amira Yehia Helmy Mohammed" },

  // FR
  "FR 1": { team: "FR", name: "Anas Ayman Helmy" },
  "FR 2": { team: "FR", name: "Jana Ahmed Mohamed Elsayed Mohamed Ali" },
  "FR 3": { team: "FR", name: "Mohamed Yehia Shakoura" },
  "FR 4": { team: "FR", name: "Mohamed Moataz" },
  "FR 5": { team: "FR", name: "Ammar Ramdan Ragab" },
  "FR 6": { team: "FR", name: "Belal Mohamed" },
  "FR 7": { team: "FR", name: "Ahmed Ayman Zahran" },
  "FR 8": { team: "FR", name: "Zyad Mohamed Mostafa Mohamed" },
  "FR 9": { team: "FR", name: "Faris Elsayed Said" },
  "FR 10": { team: "FR", name: "Youssef Emil" },
  "FR 11": { team: "FR", name: "Doaa Ayman Mohamed Morgan" },
  "FR 12": { team: "FR", name: "Julie Maged" },

  // PR
  "PR 1": { team: "PR", name: "Verina Erian Ayad sedhom" },
  "PR 2": { team: "PR", name: "Fatma Samer Afify" },
  "PR 3": { team: "PR", name: "Adam Amr Ahmed Mohamed" },
  "PR 4": { team: "PR", name: "Youssef Samir Saad" },
  "PR 5": { team: "PR", name: "Ali Ahmed Doha" },
  "PR 6": { team: "PR", name: "Rawan Ahmed" },
  "PR 7": { team: "PR", name: "Zeyad Amr Nazih" },

  // MM
  "MM 1": { team: "MM", name: "Mohamed Ezzat Atia" },
  "MM 2": { team: "MM", name: "Heba Hassan badawy Hassan" },
  "MM 3": { team: "MM", name: "Mohamed Hatem Mohamed" },
  "MM 4": { team: "MM", name: "Alaa kassem allam" },
  "MM 5": { team: "MM", name: "Noha Ahmed Ali" },
  "MM 6": { team: "MM", name: "Nour ali mohamed" },

  // PM
  "PM 1": { team: "PM", name: "Noura Muhammed Ezzat Muhammed" },
  "PM 2": { team: "PM", name: "Abdullah Mohamed Abdulmonem" },
  "PM 3": { team: "PM", name: "Amr Emad" },
  "PM 4": { team: "PM", name: "Youssef Mostafa Hamada" },
  "PM 5": { team: "PM", name: "Andrew Ashraf Kamal Sadek" },
  "PM 6": { team: "PM", name: "Kirollos Adel" },
  "PM 7": { team: "PM", name: "Ahmed Waleed Saeed Fahmy" },
  "PM 8": { team: "PM", name: "Milania Milad" },

  // LP
  "LP 1": { team: "LP", name: "Yehia Tarek Abd EL-Fatah EL-Said" },
  "LP 2": { team: "LP", name: "John Ramzy Atya" },
  "LP 3": { team: "LP", name: "Ahmed Mostafa Saber" },
  "LP 4": { team: "LP", name: "Khaled Ahmed Fouad" },
  "LP 5": { team: "LP", name: "Ahmed Ehab Sayed Abdelmontaser" },
  "LP 6": { team: "LP", name: "Youhanna sameh adly asaad" },
  "LP 7": { team: "LP", name: "Mai Mohamed Sayed" },
  "LP 8": { team: "LP", name: "Ahmed deyaa saleh" },
};

export const APEC_CREW_CODES = Object.keys(CREW_CODE_MAP);
export const HR_CREW_CODES = APEC_CREW_CODES.filter((code) => CREW_CODE_MAP[code].team === "HR");

export const CREW_OPTIONS = APEC_CREW_CODES.map((code) => ({
  value: code,
  label: code,
}));

export function getCrewMemberName(code) {
  const entry = CREW_CODE_MAP[String(code || "").trim()];
  return entry?.name?.trim() || "";
}
