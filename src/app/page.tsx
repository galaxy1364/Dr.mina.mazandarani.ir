import { Header } from "@/components/clinic/header";
import { Hero } from "@/components/clinic/hero";
import { TrustBar } from "@/components/clinic/trust-bar";
import { Services } from "@/components/clinic/services";
import { About } from "@/components/clinic/about";
import { Gallery } from "@/components/clinic/gallery";
import { Testimonials } from "@/components/clinic/testimonials";
import { Pricing } from "@/components/clinic/pricing";
import { Education } from "@/components/clinic/education";
import { Booking } from "@/components/clinic/booking";
import { Faq } from "@/components/clinic/faq";
import { Contact } from "@/components/clinic/contact";
import { Footer } from "@/components/clinic/footer";
import { FloatingActions } from "@/components/clinic/floating-actions";
import { AdminPanel } from "@/components/clinic/admin-panel";
import { ScrollProgress } from "@/components/clinic/scroll-progress";
import { PwaInstall } from "@/components/clinic/pwa-install";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      <Header />
      <main id="main-content" className="flex-1">
        <Hero />
        <TrustBar />
        <Services />
        <About />
        <Gallery />
        <Testimonials />
        <Pricing />
        <Education />
        <Booking />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <FloatingActions />
      <AdminPanel />
      <PwaInstall />
    </div>
  );
}
