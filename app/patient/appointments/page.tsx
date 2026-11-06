"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { AppointmentCard } from "@/components/shared/AppointmentCard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import type { Appointment } from "@/types";
import { CalendarPlus, Calendar, History, Smile } from "lucide-react";

export default function PatientAppointmentsPage() {
  const supabase = createClient();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAppointments() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const res = await fetch(`/api/appointments?patient_id=${user.id}`);
        if (res.ok) {
          const data = await res.json();
          setAppointments(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchAppointments();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60">
        <Sidebar />
        <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-16 bg-slate-200 rounded-3xl mb-8" />
          <div className="h-12 bg-slate-200 rounded-2xl w-72 mb-8" />
          <div className="space-y-4">
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
            <div className="h-32 bg-white rounded-2xl border border-slate-200/60 p-6" />
          </div>
        </main>
      </div>
    );
  }

  const upcoming = appointments.filter((a) =>
    ["pending", "approved"].includes(a.status)
  );
  const past = appointments.filter((a) =>
    ["done", "rejected", "cancelled"].includes(a.status)
  );

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 mb-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/60">
              <Calendar className="w-3.5 h-3.5" />
              <span>Dental Schedule Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Appointments &amp; History
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Manage your confirmed upcoming consultations and completed visit records.
            </p>
          </div>

          <Link href="/patient/book">
            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs h-11 px-5 shadow-sm shadow-emerald-600/20 inline-flex items-center gap-2 cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Book Appointment</span>
            </Button>
          </Link>
        </div>

        {/* Tabs Filter (Soft Radii & Modern Pill Triggers) */}
        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="mb-6 bg-slate-100 p-1.5 rounded-2xl w-full sm:w-auto border border-slate-200/60 flex gap-1 h-auto">
            <TabsTrigger
              value="upcoming"
              className="rounded-xl text-xs font-bold px-5 py-2.5 data-[state=active]:bg-white data-[state=active]:text-emerald-700 data-[state=active]:shadow-2xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Upcoming Queue ({upcoming.length})</span>
            </TabsTrigger>
            <TabsTrigger
              value="past"
              className="rounded-xl text-xs font-bold px-5 py-2.5 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              <span>Past &amp; Completed ({past.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            {upcoming.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white border border-dashed border-slate-200/80 rounded-3xl shadow-2xs">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-3">
                  <Smile className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-800">
                  No Upcoming Appointments
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  You currently have no scheduled appointments. Need dental care or scaling?
                </p>
                <Link href="/patient/book">
                  <Button
                    size="sm"
                    className="mt-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold px-5 h-10 shadow-xs cursor-pointer"
                  >
                    Book An Appointment
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3.5">
                {upcoming.map((a) => (
                  <AppointmentCard
                    key={a.id}
                    appointment={a}
                    linkPrefix="/patient/appointments"
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="past">
            {past.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white border border-dashed border-slate-200/80 rounded-3xl shadow-2xs">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center mb-3">
                  <History className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-800">
                  No Past Visit Records
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  Appointments that have been completed or attended will be safely archived here.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {past.map((a) => (
                  <AppointmentCard
                    key={a.id}
                    appointment={a}
                    linkPrefix="/patient/appointments"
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
