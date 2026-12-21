export const INTERVIEW_I18N = {
  en: {
    kicker: "APEC 27 // AUTOMATED INTERVIEW",
    lookupTitle: "Start Your Online Interview",
    lookupSub: "Enter your registered Email, Phone, National ID, or Passport Number to begin.",
    lookupPlaceholder: "Email, 01xxxxxxxxx, National ID, or Passport Number",
    lookupBtn: "Verify & Continue",
    sampleHint: "Test Mode Demo Student: demo01@test.invalid (or 01000000001)",

    modalTitle: "Mandatory Interview Rules",
    rule1Title: "Fullscreen Required",
    rule1Desc: "The entire interview runs in locked fullscreen mode. Do not exit fullscreen or switch tabs.",
    rule2Title: "Immediate Warning & 10-Second Auto-Exit",
    rule2Desc: "Every time you exit fullscreen or leave the tab, a warning is immediately logged. If you stay out for more than 10 seconds, your interview automatically ends.",
    rule3Title: "Camera & Microphone Active",
    rule3Desc: "Your camera and microphone remain active throughout the interview.",
    agreeBtn: "Agree & Enter Fullscreen",

    studioTitle: "Camera & Microphone Check",
    studioSub: "Check your framing and speak a few words to verify your microphone level.",
    camLabel: "Camera",
    micLabel: "Microphone",
    micLevelLabel: "Mic Input Level",
    hwReady: "Camera & Microphone Ready",
    hwMissing: "Allow camera & microphone permissions to continue.",
    startBtn: "Start Interview Now",

    prepPhase: "PREPARATION TIME",
    answeringPhase: "ANSWERING LIVE",
    startSpeakingBtn: "I'm Ready — Start Answering",
    nextQuestionBtn: "Next Question →",
    finishBtn: "Finish & Submit Interview ✓",
    camMicOk: "Cam & Mic OK",
    camDarkWarn: "Camera looks covered or too dark",
    micSilentWarn: "No voice detected — check your microphone",
    hwLostTitle: "Camera or Microphone Disconnected!",
    hwLostDesc: "Reconnecting automatically… Please ensure your camera and microphone are plugged in.",

    proctorTitle: "WARNING LOGGED — RETURN TO FULLSCREEN",
    proctorBody: "Leaving fullscreen or switching tabs is logged as a warning. Return within the countdown or your interview will automatically end.",
    proctorCountdownLabel: "Seconds remaining before auto-exit",
    proctorReturnBtn: "Return to Fullscreen Now",

    terminatedTitle: "Interview Automatically Ended (>10s Exit)",
    terminatedDesc: "You remained outside fullscreen or the interview tab for more than 10 seconds. Your recorded answers up to that point have been saved.",

    completedTitle: "Interview Submitted Successfully",
    completedDesc: "Thank you for completing your APEC 27 interview! Your responses have been submitted successfully. Our team will review them and get back to you soon.",
    goHomeBtn: "Back to Home",
  },
};

export function isArabicText(text) {
  return /[\u0600-\u06FF]/.test(String(text || ""));
}
