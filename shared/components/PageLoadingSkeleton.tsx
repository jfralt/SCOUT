import React from "react";

interface PageLoadingSkeletonProps {
  title?: string;
}

export default function PageLoadingSkeleton({ title = "Memuat..." }: PageLoadingSkeletonProps) {
  return (
    <div
      className="min-h-screen bg-[#EEF2FB] text-slate-800 font-sans"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <header className="border-b border-slate-200/90 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-7 w-24 rounded-lg bg-slate-200 animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-32 rounded-lg bg-slate-100 animate-pulse motion-reduce:animate-none hidden sm:block" />
          </div>
          <div className="h-7 w-28 rounded-xl bg-slate-100 animate-pulse motion-reduce:animate-none" />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded-full border-2 border-blue-200 border-t-[#5170FF] animate-spin motion-reduce:animate-none"
          />
          <span className="text-sm font-bold text-[#0D2063]">{title}</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="h-5 w-48 rounded-lg bg-slate-200 animate-pulse motion-reduce:animate-none" />
          <div className="h-3.5 w-80 max-w-full rounded-lg bg-slate-100 animate-pulse motion-reduce:animate-none" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3"
            >
              <div className="h-4 w-28 rounded bg-slate-200 animate-pulse motion-reduce:animate-none" />
              <div className="h-3 w-full rounded bg-slate-100 animate-pulse motion-reduce:animate-none" />
              <div className="h-3 w-3/4 rounded bg-slate-100 animate-pulse motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
