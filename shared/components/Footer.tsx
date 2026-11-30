import React from "react";

export default function Footer() {
  return (
    <footer className="border-t border-white/20 bg-[#1E308F]/90 text-white/80 py-14 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">

          {/* Brand Info */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-1 rounded-xl bg-white shadow-xs">
                <img
                  src="/logo.png"
                  alt="SCOUT Logo"
                  className="h-8 w-auto object-contain"
                />
              </div>
            </div>
            <p className="text-xs sm:text-sm text-white/80 max-w-sm leading-relaxed mb-4 font-normal">
              Platform pendamping UKM untuk persiapan penggalangan dana publik melalui skema Securities Crowdfunding (SCF) sesuai POJK No. 57/POJK.04/2020.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-white font-semibold bg-white/10 border border-white/20 px-3 py-1 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Sesuai Regulasi OJK POJK No. 57/POJK.04/2020
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Solusi Produk
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-white/70">
              <li>
                <a href="#fitur" className="hover:text-white transition-colors">
                  Document Tracking
                </a>
              </li>
              <li>
                <a href="#diagnosa" className="hover:text-white transition-colors">
                  Document Assessment
                </a>
              </li>
              <li>
                <a href="#fitur" className="hover:text-white transition-colors">
                  Platform Matchmaking
                </a>
              </li>
              <li>
                <a href="#dashboard" className="hover:text-white transition-colors">
                  Dasbor Kerja UKM
                </a>
              </li>
              <li>
                <a href="#cara-kerja" className="hover:text-white transition-colors">
                  Alur Persiapan 3 Langkah
                </a>
              </li>
            </ul>
          </div>

          {/* Informasi Regulasi & Pasar */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Informasi SCF
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-white/70">
              <li>Maksimal Emisi Rp 10 Miliar</li>
              <li>Instrumen Saham Ekuitas (PT)</li>
              <li>Instrumen Sukuk / Efek Utang</li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  Pusat Edukasi & FAQ
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright & Disclaimer */}
        <div className="border-t border-white/15 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            &copy; {new Date().getFullYear()} SCOUT. Hak cipta dilindungi undang-undang.
          </p>
          <div className="flex items-center gap-4 text-xs text-white/70">
            <a href="/terms" className="hover:text-white transition-colors">
              Syarat & Ketentuan
            </a>
            <span>•</span>
            <span className="text-white/60 text-center sm:text-right">
              SCOUT adalah platform pendamping pra-kurasi, bukan penyelenggara SCF.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
