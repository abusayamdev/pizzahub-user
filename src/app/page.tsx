import Categories from "@/components/sections/categories";
import FeaturedMenu from "@/components/sections/featured-menu";
import HeroSection from "@/components/sections/hero-section";
import HowItWorks from "@/components/sections/how-it-works";
import WhyChoose from "@/components/sections/why-choose";

export default function HomePage() {
  return (
    <main className="flex-1">
      <HeroSection />
      <FeaturedMenu />
      <Categories />
      <WhyChoose />
      <HowItWorks />
    </main>
  );
}
