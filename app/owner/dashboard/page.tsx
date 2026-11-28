"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/shared/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils/formatters";
import {
  TrendingUp,
  Users,
  Calendar,
  Stethoscope,
  AlertTriangle,
  Activity,
  FileBarChart,
  RefreshCw,
  ArrowRight,
  Plus,
} from "lucide-react";

interface MonthlyStats {
  month: string;
  revenue: number;
  appointments: number;
}

export default function OwnerDashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalPatients: 0,
    totalAppointments: 0,
    totalDoctors: 0,
    monthlyBreakdown: [] as MonthlyStats[],
    priorityBreakdown: {
      critical: 0,
      moderate: 0,
      routine: 0,
    },
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch("/api/owner/stats");
      const data = await res.json();
      if (data && !data.error) {
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to fetch owner stats:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/owner/stats")
      .then((res) => res.json())
      .then((data) => {
        if (active && data && !data.error) {
          setStats(data);
        }
      })
      .catch((err) => console.error("Failed to fetch owner stats:", err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse space-y-6">
          <div className="h-44 bg-[#091F5B]/15 rounded-3xl" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="h-32 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-32 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-32 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-32 bg-[#BAD6EB]/55 rounded-2xl border border-[#6F96D1]" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-72 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-72 bg-white rounded-2xl border border-[#BAD6EB]" />
          </div>
        </main>
      </div>
    );
  }

  const maxRevenue = Math.max(...stats.monthlyBreakdown.map((m) => m.revenue), 100000);
  const maxAppts = Math.max(...stats.monthlyBreakdown.map((m) => m.appointments), 10);
  const totalPriorities =
    stats.priorityBreakdown.critical +
      stats.priorityBreakdown.moderate +
      stats.priorityBreakdown.routine || 1;

  const hasMonthlyData = stats.monthlyBreakdown.length > 0;

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* TOP HEADER BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-medium text-[#475569]">
            Portal Pemilik &nbsp;/&nbsp; Analitik Klinik &amp; Ringkasan Eksekutif
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchStats(true)}
              disabled={refreshing}
              className="rounded-full border-[#BAD6EB] bg-white text-[#091F5B] hover:bg-[#EDF4FB] gap-2 h-10 px-4 text-xs font-semibold"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#3B63A8] ${refreshing ? "animate-spin" : ""}`}
              />
              <span>{refreshing ? "Memperbarui..." : "Perbarui Data"}</span>
            </Button>

            <Link href="/owner/doctors">
              <Button className="bg-[#091F5B] hover:bg-[#112B70] text-white font-bold rounded-full text-xs h-10 px-5 shadow-xs gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                <span>Daftarkan Dokter</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* SOLID MIDNIGHT NAVY EXECUTIVE HERO */}
        <div className="rounded-3xl bg-[#091F5B] border border-[#3B63A8] text-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                RINGKASAN EKSEKUTIF · NIELCARE DENTAL CLINIC
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Analitik Operasional &amp; Finansial Klinik
              </h1>
              <p className="text-xs sm:text-sm text-[#BAD6EB] leading-relaxed">
                Pantau pendapatan realisasi dari rekam medis elektronik (EMR), volume konsultasi
                pasien bulanan, tingkat urgensi triase AI, serta kontribusi dokter gigi praktik.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
              <Link
                href="/owner/reports"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#EDF4FB] text-[#091F5B] text-xs sm:text-sm font-bold px-5 py-3 rounded-full transition-colors shadow-xs"
              >
                <span>Buka Laporan Keuangan Lengkap</span>
                <ArrowRight className="w-4 h-4 text-[#3B63A8]" />
              </Link>
              <Link
                href="/owner/doctors"
                className="inline-flex items-center justify-center gap-2 bg-[#112B70] hover:bg-[#1A398A] border border-[#3B63A8] text-[#BAD6EB] hover:text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors"
              >
                <span>Kelola Tim Dokter ({stats.totalDoctors})</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 4 KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Card className="rounded-2xl border-[#BAD6EB] bg-white shadow-2xs flex flex-col justify-between p-5 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                TOTAL PENDAPATAN (EMR)
              </span>
              <div className="p-2 rounded-xl bg-[#EDF4FB] border border-[#CBE0F1] text-[#3B63A8]">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-[26px] font-extrabold text-[#091F5B] tabular-nums tracking-tight">
              {formatCurrency(stats.totalRevenue)}
            </p>
            <p className="text-xs font-semibold text-[#3B63A8] mt-2">
              Akumulasi tindakan selesai
            </p>
          </Card>

          <Card className="rounded-2xl border-[#BAD6EB] bg-white shadow-2xs flex flex-col justify-between p-5 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                PASIEN TERDAFTAR
              </span>
              <div className="p-2 rounded-xl bg-[#EDF4FB] border border-[#CBE0F1] text-[#3B63A8]">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tabular-nums">
              {stats.totalPatients.toLocaleString("id-ID")}
            </p>
            <p className="text-xs font-semibold text-[#475569] mt-2">
              Akun pasien aktif terdata
            </p>
          </Card>

          <Card className="rounded-2xl border-[#BAD6EB] bg-white shadow-2xs flex flex-col justify-between p-5 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                TOTAL JANJI TEMU
              </span>
              <div className="p-2 rounded-xl bg-[#EDF4FB] border border-[#CBE0F1] text-[#3B63A8]">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tabular-nums">
              {stats.totalAppointments.toLocaleString("id-ID")}
            </p>
            <p className="text-xs font-semibold text-[#475569] mt-2">
              Konsultasi terjadwal &amp; selesai
            </p>
          </Card>

          <Card className="rounded-2xl border-[#6F96D1] bg-[#BAD6EB]/55 shadow-2xs flex flex-col justify-between p-5 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider text-[#091F5B] uppercase">
                DOKTER SPESIALIS AKTIF
              </span>
              <div className="p-2 rounded-xl bg-white/80 border border-[#6F96D1]/50 text-[#091F5B]">
                <Stethoscope className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tabular-nums">
              {stats.totalDoctors} Dokter
            </p>
            <Link
              href="/owner/doctors"
              className="text-xs font-bold text-[#091F5B] hover:text-[#3B63A8] mt-2 inline-flex items-center gap-1 transition-colors"
            >
              <span>Lihat direktori dokter</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </Card>
        </div>

        {/* CHARTS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Revenue Trend */}
          <Card className="border-[#BAD6EB] shadow-2xs bg-white rounded-2xl">
            <CardHeader className="pb-3 border-b border-[#CBE0F1] flex flex-row items-center justify-between">
              <CardTitle className="text-base sm:text-lg font-bold flex items-center gap-2 text-[#091F5B]">
                <TrendingUp className="w-5 h-5 text-[#3B63A8]" />
                <span>Tren Pendapatan Bulanan</span>
              </CardTitle>
              <span className="text-[11px] font-semibold text-[#475569] bg-[#F6F6F6] border border-[#CBE0F1] px-2.5 py-1 rounded-full">
                6 Bulan Terakhir
              </span>
            </CardHeader>
            <CardContent className="p-6">
              {!hasMonthlyData ? (
                <div className="py-12 text-center text-sm text-[#475569]">
                  Belum ada data pendapatan bulanan yang tercatat.
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.monthlyBreakdown.map((m, idx) => {
                    const widthPercent = Math.max(
                      Math.round((m.revenue / maxRevenue) * 100),
                      m.revenue > 0 ? 4 : 0
                    );
                    const isLatest = idx === stats.monthlyBreakdown.length - 1;
                    return (
                      <div key={m.month} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-bold text-[#091F5B]">{m.month}</span>
                          <span className="font-bold text-[#091F5B] tabular-nums">
                            {formatCurrency(m.revenue)}
                          </span>
                        </div>
                        <div className="w-full bg-[#EDF4FB] h-3 rounded-full overflow-hidden border border-[#CBE0F1]/70">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              isLatest ? "bg-[#091F5B]" : "bg-[#3B63A8]"
                            }`}
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Monthly Appointment Volume */}
          <Card className="border-[#BAD6EB] shadow-2xs bg-white rounded-2xl">
            <CardHeader className="pb-3 border-b border-[#CBE0F1] flex flex-row items-center justify-between">
              <CardTitle className="text-base sm:text-lg font-bold flex items-center gap-2 text-[#091F5B]">
                <Calendar className="w-5 h-5 text-[#3B63A8]" />
                <span>Volume Janji Temu Bulanan</span>
              </CardTitle>
              <span className="text-[11px] font-semibold text-[#475569] bg-[#F6F6F6] border border-[#CBE0F1] px-2.5 py-1 rounded-full">
                Kunjungan Pasien
              </span>
            </CardHeader>
            <CardContent className="p-6">
              {!hasMonthlyData ? (
                <div className="py-12 text-center text-sm text-[#475569]">
                  Belum ada riwayat volume janji temu bulanan.
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.monthlyBreakdown.map((m, idx) => {
                    const widthPercent = Math.max(
                      Math.round((m.appointments / maxAppts) * 100),
                      m.appointments > 0 ? 4 : 0
                    );
                    const isLatest = idx === stats.monthlyBreakdown.length - 1;
                    return (
                      <div key={m.month} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-bold text-[#091F5B]">{m.month}</span>
                          <span className="font-bold text-[#3B63A8] tabular-nums">
                            {m.appointments} Janji
                          </span>
                        </div>
                        <div className="w-full bg-[#EDF4FB] h-3 rounded-full overflow-hidden border border-[#CBE0F1]/70">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              isLatest ? "bg-[#091F5B]" : "bg-[#6F96D1]"
                            }`}
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* TRIAGE PRIORITY BREAKDOWN & QUICK REPORT CARD */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border-[#BAD6EB] shadow-2xs bg-white rounded-2xl">
            <CardHeader className="pb-3 border-b border-[#CBE0F1]">
              <CardTitle className="text-base sm:text-lg font-bold flex items-center gap-2 text-[#091F5B]">
                <AlertTriangle className="w-5 h-5 text-[#3B63A8]" />
                <span>Distribusi Tingkat Urgensi Triase AI</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              {/* Segmented Combined Bar */}
              <div className="h-4 w-full bg-[#EDF4FB] rounded-full overflow-hidden flex border border-[#CBE0F1]">
                {stats.priorityBreakdown.critical > 0 && (
                  <div
                    style={{
                      width: `${(stats.priorityBreakdown.critical / totalPriorities) * 100}%`,
                    }}
                    className="bg-[#9E333E] h-full transition-all duration-700"
                    title="Darurat"
                  />
                )}
                {stats.priorityBreakdown.moderate > 0 && (
                  <div
                    style={{
                      width: `${(stats.priorityBreakdown.moderate / totalPriorities) * 100}%`,
                    }}
                    className="bg-[#F2D18A] h-full transition-all duration-700"
                    title="Prioritas Sedang"
                  />
                )}
                {stats.priorityBreakdown.routine > 0 && (
                  <div
                    style={{
                      width: `${(stats.priorityBreakdown.routine / totalPriorities) * 100}%`,
                    }}
                    className="bg-[#3B63A8] h-full transition-all duration-700"
                    title="Rutin"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#FBF0F1] border border-[#E9B3B8]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#9E333E]">
                      Darurat (Merah)
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#9E333E]" />
                  </div>
                  <p className="text-2xl font-extrabold text-[#9E333E] tabular-nums">
                    {stats.priorityBreakdown.critical}
                  </p>
                  <p className="text-[11px] text-[#9E333E]/80 mt-0.5 tabular-nums">
                    {Math.round((stats.priorityBreakdown.critical / totalPriorities) * 100)}% dari
                    total kasus
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FEF7E6] border border-[#F2D18A]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#854D0E]">
                      Prioritas Sedang
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
                  </div>
                  <p className="text-2xl font-extrabold text-[#854D0E] tabular-nums">
                    {stats.priorityBreakdown.moderate}
                  </p>
                  <p className="text-[11px] text-[#854D0E]/80 mt-0.5 tabular-nums">
                    {Math.round((stats.priorityBreakdown.moderate / totalPriorities) * 100)}% dari
                    total kasus
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#EDF4FB] border border-[#BAD6EB]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#091F5B]">
                      Rutin &amp; Terjadwal
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#3B63A8]" />
                  </div>
                  <p className="text-2xl font-extrabold text-[#091F5B] tabular-nums">
                    {stats.priorityBreakdown.routine}
                  </p>
                  <p className="text-[11px] text-[#3B63A8] mt-0.5 tabular-nums">
                    {Math.round((stats.priorityBreakdown.routine / totalPriorities) * 100)}% dari
                    total kasus
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#3B63A8] bg-[#091F5B] text-white rounded-2xl shadow-sm flex flex-col justify-between p-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#112B70] border border-[#3B63A8] text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB]">
                <Activity className="w-3.5 h-3.5" />
                <span>Audit Klinis &amp; Keuangan</span>
              </div>
              <h2 className="text-xl font-extrabold text-white leading-snug">
                Performa Kontribusi Tiap Dokter Gigi
              </h2>
              <p className="text-xs sm:text-sm text-[#BAD6EB] leading-relaxed">
                Tinjau rincian omzet per dokter, jumlah konsultasi terselesaikan, dan grafik
                antrean harian 7 hari terakhir.
              </p>
            </div>

            <div className="pt-6 space-y-2.5">
              <Link href="/owner/reports" className="block">
                <Button className="w-full bg-white hover:bg-[#EDF4FB] text-[#091F5B] font-bold rounded-full h-11 text-xs sm:text-sm gap-2">
                  <FileBarChart className="w-4 h-4 text-[#3B63A8]" />
                  <span>Buka Laporan Keuangan</span>
                </Button>
              </Link>
              <Link href="/owner/doctors" className="block">
                <Button
                  variant="outline"
                  className="w-full border-[#3B63A8] bg-[#112B70] hover:bg-[#1A398A] text-white hover:text-white font-semibold rounded-full h-10 text-xs"
                >
                  Tambah atau Cek Dokter
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
