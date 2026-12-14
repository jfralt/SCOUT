"use client";

import React from "react";
import { FEATURES, FeatureRow } from "./Features";

/**
 * Section Pencocokan Cerdas dengan 18 Penyelenggara SCF OJK (Pilar #03).
 * Dipisah dari section Teknologi Modern (Features) agar urutan landing
 * page sesuai permintaan client 14 Des 2026: Teknologi Modern di posisi
 * 3, Pencocokan Cerdas di posisi 4. Isi dan tampilan sama persis dengan
 * blok Pilar #03 yang sebelumnya berada di dalam section Features.
 */
export default function PencocokanSection() {
  const feat = FEATURES.find((f) => f.pilarNumber === "03");
  if (!feat) return null;

  return (
    <section
      id="pencocokan"
      className="px-4 sm:px-6 lg:px-8 pb-20 bg-transparent scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl">
        <FeatureRow feat={feat} isReversed />
      </div>
    </section>
  );
}
