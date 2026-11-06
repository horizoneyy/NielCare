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
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Activity,
  FileText,
  UserCheck,
  HeartPulse,
  Clock
} from "lucide-react";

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
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-72 mb-6"></div>
          <div className="h-44 bg-white rounded-xl border border-slate-200 mb-6"></div>
          <div className="h-72 bg-white rounded-xl border border-slate-200"></div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2 border border-blue-200/60">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Rekam Profil Pasien</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Profil Pasien &amp; Riwayat Medis
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Informasi biometrik dasar dan kronologi janji temu konsultasi gigi pasien.
            </p>
          </div>

          <Link href="/doctor/patients">
            <Button
              variant="outline"
              size="sm"
              className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium rounded-xl text-xs h-10 px-4 shadow-2xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
              Kembali ke Direktori
            </Button>
          </Link>
        </div>

        {/* Patient Profile Bio Card */}
        {patient && (
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 rounded-2xl border border-slate-200/80 shadow-2xs">
                  <AvatarFallback className="bg-blue-50 text-blue-700 text-xl font-bold rounded-2xl">
                    {getInitials(patient.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{patient.full_name}</h2>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Terdaftar Aktif
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 capitalize mt-1 flex items-center gap-2">
                    <span>Jenis Kelamin: <strong className="text-slate-800">{patient.gender === "female" ? "Perempuan" : "Laki-laki"}</strong></span>
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 rounded-2xl bg-blue-50/80 border border-blue-200/60 text-center sm:text-right shadow-2xs">
                <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">
                  Total Riwayat Kunjungan
                </span>
                <p className="text-xl font-extrabold text-blue-900 font-mono mt-0.5">
                  {appointments.length} Konsultasi
                </p>
              </div>
            </div>

            {/* Patient Vitals & Contact Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 text-xs flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white text-blue-600 flex items-center justify-center shadow-2xs border border-slate-200/60">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-slate-400 font-medium">Alamat Email</p>
                  <p className="font-semibold text-slate-900 truncate mt-0.5 font-mono">{patient.email || "-"}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 text-xs flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white text-emerald-600 flex items-center justify-center shadow-2xs border border-slate-200/60">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-slate-400 font-medium">Nomor WhatsApp</p>
                  <p className="font-semibold text-slate-900 truncate mt-0.5 font-mono">{patient.phone || "-"}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 text-xs flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white text-indigo-600 flex items-center justify-center shadow-2xs border border-slate-200/60">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-slate-400 font-medium">Tanggal Lahir</p>
                  <p className="font-semibold text-slate-900 truncate mt-0.5">
                    {patient.date_of_birth ? formatDate(patient.date_of_birth) : "-"}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 text-xs flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white text-rose-600 flex items-center justify-center shadow-2xs border border-slate-200/60">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-slate-400 font-medium">Fisik (BB / TB)</p>
                  <p className="font-semibold text-slate-900 truncate mt-0.5 font-mono">
                    {patient.weight_kg ? `${patient.weight_kg} kg` : "-"} /{" "}
                    {patient.height_cm ? `${patient.height_cm} cm` : "-"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* History of Appointments */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Riwayat Janji Temu dengan Pasien</h3>
              <p className="text-xs text-slate-400">Daftar kronologi pemeriksaan medis yang telah terjadwal</p>
            </div>
          </div>

          {appointments.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-50/60 border border-dashed border-slate-200 rounded-3xl">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Calendar className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Belum Ada Riwayat Janji Temu</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Pasien ini belum memiliki riwayat konsultasi pemeriksaan klinis yang tercatat.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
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
