import { Header } from "@/components/clinic/header";
import { Hero } from "@/components/clinic/hero";
import { TrustBar } from "@/components/clinic/trust-bar";
import { Services } from "@/components/clinic/services";
import { PromoBanner } from "@/components/clinic/promo-banner";
import { About } from "@/components/clinic/about";
import { Gallery } from "@/components/clinic/gallery";
import { VideoShowcase } from "@/components/clinic/video-showcase";
import { Testimonials } from "@/components/clinic/testimonials";
import { ProcessSteps } from "@/components/clinic/process-steps";
import { TrustNarrative } from "@/components/clinic/trust-narrative";
import { Pricing } from "@/components/clinic/pricing";
import { Education } from "@/components/clinic/education";
import { Booking } from "@/components/clinic/booking";
import { Faq } from "@/components/clinic/faq";
import { LocationCinema } from "@/components/clinic/location-cinema";
import { Contact } from "@/components/clinic/contact";
import { Footer } from "@/components/clinic/footer";
import { LazyOverlays } from "@/components/clinic/lazy-overlays";
import { FloatingActions } from "@/components/clinic/floating-actions";
import { ScrollProgress } from "@/components/clinic/scroll-progress";


export default function Home() {
  return (
      <div className="flex min-h-screen flex-col">
        <ScrollProgress />
        <Header />
        <main id="main-content" className="flex-1">
          <Hero />
          <TrustBar />
          <Services />
          <PromoBanner />
          <About />
          <Gallery />
          <VideoShowcase />
          <Testimonials />
          <ProcessSteps />
          <TrustNarrative />
          <Pricing />
          <Education />
          <Booking />
          <Faq />
          <LocationCinema />
          <Contact />
        </main>
        <Footer />
        <FloatingActions />
        <LazyOverlays />
        {/* فضای نوار CTA چسبان موبایل (در دسکتاپ حذف می‌شود) */}
        <div className="h-16 shrink-0 lg:hidden" aria-hidden="true" />
      </div>
  );
}
