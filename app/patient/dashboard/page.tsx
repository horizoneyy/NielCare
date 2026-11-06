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
      <div className="min-h-screen bg-slate-50/60">
        <Sidebar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-44 bg-slate-200 rounded-3xl mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
            <div className="h-40 bg-white rounded-2xl border border-slate-200/60" />
            <div className="h-40 bg-white rounded-2xl border border-slate-200/60" />
            <div className="h-40 bg-white rounded-2xl border border-slate-200/60" />
          </div>
          <div className="h-64 bg-white rounded-3xl border border-slate-200/60" />
        </main>
      </div>
    );
  }

  const firstName = user?.full_name?.split(" ")[0] || "Patient";

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* HERO WELCOME BANNER (Soft UI Executive Healthcare) */}
        <div className="relative rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white p-6 sm:p-9 shadow-md shadow-emerald-950/5 mb-8 overflow-hidden">
          {/* Subtle ambient light patterns */}
          <div
            aria-hidden="true"
            className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 right-1/4 w-48 h-48 rounded-full bg-teal-400/10 blur-xl pointer-events-none"
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-emerald-100 text-xs font-semibold border border-white/20">
                <Smile className="w-3.5 h-3.5" />
                <span>NielCare Dental Patient Portal</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Welcome back, {firstName}!
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-normal">
                Your oral health is our top priority. Access your scheduled visits,
                review clinical records, or consult with our specialized dentists.
              </p>
            </div>

            <div className="shrink-0">
              <Link href="/patient/book">
                <Button
                  size="lg"
                  className="bg-white hover:bg-emerald-50 text-emerald-800 font-bold rounded-2xl text-xs sm:text-sm h-12 px-6 shadow-sm shadow-emerald-950/10 active:scale-98 transition-all inline-flex items-center gap-2.5 cursor-pointer"
                >
                  <CalendarPlus className="w-4 h-4 text-emerald-700" />
                  <span>Book New Appointment</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 2 STAT CARDS (Soft Radii & Squircle Badges) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Upcoming Visits
              </span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100/80 flex items-center justify-center">
                <CalendarClock className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-3xl font-black text-slate-900 tracking-tight font-mono">
                {stats.upcomingAppointments}
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Active Queue
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
              Confirmed consultations ready for your dental visit
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Completed Treatments
              </span>
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100/80 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-3xl font-black text-slate-900 tracking-tight font-mono">
                {stats.completedAppointments}
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                <ShieldCheck className="w-3.5 h-3.5" />
                Medical EMR
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
              Historical dental procedures and tooth care records
            </p>
          </div>
        </div>

        {/* 3 QUICK ACTION CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <Link href="/patient/book" className="group block">
            <div className="bg-gradient-to-br from-emerald-50/90 to-teal-50/50 border border-emerald-200/70 rounded-2xl p-6 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all duration-200 h-full flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-4 shadow-sm shadow-emerald-600/30 group-hover:scale-105 transition-transform">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 tracking-tight mb-1.5">
                  Smart AI Triage Booking
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Describe symptoms to get instant AI urgency analysis and specialist recommendations.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 mt-5 group-hover:translate-x-1 transition-transform">
                <span>Start Booking</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>

          <Link href="/patient/appointments" className="group block">
            <div className="bg-white border border-slate-200/70 rounded-2xl p-6 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all duration-200 h-full flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100/70 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 tracking-tight mb-1.5">
                  Appointment History
                </h3>
                <p className="text-slate-500 text-xs leading-relaxed">
                  Review past clinical visits, clinical notes, and treatment receipts.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 mt-5 group-hover:translate-x-1 transition-transform">
                <span>View All Records</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>

          <Link href="/patient/profile" className="group block">
            <div className="bg-white border border-slate-200/70 rounded-2xl p-6 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all duration-200 h-full flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 ring-1 ring-slate-200/70 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <UserCheck className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 tracking-tight mb-1.5">
                  Personal Profile
                </h3>
                <p className="text-slate-500 text-xs leading-relaxed">
                  Verify contact numbers, date of birth, and identity records securely.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 mt-5 group-hover:translate-x-1 transition-transform">
                <span>Manage Profile</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        </div>

        {/* UPCOMING APPOINTMENTS LIST CONTAINER */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-2xs">
          <div className="flex items-center justify-between pb-5 border-b border-slate-100 mb-6">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Your Upcoming Consultations
              </h3>
              <p className="text-xs text-slate-500">
                Scheduled dental visits with attending specialists
              </p>
            </div>
            <Link
              href="/patient/appointments"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200/60 transition-colors"
            >
              <span>View All ({stats.upcomingAppointments})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {upcomingList.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-50/70 border border-dashed border-slate-200/80 rounded-2xl">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-3">
                <Smile className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-800">
                No Scheduled Appointments
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                Need a regular scaling, tooth checkup, or feeling sensitivity?
                Schedule an appointment with our dental specialists today.
              </p>
              <Link href="/patient/book">
                <Button
                  size="sm"
                  className="mt-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold px-5 h-10 shadow-xs cursor-pointer"
                >
                  Schedule Appointment Now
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
