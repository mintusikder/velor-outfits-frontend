import HeroSection from "@/components/home/HeroSection";
import ShopByCategory from "@/components/home/ShopByCategory";
import BestSellingProducts from "@/components/home/BestSellingProducts";
import NewArrivals from "@/components/home/NewArrivals";
import PromotionalBanner from "@/components/home/PromotionalBanner";
import CustomerReviews from "@/components/home/CustomerReviews";
import AboutSection from "@/components/home/AboutSection";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <ShopByCategory />
      <BestSellingProducts />
      <NewArrivals />
      <PromotionalBanner />
      <CustomerReviews />
      <AboutSection />
    </main>
  );
}
