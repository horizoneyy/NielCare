"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { AppointmentCard } from "@/components/shared/AppointmentCard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Appointment } from "@/types";
import { CalendarPlus, Calendar, History, Search, Smile, X } from "lucide-react";

export default function PatientAppointmentsPage() {
  const supabase = createClient();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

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

  const filteredAppointments = useMemo(() => {
    if (!searchQuery.trim()) return appointments;
    const q = searchQuery.toLowerCase();
    return appointments.filter((a) => {
      const doctorName = a.doctor?.user?.full_name?.toLowerCase() || "";
      const symptom = a.symptom_description?.toLowerCase() || "";
      const idMatch = a.id.toLowerCase().includes(q);
      return doctorName.includes(q) || symptom.includes(q) || idMatch;
    });
  }, [appointments, searchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-16 bg-[#E2E8F0] rounded-3xl mb-6" />
          <div className="h-12 bg-[#E2E8F0] rounded-2xl w-72 mb-6" />
          <div className="space-y-4">
            <div className="h-32 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-32 bg-white rounded-2xl border border-[#BAD6EB]" />
          </div>
        </main>
      </div>
    );
  }

  const upcoming = filteredAppointments.filter((a) =>
    ["pending", "approved"].includes(a.status)
  );
  const past = filteredAppointments.filter((a) =>
    ["done", "rejected", "cancelled"].includes(a.status)
  );

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#CBE0F1]">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#475569] block">
              Portal Pasien / Daftar Janji Temu &amp; Riwayat Medis
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
              Janji Temu &amp; Riwayat Konsultasi
            </h1>
          </div>

          <Link href="/patient/book">
            <Button className="bg-[#091F5B] hover:bg-[#112B70] text-white font-bold rounded-full text-xs h-11 px-5 shadow-xs inline-flex items-center gap-2">
              <CalendarPlus className="w-4 h-4" />
              <span>+ Pesan Janji AI</span>
            </Button>
          </Link>
        </div>

        <Tabs defaultValue="upcoming" className="w-full space-y-5">
          {/* Tabs + Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <TabsList className="w-full sm:w-auto h-auto p-1 rounded-2xl bg-white border border-[#BAD6EB]">
              <TabsTrigger
                value="upcoming"
                className="rounded-xl text-xs font-bold px-4 py-2 data-[state=active]:bg-[#091F5B] data-[state=active]:text-white inline-flex items-center gap-2"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Jadwal Aktif ({upcoming.length})</span>
              </TabsTrigger>
              <TabsTrigger
                value="past"
                className="rounded-xl text-xs font-bold px-4 py-2 data-[state=active]:bg-[#091F5B] data-[state=active]:text-white inline-flex items-center gap-2"
              >
                <History className="w-3.5 h-3.5" />
                <span>Riwayat Selesai ({past.length})</span>
              </TabsTrigger>
            </TabsList>

            <div className="relative flex-1 md:max-w-sm">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]" />
              <Input
                type="text"
                placeholder="Cari dokter, keluhan gigi, atau ID janji..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 pl-10 pr-9 bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#091F5B] cursor-pointer"
                  aria-label="Hapus pencarian"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <TabsContent value="upcoming">
            {upcoming.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white border border-dashed border-[#BAD6EB] rounded-3xl">
                <div className="w-12 h-12 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] mx-auto flex items-center justify-center mb-3">
                  <Smile className="w-6 h-6" />
                </div>
                <h2 className="text-base font-bold text-[#091F5B]">
                  Belum Ada Jadwal Aktif
                </h2>
                <p className="text-xs text-[#475569] mt-1 max-w-sm mx-auto leading-relaxed">
                  {searchQuery
                    ? `Tidak ditemukan janji temu aktif untuk kata kunci "${searchQuery}".`
                    : "Anda belum memiliki janji temu aktif. Mulai analisis keluhan AI sekarang."}
                </p>
                {!searchQuery && (
                  <Link href="/patient/book">
                    <Button size="sm" className="mt-5 rounded-full px-6">
                      Buat Janji Pertama →
                    </Button>
                  </Link>
                )}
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
              <div className="text-center py-16 px-4 bg-white border border-dashed border-[#BAD6EB] rounded-3xl">
                <div className="w-12 h-12 rounded-2xl bg-[#F6F6F6] text-[#475569] mx-auto flex items-center justify-center mb-3">
                  <History className="w-6 h-6" />
                </div>
                <h2 className="text-base font-bold text-[#091F5B]">
                  Belum Ada Riwayat Pemeriksaan
                </h2>
                <p className="text-xs text-[#475569] mt-1 max-w-sm mx-auto leading-relaxed">
                  Riwayat kunjungan yang telah selesai atau dibatalkan akan tersimpan aman di sini.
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
