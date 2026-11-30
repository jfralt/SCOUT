import React from "react";
import Hero from "./Hero";
import Features from "./Features";
import CrowdfundingCategories from "./CrowdfundingCategories";
import ScfAssessmentCalculator from "./ScfAssessmentCalculator";
import FeaturedCampaignsPreview from "./FeaturedCampaignsPreview";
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
      <CrowdfundingCategories />
      <Features />
      <FeaturedCampaignsPreview />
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
