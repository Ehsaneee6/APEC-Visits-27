<<<<<<< HEAD
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import MultiverseTimeline from "./components/MultiverseTimeline.jsx";
import RegisterCTA from "./components/RegisterCTA.jsx";
import Faq from "./components/Faq.jsx";
import Footer from "./components/Footer.jsx";

export default function App() {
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
=======
import { Route, Routes } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import HomePage from '@/features/landing/HomePage';
import ResultsPage from '@/features/results/ResultsPage';
import NexusPage from '@/features/nexus/NexusPage';
import ChoosePage from '@/features/nexus/ChoosePage';
import MultiversePage from '@/features/nexus/MultiversePage';
import ApplyPage from '@/features/forms/ApplyPage';
import AdminPage from '@/features/admin/AdminPage';
import NotFound from '@/features/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="nexus" element={<NexusPage />} />
        <Route path="choose" element={<ChoosePage />} />
        <Route path="multiverse" element={<MultiversePage />} />
        <Route path="apply" element={<ApplyPage />} />
        <Route path="results" element={<ResultsPage />} />
        <Route path="admin" element={<AdminPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
>>>>>>> 2f807b57734063dc7dd9919114fb0de16584a9f6
  );
}
