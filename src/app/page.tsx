
import Categories from "@/components/home/Categories";
import FeaturedServices from "@/components/home/FeaturedServices";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import CTASection from "@/components/home/CTASection";
import Hero from "@/components/home/Hero";

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      <Hero />
      <Categories />
      <FeaturedServices />
      <HowItWorks />
      <WhyChooseUs />
      <CTASection />
    </main>
  );
}