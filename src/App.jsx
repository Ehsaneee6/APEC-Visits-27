import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import MultiverseTimeline from "./components/MultiverseTimeline.jsx";
import RegisterCTA from "./components/RegisterCTA.jsx";
import Faq from "./components/Faq.jsx";
import Footer from "./components/Footer.jsx";
import FeedbackPage from "./features/feedback/FeedbackPage.jsx";
import FeedbackPage from "./features/forms/ApplyPage.jsx";
import FeedbackPage from "./features/nexus/ChoosePage.jsx";

function HomePage() {
  return (
    <div className="min-h-screen bg-void font-body text-white">
      <Navbar />
      <main>
        <Hero />
        <MultiverseTimeline />
        <RegisterCTA />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
      </Routes>
    </BrowserRouter>
  );
}