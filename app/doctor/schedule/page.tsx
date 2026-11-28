"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { AppointmentCard } from "@/components/shared/AppointmentCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Appointment } from "@/types";
import { ChevronLeft, ChevronRight, SlidersHorizontal, Smile } from "lucide-react";
import { formatDate } from "@/lib/utils/formatters";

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
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#CBE0F1]">
          <div>
            <span className="text-xs font-semibold text-[#475569] block mb-1">
              Portal Dokter / Jadwal Praktik Harian
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
              Linimasa Konsultasi Harian
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 bg-white border border-[#BAD6EB] rounded-full px-2 py-1">
              <button
                type="button"
                onClick={() => changeDateByDays(-1)}
                className="p-1.5 rounded-full hover:bg-[#EDF4FB] text-[#091F5B] cursor-pointer"
                title="Hari Sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-8 border-none bg-transparent text-xs font-bold w-auto px-1 focus-visible:ring-0"
              />
              <button
                type="button"
                onClick={() => changeDateByDays(1)}
                className="p-1.5 rounded-full hover:bg-[#EDF4FB] text-[#091F5B] cursor-pointer"
                title="Hari Berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <Button
              onClick={() => setSelectedDate(todayStr)}
              size="sm"
              className={`rounded-full h-10 px-4 text-xs font-bold ${
                selectedDate === todayStr
                  ? "bg-[#091F5B] text-white"
                  : "bg-white border border-[#BAD6EB] text-[#091F5B] hover:bg-[#EDF4FB]"
              }`}
            >
              Hari Ini
            </Button>

            <Link href="/doctor/availability">
              <Button variant="outline" size="sm" className="rounded-full h-10 px-4">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#3B63A8]" />
                <span>Atur Jam</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Navy Summary Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#091F5B] border border-[#3B63A8] rounded-2xl px-6 py-4 text-white flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#BAD6EB]">
              TANGGAL TERPILIH
            </span>
            <span className="text-sm sm:text-base font-extrabold">{formatDate(selectedDate)}</span>
          </div>

          <div className="bg-white border border-[#BAD6EB] rounded-2xl px-6 py-4 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              RINGKASAN SESI HARI INI
            </span>
            <span className="text-sm sm:text-base font-extrabold text-[#3B63A8] tabular-nums">
              {appointments.length} Pasien ({approvedCount} Disetujui · {pendingCount} Menunggu)
            </span>
          </div>
        </div>

        {/* Consultation List */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#BAD6EB] shadow-2xs space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-[#CBE0F1]">
            <div>
              <h2 className="text-lg font-extrabold text-[#091F5B]">
                Linimasa Konsultasi Kronologis
              </h2>
              <p className="text-xs text-[#475569]">
                Daftar janji temu pasien disusun urut berdasarkan waktu sesi praktik
              </p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 py-4 animate-pulse">
              <div className="h-24 bg-[#F6F6F6] rounded-2xl border border-[#CBE0F1]" />
              <div className="h-24 bg-[#F6F6F6] rounded-2xl border border-[#CBE0F1]" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-14 px-4 bg-[#F6F6F6] border border-dashed border-[#BAD6EB] rounded-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] mx-auto flex items-center justify-center mb-3">
                <Smile className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#091F5B]">
                Tidak Ada Jadwal Konsultasi pada Tanggal Ini
              </h3>
              <p className="text-xs text-[#475569] mt-1 max-w-sm mx-auto">
                Belum ada antrean pasien yang terjadwal pada {formatDate(selectedDate)}.
              </p>
              {selectedDate !== todayStr && (
                <Button size="sm" onClick={() => setSelectedDate(todayStr)} className="mt-5 rounded-full">
                  Kembali ke Hari Ini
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
