import React from "react";
import Hero from "./Hero";
import Features from "./Features";
import ScfAssessmentCalculator from "./ScfAssessmentCalculator";
import DashboardPreview from "./DashboardPreview";
import HowItWorks from "./HowItWorks";
import Testimonials from "./Testimonials";
import PricingSection from "./PricingSection";
import FAQ from "./FAQ";
import ContactSection from "./ContactSection";
import CTASection from "./CTASection";
import MovingBackground from "./MovingBackground";

export default function LandingPage() {
  return (
    <div className="relative">
      <MovingBackground />
      <Hero />
      <Features />
      <ScfAssessmentCalculator />
      <DashboardPreview />
      <HowItWorks />
      <Testimonials />
      <PricingSection />
      <FAQ />
      <ContactSection />
      <CTASection />
    </div>
  );
}
