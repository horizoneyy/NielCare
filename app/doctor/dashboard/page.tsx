"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { AppointmentCard } from "@/components/shared/AppointmentCard";
import { Button } from "@/components/ui/button";
import type { Appointment } from "@/types";
import {
  Users2,
  Clock,
  UserCheck,
  CheckCircle2,
  CalendarDays,
  ChevronRight,
  Stethoscope,
} from "lucide-react";

export default function DoctorDashboard() {
  const supabase = createClient();
  const [todayList, setTodayList] = useState<Appointment[]>([]);
  const [doctorName, setDoctorName] = useState("Dokter");
  const [stats, setStats] = useState({
    todayAppointments: 0,
    pendingAppointments: 0,
    totalPatients: 0,
    completedThisMonth: 0,
    earningsThisMonth: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        if (user.user_metadata?.full_name) {
          setDoctorName(user.user_metadata.full_name);
        }

        const { data: profile } = await supabase
          .from("users")
          .select("full_name")
          .eq("id", user.id)
          .single();
        if (profile?.full_name) setDoctorName(profile.full_name);

        const { data: doctor } = await supabase
          .from("doctors")
          .select("id")
          .eq("user_id", user.id)
          .single();

        if (!doctor) return;

        const todayStr = new Date().toISOString().split("T")[0];

        const [apptsRes, statsRes] = await Promise.all([
          fetch(`/api/appointments?doctor_id=${doctor.id}&appointment_date=${todayStr}`),
          fetch("/api/doctor/stats"),
        ]);

        if (apptsRes.ok) {
          const apptData = await apptsRes.json();
          setTodayList(apptData);
        }

        if (statsRes.ok) {
          const s = await statsRes.json();
          setStats({
            todayAppointments: s.todayAppointments,
            pendingAppointments: s.pendingAppointments,
            totalPatients: s.totalPatients,
            completedThisMonth: s.completedThisMonth,
            earningsThisMonth: s.earningsThisMonth,
          });
        }
      } catch (err) {
        console.error("[Doctor Dashboard Fetch Error]", err);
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
          <div className="h-36 bg-[#E2E8F0] rounded-3xl mb-6" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            <div className="h-28 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-28 bg-[#FEF7E6] rounded-2xl border border-[#F2D18A]" />
            <div className="h-28 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-28 bg-[#BAD6EB]/60 rounded-2xl border border-[#6F96D1]" />
          </div>
          <div className="h-72 bg-white rounded-3xl border border-[#BAD6EB]" />
        </main>
      </div>
    );
  }

  const nextAppt = todayList.find((a) => ["approved", "pending"].includes(a.status)) || todayList[0];

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-medium text-[#475569]">
            Portal Dokter &nbsp;/&nbsp; Ringkasan Praktik &amp; Antrean Hari Ini
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EDF4FB] border border-[#BAD6EB] text-xs font-bold text-[#3B63A8]">
              <Stethoscope className="w-3.5 h-3.5" />
              Praktik Aktif
            </span>
            <Link href="/doctor/availability">
              <Button className="bg-[#091F5B] hover:bg-[#112B70] text-white font-bold rounded-full text-xs h-10 px-5 shadow-xs">
                Atur Jam Praktik
              </Button>
            </Link>
          </div>
        </div>

        {/* SOLID MIDNIGHT NAVY SHIFT HERO BANNER */}
        <div className="rounded-3xl bg-[#091F5B] border border-[#3B63A8] text-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                SHIFT PRAKTIK HARI INI · PORTAL DOKTER
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Selamat bertugas, {doctorName.startsWith("dr") ? "" : "drg. "}
                {doctorName}
              </h1>
              <p className="text-xs sm:text-sm text-[#BAD6EB] leading-relaxed">
                {stats.todayAppointments} jadwal konsultasi terdaftar hari ini ·{" "}
                {stats.pendingAppointments} jadwal menunggu tinjauan dan persetujuan dokter.
              </p>
            </div>

            {nextAppt ? (
              <div className="bg-[#112B70] border border-[#3B63A8] rounded-2xl p-4 sm:p-5 min-w-[260px] space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                  PEMERIKSAAN BERIKUTNYA · {nextAppt.slot_time.slice(0, 5)} WIB
                </span>
                <p className="text-sm font-bold text-white truncate">
                  {nextAppt.patient?.full_name || "Pasien Terjadwal"} —{" "}
                  {nextAppt.symptom_description?.slice(0, 28) || "Konsultasi"}
                </p>
                <Link
                  href={`/doctor/appointments/${nextAppt.id}`}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-[#EDF4FB] text-[#091F5B] text-xs font-bold px-4 py-2 rounded-full transition-colors"
                >
                  <span>Mulai Pemeriksaan EMR</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <Link
                href="/doctor/appointments"
                className="inline-flex items-center gap-2 bg-white hover:bg-[#EDF4FB] text-[#091F5B] text-xs sm:text-sm font-bold px-5 py-3 rounded-full shrink-0 transition-colors"
              >
                <span>Buka Semua Antrean →</span>
              </Link>
            )}
          </div>
        </div>

        {/* 4 KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#BAD6EB] shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                ANTREAN HARI INI
              </span>
              <Users2 className="w-4 h-4 text-[#3B63A8]" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tabular-nums">
              {stats.todayAppointments} Pasien
            </p>
            <p className="text-xs font-semibold text-[#3B63A8] mt-2">
              Jadwal konsultasi aktif hari ini
            </p>
          </div>

          <div className="bg-[#FEF7E6] rounded-2xl p-5 sm:p-6 border border-[#F2D18A] shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider text-[#854D0E] uppercase">
                MENUNGGU PERSETUJUAN
              </span>
              <Clock className="w-4 h-4 text-[#854D0E]" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tabular-nums">
              {stats.pendingAppointments} Jadwal
            </p>
            <p className="text-xs font-medium text-[#6E400C] mt-2">
              Perlu tinjauan slot praktik dokter
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#BAD6EB] shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                SELESAI BULAN INI
              </span>
              <CheckCircle2 className="w-4 h-4 text-[#3B63A8]" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tabular-nums">
              {stats.completedThisMonth} Sesi
            </p>
            <p className="text-xs font-semibold text-[#3B63A8] mt-2">
              ✓ Rekam medis (EMR) tercatat
            </p>
          </div>

          <div className="bg-[#BAD6EB] rounded-2xl p-5 sm:p-6 border border-[#6F96D1] shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider text-[#091F5B] uppercase">
                TOTAL PASIEN DITANGANI
              </span>
              <UserCheck className="w-4 h-4 text-[#091F5B]" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tabular-nums">
              {stats.totalPatients} Pasien
            </p>
            <p className="text-xs font-semibold text-[#091F5B]/85 mt-2">
              Terdaftar pada direktori praktik
            </p>
          </div>
        </div>

        {/* SPLIT CONTENT ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Today Queue */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-7 border border-[#BAD6EB] shadow-2xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#CBE0F1] mb-5">
              <div>
                <h2 className="text-lg font-extrabold text-[#091F5B] tracking-tight">
                  Antrean Pasien Hari Ini ({todayList.length})
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  Urutan jadwal konsultasi dan pemeriksaan EMR pasien hari ini
                </p>
              </div>
              <Link
                href="/doctor/appointments"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#3B63A8] hover:text-[#091F5B]"
              >
                <span>Semua Antrean</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {todayList.length === 0 ? (
              <div className="text-center py-14 px-4 bg-[#F6F6F6] border border-dashed border-[#BAD6EB] rounded-2xl">
                <div className="w-12 h-12 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] mx-auto flex items-center justify-center mb-3">
                  <CalendarDays className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#091F5B]">
                  Belum Ada Antrean Pasien Hari Ini
                </h3>
                <p className="text-xs text-[#475569] mt-1 max-w-sm mx-auto leading-relaxed">
                  Seluruh slot konsultasi hari ini sedang kosong. Periksa jadwal mendatang atau atur jam praktik Anda.
                </p>
                <Link href="/doctor/schedule">
                  <Button size="sm" className="mt-5 rounded-full px-5">
                    Lihat Jadwal Harian →
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3.5">
                {todayList.map((a) => (
                  <AppointmentCard
                    key={a.id}
                    appointment={a}
                    linkPrefix="/doctor/appointments"
                    showPatient
                    showDoctor={false}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Action Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-[#091F5B] border border-[#3B63A8] rounded-3xl p-6 text-white space-y-3 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                TINJAUAN JADWAL DOKTER ({stats.pendingAppointments})
              </span>
              <h3 className="text-base font-bold text-white">
                {stats.pendingAppointments > 0
                  ? `${stats.pendingAppointments} permintaan konsultasi menunggu konfirmasi`
                  : "Semua permintaan janji temu sudah ditinjau"}
              </h3>
              <p className="text-xs text-[#BAD6EB] leading-relaxed">
                Tinjau keluhan dan skor prioritas Triase AI sebelum menyetujui jam kunjungan pasien.
              </p>
              <Link
                href="/doctor/appointments"
                className="inline-flex items-center justify-center w-full h-10 rounded-full bg-[#BAD6EB] hover:bg-white text-[#091F5B] text-xs font-bold transition-colors mt-1"
              >
                Kelola Permintaan Janji →
              </Link>
            </div>

            <div className="bg-white border border-[#BAD6EB] rounded-3xl p-6 space-y-2 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B63A8] block">
                ✓ SINKRONISASI REKAM MEDIS &amp; KEUANGAN
              </span>
              <p className="text-xs text-[#475569] leading-relaxed">
                Biaya final rekam medis elektronik (EMR) otomatis terhitung ke laporan pendapatan klinik secara real-time.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
