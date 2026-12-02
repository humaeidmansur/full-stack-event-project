import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import FeaturesSection from "../components/FeaturesSection";
import UpcomingEvents from "../components/UpcomingEvents";
import TravelGallery from "../components/TravelGallery";
import Newsletter from "../components/Newsletter";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <main>
      <Navbar />

      <HeroSection />

      <FeaturesSection />

      <UpcomingEvents />

      <TravelGallery />

      <Newsletter />

      <Footer />
    </main>
  );
}