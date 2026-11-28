"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, Loader2, UserPlus, UserCheck } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [activeTab, setActiveTab] = useState<"new" | "existing">("new");

  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<"male" | "female">("female");
  const [newPhone, setNewPhone] = useState("");

  const [existingPhone, setExistingPhone] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successNotice, setSuccessNotice] = useState("");

  const handleSubmitNewPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessNotice("");

    if (!fullName.trim() || !dateOfBirth || !gender || !newPhone.trim()) {
      setErrorMsg("Nama lengkap, tanggal lahir, jenis kelamin, dan nomor WhatsApp wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/patient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          full_name: fullName.trim(),
          date_of_birth: dateOfBirth,
          gender,
          phone: newPhone.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "already_registered") {
          setErrorMsg("Nomor WhatsApp sudah terdaftar. Mengalihkan ke tab Pasien Lama...");
          setExistingPhone(newPhone.trim());
          setTimeout(() => {
            setActiveTab("existing");
            setErrorMsg("Nomor Anda sudah tercatat di sistem. Klik 'Masuk ke Dashboard'.");
          }, 1200);
          setLoading(false);
          return;
        }

        setErrorMsg(data.message || data.error || "Gagal mendaftarkan pasien.");
        setLoading(false);
        return;
      }

      if (data.email && data.password) {
        await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
      }

      router.push("/patient/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Gagal terhubung ke server klinik. Periksa koneksi internet Anda.");
      setLoading(false);
    }
  };

  const handleSubmitExistingPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessNotice("");

    if (!existingPhone.trim()) {
      setErrorMsg("Masukkan nomor WhatsApp Anda.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/patient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "lookup",
          phone: existingPhone.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "not_found") {
          setErrorMsg("Nomor belum terdaftar. Silakan pilih tab 'Pasien Baru' untuk mendaftar.");
        } else {
          setErrorMsg(data.message || data.error || "Gagal memverifikasi nomor WhatsApp.");
        }
        setLoading(false);
        return;
      }

      setSuccessNotice(`Selamat datang kembali, ${data.patient?.full_name}! Membuka dasbor pasien...`);

      if (data.email && data.password) {
        await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
      }

      router.push("/patient/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Gagal terhubung ke server klinik. Periksa koneksi internet Anda.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[#F6F6F6] font-sans">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-sm border border-[#BAD6EB] p-7 sm:p-10 relative animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-xs font-semibold text-[#475569] hover:text-[#091F5B] transition-colors"
          >
            ← Kembali ke Beranda
          </Link>
          <span className="font-heading font-extrabold text-sm text-[#091F5B]">
            NielCare Dental
          </span>
        </div>

        <div className="mb-6">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B63A8] block mb-1.5">
            PENDAFTARAN PASIEN BARU · 4 DATA ESENSIAL
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tracking-tight">
            Buat Rekam Medis Pasien NielCare
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Nomor WhatsApp Anda berfungsi sebagai ID pasien resmi di NielCare Dental.
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 bg-[#EDF4FB] border border-[#BAD6EB] rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab("new");
              setErrorMsg("");
              setSuccessNotice("");
            }}
            className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "new"
                ? "bg-[#091F5B] text-white shadow-xs"
                : "text-[#091F5B] hover:bg-white/60"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Pasien Baru</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("existing");
              setErrorMsg("");
              setSuccessNotice("");
            }}
            className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "existing"
                ? "bg-[#091F5B] text-white shadow-xs"
                : "text-[#091F5B] hover:bg-white/60"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Pasien Lama</span>
          </button>
        </div>

        {errorMsg && (
          <div className="text-xs text-[#9E333E] bg-[#FBF0F1] border border-[#E9B3B8] rounded-xl p-3.5 mb-5 font-medium">
            {errorMsg}
          </div>
        )}

        {successNotice && (
          <div className="text-xs text-[#091F5B] bg-[#EDF4FB] border border-[#BAD6EB] rounded-xl p-3.5 mb-5 font-semibold">
            {successNotice}
          </div>
        )}

        {activeTab === "new" ? (
          <form onSubmit={handleSubmitNewPatient} className="space-y-4" autoComplete="off">
            <div>
              <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full px-4 py-3 rounded-xl text-sm bg-[#F6F6F6] border border-[#BAD6EB] focus:outline-none focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 focus:bg-white transition-all text-[#091F5B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                  Tanggal Lahir *
                </label>
                <input
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm bg-[#F6F6F6] border border-[#BAD6EB] focus:outline-none focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 focus:bg-white transition-all text-[#091F5B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                  Jenis Kelamin *
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as "male" | "female")}
                  className="w-full px-4 py-3 rounded-xl text-sm bg-[#F6F6F6] border border-[#BAD6EB] focus:outline-none focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 focus:bg-white transition-all text-[#091F5B] h-[46px]"
                >
                  <option value="female">Perempuan</option>
                  <option value="male">Laki-laki</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                Nomor WhatsApp Aktif * (Format: 08xx-xxxx-xxxx)
              </label>
              <input
                type="tel"
                required
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="081244790007"
                className="w-full px-4 py-3 rounded-xl text-sm bg-[#F6F6F6] border border-[#CBE0F1] focus:outline-none focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 focus:bg-white transition-all text-[#091F5B] tabular-nums"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 px-6 bg-[#091F5B] hover:bg-[#112B70] active:scale-[0.99] text-white text-sm font-bold rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Mendaftarkan Pasien...
                </>
              ) : (
                <>
                  Buat Akun &amp; Lanjut ke Dashboard <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmitExistingPatient} className="space-y-4" autoComplete="off">
            <div>
              <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                Masukkan Nomor WhatsApp Terdaftar *
              </label>
              <input
                type="tel"
                required
                value={existingPhone}
                onChange={(e) => setExistingPhone(e.target.value)}
                placeholder="Contoh: 081244790007"
                className="w-full px-4 py-3 rounded-xl text-sm bg-[#F6F6F6] border border-[#BAD6EB] focus:outline-none focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 focus:bg-white transition-all text-[#091F5B] tabular-nums"
              />
              <p className="text-xs text-[#475569] mt-2.5 leading-relaxed bg-[#F6F6F6] p-3.5 rounded-xl border border-[#CBE0F1]">
                Sistem akan mencocokkan nomor WhatsApp Anda dengan rekam medis yang sudah ada tanpa membutuhkan kata sandi.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 px-6 bg-[#091F5B] hover:bg-[#112B70] active:scale-[0.99] text-white text-sm font-bold rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Mencari Data Pasien...
                </>
              ) : (
                <>
                  Masuk ke Dashboard <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-[#CBE0F1] text-center">
          <p className="text-xs text-[#475569]">
            Akses staf klinik &amp; dokter?{" "}
            <Link href="/login" className="font-bold text-[#3B63A8] hover:text-[#091F5B] underline">
              Masuk Staf di Sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
