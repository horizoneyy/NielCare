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
  CalendarCheck2,
  ChevronRight,
  Stethoscope,
  CalendarDays,
  Activity,
} from "lucide-react";

export default function DoctorDashboard() {
  const supabase = createClient();
  const [todayList, setTodayList] = useState<Appointment[]>([]);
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

        const { data: doctor } = await supabase
          .from("doctors")
          .select("id")
          .eq("user_id", user.id)
          .single();

        if (!doctor) return;

        const todayStr = new Date().toISOString().split("T")[0];

        const [apptsRes, statsRes] = await Promise.all([
          fetch(
            `/api/appointments?doctor_id=${doctor.id}&appointment_date=${todayStr}`
          ),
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
      <div className="min-h-screen bg-slate-50/60">
        <Sidebar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-20 bg-slate-200 rounded-3xl mb-8" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
          </div>
          <div className="h-72 bg-white rounded-3xl border border-slate-200/60" />
        </main>
      </div>
    );
  }

  const statCards = [
    {
      label: "Today's Queue",
      value: stats.todayAppointments.toString(),
      subtext: "Scheduled patients today",
      icon: Users2,
      color: "text-blue-600",
      bg: "bg-blue-50",
      ring: "ring-blue-100/80",
      badge: "In Practice",
    },
    {
      label: "Pending Approval",
      value: stats.pendingAppointments.toString(),
      subtext: "New reservation requests",
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
      ring: "ring-amber-100/80",
      badge: "Needs Action",
    },
    {
      label: "Patients Treated",
      value: stats.totalPatients.toString(),
      subtext: "Unique patients in database",
      icon: UserCheck,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      ring: "ring-indigo-100/80",
      badge: "Clinical Base",
    },
    {
      label: "Completed (Month)",
      value: stats.completedThisMonth.toString(),
      subtext: "EMR-recorded procedures",
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      ring: "ring-emerald-100/80",
      badge: "Success Rate",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* DOCTOR CLINICAL COMMAND HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-slate-200/80 mb-8">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200/60">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Clinical Practice Command</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Doctor Treatment Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Manage attending appointments, examine triage indications, and record electronic medical records.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/doctor/schedule">
              <Button
                variant="outline"
                size="sm"
                className="bg-white hover:bg-slate-50 text-slate-700 border-slate-200/80 rounded-xl text-xs font-semibold h-11 px-4 shadow-2xs inline-flex items-center gap-2 cursor-pointer"
              >
                <CalendarDays className="w-4 h-4 text-slate-500" />
                <span>Practice Schedule</span>
              </Button>
            </Link>

            <Link href="/doctor/appointments">
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold h-11 px-5 shadow-sm shadow-blue-600/20 inline-flex items-center gap-2 cursor-pointer"
              >
                <CalendarCheck2 className="w-4 h-4" />
                <span>All Appointments</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 KPI STAT CARDS (Soft Radii & Squircle Icons) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                      {s.label}
                    </span>
                    <div
                      className={`w-10 h-10 rounded-2xl ${s.bg} ${s.color} ring-1 ${s.ring} flex items-center justify-center`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-3xl font-black text-slate-900 tracking-tight font-mono">
                      {s.value}
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      {s.badge}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
                  {s.subtext}
                </p>
              </div>
            );
          })}
        </div>

        {/* TODAY'S QUEUE & APPOINTMENTS CONTAINER */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-2xs">
          <div className="flex items-center justify-between pb-5 border-b border-slate-100 mb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                  Today&apos;s Patient Treatment Queue
                </h3>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200/60">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  {todayList.length} Scheduled
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Patients lined up for diagnostic consultation and dental care today
              </p>
            </div>

            <Link
              href="/doctor/appointments"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-200/60 transition-colors"
            >
              <span>Manage All Queues</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {todayList.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-50/70 border border-dashed border-slate-200/80 rounded-2xl">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center mb-3">
                <CalendarDays className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-800">
                No Patient Queue Scheduled Today
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                All appointment slots for today are clear. You can review upcoming schedules or adjust shift hours.
              </p>
              <Link href="/doctor/schedule">
                <Button
                  size="sm"
                  className="mt-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold px-5 h-10 shadow-xs cursor-pointer"
                >
                  View Full Practice Schedule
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
      </main>
    </div>
  );
}
