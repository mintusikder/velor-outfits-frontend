import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import ScrollToTop from "@/components/layout/ScrollToTop";

export default function StoreLayout({ children }) {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
        <ScrollToTop />
      <main>{children}</main>

      <Footer />
    </>
  );
}