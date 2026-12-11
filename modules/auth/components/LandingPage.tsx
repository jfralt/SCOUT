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

export default function LandingPage() {
  return (
    <div className="relative">
      <MovingBackground />
      <ReadinessScoreSection />
      <Hero />
      <PricingSection />
      <CrowdfundingCategories />
      <Features />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <ContactSection />
      <CTASection />
    </div>
  );
}
