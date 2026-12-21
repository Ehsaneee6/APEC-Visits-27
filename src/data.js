// Shared content for the APEC Visits registration home page.
// All copy is mock content so the team can swap in real details later.

const PUBLIC_BASE_URL = import.meta.env.BASE_URL;

export const REGISTRATION_URL = "/apply";

export const DISCIPLINES = [
  {
    id: "electrical",
    code: "EE",
    name: "Electrical",
    color: "#d71f2f",
    subs: ["Power", "Communication", "Computer", "Energy"],
  },
  {
    id: "mechanical",
    code: "ME",
    name: "Mechanical",
    color: "#ef4444",
    subs: ["Mechatronics", "Automotive", "Production", "Power"],
  },
  {
    id: "civil",
    code: "CE",
    name: "Civil",
    color: "#ffffff",
    subs: ["Structural", "Irrigation & Hydraulics", "Public Services & Infrastructure"],
  },
  {
    id: "architecture",
    code: "AR",
    name: "Architecture",
    color: "#9ca3af",
    subs: ["Architectural Design", "Urban Planning"],
  },
];

export const FAQS = [
  {
    q: "Who can register for APEC Visits?",
    a: "Any Ain Shams Engineering student, from freshman to senior, across Electrical, Mechanical, Civil and Architecture. You register to the destination that fits your track.",
  },
  {
    q: "How is my destination chosen?",
    a: "You pick a preference when you register. You're matched with a company based on your preference, major, year and the seats each company has for that round.",
  },
  {
    q: "What should I bring on the day?",
    a: "Your Ain Shams University ID, comfortable site clothing and the assembly details from your clearance message. Arrive 15 minutes before departure.",
  },
  {
    q: "When do results come out?",
    a: "Status updates are shared through your APEC registration dossier as seats are finalized. Accepted, interview and pending records are all communicated there.",
  },
];

export const PARTNERS = [
  {
    name: "Alumil",
    role: "Partner",
    src: `${PUBLIC_BASE_URL}logos/alumil-logo.png`,
    href: "https://www.alumil.com/egypt/homeowners",
  },
  {
    name: "Siemens",
    role: "Sponsor",
    src: `${PUBLIC_BASE_URL}logos/Siemens-Logo.png`,
    href: "https://www.siemens.com/en-us/",
  },
];
