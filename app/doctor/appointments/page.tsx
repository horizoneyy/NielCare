"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { AppointmentCard } from "@/components/shared/AppointmentCard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Appointment } from "@/types";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  CalendarCheck,
  Search,
  X,
  Stethoscope,
  Filter,
} from "lucide-react";

export default function DoctorAppointmentsPage() {
  const supabase = createClient();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadAppointments() {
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
        const res = await fetch(`/api/appointments?doctor_id=${doctor.id}`);
        if (res.ok) {
          const data = await res.json();
          setAppointments(data);
        }
      } catch (err) {
        console.error("Gagal mengambil data janji temu dokter:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAppointments();
  }, []);

  const filteredAppointments = useMemo(() => {
    if (!searchQuery.trim()) return appointments;
    const q = searchQuery.toLowerCase();
    return appointments.filter((a) => {
      const patientName = a.patient?.full_name?.toLowerCase() || "";
      const symptom = a.symptom_description?.toLowerCase() || "";
      return patientName.includes(q) || symptom.includes(q);
    });
  }, [appointments, searchQuery]);

  const pending = filteredAppointments.filter((a) => a.status === "pending");
  const approved = filteredAppointments.filter((a) => a.status === "approved");
  const history = filteredAppointments.filter((a) =>
    ["done", "rejected", "cancelled"].includes(a.status)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60">
        <Sidebar />
        <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-16 bg-slate-200 rounded-3xl mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
            <div className="h-28 bg-white rounded-2xl border border-slate-200/60" />
            <div className="h-28 bg-white rounded-2xl border border-slate-200/60" />
            <div className="h-28 bg-white rounded-2xl border border-slate-200/60" />
          </div>
          <div className="space-y-4">
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60" />
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-slate-200/80 mb-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200/60">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Attending Doctor Queue</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Appointments &amp; Patient Registry
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Review incoming patient reservations, approve slots, and examine clinical visit records.
            </p>
          </div>

          <div className="flex items-center gap-3">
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
          </div>
        </div>

        {/* Status Summary Cards (Soft Radii & Ambient Squircle Badges) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Pending Approval
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100/70 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 font-mono">
              {pending.length}
            </p>
            <p className="text-xs text-slate-400 mt-2 pt-2 border-t border-slate-100">
              New patient requests waiting
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Approved Visits
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100/70 flex items-center justify-center">
                <CalendarCheck className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 font-mono">
              {approved.length}
            </p>
            <p className="text-xs text-slate-400 mt-2 pt-2 border-t border-slate-100">
              Confirmed and ready for treatment
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Completed History
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100/70 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 font-mono">
              {history.length}
            </p>
            <p className="text-xs text-slate-400 mt-2 pt-2 border-t border-slate-100">
              Successfully attended consultations
            </p>
          </div>
        </div>

        {/* Search Bar with Icon */}
        <div className="mb-6">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by patient name, symptoms, or condition..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 pl-11 pr-10 rounded-2xl bg-white border-slate-200/80 text-xs sm:text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Tabs for Status */}
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="mb-6 bg-slate-100 p-1.5 rounded-2xl w-full sm:w-auto border border-slate-200/60 flex flex-wrap gap-1 h-auto">
            <TabsTrigger
              value="pending"
              className="rounded-xl text-xs font-bold px-5 py-2.5 data-[state=active]:bg-white data-[state=active]:text-amber-700 data-[state=active]:shadow-2xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Pending ({pending.length})</span>
            </TabsTrigger>
            <TabsTrigger
              value="approved"
              className="rounded-xl text-xs font-bold px-5 py-2.5 data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-2xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Approved ({approved.length})</span>
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="rounded-xl text-xs font-bold px-5 py-2.5 data-[state=active]:bg-white data-[state=active]:text-emerald-700 data-[state=active]:shadow-2xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Completed ({history.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            {pending.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white border border-dashed border-slate-200/80 rounded-3xl shadow-2xs">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center mb-3">
                  <Clock className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-800">
                  No Pending Appointments
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  All reservation requests have been processed. Great job staying up to date!
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {pending.map((a) => (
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
          </TabsContent>

          <TabsContent value="approved">
            {approved.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white border border-dashed border-slate-200/80 rounded-3xl shadow-2xs">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center mb-3">
                  <CalendarCheck className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-800">
                  No Approved Appointments
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  Approved visits awaiting treatment will appear in this active queue.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {approved.map((a) => (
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
          </TabsContent>

          <TabsContent value="history">
            {history.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white border border-dashed border-slate-200/80 rounded-3xl shadow-2xs">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-800">
                  No Treatment Records Found
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  Archived patient procedures and completed consultations will be listed here.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {history.map((a) => (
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
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
