"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/shared/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateShort } from "@/lib/utils/formatters";
import {
  FileBarChart,
  DollarSign,
  Stethoscope,
  RefreshCw,
  Calendar,
  Download,
} from "lucide-react";

interface DoctorPerformanceItem {
  name: string;
  appointments: number;
  revenue: number;
}

interface DailyAppointmentItem {
  date: string;
  count: number;
}

export default function OwnerReportsPage() {
  const [doctorPerformance, setDoctorPerformance] = useState<DoctorPerformanceItem[]>([]);
  const [dailyAppointments, setDailyAppointments] = useState<DailyAppointmentItem[]>([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReportData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch("/api/owner/reports");
      const data = await res.json();
      if (data && !data.error) {
        setDoctorPerformance(data.doctorPerformance || []);
        setDailyAppointments(data.dailyAppointments || []);
        setMonthlyRevenue(data.monthlyRevenue || 0);
      }
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/owner/reports")
      .then((res) => res.json())
      .then((data) => {
        if (active && data && !data.error) {
          setDoctorPerformance(data.doctorPerformance || []);
          setDailyAppointments(data.dailyAppointments || []);
          setMonthlyRevenue(data.monthlyRevenue || 0);
        }
      })
      .catch((err) => console.error("Failed to fetch reports:", err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleExportCsv = () => {
    const header = ["Dokter Gigi", "Konsultasi Selesai", "Total Pendapatan (IDR)"];
    const rows = doctorPerformance.map((doc) => [
      `"drg. ${doc.name.replace(/"/g, '""')}"`,
      String(doc.appointments),
      String(doc.revenue),
    ]);
    const csvContent = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `laporan-performa-dokter-nielcare.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse space-y-6">
          <div className="h-44 bg-[#091F5B]/15 rounded-3xl" />
          <div className="h-64 bg-white rounded-2xl border border-[#BAD6EB]" />
          <div className="h-72 bg-white rounded-2xl border border-[#BAD6EB]" />
        </main>
      </div>
    );
  }

  const maxDaily = Math.max(...dailyAppointments.map((d) => d.count), 5);
  const totalWeeklyAppointments = dailyAppointments.reduce((acc, d) => acc + d.count, 0);
  const totalCompletedDoctorAppts = doctorPerformance.reduce((acc, d) => acc + d.appointments, 0);

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CBE0F1] pb-5">
          <div>
            <span className="text-xs font-medium text-[#475569] block mb-1">
              Portal Pemilik &nbsp;/&nbsp; Laporan Keuangan &amp; Klinis
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tracking-tight flex items-center gap-2.5">
              <FileBarChart className="w-7 h-7 text-[#3B63A8]" />
              <span>Laporan Keuangan &amp; Kinerja Klinik</span>
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Rekap realisasi omzet tindakan medis, kepadatan kunjungan 7 hari, dan performa dokter.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchReportData(true)}
              disabled={refreshing}
              className="rounded-full border-[#BAD6EB] bg-white text-[#091F5B] hover:bg-[#EDF4FB] gap-2 h-10 px-4 text-xs font-semibold"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#3B63A8] ${refreshing ? "animate-spin" : ""}`}
              />
              <span>{refreshing ? "Memperbarui..." : "Perbarui Data"}</span>
            </Button>

            {doctorPerformance.length > 0 && (
              <Button
                size="sm"
                onClick={handleExportCsv}
                className="bg-[#091F5B] hover:bg-[#112B70] text-white font-bold rounded-full h-10 px-5 text-xs gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh CSV</span>
              </Button>
            )}
          </div>
        </div>

        {/* SOLID MIDNIGHT NAVY REVENUE SPOTLIGHT CARD */}
        <div className="rounded-3xl bg-[#091F5B] border border-[#3B63A8] text-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB]">
                <DollarSign className="w-3.5 h-3.5" />
                PENDAPATAN TEREALISASI (EMR)
              </span>
              <p className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight tabular-nums">
                {formatCurrency(monthlyRevenue)}
              </p>
              <p className="text-xs sm:text-sm text-[#BAD6EB]">
                Akumulasi biaya tindakan dari konsultasi berstatus selesai pada sistem NielCare.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 shrink-0">
              <div className="bg-[#112B70] border border-[#3B63A8] rounded-2xl p-4 min-w-[155px]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                  DOKTER BERKONTRIBUSI
                </span>
                <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                  {doctorPerformance.length}
                </p>
                <span className="text-[11px] text-[#BAD6EB]/85">Dokter tercatat</span>
              </div>

              <div className="bg-[#112B70] border border-[#3B63A8] rounded-2xl p-4 min-w-[155px]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                  KUNJUNGAN 7 HARI
                </span>
                <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                  {totalWeeklyAppointments}
                </p>
                <span className="text-[11px] text-[#BAD6EB]/85">Janji temu tercatat</span>
              </div>
            </div>
          </div>
        </div>

        {/* 7-DAY DAILY APPOINTMENTS BAR CHART */}
        <Card className="border-[#BAD6EB] shadow-2xs bg-white rounded-2xl">
          <CardHeader className="pb-3 border-b border-[#CBE0F1] flex flex-row items-center justify-between">
            <CardTitle className="text-base sm:text-lg font-bold flex items-center gap-2 text-[#091F5B]">
              <Calendar className="w-5 h-5 text-[#3B63A8]" />
              <span>Aktivitas Janji Temu Harian (7 Hari Terakhir)</span>
            </CardTitle>
            <span className="text-[11px] font-semibold text-[#475569] bg-[#F6F6F6] border border-[#CBE0F1] px-2.5 py-1 rounded-full tabular-nums">
              Total: {totalWeeklyAppointments} Janji
            </span>
          </CardHeader>
          <CardContent className="p-6">
            {dailyAppointments.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#475569]">
                Belum ada catatan aktivitas harian dalam 7 hari terakhir.
              </div>
            ) : (
              <div className="flex items-end justify-between gap-2.5 sm:gap-5 h-52 pt-4">
                {dailyAppointments.map((d, idx) => {
                  const heightPercent = Math.max(
                    Math.round((d.count / maxDaily) * 100),
                    d.count > 0 ? 10 : 4
                  );
                  const isToday = idx === dailyAppointments.length - 1;
                  return (
                    <div
                      key={d.date}
                      className="flex-1 flex flex-col items-center justify-end gap-2 h-full"
                    >
                      <span className="text-xs font-extrabold text-[#091F5B] tabular-nums">
                        {d.count}
                      </span>
                      <div className="w-full max-w-[48px] bg-[#EDF4FB] border border-[#CBE0F1] rounded-t-xl h-36 flex items-end overflow-hidden">
                        <div
                          className={`w-full rounded-t-xl transition-all duration-700 ${
                            isToday ? "bg-[#091F5B]" : "bg-[#3B63A8]"
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-[#475569] text-center whitespace-nowrap">
                        {formatDateShort(d.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* DOCTOR PERFORMANCE TABLE */}
        <Card className="border-[#BAD6EB] shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="pb-3 border-b border-[#CBE0F1] flex flex-row items-center justify-between">
            <CardTitle className="text-base sm:text-lg font-bold flex items-center gap-2 text-[#091F5B]">
              <Stethoscope className="w-5 h-5 text-[#3B63A8]" />
              <span>Performa &amp; Kontribusi Dokter</span>
            </CardTitle>
            <span className="text-xs font-semibold text-[#3B63A8] tabular-nums">
              {totalCompletedDoctorAppts} Konsultasi Terhitung
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F6F6F6] border-b border-[#CBE0F1] text-[11px] font-bold text-[#475569] uppercase tracking-wider">
                    <th className="py-3.5 px-6">Nama Dokter Gigi</th>
                    <th className="py-3.5 px-6 text-center">Konsultasi Selesai</th>
                    <th className="py-3.5 px-6 text-right">Total Pendapatan</th>
                    <th className="py-3.5 px-6 text-right w-48">Porsi Kontribusi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF4FB] text-sm">
                  {doctorPerformance.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-10 text-center text-[#475569] text-sm"
                      >
                        Belum ada data performa dokter yang tercatat.
                      </td>
                    </tr>
                  ) : (
                    doctorPerformance.map((doc) => {
                      const sharePct =
                        monthlyRevenue > 0
                          ? Math.round((doc.revenue / monthlyRevenue) * 100)
                          : 0;
                      return (
                        <tr
                          key={doc.name}
                          className="hover:bg-[#EDF4FB]/50 transition-colors"
                        >
                          <td className="py-4 px-6 font-bold text-[#091F5B]">
                            drg. {doc.name}
                          </td>
                          <td className="py-4 px-6 text-center font-semibold text-[#3B63A8] tabular-nums">
                            {doc.appointments}
                          </td>
                          <td className="py-4 px-6 text-right font-extrabold text-[#091F5B] tabular-nums">
                            {formatCurrency(doc.revenue)}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-24 h-2 bg-[#EDF4FB] rounded-full overflow-hidden border border-[#CBE0F1]">
                                <div
                                  className="h-full bg-[#3B63A8] rounded-full"
                                  style={{ width: `${Math.min(sharePct, 100)}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold text-[#475569] tabular-nums w-9 text-right">
                                {sharePct}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
