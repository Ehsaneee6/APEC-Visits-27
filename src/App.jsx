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
  );
}
