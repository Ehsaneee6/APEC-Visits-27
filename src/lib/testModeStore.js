const STORAGE_KEY = "apec27_test_mode_db_v3";

// Test Mode does NOT persist recorded videos in browser storage (IndexedDB).
// All real video saving and retrieval go strictly through the backend server storage API.
const sessionSegments = new Map();

async function ensureSampleDemoVideoUrl(recUuid) {
  void recUuid;
  return null;
}

export function isTestModeEnabled() {
  return import.meta.env.VITE_TEST_MODE === "true";
}

function makeUuid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function getCairoDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function createInitialDb() {
  const now = new Date();
  const todayIso = now.toISOString();
  const yesterdayIso = new Date(now.getTime() - 86400000).toISOString();

  const categories = [
    {
      id: 1,
      name: "1. Introduction",
      slug: "apec-base-introduction",
      description: "1 minute — Introduce yourself, academic background, and interests.",
      display_order: 1,
      max_questions_per_interview: 1,
      is_active: true,
    },
    {
      id: 2,
      name: "2. Why APEC Visits?",
      slug: "apec-base-why-visits",
      description: "30 seconds — What motivated you to apply and what you expect to gain.",
      display_order: 2,
      max_questions_per_interview: 1,
      is_active: true,
    },
    {
      id: 3,
      name: "3.1 Commitment",
      slug: "apec-base-commitment",
      description: "1 minute each — Picks 2 shuffled questions randomly.",
      display_order: 3,
      max_questions_per_interview: 2,
      is_active: true,
    },
    {
      id: 4,
      name: "3.2 Flexibility",
      slug: "apec-base-flexibility",
      description: "1 minute — Picks 1 shuffled question randomly.",
      display_order: 4,
      max_questions_per_interview: 1,
      is_active: true,
    },
    {
      id: 5,
      name: "3.3 Ethics",
      slug: "apec-base-ethics",
      description: "1 minute — Picks 1 shuffled question randomly.",
      display_order: 5,
      max_questions_per_interview: 1,
      is_active: true,
    },
    {
      id: 6,
      name: "4. Mini Presentation Challenge",
      slug: "apec-base-mini-presentation",
      description: "Short presentation on any technical or non-technical topic (no politics, religion, or football).",
      display_order: 6,
      max_questions_per_interview: 1,
      is_active: true,
    },
  ];

  const makeQ = (id, category_id, question_text, priority, prep, answer) => ({
    id,
    category_id,
    question_text,
    priority,
    prep_time_seconds: prep,
    answer_time_seconds: answer,
    program: null,
    visit_id: null,
    is_active: true,
  });

  const questions = [
    // 1. Introduction (1 min)
    makeQ(1, 1, "عرّفنا بنفسك، واتكلم عن خلفيتك الدراسية واهتماماتك.", 1, 15, 60),
    // 2. Why APEC Visits? (30 sec)
    makeQ(2, 2, "إيه اللي شجعك تقدم في APEC Visits؟ وإيه اللي متوقع تستفيده أو تكتسبه من التجربة؟", 1, 15, 30),
    // 3.1 Commitment (1 min each — pick 2 shuffled)
    makeQ(3, 3, "إيه الأسباب اللي ممكن تمنعك من حضور إحدى ال visits ؟", 1, 15, 60),
    makeQ(4, 3, "لو واجهت مشكلة في المواصلات، هل ده ممكن يمنعك من الحضور؟ وهتتعامل مع الموقف إزاي؟", 1, 15, 60),
    makeQ(5, 3, "لو اكتشفت إنك وافقت على مسؤوليات أكتر من قدرتك على إنجازها، هتتصرف إزاي؟", 1, 15, 60),
    // 3.2 Flexibility (1 min — pick 1 shuffled)
    makeQ(6, 4, "لو اتخصصت لك زيارة في شركة غير الشركة اللي كنت مختارها، هتتعامل مع الموقف إزاي؟", 2, 15, 60),
    makeQ(7, 4, "لو ال visit اتأجلت أو اتغير ميعادها، هيكون رد فعلك إيه؟", 2, 15, 60),
    makeQ(8, 4, "لو جدول ال visit اتغير في نفس يوم ال visit، هتتصرف إزاي؟", 2, 15, 60),
    makeQ(9, 4, "لو الشركة بتشتغل في مجال مختلف عن تخصصك، إزاي ممكن تستفيد من ال visit ؟", 2, 15, 60),
    makeQ(10, 4, "احكيلنا عن موقف اضطريت فيه تتأقلم بسرعة مع تغيير غير متوقع.", 2, 15, 60),
    makeQ(11, 4, "لو مكان ال visit طلع أبعد من المتوقع، هل هتفضل حريص على الحضور ولا لا؟ وليه؟", 2, 15, 60),
    makeQ(12, 4, "لو الكلام اللي بيتشرح أثناء ال visit انت مش عارفه اوي، هتتعامل مع ده إزاي؟", 2, 15, 60),
    makeQ(13, 4, "لو كنت محضّر أسئلة ل visit لشركة في مجال تخصصك، لكن اتغيرت ال visit وبقيت في شركة بمجال مختلف تمامًا، هتستغل اليوم إزاي؟", 2, 15, 60),
    makeQ(14, 4, "إيه رد فعلك لما حد يغير الخطه أو ترتيب اليوم في آخر لحظة؟", 2, 15, 60),
    makeQ(15, 4, "لو الأتوبيس اتأخر ساعتين، وده أدى لتقليل وقت ال visit، هتتعامل مع الناس الي معاك في ال visit إزاي؟", 2, 15, 60),
    makeQ(16, 4, "احكيلنا عن موقف اشتغلت فيه مع شخص أو فريق مكنتش أنت اللي مختاره.", 2, 15, 60),
    makeQ(17, 4, "لو مش متفق مع تغيير حصل بشكل مفاجئ، إزاي بتحدد إذا كنت هتتأقلم معاه ولا تعترض عليه؟", 2, 15, 60),
    makeQ(18, 4, "لو اتطلب منك تنتقل لمجموعة أو فريق مختلف أثناء ال visit، هيكون رد فعلك إيه؟", 2, 15, 60),
    // 3.3 Ethics (1 min — pick 1 shuffled)
    makeQ(19, 5, "لو حد من الموظفين في الشركة اتعامل معاك بطريقة مش محترمة، هتتصرف إزاي؟", 1, 15, 60),
    makeQ(20, 5, "لو حد انتقد شغلك أو وضّح أخطاء في مشروع أنت مشارك فيه، هيكون رد فعلك إيه؟", 1, 15, 60),
    makeQ(21, 5, "أثناء ال visit، لاحظت إن حد بيصوّر في مكان ممنوع فيه التصوير، هتعمل إيه؟", 1, 15, 60),
    makeQ(22, 5, "لو حد من موظفين الشركة شارك معاك معلومات سرية، هتتعامل مع الموقف إزاي؟", 1, 15, 60),
    makeQ(23, 5, "لو حد أثناء الزيارة اتكلم معاك بطريقة مش لذيذه أو بتقليل منك، هتكون ردة فعلك إيه؟ وإيه التصرفات اللي ممكن ترد بيها عليه؟", 1, 15, 60),
    makeQ(24, 5, "لو اخدت معدة أو أداة من المكان وباظت منك، هتتصرف إزاي؟", 1, 15, 60),
    makeQ(25, 5, "بتتعامل إزاي مع الأشخاص اللي خبرتهم أو معرفتهم أقل منك؟", 1, 15, 60),
    // 4. Mini Presentation Challenge
    makeQ(26, 6, "مطلوب منك تقدم عرض قصير عن أي موضوع، سواء كان تقني (Technical) أو غير تقني (Non-Technical). مفيش موضوع محدد مطلوب منك، اختار الموضوع اللي يناسبك وتقدر تتكلم عنه ما عدا السياسة والدين والكوره.", 1, 30, 120),
  ];

  const applicants = [
    {
      id: 9001,
      name: "Demo Tester 01 (Ready)",
      email: "demo01@test.invalid",
      phone: "01000000001",
      national_id: "39901010000001",
      university_id: 1,
      faculty_id: 10,
      major_id: 1,
      year_id: 3,
      program: "mainstream",
      first_preference: 1,
      second_preference: 2,
      third_preference: 3,
      preference_percentage: "60:20:20",
      slot_id: 1,
      referred_by: "FR 4",
      status: "slot_booked",
      created_at: todayIso,
      updated_at: todayIso,
    },
    {
      id: 9002,
      name: "Demo Tester 02 (Ready)",
      email: "demo02@test.invalid",
      phone: "01000000002",
      national_id: "39901010000002",
      university_id: 1,
      faculty_id: 10,
      major_id: 2,
      year_id: 4,
      program: "credit",
      first_preference: 2,
      second_preference: 1,
      third_preference: null,
      preference_percentage: "80:20:0",
      slot_id: 2,
      referred_by: "FR 4",
      status: "registered",
      created_at: todayIso,
      updated_at: todayIso,
    },
    {
      id: 9003,
      name: "Demo Tester 03 (Ready)",
      email: "demo03@test.invalid",
      phone: "01000000003",
      national_id: "39901010000003",
      university_id: 1,
      faculty_id: 10,
      major_id: 3,
      year_id: 2,
      program: "mainstream",
      first_preference: 1,
      second_preference: 3,
      third_preference: null,
      preference_percentage: "60:40:0",
      slot_id: 1,
      referred_by: "IT 3",
      status: "slot_booked",
      created_at: todayIso,
      updated_at: todayIso,
    },
    {
      id: 9004,
      name: "Demo Tester 04 (Ready)",
      email: "demo04@test.invalid",
      phone: "01000000004",
      national_id: "39901010000004",
      university_id: 2,
      faculty_id: 10,
      major_id: 1,
      year_id: 3,
      program: "ahlia",
      first_preference: 3,
      second_preference: 1,
      third_preference: 2,
      preference_percentage: "60:20:20",
      slot_id: 3,
      referred_by: "FR 4",
      status: "registered",
      created_at: todayIso,
      updated_at: todayIso,
    },
    {
      id: 9005,
      name: "Demo Tester 05 (Ready)",
      email: "demo05@test.invalid",
      phone: "01000000005",
      national_id: "39901010000005",
      university_id: 1,
      faculty_id: 10,
      major_id: 4,
      year_id: 1,
      program: "mainstream",
      first_preference: 1,
      second_preference: null,
      third_preference: null,
      preference_percentage: "100:0:0",
      slot_id: null,
      referred_by: "HR 2",
      status: "registered",
      created_at: todayIso,
      updated_at: todayIso,
    },
    {
      id: 9006,
      name: "Demo Tester 06 (Ready)",
      email: "demo06@test.invalid",
      phone: "01000000006",
      national_id: "39901010000006",
      university_id: 1,
      faculty_id: 10,
      major_id: 2,
      year_id: 4,
      program: "credit",
      first_preference: 2,
      second_preference: 3,
      third_preference: 1,
      preference_percentage: "40:40:20",
      slot_id: 2,
      referred_by: "IT 3",
      status: "slot_booked",
      created_at: todayIso,
      updated_at: todayIso,
    },
    {
      id: 9007,
      name: "Demo Tester 07 (Interviewed)",
      email: "demo07@test.invalid",
      phone: "01000000007",
      national_id: "39901010000007",
      university_id: 1,
      faculty_id: 10,
      major_id: 2,
      year_id: 4,
      program: "credit",
      first_preference: 2,
      second_preference: 1,
      third_preference: null,
      preference_percentage: "80:20:0",
      slot_id: 2,
      referred_by: "FR 4",
      status: "interviewed",
      created_at: todayIso,
      updated_at: todayIso,
    },
    {
      id: 9008,
      name: "Demo Tester 08 (Accepted)",
      email: "demo08@test.invalid",
      phone: "01000000008",
      national_id: "39901010000008",
      university_id: 1,
      faculty_id: 10,
      major_id: 3,
      year_id: 2,
      program: "mainstream",
      first_preference: 1,
      second_preference: 3,
      third_preference: null,
      preference_percentage: "60:40:0",
      slot_id: 1,
      referred_by: "IT 3",
      status: "accepted",
      created_at: todayIso,
      updated_at: todayIso,
    },
    {
      id: 9009,
      name: "Demo Tester 09 (Waiting 1)",
      email: "demo09@test.invalid",
      phone: "01000000009",
      national_id: "39901010000009",
      university_id: 2,
      faculty_id: 10,
      major_id: 1,
      year_id: 3,
      program: "ahlia",
      first_preference: 3,
      second_preference: 1,
      third_preference: 2,
      preference_percentage: "60:20:20",
      slot_id: 3,
      referred_by: "FR 4",
      status: "waiting1",
      created_at: todayIso,
      updated_at: todayIso,
    },
    {
      id: 9010,
      name: "Demo Tester 10 (Waiting 2)",
      email: "demo10@test.invalid",
      phone: "01000000010",
      national_id: "39901010000010",
      university_id: 3,
      faculty_id: 10,
      major_id: 3,
      year_id: 5,
      program: "mainstream",
      first_preference: 1,
      second_preference: 2,
      third_preference: null,
      preference_percentage: "80:20:0",
      slot_id: 1,
      referred_by: "FR 4",
      status: "waiting2",
      created_at: yesterdayIso,
      updated_at: todayIso,
    },
    {
      id: 9011,
      name: "Demo Tester 11 (Rejected)",
      email: "demo11@test.invalid",
      phone: "01000000011",
      national_id: "39901010000011",
      university_id: 1,
      faculty_id: 10,
      major_id: 1,
      year_id: 2,
      program: "mainstream",
      first_preference: 3,
      second_preference: null,
      third_preference: null,
      preference_percentage: "100:0:0",
      slot_id: 2,
      referred_by: "PM 1",
      status: "rejected",
      created_at: yesterdayIso,
      updated_at: todayIso,
    },
    {
      id: 9012,
      name: "Demo Tester 12 (In Progress)",
      email: "demo12@test.invalid",
      phone: "01000000012",
      national_id: "39901010000012",
      university_id: 1,
      faculty_id: 10,
      major_id: 2,
      year_id: 4,
      program: "credit",
      first_preference: 2,
      second_preference: 3,
      third_preference: 1,
      preference_percentage: "40:40:20",
      slot_id: 2,
      referred_by: "HR 2",
      status: "interview_in_progress",
      created_at: todayIso,
      updated_at: todayIso,
    },
  ];

  const sampleMeetingUuid = "11111111-1111-4111-8111-111111111102";
  const sampleRecUuid = "22222222-2222-4222-8222-222222222202";

  const meetings = [
    {
      id: 1,
      uuid: sampleMeetingUuid,
      applicant_id: 9007,
      slot_id: 2,
      status: "completed",
      current_item_id: null,
      proctor_warnings_count: 1,
      proctor_events: [
        { type: "fullscreen_exit", question_number: 2, video_offset_sec: 48, duration_ms: 4200, recorded_at: todayIso },
      ],
      termination_reason: null,
      started_at: todayIso,
      completed_at: todayIso,
      items: [
        {
          id: 1,
          meeting_id: 1,
          question_id: 1,
          question_text_snapshot: questions[0].question_text,
          category_name_snapshot: "Introduction & Warm-up",
          priority: 1,
          sort_order: 1,
          prep_time_seconds: 10,
          answer_time_seconds: 60,
          status: "answered",
          video_start_offset_sec: 0,
          video_end_offset_sec: 42,
        },
        {
          id: 2,
          meeting_id: 1,
          question_id: 2,
          question_text_snapshot: questions[1].question_text,
          category_name_snapshot: "Motivation & Visit Preferences",
          priority: 1,
          sort_order: 2,
          prep_time_seconds: 10,
          answer_time_seconds: 90,
          status: "answered",
          video_start_offset_sec: 43,
          video_end_offset_sec: 112,
        },
      ],
      recordings: [
        {
          id: 1,
          uuid: sampleRecUuid,
          part_number: 1,
          status: "ready",
          codec: "h264",
          mime_type: "video/mp4",
          duration_seconds: 112,
          raw_size_bytes: 18400000,
          compressed_size_bytes: 4920000,
          is_partial: false,
          conversion_attempts: 1,
          error_message: null,
          stream_url: null,
          fallback_stream_url: null,
          poster_url: null,
        },
      ],
    },
  ];

  const evaluations = [
    {
      id: 1,
      form_id: 9008,
      notes_text: "Confident answers, strong technical motivation and clear communication.",
      ethics_rating: 5,
      commitment_rating: 5,
      communication_rating: 5,
      flexibility_rating: 4,
      presentation_rating: 5,
      eager_to_learn_rating: 5,
      evaluation_status: "accepted",
      interviewer_code: "HR 3",
      created_at: todayIso,
      updated_at: todayIso,
    },
  ];

  return {
    applicants,
    categories,
    questions,
    meetings,
    evaluations,
    nextIds: { applicant: 9100, category: 10, question: 20, meeting: 10, item: 100, recording: 10, evaluation: 10 },
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore quota issues
  }
}

export function resetTestDatabase() {
  sessionSegments.clear();
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

function priorityLabel(p) {
  return { 1: "Critical", 2: "High", 3: "Medium", 4: "Low" }[Number(p)] || "Medium";
}

export async function handleTestRequest(method, path, body = null, query = {}) {
  const db = loadDb();
  const m = method.toUpperCase();
  const cleanPath = path.replace(/^\/api/, "");

  // --- Reference Visits / Companies ---
  if (m === "GET" && cleanPath === "/visits") {
    return {
      data: [
        { id: 1, visit_name: "Siemens Energy Visit", company_name: "Siemens" },
        { id: 2, visit_name: "Alumil Egypt Factory", company_name: "Alumil" },
        { id: 3, visit_name: "Schneider Electric Hub", company_name: "Schneider Electric" },
      ],
    };
  }

  // --- Applicants ---
  if (m === "GET" && cleanPath === "/applicants") {
    let list = [...db.applicants];
    if (query.status) list = list.filter((a) => a.status === query.status);
    if (query.program) list = list.filter((a) => a.program === query.program);
    if (query.referred_by) list = list.filter((a) => a.referred_by === query.referred_by);
    if (query.search) {
      const term = String(query.search).toLowerCase();
      list = list.filter((a) =>
        [a.name, a.email, a.phone, a.national_id].some((v) => String(v || "").toLowerCase().includes(term)),
      );
    }
    return { data: { data: list, current_page: 1, next_page_url: null } };
  }

  if (m === "GET" && cleanPath === "/applicants/status/summary") {
    const statuses = ["registered", "slot_booked", "interview_in_progress", "interviewed", "accepted", "waiting1", "waiting2", "rejected"];
    const byStatus = Object.fromEntries(statuses.map((s) => [s, 0]));
    db.applicants.forEach((a) => {
      if (byStatus[a.status] !== undefined) byStatus[a.status] += 1;
    });
    return { total: db.applicants.length, by_status: byStatus };
  }

  if (m === "GET" && cleanPath === "/applicants/referrals/leaderboard") {
    const todayDate = new Date().toISOString().slice(0, 10);
    const todayMap = new Map();
    const allMap = new Map();
    db.applicants.forEach((a) => {
      const code = (a.referred_by || "").trim();
      if (!code) return;
      allMap.set(code, (allMap.get(code) || 0) + 1);
      if (String(a.created_at || "").slice(0, 10) === todayDate) {
        todayMap.set(code, (todayMap.get(code) || 0) + 1);
      }
    });
    const toSorted = (map) =>
      [...map.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([code, count], idx) => ({
          rank: idx + 1,
          member_code: code,
          team: (code.match(/^([A-Z]{2,4})\b/i) || [, "CREW"])[1].toUpperCase(),
          count,
        }));
    const todayBoard = toSorted(todayMap);
    return {
      date: todayDate,
      timezone: "Africa/Cairo",
      top_today: todayBoard[0] || null,
      today_leaderboard: todayBoard,
      all_time_leaderboard: toSorted(allMap),
    };
  }

  if (m === "POST" && cleanPath === "/applicants/check-status") {
    const found = db.applicants.find(
      (a) =>
        (body?.email && a.email.toLowerCase() === String(body.email).toLowerCase()) ||
        (body?.phone && a.phone === body.phone) ||
        (body?.national_id && a.national_id === body.national_id),
    );
    if (!found) throw { status: 404, message: "No applicant found with those details." };
    const latestMeeting = [...db.meetings].reverse().find((mt) => mt.applicant_id === found.id);
    const canStart = ["registered", "slot_booked", "interview_in_progress"].includes(found.status);
    return {
      applicant_id: found.id,
      name: found.name,
      email: found.email,
      phone: found.phone,
      program: found.program,
      slot_id: found.slot_id,
      status: found.status,
      can_start_interview: canStart,
      interview: latestMeeting ? { uuid: latestMeeting.uuid, status: latestMeeting.status } : null,
    };
  }

  let match;
  if ((match = cleanPath.match(/^\/applicants\/(\d+)\/status$/)) && m === "PATCH") {
    const id = Number(match[1]);
    const app = db.applicants.find((a) => a.id === id);
    if (!app) throw { status: 404, message: "Applicant not found." };
    const prev = app.status;
    app.status = body.status;
    app.updated_at = new Date().toISOString();
    saveDb(db);
    return { message: "Applicant status updated.", data: { applicant_id: id, previous_status: prev, status: body.status } };
  }

  if (m === "PATCH" && cleanPath === "/applicants/status/bulk") {
    const ids = new Set(body.applicant_ids || []);
    let count = 0;
    db.applicants.forEach((a) => {
      if (ids.has(a.id)) {
        a.status = body.status;
        a.updated_at = new Date().toISOString();
        count += 1;
      }
    });
    saveDb(db);
    return { message: "Bulk status updated.", updated_count: count, status: body.status };
  }

  // --- Evaluations ---
  if (m === "GET" && cleanPath === "/evaluations") {
    return { data: { data: db.evaluations } };
  }

  if (m === "GET" && cleanPath === "/hr/interview-workload") {
    const todayDate = getCairoDate();
    const countsForDate = (date) => {
      const seen = new Set();
      const counts = {};
      db.evaluations.forEach((evaluation) => {
        const code = evaluation.interviewer_code;
        if (!code) return;
        const createdDate = getCairoDate(new Date(evaluation.created_at));
        if (date && createdDate !== date) return;
        const key = `${code}:${evaluation.form_id}`;
        if (seen.has(key)) return;
        seen.add(key);
        counts[code] = (counts[code] || 0) + 1;
      });

      return counts;
    };

    return {
      data: {
        date: todayDate,
        today: countsForDate(todayDate),
        all_time: countsForDate(),
      },
    };
  }

  if (m === "POST" && cleanPath === "/evaluations") {
    const evalRow = {
      id: db.nextIds.evaluation++,
      ...body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.evaluations.unshift(evalRow);
    const app = db.applicants.find((a) => a.id === Number(body.form_id));
    if (app) app.status = body.evaluation_status;
    saveDb(db);
    return { message: "Evaluation recorded.", data: evalRow };
  }

  if ((match = cleanPath.match(/^\/evaluations\/(\d+)$/)) && m === "PATCH") {
    const id = Number(match[1]);
    const evalRow = db.evaluations.find((e) => e.id === id);
    if (!evalRow) throw { status: 404, message: "Evaluation not found." };
    Object.assign(evalRow, body, { updated_at: new Date().toISOString() });
    if (body.evaluation_status) {
      const app = db.applicants.find((a) => a.id === evalRow.form_id);
      if (app) app.status = body.evaluation_status;
    }
    saveDb(db);
    return { message: "Evaluation updated.", data: evalRow };
  }

  // --- Question Categories & Bank ---
  if (m === "GET" && cleanPath === "/question-categories") {
    const cats = [...db.categories].sort((a, b) => a.display_order - b.display_order);
    return {
      data: cats.map((c) => ({
        ...c,
        questions: db.questions.filter((q) => q.category_id === c.id).sort((a, b) => a.priority - b.priority),
      })),
    };
  }

  if (m === "POST" && cleanPath === "/question-categories") {
    const cat = {
      id: db.nextIds.category++,
      name: body.name,
      slug: body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: body.description || "",
      display_order: Number(body.display_order || db.categories.length + 1),
      max_questions_per_interview: body.max_questions_per_interview ? Number(body.max_questions_per_interview) : null,
      is_active: body.is_active ?? true,
    };
    db.categories.push(cat);
    saveDb(db);
    return { data: cat };
  }

  if ((match = cleanPath.match(/^\/question-categories\/(\d+)$/)) && m === "PATCH") {
    const cat = db.categories.find((c) => c.id === Number(match[1]));
    if (!cat) throw { status: 404, message: "Category not found." };
    Object.assign(cat, body);
    saveDb(db);
    return { data: cat };
  }

  if ((match = cleanPath.match(/^\/question-categories\/(\d+)$/)) && m === "DELETE") {
    const id = Number(match[1]);
    if (db.questions.some((q) => q.category_id === id)) {
      throw { status: 409, message: "Cannot delete category while questions still reference it." };
    }
    db.categories = db.categories.filter((c) => c.id !== id);
    saveDb(db);
    return { message: "Category deleted." };
  }

  if (m === "GET" && cleanPath === "/interview-questions") {
    return { data: { data: db.questions } };
  }

  if (m === "POST" && cleanPath === "/interview-questions") {
    const q = {
      id: db.nextIds.question++,
      category_id: Number(body.category_id),
      question_text: body.question_text,
      priority: Number(body.priority || 2),
      prep_time_seconds: Number(body.prep_time_seconds ?? 10),
      answer_time_seconds: Number(body.answer_time_seconds ?? 90),
      program: body.program || null,
      visit_id: null,
      is_active: body.is_active ?? true,
    };
    db.questions.push(q);
    saveDb(db);
    return { data: q };
  }

  if ((match = cleanPath.match(/^\/interview-questions\/(\d+)$/)) && m === "PATCH") {
    const q = db.questions.find((item) => item.id === Number(match[1]));
    if (!q) throw { status: 404, message: "Question not found." };
    Object.assign(q, body);
    saveDb(db);
    return { data: q };
  }

  if ((match = cleanPath.match(/^\/interview-questions\/(\d+)$/)) && m === "DELETE") {
    db.questions = db.questions.filter((item) => item.id !== Number(match[1]));
    saveDb(db);
    return { message: "Question deleted." };
  }

  // --- Automated Interview Runner ---
  if (m === "POST" && cleanPath === "/interviews/start") {
    const applicant = db.applicants.find(
      (a) =>
        (body?.applicant_id && a.id === Number(body.applicant_id)) ||
        (body?.email && a.email.toLowerCase() === String(body.email).toLowerCase()) ||
        (body?.phone && a.phone === body.phone) ||
        (body?.national_id && a.national_id === body.national_id),
    );
    if (!applicant) throw { status: 404, message: "Applicant not found." };
    if (!["registered", "slot_booked", "interview_in_progress"].includes(applicant.status)) {
      throw { status: 409, message: "Interview already completed for this student." };
    }

    const cats = [...db.categories].filter((c) => c.is_active).sort((a, b) => a.display_order - b.display_order);
    const items = [];
    let order = 1;
    const shuffle = (arr) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };

    cats.forEach((cat) => {
      const eligible = db.questions.filter(
        (q) => q.category_id === cat.id && q.is_active && (!q.program || q.program === applicant.program),
      );
      const byPriority = new Map();
      eligible.forEach((q) => {
        const list = byPriority.get(q.priority) || [];
        list.push(q);
        byPriority.set(q.priority, list);
      });
      let qs = [...byPriority.keys()]
        .sort((a, b) => a - b)
        .flatMap((p) => shuffle(byPriority.get(p)));
      if (cat.max_questions_per_interview) qs = qs.slice(0, cat.max_questions_per_interview);
      qs.forEach((q) => {
        items.push({
          id: db.nextIds.item++,
          question_id: q.id,
          question_text_snapshot: q.question_text,
          category_name_snapshot: cat.name,
          priority: q.priority,
          sort_order: order++,
          prep_time_seconds: q.prep_time_seconds,
          answer_time_seconds: q.answer_time_seconds,
          status: "locked",
          video_start_offset_sec: null,
          video_end_offset_sec: null,
        });
      });
    });

    if (items.length === 0) throw { status: 422, message: "No active questions configured." };

    const meetingUuid = makeUuid();
    const recUuid = makeUuid();
    const nowIso = new Date().toISOString();

    items[0].status = items[0].prep_time_seconds > 0 ? "prep" : "answering";
    items[0].video_start_offset_sec = 0;

    const meeting = {
      id: db.nextIds.meeting++,
      uuid: meetingUuid,
      applicant_id: applicant.id,
      slot_id: applicant.slot_id,
      status: "in_progress",
      current_item_id: items[0].id,
      proctor_warnings_count: 0,
      proctor_events: [],
      termination_reason: null,
      started_at: nowIso,
      completed_at: null,
      items,
      recordings: [
        {
          id: db.nextIds.recording++,
          uuid: recUuid,
          part_number: 1,
          status: "recording",
          codec: "webm",
          mime_type: body?.mime_type || "video/webm",
          duration_seconds: 0,
          raw_size_bytes: 0,
          compressed_size_bytes: null,
          is_partial: false,
          conversion_attempts: 0,
          error_message: null,
        },
      ],
    };

    db.meetings.push(meeting);
    applicant.status = "interview_in_progress";
    saveDb(db);

    return {
      resumed: false,
      meeting_uuid: meetingUuid,
      interview_token: `test-token-${meetingUuid}`,
      recording_uuid: recUuid,
      websocket_channel: `private-interview.${meetingUuid}`,
      question_number: 1,
      total_questions: items.length,
      current_question: {
        id: items[0].id,
        question_text: items[0].question_text_snapshot,
        category: items[0].category_name_snapshot,
        priority: items[0].priority,
        priority_label: priorityLabel(items[0].priority),
        status: items[0].status,
        prep_time_seconds: items[0].prep_time_seconds,
        answer_time_seconds: items[0].answer_time_seconds,
      },
    };
  }

  if ((match = cleanPath.match(/^\/interviews\/([^/]+)\/start-speaking$/)) && m === "POST") {
    const mt = db.meetings.find((x) => x.uuid === match[1]);
    if (!mt) throw { status: 404, message: "Meeting not found." };
    const item = mt.items.find((i) => i.id === mt.current_item_id);
    if (item) item.status = "answering";
    saveDb(db);
    return { current_question: item ? { ...item, question_text: item.question_text_snapshot, category: item.category_name_snapshot } : null };
  }

  if ((match = cleanPath.match(/^\/interviews\/([^/]+)\/advance$/)) && m === "POST") {
    const mt = db.meetings.find((x) => x.uuid === match[1]);
    if (!mt) throw { status: 404, message: "Meeting not found." };
    const offsetSec = Math.max(0, Math.round((Date.now() - new Date(mt.started_at).getTime()) / 1000));
    const current = mt.items.find((i) => i.id === mt.current_item_id);
    if (current) {
      current.status = body?.timed_out ? "timed_out" : "answered";
      current.video_end_offset_sec = offsetSec;
    }
    const nextIdx = mt.items.findIndex((i) => i.status === "locked");
    if (nextIdx >= 0) {
      const next = mt.items[nextIdx];
      next.status = next.prep_time_seconds > 0 ? "prep" : "answering";
      next.video_start_offset_sec = offsetSec;
      mt.current_item_id = next.id;
      saveDb(db);
      return {
        all_questions_answered: false,
        question_number: nextIdx + 1,
        total_questions: mt.items.length,
        current_question: {
          id: next.id,
          question_text: next.question_text_snapshot,
          category: next.category_name_snapshot,
          priority: next.priority,
          priority_label: priorityLabel(next.priority),
          status: next.status,
          prep_time_seconds: next.prep_time_seconds,
          answer_time_seconds: next.answer_time_seconds,
        },
      };
    }
    mt.current_item_id = null;
    saveDb(db);
    return { all_questions_answered: true, question_number: 0, total_questions: mt.items.length, current_question: null };
  }

  if ((match = cleanPath.match(/^\/interviews\/([^/]+)\/proctor-event$/)) && m === "POST") {
    const mt = db.meetings.find((x) => x.uuid === match[1]);
    if (!mt) throw { status: 404, message: "Meeting not found." };
    mt.proctor_events = mt.proctor_events || [];
    mt.proctor_events.push({ ...body, recorded_at: new Date().toISOString() });
    if (["fullscreen_exit", "tab_hidden", "window_blur", "device_disconnected"].includes(body?.type)) {
      mt.proctor_warnings_count = (mt.proctor_warnings_count || 0) + 1;
    }
    saveDb(db);
    return { proctor_warnings_count: mt.proctor_warnings_count };
  }

  if ((match = cleanPath.match(/^\/interviews\/([^/]+)\/recordings\/([^/]+)\/segments$/)) && m === "POST") {
    const [, mtUuid, recUuid] = match;
    const mt = db.meetings.find((x) => x.uuid === mtUuid);
    if (!mt) throw { status: 404, message: "Meeting not found." };
    const rec = mt.recordings.find((r) => r.uuid === recUuid);
    if (!rec) throw { status: 404, message: "Recording not found." };

    const segMap = sessionSegments.get(recUuid) || new Map();
    const idx = Number(body.get("segment_index"));
    const blob = body.get("segment");
    if (!segMap.has(idx) && blob) {
      segMap.set(idx, blob);
      sessionSegments.set(recUuid, segMap);
      rec.raw_size_bytes = (rec.raw_size_bytes || 0) + blob.size;
      rec.status = "uploading";
      saveDb(db);
    }
    return { segment_index: idx, uploaded_segments_count: segMap.size, duplicate: false };
  }

  if ((match = cleanPath.match(/^\/interviews\/([^/]+)\/complete$/)) && m === "POST") {
    const mt = db.meetings.find((x) => x.uuid === match[1]);
    if (!mt) throw { status: 404, message: "Meeting not found." };
    const rec = mt.recordings.find((r) => r.uuid === body?.recording_uuid) || mt.recordings[0];
    const nowIso = new Date().toISOString();
    const durationSec = Math.max(1, Math.round((Date.now() - new Date(mt.started_at).getTime()) / 1000));

    const current = mt.items.find((i) => i.id === mt.current_item_id);
    if (current) {
      current.status = "answered";
      current.video_end_offset_sec = durationSec;
    }

    if (rec) {
      const segMap = sessionSegments.get(rec.uuid);
      if (segMap && segMap.size > 0) {
        rec.compressed_size_bytes = Math.round((rec.raw_size_bytes || 0) * 0.35);
      }
      rec.status = "ready";
      rec.codec = "h264 (server-api-only)";
      rec.duration_seconds = durationSec;
    }

    mt.status = "completed";
    mt.current_item_id = null;
    mt.termination_reason = body?.termination_reason || null;
    mt.completed_at = nowIso;

    const app = db.applicants.find((a) => a.id === mt.applicant_id);
    if (app) app.status = "interviewed";
    saveDb(db);

    return {
      message: "Interview completed (Test Mode).",
      meeting_uuid: mt.uuid,
      recording_uuid: rec?.uuid,
      recording_status: "ready",
    };
  }

  if (m === "GET" && cleanPath === "/interviews") {
    return { data: { data: db.meetings } };
  }

  if ((match = cleanPath.match(/^\/interviews\/([^/]+)\/video$/)) && m === "GET") {
    const mt = db.meetings.find((x) => x.uuid === match[1]);
    if (!mt) throw { status: 404, message: "Interview not found." };
    return {
      meeting_uuid: mt.uuid,
      meeting_status: mt.status,
      applicant_id: mt.applicant_id,
      proctor_warnings_count: mt.proctor_warnings_count || 0,
      proctor_events: mt.proctor_events || [],
      termination_reason: mt.termination_reason || null,
      recordings: mt.recordings.map((r) => ({
        ...r,
        stream_url: r.stream_url || null,
      })),
      chapters: mt.items.map((item) => ({
        id: item.id,
        question_text: item.question_text_snapshot,
        category: item.category_name_snapshot,
        priority: item.priority,
        priority_label: priorityLabel(item.priority),
        status: item.status,
        video_start_offset_sec: item.video_start_offset_sec,
        video_end_offset_sec: item.video_end_offset_sec,
      })),
    };
  }

  if ((match = cleanPath.match(/^\/recordings\/([^/]+)\/retry$/)) && m === "POST") {
    return { message: "Compression retry queued (Test Mode).", status: "ready" };
  }

  throw { status: 404, message: `Unhandled test route: ${m} ${cleanPath}` };
}
