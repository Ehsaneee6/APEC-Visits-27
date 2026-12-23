import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { getDynamicBasename } from "./lib/basePath.js";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import MultiverseTimeline from "./components/MultiverseTimeline.jsx";
import RegisterCTA from "./components/RegisterCTA.jsx";
import Faq from "./components/Faq.jsx";
import Footer from "./components/Footer.jsx";
import FeedbackPage from "./features/feedback/FeedbackPage.jsx";
import ApplyPage from "./features/forms/ApplyPage.jsx";
import ChoosePage from "./features/nexus/ChoosePage.jsx";
import AdminPage from "./features/admin/AdminPage.jsx";
import HRWorkloadDashboard from "./features/admin/HRWorkloadDashboard.jsx";
import InterviewPage from "./features/interview/InterviewPage.jsx";
import LeaderboardPage from "./features/leaderboard/LeaderboardPage.jsx";
import NotFound from "./features/NotFound.jsx";

function SiteLayout({ children }) {
  return (
    <div className="min-h-screen bg-void font-body text-white">
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}

function HomePage() {
  return (
    <SiteLayout>
      <Hero />
      <MultiverseTimeline />
      <RegisterCTA />
      <Faq />
    </SiteLayout>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname, hash]);

  return null;
}

function AppRoutes() {
  const location = useLocation();

  return (
    <div key={location.pathname} className="page-transition">
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/apply" element={<SiteLayout><ApplyPage /></SiteLayout>} />
        <Route path="/choose" element={<SiteLayout><ChoosePage /></SiteLayout>} />
        {/* <Route path="/edit" element={<SiteLayout><EditSubmissionPage /></SiteLayout>} /> */}
        <Route path="/interview" element={<SiteLayout><InterviewPage /></SiteLayout>} />
        <Route path="/admin" element={<SiteLayout><AdminPage /></SiteLayout>} />
        <Route path="/admin/hr" element={<SiteLayout><HRWorkloadDashboard /></SiteLayout>} />
        <Route path="/admin/companies" element={<SiteLayout><AdminPage initialTab="companies" /></SiteLayout>} />
        <Route path="/dashboard" element={<SiteLayout><AdminPage /></SiteLayout>} />
        <Route path="/ranking" element={<SiteLayout><LeaderboardPage /></SiteLayout>} />
        <Route path="/leaderboard" element={<SiteLayout><LeaderboardPage /></SiteLayout>} />
        <Route path="/highboard" element={<SiteLayout><LeaderboardPage allowAllTime /></SiteLayout>} />
        {/* <Route path="/feedback" element={<FeedbackPage />} /> */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default function App() {
  const basename = getDynamicBasename();

  return (
    <BrowserRouter basename={basename}>
      <ScrollToTop />
      <AppRoutes />
    </BrowserRouter>
  );
}