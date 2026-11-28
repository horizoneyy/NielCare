"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { DoctorSchedule } from "@/types";
import { Calendar, Clock, PlusCircle, Trash2, Power } from "lucide-react";

const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default function DoctorAvailabilityPage() {
  const supabase = createClient();
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    day_of_week: "1",
    start_time: "08:00",
    end_time: "17:00",
    slot_duration_minutes: "30",
  });

  useEffect(() => {
    async function fetchSchedules() {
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
        setDoctorId(doctor.id);
        const { data } = await supabase
          .from("doctor_schedules")
          .select("*")
          .eq("doctor_id", doctor.id)
          .order("day_of_week");
        if (data) setSchedules(data as DoctorSchedule[]);
      } catch (err) {
        console.error("Gagal memuat jadwal dokter:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSchedules();
  }, []);

  const addSchedule = async () => {
    if (!doctorId) return;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("doctor_schedules")
        .insert({
          doctor_id: doctorId,
          day_of_week: parseInt(newSchedule.day_of_week, 10),
          start_time: newSchedule.start_time,
          end_time: newSchedule.end_time,
          slot_duration_minutes: parseInt(newSchedule.slot_duration_minutes, 10),
          is_available: true,
        })
        .select()
        .single();
      if (data && !error) {
        setSchedules((prev) => [...prev, data as DoctorSchedule]);
      }
    } catch (err) {
      console.error("Gagal menambah jadwal:", err);
    } finally {
      setSaving(false);
    }
  };

  const deleteSchedule = async (id: string) => {
    if (!confirm("Hapus sesi praktik ini dari jadwal mingguan Anda?")) return;
    try {
      await supabase.from("doctor_schedules").delete().eq("id", id);
      setSchedules((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Gagal menghapus jadwal:", err);
    }
  };

  const toggleAvailability = async (id: string, isAvailable: boolean) => {
    try {
      await supabase.from("doctor_schedules").update({ is_available: !isAvailable }).eq("id", id);
      setSchedules((prev) =>
        prev.map((s) => (s.id === id ? { ...s, is_available: !isAvailable } : s))
      );
    } catch (err) {
      console.error("Gagal mengubah status ketersediaan:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-28 bg-[#E2E8F0] rounded-3xl mb-6" />
          <div className="h-64 bg-white rounded-3xl border border-[#BAD6EB]" />
        </main>
      </div>
    );
  }

  const activeCount = schedules.filter((s) => s.is_available).length;

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#CBE0F1]">
          <div>
            <span className="text-xs font-semibold text-[#475569] block mb-1">
              Portal Dokter / Pengaturan Jam Praktik &amp; Ketersediaan Slot
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
              Pengaturan Jam Praktik Mingguan
            </h1>
          </div>

          <Link href="/doctor/schedule">
            <Button variant="outline" size="sm" className="rounded-full h-10 px-4">
              <Calendar className="w-4 h-4 text-[#3B63A8]" />
              <span>Lihat Kalender Pasien</span>
            </Button>
          </Link>
        </div>

        {/* Midnight Navy Overview Banner */}
        <div className="bg-[#091F5B] border border-[#3B63A8] rounded-3xl p-6 sm:p-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block mb-1">
              DURASI KONSULTASI TERINTEGRASI TRIASE AI
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Jadwal Praktik Mingguan Anda
            </h2>
            <p className="text-xs sm:text-sm text-[#BAD6EB] mt-1">
              Perubahan hari &amp; jam buka otomatis menyinkronkan slot kosong bagi pasien saat melakukan booking.
            </p>
          </div>
          <span className="px-4 py-2 rounded-full bg-[#EDF4FB] text-[#091F5B] text-xs font-bold shrink-0">
            ● Aktif: {activeCount} Sesi Hari
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Tambah Sesi */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#BAD6EB] shadow-2xs space-y-5">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#CBE0F1]">
              <div className="w-9 h-9 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
                <PlusCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#091F5B]">Tambah Sesi Praktik</h3>
                <p className="text-xs text-[#475569]">Atur hari &amp; durasi slot pasien</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Hari Praktik</Label>
                <Select
                  value={newSchedule.day_of_week}
                  onValueChange={(v) => setNewSchedule((p) => ({ ...p, day_of_week: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                      <SelectItem key={d} value={d.toString()}>
                        {DAYS_ID[d]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Durasi per Pasien (Menit)</Label>
                <Input
                  type="number"
                  value={newSchedule.slot_duration_minutes}
                  onChange={(e) =>
                    setNewSchedule((p) => ({ ...p, slot_duration_minutes: e.target.value }))
                  }
                  className="tabular-nums"
                  placeholder="30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Jam Mulai</Label>
                  <Input
                    type="time"
                    value={newSchedule.start_time}
                    onChange={(e) =>
                      setNewSchedule((p) => ({ ...p, start_time: e.target.value }))
                    }
                    className="tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Jam Selesai</Label>
                  <Input
                    type="time"
                    value={newSchedule.end_time}
                    onChange={(e) =>
                      setNewSchedule((p) => ({ ...p, end_time: e.target.value }))
                    }
                    className="tabular-nums"
                  />
                </div>
              </div>

              <Button
                onClick={addSchedule}
                disabled={saving}
                className="w-full bg-[#091F5B] hover:bg-[#112B70] text-white rounded-full h-11 font-bold"
              >
                {saving ? "Menyimpan Jadwal..." : "+ Tambahkan Sesi Praktik"}
              </Button>
            </div>
          </div>

          {/* Daftar Sesi Praktik */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#BAD6EB] shadow-2xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#CBE0F1]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#091F5B]">Konfigurasi Hari &amp; Jam Buka</h3>
                    <p className="text-xs text-[#475569]">Total {schedules.length} sesi ketersediaan dokter</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EDF4FB] text-[#091F5B] border border-[#BAD6EB]">
                  {activeCount} Aktif
                </span>
              </div>

              {schedules.length === 0 ? (
                <div className="text-center py-14 px-4 bg-[#F6F6F6] border border-dashed border-[#BAD6EB] rounded-2xl">
                  <h4 className="text-sm font-bold text-[#091F5B]">Belum Ada Jadwal Praktik</h4>
                  <p className="text-xs text-[#475569] mt-1 max-w-sm mx-auto">
                    Tambahkan hari dan jam praktik di formulir samping agar pasien dapat melakukan reservasi jadwal.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {schedules.map((s) => (
                    <div
                      key={s.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border transition-all ${
                        s.is_available
                          ? "bg-[#F6F6F6] border-[#CBE0F1]"
                          : "bg-white border-[#BAD6EB] opacity-65"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-xs ${
                            s.is_available
                              ? "bg-[#091F5B] text-white"
                              : "bg-[#E2E8F0] text-[#475569]"
                          }`}
                        >
                          {DAYS_ID[s.day_of_week]?.slice(0, 3) || "Har"}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-[#091F5B]">
                              {DAYS_ID[s.day_of_week]}
                            </h4>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                                s.is_available
                                  ? "bg-[#EDF4FB] text-[#3B63A8] border border-[#BAD6EB]"
                                  : "bg-[#FBF0F1] text-[#9E333E] border border-[#E9B3B8]"
                              }`}
                            >
                              {s.is_available ? "✓ Aktif" : "Dijeda"}
                            </span>
                          </div>
                          <p className="text-xs text-[#475569] mt-0.5 tabular-nums">
                            {s.start_time.slice(0, 5)} – {s.end_time.slice(0, 5)} WIB ·{" "}
                            {s.slot_duration_minutes} mnt / sesi
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleAvailability(s.id, s.is_available)}
                          className={`h-9 px-3.5 rounded-full text-xs font-bold ${
                            s.is_available
                              ? "border-[#F2D18A] bg-[#FEF7E6] text-[#854D0E] hover:bg-[#FDEFC7]"
                              : "border-[#BAD6EB] bg-[#EDF4FB] text-[#3B63A8]"
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          <span>{s.is_available ? "Jedakan" : "Aktifkan"}</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteSchedule(s.id)}
                          className="h-9 w-9 p-0 text-[#9E333E] hover:bg-[#FBF0F1] rounded-full"
                          title="Hapus jadwal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
