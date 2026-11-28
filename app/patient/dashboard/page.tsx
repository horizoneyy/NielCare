"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { AppointmentCard } from "@/components/shared/AppointmentCard";
import { Button } from "@/components/ui/button";
import type { User, Appointment } from "@/types";
import {
  CalendarPlus,
  CalendarClock,
  CheckCircle2,
  Sparkles,
  CalendarDays,
  UserCheck,
  ChevronRight,
  Smile,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function PatientDashboard() {
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [upcomingList, setUpcomingList] = useState<Appointment[]>([]);
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    completedAppointments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();

        if (!authUser) return;

        const [profileRes, upcomingRes, upcomingCountRes, completedCountRes] =
          await Promise.all([
            supabase.from("users").select("*").eq("id", authUser.id).single(),
            supabase
              .from("appointments")
              .select(
                `*, doctor:doctors!appointments_doctor_id_fkey(*, user:users!doctors_user_id_fkey(*))`
              )
              .eq("patient_id", authUser.id)
              .in("status", ["pending", "approved"])
              .order("appointment_date", { ascending: true })
              .limit(3),
            supabase
              .from("appointments")
              .select("id", { count: "exact", head: true })
              .eq("patient_id", authUser.id)
              .in("status", ["pending", "approved"]),
            supabase
              .from("appointments")
              .select("id", { count: "exact", head: true })
              .eq("patient_id", authUser.id)
              .eq("status", "done"),
          ]);

        if (profileRes.data) setUser(profileRes.data as User);
        if (upcomingRes.data) setUpcomingList(upcomingRes.data as Appointment[]);
        setStats({
          upcomingAppointments: upcomingCountRes.count || 0,
          completedAppointments: completedCountRes.count || 0,
        });
      } catch (err) {
        console.error("[Patient Dashboard Fetch Error]", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-44 bg-[#E2E8F0] rounded-3xl mb-6" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
            <div className="h-32 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-32 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-32 bg-[#BAD6EB]/60 rounded-2xl border border-[#6F96D1]" />
          </div>
          <div className="h-64 bg-white rounded-3xl border border-[#BAD6EB]" />
        </main>
      </div>
    );
  }

  const firstName = user?.full_name?.split(" ")[0] || "Pasien";

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Breadcrumb Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-medium text-[#475569]">
            Portal Pasien &nbsp;/&nbsp; Ringkasan Kesehatan Gigi
          </span>
          <Link href="/patient/book">
            <Button className="bg-[#091F5B] hover:bg-[#112B70] text-white font-bold rounded-full text-xs h-10 px-5 shadow-xs">
              + Pesan Janji AI
            </Button>
          </Link>
        </div>

        {/* SOLID MIDNIGHT NAVY HERO BANNER */}
        <div className="rounded-3xl bg-[#091F5B] border border-[#3B63A8] text-white p-6 sm:p-9 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                SELAMAT DATANG KEMBALI · REKAM MEDIS TERPADU
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                Halo, {firstName} — Ada keluhan gigi hari ini?
              </h1>
              <p className="text-xs sm:text-sm text-[#BAD6EB] leading-relaxed font-normal">
                Ceritakan keluhan Anda untuk analisis triase AI instan dan rekomendasi dokter spesialis tepat.
              </p>
            </div>

            <div className="shrink-0">
              <Link href="/patient/book">
                <Button
                  size="lg"
                  className="bg-white hover:bg-[#EDF4FB] text-[#091F5B] font-bold rounded-full text-xs sm:text-sm h-12 px-6 shadow-xs inline-flex items-center gap-2"
                >
                  <span>Mulai Konsultasi AI</span>
                  <ArrowRight className="w-4 h-4 text-[#3B63A8]" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 3 STAT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl p-6 border border-[#BAD6EB] shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                JANJI MENDATANG (AKTIF)
              </span>
              <div className="w-9 h-9 rounded-xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
                <CalendarClock className="w-4 h-4" />
              </div>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tabular-nums">
              {stats.upcomingAppointments} Jadwal Aktif
            </h2>
            <p className="text-xs font-semibold text-[#3B63A8] mt-3">
              ● Antrean konsultasi terjadwal di klinik
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#BAD6EB] shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                RIWAYAT PEMERIKSAAN (SELESAI)
              </span>
              <div className="w-9 h-9 rounded-xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tabular-nums">
              {stats.completedAppointments} Kunjungan Selesai
            </h2>
            <p className="text-xs font-medium text-[#475569] mt-3 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#3B63A8]" />
              Seluruh rekam medis (EMR) tersimpan
            </p>
          </div>

          <div className="bg-[#BAD6EB] rounded-2xl p-6 border border-[#6F96D1] shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-wider text-[#091F5B] uppercase">
                TRIASE AI KLINIK NIELCARE
              </span>
              <div className="w-9 h-9 rounded-xl bg-white/80 text-[#091F5B] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#091F5B]">
              7 Spesialisasi Resmi
            </h2>
            <Link
              href="/patient/book"
              className="text-xs font-bold text-[#091F5B] hover:underline mt-3 inline-flex items-center gap-1"
            >
              Analisis keluhan baru sekarang →
            </Link>
          </div>
        </div>

        {/* 3 QUICK LINKS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Link href="/patient/book" className="group block">
            <div className="bg-white border border-[#BAD6EB] hover:border-[#3B63A8] rounded-2xl p-5 shadow-2xs transition-all h-full flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#091F5B] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#091F5B]">Triase AI Cerdas</h3>
                  <p className="text-xs text-[#475569]">Cek urgensi &amp; pesan jadwal</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#3B63A8] group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link href="/patient/appointments" className="group block">
            <div className="bg-white border border-[#BAD6EB] hover:border-[#3B63A8] rounded-2xl p-5 shadow-2xs transition-all h-full flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#091F5B]">Riwayat Konsultasi</h3>
                  <p className="text-xs text-[#475569]">Pantau EMR &amp; biaya final</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#3B63A8] group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link href="/patient/profile" className="group block">
            <div className="bg-white border border-[#BAD6EB] hover:border-[#3B63A8] rounded-2xl p-5 shadow-2xs transition-all h-full flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#091F5B]">Profil Pasien</h3>
                  <p className="text-xs text-[#475569]">Identitas WhatsApp &amp; data diri</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#3B63A8] group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>

        {/* UPCOMING APPOINTMENTS LIST */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#BAD6EB] shadow-2xs">
          <div className="flex items-center justify-between pb-5 border-b border-[#CBE0F1] mb-6">
            <div>
              <h2 className="text-lg font-extrabold text-[#091F5B] tracking-tight">
                Jadwal Konsultasi Mendatang ({stats.upcomingAppointments} Aktif)
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                Kunjungan dokter gigi spesialis yang telah terjadwal untuk Anda
              </p>
            </div>
            <Link
              href="/patient/appointments"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#3B63A8] hover:text-[#091F5B] transition-colors"
            >
              <span>Lihat Semua Janji Temu</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {upcomingList.length === 0 ? (
            <div className="text-center py-14 px-4 bg-[#F6F6F6] border border-dashed border-[#BAD6EB] rounded-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] mx-auto flex items-center justify-center mb-3">
                <Smile className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#091F5B]">
                Belum Ada Riwayat Pemeriksaan Aktif
              </h3>
              <p className="text-xs text-[#475569] mt-1 max-w-sm mx-auto leading-relaxed">
                Anda belum memiliki janji temu aktif. Mulai analisis gejala keluhan gigi Anda dengan Triase AI sekarang.
              </p>
              <Link href="/patient/book">
                <Button size="sm" className="mt-5 rounded-full px-6">
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>Buat Janji Pertama →</span>
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {upcomingList.map((a) => (
                <AppointmentCard
                  key={a.id}
                  appointment={a}
                  linkPrefix="/patient/appointments"
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
