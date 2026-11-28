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
import { CalendarDays, Clock, CheckCircle2, CalendarCheck, Search, X } from "lucide-react";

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
      const phone = a.patient?.phone?.toLowerCase() || "";
      const symptom = a.symptom_description?.toLowerCase() || "";
      return patientName.includes(q) || phone.includes(q) || symptom.includes(q);
    });
  }, [appointments, searchQuery]);

  const pending = filteredAppointments.filter((a) => a.status === "pending");
  const approved = filteredAppointments.filter((a) => a.status === "approved");
  const history = filteredAppointments.filter((a) =>
    ["done", "rejected", "cancelled"].includes(a.status)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-16 bg-[#E2E8F0] rounded-3xl mb-6" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
            <div className="h-28 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-28 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-28 bg-white rounded-2xl border border-[#BAD6EB]" />
          </div>
          <div className="space-y-4">
            <div className="h-32 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-32 bg-white rounded-2xl border border-[#BAD6EB]" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#CBE0F1]">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#475569] block">
              Portal Dokter / Manajemen Antrean &amp; Janji Pasien
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
              Daftar Antrean &amp; Janji Konsultasi
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {pending.length > 0 && (
              <span className="px-3.5 py-2 rounded-full bg-[#FEF7E6] border border-[#F2D18A] text-xs font-bold text-[#854D0E]">
                ◐ {pending.length} Menunggu Persetujuan
              </span>
            )}
            <Link href="/doctor/schedule">
              <Button variant="outline" size="sm" className="rounded-full h-10 px-4">
                <CalendarDays className="w-4 h-4 text-[#3B63A8]" />
                <span>Jadwal Harian</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-[#FEF7E6] rounded-2xl p-5 border border-[#F2D18A]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold tracking-wider text-[#854D0E] uppercase">
                MENUNGGU PERSETUJUAN
              </span>
              <Clock className="w-4 h-4 text-[#854D0E]" />
            </div>
            <p className="text-3xl font-extrabold text-[#091F5B] tabular-nums">{pending.length}</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#BAD6EB]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                JADWAL DISETUJUI
              </span>
              <CalendarCheck className="w-4 h-4 text-[#3B63A8]" />
            </div>
            <p className="text-3xl font-extrabold text-[#091F5B] tabular-nums">{approved.length}</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#BAD6EB]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                RIWAYAT SELESAI
              </span>
              <CheckCircle2 className="w-4 h-4 text-[#3B63A8]" />
            </div>
            <p className="text-3xl font-extrabold text-[#091F5B] tabular-nums">{history.length}</p>
          </div>
        </div>

        {/* Filter + Tabs */}
        <Tabs defaultValue="pending" className="w-full space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <TabsList className="w-full sm:w-auto h-auto p-1 rounded-2xl bg-white border border-[#BAD6EB] flex flex-wrap gap-1">
              <TabsTrigger value="pending" className="rounded-xl text-xs font-bold px-4 py-2">
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                Menunggu ({pending.length})
              </TabsTrigger>
              <TabsTrigger value="approved" className="rounded-xl text-xs font-bold px-4 py-2">
                <CalendarCheck className="w-3.5 h-3.5 mr-1.5" />
                Disetujui ({approved.length})
              </TabsTrigger>
              <TabsTrigger value="history" className="rounded-xl text-xs font-bold px-4 py-2">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                Selesai ({history.length})
              </TabsTrigger>
            </TabsList>

            <div className="relative flex-1 md:max-w-sm">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]" />
              <Input
                type="text"
                placeholder="Cari nama pasien, keluhan, atau no. WhatsApp..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 pl-10 pr-9 bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#091F5B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <TabsContent value="pending">
            {pending.length === 0 ? (
              <div className="text-center py-14 px-4 bg-white border border-dashed border-[#BAD6EB] rounded-3xl">
                <h2 className="text-base font-bold text-[#091F5B]">Tidak Ada Permintaan Menunggu</h2>
                <p className="text-xs text-[#475569] mt-1">
                  Seluruh permintaan konsultasi pasien telah Anda tinjau.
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
              <div className="text-center py-14 px-4 bg-white border border-dashed border-[#BAD6EB] rounded-3xl">
                <h2 className="text-base font-bold text-[#091F5B]">Belum Ada Jadwal Disetujui</h2>
                <p className="text-xs text-[#475569] mt-1">
                  Konsultasi yang telah disetujui akan muncul pada antrean pemeriksaan ini.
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
              <div className="text-center py-14 px-4 bg-white border border-dashed border-[#BAD6EB] rounded-3xl">
                <h2 className="text-base font-bold text-[#091F5B]">Belum Ada Riwayat Pemeriksaan</h2>
                <p className="text-xs text-[#475569] mt-1">
                  Rekam medis pasien yang telah selesai diperiksa akan tampil di sini.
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
