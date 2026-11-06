"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/shared/Sidebar";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils/formatters";
import {
  TrendingUp,
  Users,
  CalendarCheck,
  Stethoscope,
  RefreshCw,
  FileSpreadsheet,
  AlertTriangle,
  Activity,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  ArrowUpRight,
  BarChart3,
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
  });

  const [monthlyBreakdown, setMonthlyBreakdown] = useState<MonthlyStats[]>([]);
  const [priorityBreakdown, setPriorityBreakdown] = useState({
    critical: 0,
    moderate: 0,
    routine: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function fetchStats() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/owner/stats");
      if (res.ok) {
        const data = await res.json();
        setStats({
          totalRevenue: data.totalRevenue || 0,
          totalPatients: data.totalPatients || 0,
          totalAppointments: data.totalAppointments || 0,
          totalDoctors: data.totalDoctors || 0,
        });
        setMonthlyBreakdown(data.monthlyBreakdown || []);
        if (data.priorityBreakdown) {
          setPriorityBreakdown(data.priorityBreakdown);
        }
      }
    } catch (err) {
      console.error("[Owner Dashboard Error]", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60">
        <Sidebar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-20 bg-slate-200 rounded-3xl mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="h-72 bg-white rounded-3xl border border-slate-200/60" />
            <div className="h-72 bg-white rounded-3xl border border-slate-200/60" />
          </div>
        </main>
      </div>
    );
  }

  const maxRevenue = Math.max(...monthlyBreakdown.map((m) => m.revenue), 1);
  const maxAppts = Math.max(...monthlyBreakdown.map((m) => m.appointments), 1);
  const totalPriorities =
    priorityBreakdown.critical +
    priorityBreakdown.moderate +
    priorityBreakdown.routine;

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* EXECUTIVE HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-slate-200/80 mb-8">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200/60">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Clinic Executive Administration</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              NielCare Management Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              High-level telemetry, treatment revenue analytics, and specialist team performance overview.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchStats}
              disabled={refreshing}
              className="bg-white hover:bg-slate-50 text-slate-700 border-slate-200/80 rounded-xl text-xs font-semibold h-11 px-4 shadow-2xs inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </Button>

            <Link href="/owner/doctors">
              <Button
                variant="outline"
                size="sm"
                className="bg-white hover:bg-slate-50 text-slate-700 border-slate-200/80 rounded-xl text-xs font-semibold h-11 px-4 shadow-2xs inline-flex items-center gap-2 cursor-pointer"
              >
                <Stethoscope className="w-4 h-4 text-slate-500" />
                <span>Manage Doctors</span>
              </Button>
            </Link>

            <Link href="/owner/reports">
              <Button
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold h-11 px-5 shadow-sm shadow-indigo-600/20 inline-flex items-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Financial Reports</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 STAT CARDS (Soft Radii & Ambient Squircle Badges) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {/* Card 1: Revenue */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Total Revenue
                </span>
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100/70 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-2xl sm:text-3xl font-black text-emerald-700 tracking-tight font-mono">
                  {formatCurrency(stats.totalRevenue)}
                </h3>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span>EMR-verified treatments</span>
              <span className="text-emerald-700 font-semibold inline-flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" /> +100%
              </span>
            </p>
          </div>

          {/* Card 2: Patients */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Registered Patients
                </span>
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100/70 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight font-mono">
                  {stats.totalPatients}
                </h3>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                  Unique Base
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
              Synchronized medical patient database
            </p>
          </div>

          {/* Card 3: Appointments */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Total Bookings
                </span>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100/70 flex items-center justify-center">
                  <CalendarCheck className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight font-mono">
                  {stats.totalAppointments}
                </h3>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  All Sessions
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
              Clinic bookings and attendance records
            </p>
          </div>

          {/* Card 4: Doctors */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Attending Doctors
                </span>
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 ring-1 ring-teal-100/70 flex items-center justify-center">
                  <Stethoscope className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight font-mono">
                  {stats.totalDoctors}
                </h3>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200/60">
                  Active
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
              Licensed clinical specialists
            </p>
          </div>
        </div>

        {/* 2 ANALYTICS CHARTS (Soft Radii & Modern Bars) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Chart 1: Monthly Revenue */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-2xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Monthly Revenue Trajectory
                </h3>
                <p className="text-xs text-slate-500">
                  Verified financial income across the last 6 calendar months
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-4 pt-1">
              {monthlyBreakdown.map((m) => {
                const pct = Math.round((m.revenue / maxRevenue) * 100);
                return (
                  <div key={m.month} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-700 font-semibold">{m.month}</span>
                      <span className="font-bold text-emerald-700 font-mono">
                        {formatCurrency(m.revenue)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500 shadow-2xs"
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart 2: Appointment Volume */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-2xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Patient Visits Volume
                </h3>
                <p className="text-xs text-slate-500">
                  Total completed sessions and consultation appointments
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-4 pt-1">
              {monthlyBreakdown.map((m) => {
                const pct = Math.round((m.appointments / maxAppts) * 100);
                return (
                  <div key={m.month} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-700 font-semibold">{m.month}</span>
                      <span className="font-bold text-blue-700 font-mono">
                        {m.appointments} Visits
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-500 shadow-2xs"
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* AI TRIAGE DISTRIBUTION & EXECUTIVE SUMMARY */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Widget Distribusi Triage AI (2 Kolom) */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-2xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  AI Symptom Triage Urgency Distribution
                </h3>
                <p className="text-xs text-slate-500">
                  Intelligent symptom categorization and severity breakdown
                </p>
              </div>
              <span className="text-xs text-slate-700 font-bold bg-slate-100 px-3 py-1 rounded-full border border-slate-200/60">
                Total {totalPriorities} Inquiries
              </span>
            </div>

            {/* Segmented Progress Bar */}
            <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden flex gap-1 p-0.5 mb-6">
              <div
                className="bg-rose-500 rounded-full transition-all"
                style={{
                  width:
                    totalPriorities > 0
                      ? `${(priorityBreakdown.critical / totalPriorities) * 100}%`
                      : "33%",
                }}
                title={`Priority: ${priorityBreakdown.critical}`}
              />
              <div
                className="bg-amber-400 rounded-full transition-all"
                style={{
                  width:
                    totalPriorities > 0
                      ? `${(priorityBreakdown.moderate / totalPriorities) * 100}%`
                      : "33%",
                }}
                title={`Moderate: ${priorityBreakdown.moderate}`}
              />
              <div
                className="bg-emerald-500 rounded-full transition-all"
                style={{
                  width:
                    totalPriorities > 0
                      ? `${(priorityBreakdown.routine / totalPriorities) * 100}%`
                      : "34%",
                }}
                title={`Routine: ${priorityBreakdown.routine}`}
              />
            </div>

            {/* 3 Priority Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border border-rose-200/80 bg-rose-50/70">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-rose-700">Urgent</span>
                  <span className="text-sm font-extrabold text-rose-700 font-mono">
                    {priorityBreakdown.critical}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Acute infection, dental abscess, severe toothache
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-amber-200/80 bg-amber-50/70">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-700">Moderate</span>
                  <span className="text-sm font-extrabold text-amber-700 font-mono">
                    {priorityBreakdown.moderate}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Gingivitis bleeding, sensitivity, moderate caries
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/70">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-700">Routine</span>
                  <span className="text-sm font-extrabold text-emerald-700 font-mono">
                    {priorityBreakdown.routine}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Scaling tartar clean, checkup, orthodontic braces
                </p>
              </div>
            </div>
          </div>

          {/* Executive Overview Highlight Card */}
          <div className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-indigo-50/90 via-slate-50 to-indigo-50/40 border border-indigo-200/60 text-slate-800 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="pb-3 border-b border-indigo-100 mb-3.5 flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest text-indigo-800 uppercase">
                  Executive Brief
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-5">
                NielCare Dental Clinic operations run seamlessly with AI clinical triage, automated telephone-based reservations, and real-time electronic medical records.
              </p>

              <div className="space-y-3 pt-3 border-t border-indigo-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Total Patients</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {stats.totalPatients}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">EMR Revenue</span>
                  <span className="font-bold text-emerald-700 font-mono">
                    {formatCurrency(stats.totalRevenue)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Active Doctors</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {stats.totalDoctors} Specialists
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-indigo-100">
              <Link
                href="/owner/reports"
                className="inline-flex items-center justify-center gap-1.5 w-full text-xs font-bold text-indigo-700 hover:text-indigo-800 bg-white p-3 rounded-2xl border border-indigo-200/70 shadow-2xs hover:shadow-xs transition-all"
              >
                <span>View Full Performance Reports</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
