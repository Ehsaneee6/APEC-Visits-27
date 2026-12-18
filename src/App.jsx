import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import MultiverseTimeline from "./components/MultiverseTimeline.jsx";
import RegisterCTA from "./components/RegisterCTA.jsx";
import Faq from "./components/Faq.jsx";
import Footer from "./components/Footer.jsx";
import FeedbackPage from "./features/feedback/FeedbackPage.jsx";
import ApplyPage from "./features/forms/ApplyPage.jsx";
import ChoosePage from "./features/nexus/ChoosePage.jsx";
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
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

  return (
    <BrowserRouter basename={basename}>
      <ScrollToTop />
      <AppRoutes />
    </BrowserRouter>
  );
}