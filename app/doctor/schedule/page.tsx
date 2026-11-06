"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { AppointmentCard } from "@/components/shared/AppointmentCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Appointment } from "@/types";
import { formatDate } from "@/lib/utils/formatters";
import {
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  CalendarCheck2,
  Smile,
} from "lucide-react";

export default function DoctorSchedulePage() {
  const supabase = createClient();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );

  useEffect(() => {
    async function fetchSchedule() {
      setLoading(true);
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
        const { data } = await supabase
          .from("appointments")
          .select(`*, patient:users!appointments_patient_id_fkey(*)`)
          .eq("doctor_id", doctor.id)
          .eq("appointment_date", selectedDate)
          .in("status", ["pending", "approved"])
          .order("slot_time", { ascending: true });
        if (data) setAppointments(data as Appointment[]);
      } catch (err) {
        console.error("Gagal memuat jadwal:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSchedule();
  }, [selectedDate]);

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  const changeDateByDays = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split("T")[0]);
  };

  const pendingCount = appointments.filter((a) => a.status === "pending").length;
  const approvedCount = appointments.filter((a) => a.status === "approved").length;

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-slate-200/80 mb-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200/60">
              <Calendar className="w-3.5 h-3.5" />
              <span>Practice Calendar Control</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Daily Practice Schedule
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Review and navigate through your patient consultations for any calendar date.
            </p>
          </div>

          <Link href="/doctor/availability">
            <Button
              variant="outline"
              size="sm"
              className="bg-white hover:bg-slate-50 text-slate-700 border-slate-200/80 rounded-xl text-xs font-semibold h-11 px-4 shadow-2xs inline-flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-slate-500" />
              <span>Set Availability Hours</span>
            </Button>
          </Link>
        </div>

        {/* Date Selector Card (Soft Radii & Squircle Buttons) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-2xs mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => changeDateByDays(-1)}
                  className="h-11 w-11 p-0 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                  title="Previous Day"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="h-11 rounded-xl border-slate-200 text-xs sm:text-sm font-bold focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => changeDateByDays(1)}
                  className="h-11 w-11 p-0 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                  title="Next Day"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              {/* Quick shortcut pills */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedDate(todayStr)}
                  className={`text-xs px-3.5 py-2.5 rounded-xl font-bold transition-all cursor-pointer ${
                    selectedDate === todayStr
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    setSelectedDate(tomorrow.toISOString().split("T")[0]);
                  }}
                  className="text-xs px-3.5 py-2.5 rounded-xl font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
                >
                  Tomorrow
                </button>
              </div>
            </div>

            {/* Selected Date Indicator */}
            <div className="text-left md:text-right">
              <p className="text-sm font-bold text-slate-900">
                {formatDate(selectedDate)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                <span className="font-bold text-blue-700">
                  {appointments.length} Patients
                </span>{" "}
                booked ({approvedCount} approved, {pendingCount} pending)
              </p>
            </div>
          </div>
        </div>

        {/* Schedule List Content Container */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-2xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <div className="space-y-0.5">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Patient Queue — {formatDate(selectedDate)}
              </h3>
              <p className="text-xs text-slate-500">
                Chronological timeline of scheduled consultations
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CalendarCheck2 className="w-4 h-4" />
            </div>
          </div>

          {loading ? (
            <div className="space-y-4 py-4 animate-pulse">
              <div className="h-28 bg-slate-50 rounded-2xl border border-slate-100" />
              <div className="h-28 bg-slate-50 rounded-2xl border border-slate-100" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-50/70 border border-dashed border-slate-200/80 rounded-3xl">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
                <Smile className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-800">
                No Appointments on This Date
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                No patient bookings for {formatDate(selectedDate)} yet.
              </p>
              {selectedDate !== todayStr && (
                <Button
                  size="sm"
                  onClick={() => setSelectedDate(todayStr)}
                  className="mt-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold px-5 h-10 shadow-xs cursor-pointer"
                >
                  Return to Today
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              {appointments.map((a) => (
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
