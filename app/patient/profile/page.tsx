"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils/formatters";
import type { User } from "@/types";
import { User as UserIcon, Phone, Calendar, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function PatientProfilePage() {
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();
        if (!authUser) return;
        const { data } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .single();
        if (data) {
          setUser(data as User);
        } else {
          setUser({
            id: authUser.id,
            email: authUser.email || "",
            username:
              authUser.user_metadata?.phone ||
              authUser.email?.split("@")[0] ||
              "user",
            full_name: authUser.user_metadata?.full_name || "Pasien",
            phone: authUser.user_metadata?.phone || "",
            gender: "male",
            role: "patient",
            is_active: true,
            created_at: new Date().toISOString(),
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-16 bg-[#E2E8F0] rounded-3xl mb-6" />
          <div className="h-72 bg-white rounded-3xl border border-[#BAD6EB] p-8" />
        </main>
      </div>
    );
  }

  const birthDateFormatted = user?.date_of_birth
    ? new Date(user.date_of_birth).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="pb-5 border-b border-[#CBE0F1]">
          <span className="text-xs font-semibold text-[#475569] block mb-1">
            Portal Pasien / Identitas &amp; Profil Kesehatan Pribadi
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
            Profil &amp; Identitas Pasien Terverifikasi
          </h1>
        </div>

        {/* Kartu Profil */}
        <div className="bg-white rounded-3xl border border-[#BAD6EB] shadow-2xs overflow-hidden">
          <div className="p-6 sm:p-8 bg-[#EDF4FB]/55 border-b border-[#CBE0F1] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-2 border-white ring-2 ring-[#BAD6EB]">
                <AvatarFallback className="bg-[#091F5B] text-white font-extrabold text-xl">
                  {user ? getInitials(user.full_name) : "PS"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#091F5B] leading-snug">
                  {user?.full_name}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B63A8] bg-white px-3 py-1 rounded-full border border-[#BAD6EB] mt-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Pasien Terverifikasi NielCare
                </span>
              </div>
            </div>

            <span className="text-xs font-bold text-[#091F5B] tabular-nums bg-white px-3.5 py-2 rounded-xl border border-[#BAD6EB]">
              ID: {user?.phone || user?.id?.slice(0, 8)}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1]">
                <div className="flex items-center gap-2 text-[#3B63A8] mb-1">
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-bold tracking-wider uppercase">NAMA LENGKAP *</span>
                </div>
                <p className="text-sm font-bold text-[#091F5B]">{user?.full_name || "-"}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1]">
                <div className="flex items-center gap-2 text-[#3B63A8] mb-1">
                  <Phone className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-bold tracking-wider uppercase">
                    NOMOR WHATSAPP TERDAFTAR *
                  </span>
                </div>
                <p className="text-sm font-bold text-[#091F5B] tabular-nums">{user?.phone || "-"}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1]">
                <div className="flex items-center gap-2 text-[#3B63A8] mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-bold tracking-wider uppercase">JENIS KELAMIN *</span>
                </div>
                <p className="text-sm font-bold text-[#091F5B]">
                  {user?.gender === "male" ? "Laki-laki" : user?.gender === "female" ? "Perempuan" : "-"}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1]">
                <div className="flex items-center gap-2 text-[#3B63A8] mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-bold tracking-wider uppercase">TANGGAL LAHIR *</span>
                </div>
                <p className="text-sm font-bold text-[#091F5B]">{birthDateFormatted}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Kartu Keamanan & UU PDP */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#BAD6EB] shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#091F5B]">
              Keamanan Akun &amp; Perlindungan Data Medis (UU PDP)
            </h2>
            <span className="text-xs font-bold text-[#091F5B] bg-[#BAD6EB] px-3 py-1 rounded-full">
              ✓ Sesi Terenkripsi HttpOnly Aktif
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1]">
              <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wider block">
                AUTENTIKASI PORTAL
              </span>
              <p className="text-sm font-bold text-[#091F5B] mt-1">
                Masuk Cepat Berbasis WhatsApp Terdaftar
              </p>
              <p className="text-xs text-[#3B63A8] mt-1">
                Login aman &amp; sesi terproteksi di server klinik.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1]">
              <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wider block">
                PERSETUJUAN AKSES REKAM MEDIS
              </span>
              <p className="text-sm font-bold text-[#091F5B] mt-1">
                Hanya dokter yang menangani janji temu Anda
              </p>
              <p className="text-xs text-[#475569] mt-1">
                Sesuai kebijakan Row-Level Security Supabase NielCare.
              </p>
            </div>
          </div>
        </div>

        {/* Midnight Navy Support Banner */}
        <div className="bg-[#091F5B] border border-[#3B63A8] rounded-3xl p-6 sm:p-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">
              Butuh Ringkasan Rekam Medis atau Pembaruan Nomor WhatsApp?
            </h3>
            <p className="text-xs text-[#BAD6EB] mt-1">
              Perubahan nomor WhatsApp utama diverifikasi oleh admin klinik untuk keamanan akun pasien.
            </p>
          </div>
          <a
            href="tel:081244790007"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white hover:bg-[#EDF4FB] text-[#091F5B] text-xs font-bold shrink-0 transition-colors"
          >
            Hubungi Klinik →
          </a>
        </div>
      </main>
    </div>
  );
}
