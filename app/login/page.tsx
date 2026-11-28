"use client";

import { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

type LoginForm = z.infer<typeof loginSchema>;

function LoginFormContent() {
  const router = useRouter();
  const supabase = createClient();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError("");

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email.trim(),
        password: data.password,
      });

      if (authError) {
        console.error("[Login authError]", authError);
        setError("Email atau kata sandi salah. Periksa kembali kredensial Anda.");
        setLoading(false);
        return;
      }

      const user = authData?.user;
      if (!user) {
        setError("Gagal memverifikasi identitas akun.");
        setLoading(false);
        return;
      }

      let role = user.user_metadata?.role;

      if (!role) {
        const { data: profile, error: profileError } = await supabase
          .from("users")
          .select("role, is_active")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError || !profile || !profile.is_active) {
          await supabase.auth.signOut();
          setError("Akun belum memiliki izin akses portal aktif.");
          setLoading(false);
          return;
        }
        role = profile.role;
      }

      if (role === "doctor") {
        router.push("/doctor/dashboard");
      } else if (role === "owner") {
        router.push("/owner/dashboard");
      } else {
        router.push("/patient/dashboard");
      }
    } catch (err) {
      console.error("[Login Error]", err);
      setError("Terjadi gangguan sistem. Silakan coba beberapa saat lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[#F6F6F6] font-sans">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-sm border border-[#BAD6EB] overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-fade-in">
        {/* Left Midnight Navy Panel (Selaras dengan revisi FigCraft Board 395 & aturan keamanan DEC-006) */}
        <div className="md:col-span-5 bg-[#091F5B] text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
              PORTAL KLINIK TERPADU · NIELCARE DENTAL
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug tracking-tight">
              Akses Tenang untuk Layanan Klinik NielCare
            </h1>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#BAD6EB] hover:text-white transition-colors"
          >
            ← Kembali ke Beranda
          </Link>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#091F5B] tracking-tight">
              Masuk ke NielCare Portal
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Masukkan alamat email dan kata sandi akun klinik Anda untuk melanjutkan.
            </p>
          </div>

          {error && (
            <div className="text-xs text-[#9E333E] bg-[#FBF0F1] border border-[#E9B3B8] rounded-xl px-4 py-3 mb-5 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" autoComplete="off">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#091F5B]">Alamat Email *</label>
              <input
                type="email"
                placeholder="nama@nielcare.com"
                autoComplete="off"
                {...register("email")}
                className="w-full px-4 py-3 rounded-xl text-sm bg-[#F6F6F6] border border-[#BAD6EB] text-[#091F5B] placeholder:text-[#475569]/70 outline-none focus:bg-white focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 transition-all"
              />
              {errors.email && (
                <p className="text-xs text-[#9E333E] mt-1 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#091F5B]">Kata Sandi *</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  {...register("password")}
                  className="w-full px-4 py-3 rounded-xl text-sm bg-[#F6F6F6] border border-[#BAD6EB] text-[#091F5B] placeholder:text-[#475569]/70 pr-20 outline-none focus:bg-white focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#3B63A8] hover:text-[#091F5B] px-2 py-1 cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? "Sembunyi" : "Tampilkan"}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#9E333E] mt-1 font-medium">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl font-bold text-sm text-white bg-[#091F5B] hover:bg-[#112B70] active:scale-[0.99] transition-all shadow-xs cursor-pointer disabled:opacity-50 mt-2 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Memverifikasi Akun...
                </>
              ) : (
                <>
                  Masuk ke Portal <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#CBE0F1] flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
            <span>Pasien masuk atau daftar cepat via WhatsApp?</span>
            <Link
              href="/register"
              className="font-bold text-[#3B63A8] hover:text-[#091F5B] transition-colors"
            >
              Daftar / Masuk Pasien →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F6F6] flex items-center justify-center text-sm font-semibold text-[#475569]">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
