import React from "react";
import Hero from "./Hero";
import PricingSection from "./PricingSection";
import CrowdfundingCategories from "./CrowdfundingCategories";
import Features from "./Features";
import HowItWorks from "./HowItWorks";
import Testimonials from "./Testimonials";
import FAQ from "./FAQ";
import ContactSection from "./ContactSection";
import CTASection from "./CTASection";
import MovingBackground from "./MovingBackground";
import ReadinessScoreSection from "./ReadinessScoreSection";
import PencocokanSection from "./PencocokanSection";

/**
 * Urutan section landing page sesuai permintaan client 14 Des 2026:
 * 1. Akselerasi Penggalangan Dana (Hero)
 * 2. Diagnosa Kelayakan Otomatis (ReadinessScoreSection, Pilar #02)
 * 3. Teknologi Modern Mempersiapkan Penerbitan Efek (Features, Pilar #01)
 * 4. Pencocokan Cerdas dengan 18 Penyelenggara (PencocokanSection, Pilar #03)
 * 5. Empat Langkah Menuju Kelolosan Kurasi (HowItWorks)
 * 6. Dipercaya Pelaku UKM (Testimonials)
 * 7. Pertanyaan yang Sering Diajukan (FAQ)
 * 8. Konsultasikan Persiapan Efek (ContactSection)
 * 9. Siap Menembus (CTASection)
 *
 * Section yang tidak disebut client tidak dihapus: PricingSection dan
 * CrowdfundingCategories ditempatkan setelah Pencocokan Cerdas dan
 * sebelum Empat Langkah.
 */
export default function LandingPage() {
  return (
    <div className="relative">
      <MovingBackground />
      <Hero />
      <ReadinessScoreSection />
      <Features />
      <PencocokanSection />
      <PricingSection />
      <CrowdfundingCategories />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <ContactSection />
      <CTASection />
    </div>
  );
}
