import React from "react";

// Loader bermerek SCOUT (8 Des 2026, request client): ganti semua lingkaran
// berputar (animate-spin) dengan wordmark "scout" — huruf berdenyut bergiliran
// + bilah geser, tanpa ada yang berputar. Huruf mengikuti logo resmi:
// s, c, u biru (#5170FF); "o" berupa cincin hitam; t hitam.
type ScoutLoaderProps = {
  size?: "sm" | "md" | "lg";
  variant?: "wordmark" | "dots";
  tone?: "dark" | "light";
  caption?: string;
  className?: string;
};

const SIZE_TEXT: Record<NonNullable<ScoutLoaderProps["size"]>, string> = {
  sm: "text-xl",
  md: "text-3xl",
  lg: "text-5xl",
};

const SIZE_BAR: Record<NonNullable<ScoutLoaderProps["size"]>, string> = {
  sm: "w-24",
  md: "w-32",
  lg: "w-44",
};

export default function ScoutLoader({ size = "md", variant = "wordmark", tone = "dark", caption, className = "" }: ScoutLoaderProps) {
  if (variant === "dots") {
    return (
      <span role="status" aria-label={caption ?? "Memuat"} className={`inline-flex items-center gap-1.5 ${className}`}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${tone === "light" ? "bg-white" : "bg-[#5170FF]"}`}
            style={{ animation: "scout-letter 1.1s ease-in-out infinite", animationDelay: `${i * 0.15}s` }}
          />
        ))}
        <style>{`@keyframes scout-letter { 0%, 100% { opacity: .3; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-2px); } } @media (prefers-reduced-motion: reduce) { span[style*="scout-letter"] { animation: none !important; opacity: 1 !important; } }`}</style>
      </span>
    );
  }

  return (
    <span role="status" aria-label={caption ?? "Memuat"} className={`inline-flex flex-col items-center gap-3 ${className}`}>
      <span aria-hidden="true" className={`flex items-center font-black leading-none tracking-tight select-none ${SIZE_TEXT[size]}`}>
        <span className="text-[#5170FF]" style={{ animation: "scout-letter 1.4s ease-in-out infinite", animationDelay: "0s" }}>s</span>
        <span className="text-[#5170FF]" style={{ animation: "scout-letter 1.4s ease-in-out infinite", animationDelay: "0.12s" }}>c</span>
        <span
          aria-hidden="true"
          className="mx-[0.04em] inline-block h-[0.62em] w-[0.62em] rounded-full border-[0.15em] border-black"
          style={{ animation: "scout-letter 1.4s ease-in-out infinite", animationDelay: "0.24s" }}
        />
        <span className="text-[#5170FF]" style={{ animation: "scout-letter 1.4s ease-in-out infinite", animationDelay: "0.36s" }}>u</span>
        <span className="text-black" style={{ animation: "scout-letter 1.4s ease-in-out infinite", animationDelay: "0.48s" }}>t</span>
      </span>
      <span aria-hidden="true" className={`h-1 overflow-hidden rounded-full bg-slate-200/80 ${SIZE_BAR[size]}`}>
        <span className="block h-full w-2/5 rounded-full bg-[#5170FF]" style={{ animation: "scout-bar 1.4s ease-in-out infinite" }} />
      </span>
      {caption && <span className="text-xs font-medium text-slate-500">{caption}</span>}
      <style>{`@keyframes scout-letter { 0%, 100% { opacity: .3; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-0.08em); } } @keyframes scout-bar { 0% { transform: translateX(-120%); } 100% { transform: translateX(280%); } } @media (prefers-reduced-motion: reduce) { span[style*="scout-letter"], span[style*="scout-bar"] { animation: none !important; opacity: 1 !important; transform: none !important; } }`}</style>
    </span>
  );
}
