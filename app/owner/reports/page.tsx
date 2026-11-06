"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/shared/Sidebar";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateShort } from "@/lib/utils/formatters";
import {
  FileSpreadsheet,
  RefreshCw,
  TrendingUp,
  BarChart3,
  CalendarDays,
  Stethoscope,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

interface DoctorPerf {
  name: string;
  appointments: number;
  revenue: number;
}

interface DailyAppt {
  date: string;
  count: number;
}

export default function OwnerReportsPage() {
  const [doctorPerformance, setDoctorPerformance] = useState<DoctorPerf[]>([]);
  const [dailyAppointments, setDailyAppointments] = useState<DailyAppt[]>([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function fetchReportData() {
    try {
      const res = await fetch("/api/owner/reports");
      if (res.ok) {
        const data = await res.json();
        setDoctorPerformance(data.doctorPerformance || []);
        setDailyAppointments(data.dailyAppointments || []);
        setMonthlyRevenue(data.monthlyRevenue || 0);
      }
    } catch (err) {
      console.error("[Owner Reports Error]", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchReportData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchReportData();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60">
        <Sidebar />
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-16 bg-slate-200 rounded-3xl mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="h-72 bg-white rounded-3xl border border-slate-200/60" />
            <div className="h-72 bg-white rounded-3xl border border-slate-200/60" />
          </div>
          <div className="h-80 bg-white rounded-3xl border border-slate-200/60" />
        </main>
      </div>
    );
  }

  const maxDaily = Math.max(...dailyAppointments.map((d) => d.count), 1);

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-slate-200/80 mb-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200/60">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Financial &amp; Clinical Analytics</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Financial Reports &amp; Practice Telemetry
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Aggregated income streams, weekly visit trends, and physician contribution breakdowns.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="bg-white hover:bg-slate-50 text-slate-700 border-slate-200/80 rounded-xl text-xs font-semibold h-11 px-4 shadow-2xs inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh Reports</span>
          </Button>
        </div>

        {/* 2 CHARTS / OVERVIEW (Soft Radii & Ambient Highlights) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Chart 1: Daily Appointments */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Daily Patient Attendance (Last 7 Days)
                  </h3>
                  <p className="text-xs text-slate-500">Weekly clinic traffic volume</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                  Weekly
                </span>
              </div>

              <div className="flex items-end gap-3 h-48 pt-4 px-2">
                {dailyAppointments.map((d) => {
                  const heightPercent = Math.max((d.count / maxDaily) * 100, 6);
                  return (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-xs font-bold text-slate-700 font-mono">
                        {d.count}
                      </span>
                      <div className="w-full bg-slate-100 rounded-t-xl overflow-hidden h-36 flex items-end p-0.5">
                        <div
                          className="w-full rounded-t-lg bg-gradient-to-t from-blue-600 to-indigo-500 transition-all duration-300 shadow-2xs"
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-slate-500 text-center truncate w-full">
                        {formatDateShort(d.date).split(",")[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Monthly Revenue Card */}
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-emerald-50/90 via-teal-50/40 to-emerald-100/50 border border-emerald-200/70 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-emerald-200/60 mb-5">
                <span className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                  Monthly Realized Income
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-white px-3 py-1 rounded-full shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  EMR Confirmed
                </span>
              </div>

              <span className="text-xs font-semibold text-slate-600">Total Completed Transactions:</span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight font-mono text-emerald-700 mt-2">
                {formatCurrency(monthlyRevenue)}
              </h2>

              <p className="text-xs text-slate-600 mt-4 leading-relaxed">
                Revenues are automatically verified and recorded upon completion of patient treatment records by attending dentists.
              </p>
            </div>

            <div className="pt-4 border-t border-emerald-200/60 flex items-center justify-between text-xs text-emerald-800 font-semibold">
              <span>Auto-synchronized Supabase Ledger</span>
              <span className="font-bold text-emerald-950 font-mono">This Month</span>
            </div>
          </div>
        </div>

        {/* Doctor Performance Table Container */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-2xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <div className="space-y-0.5">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Doctor Performance &amp; Revenue Contribution
              </h3>
              <p className="text-xs text-slate-500">
                Individual attending doctor productivity breakdown
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </div>
          </div>

          {doctorPerformance.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-xs">
              No clinical treatments recorded for this period yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/70 text-slate-400 uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4 font-bold">Doctor Name</th>
                    <th className="py-3.5 px-4 font-bold text-center">Patient Visits</th>
                    <th className="py-3.5 px-4 font-bold text-right">Revenue Contribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {doctorPerformance.map((d) => (
                    <tr
                      key={d.name}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-4 px-4 font-bold text-slate-900 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 font-bold flex items-center justify-center text-xs">
                          {d.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span>Dr. {d.name}</span>
                      </td>
                      <td className="py-4 px-4 text-center font-mono font-medium text-slate-700">
                        <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold">
                          {d.appointments} Visits
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-black text-emerald-700 text-sm">
                        {formatCurrency(d.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
