"use client";

import React from "react";
import { FEATURES, FeatureRow } from "./Features";

/**
 * Section Diagnosa Kelayakan Otomatis & SCF Readiness Score (Pilar #02).
 * Dipindah ke paling atas landing page, tepat setelah header, sesuai
 * permintaan client 11 Des 2026. Isi dan tampilan sama persis dengan
 * blok Pilar #02 yang sebelumnya berada di dalam section Features.
 */
export default function ReadinessScoreSection() {
  const feat = FEATURES.find((f) => f.pilarNumber === "02");
  if (!feat) return null;

  return (
    <section
      id="ai-assessment"
      className="px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 lg:pt-20 bg-transparent scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl">
        <FeatureRow feat={feat} isReversed />
      </div>
    </section>
  );
}
