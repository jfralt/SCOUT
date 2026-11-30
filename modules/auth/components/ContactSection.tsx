"use client";

import React, { useState } from "react";
import Visual3DComposition from "./Visual3DComposition";

export default function ContactSection() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    sektor: "F&B / Kuliner",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitted(true);
  };

  return (
    <section id="kontak" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50/50 border-t border-slate-100 scroll-mt-16">
      <div className="mx-auto max-w-7xl">
        
        {/* 2-Column Minimalist Layout (Persis Desain Halaman 2 PDF) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: 3D Visual Illustration & Information */}
          <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-1.5 text-xs font-semibold text-[#5170FF] shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
              Pusat Dukungan & Konsultasi
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
              Konsultasikan Persiapan <span className="text-[#5170FF]">Efek UKM Anda</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Punya pertanyaan mengenai regulasi POJK No. 57, kesiapan akta PT, atau audit laporan keuangan? Tim kurasi SCOUT siap memberikan asistensi terarah.
            </p>

            {/* 3D Visual Illustration Spesifik Konsultasi & Helpdesk */}
            <div className="py-2 flex justify-center lg:justify-start">
              <Visual3DComposition variant="contact" className="max-w-[340px]" />
            </div>

            {/* Direct Channel Cards */}
            <div className="pt-4 space-y-3 max-w-md mx-auto lg:mx-0">
              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center font-bold text-sm shrink-0">
                  ✉
                </div>
                <div className="text-left">
                  <p className="text-xs text-slate-400 font-semibold">Email Konsultasi</p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">support@scout.id</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm shrink-0">
                  💬
                </div>
                <div className="text-left">
                  <p className="text-xs text-slate-400 font-semibold">WhatsApp Desk</p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">+62 812-8899-7700 (Hari Kerja 09:00 - 17:00 WIB)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-8 sm:p-10 shadow-xl shadow-slate-200/50">
              
              {submitted ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 text-2xl flex items-center justify-center mx-auto shadow-inner">
                    ✓
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">Pesan Anda Telah Diterima</h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                    Terima kasih telah menghubungi SCOUT. Tim konsultan pra-kurasi kami akan menindaklanjuti pesan Anda dalam kurun waktu 1x24 jam.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="inline-block mt-4 text-xs font-bold text-[#5170FF] hover:underline cursor-pointer"
                  >
                    Kirim Pesan Lain
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="border-b border-slate-100 pb-4 mb-2">
                    <h3 className="text-xl font-black text-slate-900">Kirim Pesan Konsultasi</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Isi data singkat berikut untuk terhubung langsung dengan tim kami.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Nama Lengkap Pemilik / Pengurus UKM
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Muhammad Ja'far"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-slate-50/50 transition"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Alamat Email Resmi
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="nama@bisnis.id"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-slate-50/50 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Sektor Bisnis UKM
                      </label>
                      <select
                        value={formData.sektor}
                        onChange={(e) => setFormData({ ...formData, sektor: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-slate-50/50 transition"
                      >
                        <option value="F&B / Kuliner">F&B / Kuliner</option>
                        <option value="Ritel & Perdagangan">Ritel & Perdagangan</option>
                        <option value="Manufaktur & Pabrikasi">Manufaktur & Pabrikasi</option>
                        <option value="Jasa & Konsultansi">Jasa & Konsultansi</option>
                        <option value="Agrikultur & Peternakan">Agrikultur & Peternakan</option>
                        <option value="Teknologi & Digital">Teknologi & Digital</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Kendala Persiapan atau Target Kebutuhan Dana
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Ceritakan rencana ekspansi usaha, plafon dana yang ditargetkan, atau kendala kelengkapan berkas Anda..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-slate-50/50 transition resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-xl bg-[#5170FF] hover:bg-[#3d57e8] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#5170FF]/25 hover:shadow-lg transition-all cursor-pointer"
                  >
                    Kirim Pesan Konsultasi Sekarang →
                  </button>
                </form>
              )}

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
