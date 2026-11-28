"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { AppointmentCard } from "@/components/shared/AppointmentCard";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getInitials, formatDate } from "@/lib/utils/formatters";
import type { User, Appointment } from "@/types";
import { ArrowLeft, Mail, Phone, Calendar, HeartPulse, Clock } from "lucide-react";

export default function DoctorPatientDetailPage() {
  const { id } = useParams();
  const supabase = createClient();
  const [patient, setPatient] = useState<User | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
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
        const { data: p } = await supabase
          .from("users")
          .select("*")
          .eq("id", id)
          .single();
        if (p) setPatient(p as User);
        const { data: appts } = await supabase
          .from("appointments")
          .select(`*`)
          .eq("patient_id", id as string)
          .eq("doctor_id", doctor.id)
          .order("appointment_date", { ascending: false });
        if (appts) setAppointments(appts as Appointment[]);
      } catch (err) {
        console.error("Gagal memuat rekam pasien:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-8 bg-[#E2E8F0] rounded w-72 mb-6" />
          <div className="h-44 bg-white rounded-3xl border border-[#BAD6EB] mb-6" />
          <div className="h-72 bg-white rounded-3xl border border-[#BAD6EB]" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#CBE0F1]">
          <div>
            <span className="text-xs font-semibold text-[#475569] block mb-1">
              Portal Dokter / Profil Pasien &amp; Riwayat Rekam Medis
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
              {patient?.full_name || "Profil Pasien"} — Identitas &amp; Riwayat Klinis
            </h1>
          </div>

          <Link href="/doctor/patients">
            <Button variant="outline" size="sm" className="rounded-full h-10 px-4">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Direktori</span>
            </Button>
          </Link>
        </div>

        {patient && (
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#BAD6EB] shadow-2xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#CBE0F1]">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 rounded-2xl border border-[#BAD6EB]">
                  <AvatarFallback className="bg-[#091F5B] text-white text-xl font-extrabold rounded-2xl">
                    {getInitials(patient.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#091F5B]">
                      {patient.full_name}
                    </h2>
                    <span className="text-xs font-bold text-[#3B63A8] bg-[#EDF4FB] px-3 py-0.5 rounded-full border border-[#BAD6EB]">
                      Terdaftar Aktif
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] mt-1">
                    Jenis Kelamin:{" "}
                    <strong className="text-[#091F5B]">
                      {patient.gender === "female" ? "Perempuan" : "Laki-laki"}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 rounded-2xl bg-[#BAD6EB] border border-[#6F96D1] text-center sm:text-right">
                <span className="text-[10px] uppercase font-bold text-[#091F5B] tracking-wider block">
                  TOTAL RIWAYAT KUNJUNGAN
                </span>
                <p className="text-xl font-extrabold text-[#091F5B] tabular-nums mt-0.5">
                  {appointments.length} Konsultasi
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1] text-xs flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white text-[#3B63A8] flex items-center justify-center border border-[#BAD6EB]">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[#475569] font-semibold">Alamat Email</p>
                  <p className="font-bold text-[#091F5B] truncate mt-0.5 tabular-nums">
                    {patient.email || "-"}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1] text-xs flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white text-[#3B63A8] flex items-center justify-center border border-[#BAD6EB]">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[#475569] font-semibold">Nomor WhatsApp</p>
                  <p className="font-bold text-[#091F5B] truncate mt-0.5 tabular-nums">
                    {patient.phone || "-"}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1] text-xs flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white text-[#3B63A8] flex items-center justify-center border border-[#BAD6EB]">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[#475569] font-semibold">Tanggal Lahir</p>
                  <p className="font-bold text-[#091F5B] truncate mt-0.5">
                    {patient.date_of_birth ? formatDate(patient.date_of_birth) : "-"}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1] text-xs flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white text-[#3B63A8] flex items-center justify-center border border-[#BAD6EB]">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[#475569] font-semibold">Fisik (BB / TB)</p>
                  <p className="font-bold text-[#091F5B] truncate mt-0.5 tabular-nums">
                    {patient.weight_kg ? `${patient.weight_kg} kg` : "-"} /{" "}
                    {patient.height_cm ? `${patient.height_cm} cm` : "-"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#BAD6EB] shadow-2xs space-y-5">
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#CBE0F1]">
            <div className="w-9 h-9 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#091F5B]">
                Riwayat Konsultasi &amp; Rekam Medis (EMR)
              </h2>
              <p className="text-xs text-[#475569]">
                Daftar kronologi pemeriksaan medis yang tercatat bersama Anda
              </p>
            </div>
          </div>

          {appointments.length === 0 ? (
            <div className="text-center py-14 px-4 bg-[#F6F6F6] border border-dashed border-[#BAD6EB] rounded-2xl">
              <h3 className="text-sm font-bold text-[#091F5B]">Belum Ada Riwayat Janji Temu</h3>
              <p className="text-xs text-[#475569] mt-1">
                Pasien ini belum memiliki riwayat konsultasi pemeriksaan klinis yang tercatat.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {appointments.map((a) => (
                <AppointmentCard
                  key={a.id}
                  appointment={a}
                  linkPrefix="/doctor/appointments"
                  showPatient={false}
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
