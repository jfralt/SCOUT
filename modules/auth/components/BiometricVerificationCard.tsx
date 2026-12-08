"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";

interface Props {
  initialVerified?: boolean;
}

const STORAGE_KEY = "scout_biometric_dummy_verified";

// Verifikasi biometrik dummy (8 Des 2026, request client): simulasi verifikasi
// wajah di tahap Dokumen, sejajar dengan kartu Verifikasi KTP Dummy.
// Kamera hanya dipakai untuk pratinjau di perangkat pengguna — foto/stream
// tidak diunggah, tidak dikirim, dan tidak disimpan di mana pun. Kalau kamera
// tidak tersedia/ditolak, verifikasi tetap bisa lewat unggah foto dummy.
export default function BiometricVerificationCard({ initialVerified = false }: Props) {
  const storedVerified = useSyncExternalStore(() => () => {}, () => localStorage.getItem(STORAGE_KEY) === "1" || document.cookie.split("; ").includes(`${STORAGE_KEY}=1`), () => false);
  const [verifiedNow, setVerifiedNow] = useState(false);
  const [cleared, setCleared] = useState(false);
  const verified = !cleared && (initialVerified || storedVerified || verifiedNow);
  const [phase, setPhase] = useState<"idle" | "capture" | "scanning">("idle");
  const [cameraOn, setCameraOn] = useState(false);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  useEffect(() => () => {
    stopCamera();
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOn]);

  const startCapture = async () => {
    setError("");
    setFileName("");
    setPhase("capture");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("no-camera");
      const stream = await Promise.race([
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
      ]);
      streamRef.current = stream;
      setCameraOn(true);
    } catch {
      // Kamera tidak tersedia / izin ditolak: lanjut lewat unggah foto.
      setCameraOn(false);
    }
  };

  const cancelCapture = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    stopCamera();
    setFileName("");
    setPhase("idle");
  };

  const markVerified = () => {
    setPhase("scanning");
    timerRef.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, "1");
      document.cookie = `${STORAGE_KEY}=1; max-age=604800; path=/; samesite=lax`;
      stopCamera();
      setCleared(false);
      setVerifiedNow(true);
      setPhase("idle");
    }, 2200);
  };

  const reset = () => {
    localStorage.removeItem(STORAGE_KEY);
    document.cookie = `${STORAGE_KEY}=; max-age=0; path=/; samesite=lax`;
    setVerifiedNow(false);
    setCleared(true);
    setFileName("");
    setPhase("idle");
  };

  return (
    <section className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm">
      <style>{`@keyframes bio-scan { 0% { top: 8%; } 50% { top: 86%; } 100% { top: 8%; } }`}</style>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5170FF]">Verifikasi Biometrik Dummy</p>
          <h2 className="mt-1 text-lg font-black text-slate-900">{verified ? "Wajah dummy terverifikasi" : "Verifikasi wajah untuk demo"}</h2>
          <p className="mt-1 text-xs text-slate-500">Untuk tugas/demo saja. Kamera hanya dipakai untuk pratinjau di perangkat ini — foto tidak diunggah atau disimpan di mana pun.</p>
        </div>
        <span className={verified ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700" : "rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700"}>{verified ? "Terverifikasi" : "Belum verifikasi"}</span>
      </div>

      {verified && (
        <div className="mt-4">
          <button type="button" onClick={reset} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">Verifikasi ulang</button>
        </div>
      )}

      {!verified && phase === "idle" && (
        <div className="mt-4">
          <button type="button" onClick={startCapture} className="rounded-xl bg-[#0D2063] px-4 py-2.5 text-sm font-bold text-white">Mulai Verifikasi Wajah</button>
        </div>
      )}

      {!verified && phase !== "idle" && (
        <div className="mt-4 space-y-3">
          <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl bg-slate-900">
            {cameraOn ? (
              <video ref={videoRef} autoPlay playsInline muted className="h-56 w-full object-cover" />
            ) : (
              <div className="flex h-56 w-full flex-col items-center justify-center gap-2 text-slate-400">
                <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-slate-500 text-3xl">☺</span>
                <p className="px-4 text-center text-xs">Kamera tidak tersedia di perangkat ini. Posisikan wajah di dalam bingkai, atau unggah foto wajah dummy di bawah.</p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-6 top-4 bottom-4 rounded-xl border-2 border-white/70" />
            {phase === "scanning" && (
              <div className="pointer-events-none absolute inset-x-6 h-0.5 bg-emerald-400 shadow-[0_0_12px_2px_rgba(52,211,153,0.8)]" style={{ animation: "bio-scan 1.6s ease-in-out infinite" }} />
            )}
            {phase === "scanning" && (
              <p className="absolute inset-x-0 bottom-2 text-center text-xs font-bold text-white">Memindai wajah…</p>
            )}
          </div>

          {phase === "capture" && (
            <div className="flex flex-wrap items-center gap-3">
              {cameraOn ? (
                <button type="button" onClick={markVerified} className="rounded-xl bg-[#0D2063] px-4 py-2.5 text-sm font-bold text-white">Pindai Wajah</button>
              ) : (
                <>
                  <label className="cursor-pointer rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-sm text-slate-600">
                    {fileName || "Unggah foto wajah dummy"}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} />
                  </label>
                  <button type="button" onClick={markVerified} disabled={!fileName} className="rounded-xl bg-[#0D2063] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Verifikasi Foto Ini</button>
                </>
              )}
              <button type="button" onClick={cancelCapture} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Batal</button>
            </div>
          )}
        </div>
      )}

      {error && <p className="mt-3 text-xs font-semibold text-rose-600">{error}</p>}
    </section>
  );
}
