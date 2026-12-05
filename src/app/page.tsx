import HeroSection from "../components/HeroSection";
import FeaturesSection from "../components/FeaturesSection";
import UpcomingEvents from "../components/UpcomingEvents";
import TravelGallery from "../components/TravelGallery";
import Newsletter from "../components/Newsletter";
 
export default function Home() {
  return (
    <main>
      <HeroSection />

      <FeaturesSection />

      <UpcomingEvents />

      <TravelGallery />

      <Newsletter />

    </main>
  );
}