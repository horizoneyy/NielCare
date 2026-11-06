"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/shared/Sidebar";
import { StatusBadge, EmergencyBadge } from "@/components/shared/StatusBadge";
import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils/formatters";
import { EMERGENCY_LEVEL_LABELS } from "@/types";
import { Button } from "@/components/ui/button";
import type { Appointment, MedicalRecord } from "@/types";
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  Sparkles,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  FileText,
  PhoneCall,
  Receipt,
  XCircle,
  Activity,
  Bot
} from "lucide-react";

const PRIORITY_CONFIG = {
  critical: {
    bg: "bg-red-50",
    border: "border-red-200",
    badgeBg: "bg-red-100",
    badgeText: "text-red-700",
  },
  moderate: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-700",
  },
  routine: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-700",
  },
};

export default function PatientAppointmentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [appointment, setAppointment] = useState<(Appointment & { medical_record?: MedicalRecord }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    async function fetchDetail() {
      try {
        const res = await fetch(`/api/appointments/${id}`);
        if (res.ok) {
          const data = await res.json();
          setAppointment(data);
        }
      } catch (err) {
        console.error("Failed to load appointment details:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id]);

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel this scheduled appointment?")) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      if (res.ok) {
        setAppointment((prev) => (prev ? { ...prev, status: "cancelled" } : null));
      }
    } catch (err) {
      console.error("Failed to cancel appointment:", err);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-72 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 h-72 bg-white rounded-xl border border-slate-200"></div>
            <div className="h-72 bg-white rounded-xl border border-slate-200"></div>
          </div>
        </main>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
          <h2 className="text-lg font-bold text-slate-800">Appointment Not Found</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            The appointment may have been cancelled or you do not have permission to view it.
          </p>
          <Link href="/patient/appointments" className="mt-4">
            <Button size="sm" variant="outline" className="rounded-lg text-xs font-semibold">
              Back to Appointments List
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  let aiAnalysis: any = null;
  try {
    if (appointment.ai_analysis_result) {
      aiAnalysis =
        typeof appointment.ai_analysis_result === "string"
          ? JSON.parse(appointment.ai_analysis_result)
          : appointment.ai_analysis_result;
    }
  } catch {
    aiAnalysis = null;
  }

  const level = appointment.emergency_level || "routine";
  const priorityCfg = PRIORITY_CONFIG[level] || PRIORITY_CONFIG.routine;
  const priorityLabel = EMERGENCY_LEVEL_LABELS[level] || "Rutin";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <StatusBadge status={appointment.status} />
              <EmergencyBadge level={appointment.emergency_level} label={aiAnalysis?.emergencyLevel ?? null} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {aiAnalysis?.possibleCondition || "Konsultasi Kesehatan Gigi"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Rincian janji temu klinis, hasil triage AI, dan rekam medis elektronik.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {appointment.status === "pending" && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={cancelling}
                className="border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold rounded-xl text-xs h-10 px-4 shadow-2xs cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5 mr-1.5" />
                {cancelling ? "Membatalkan..." : "Batalkan Janji"}
              </Button>
            )}
            <Link href="/patient/appointments">
              <Button
                variant="outline"
                size="sm"
                className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium rounded-xl text-xs h-10 px-4 shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                Kembali
              </Button>
            </Link>
          </div>
        </div>

        {appointment.emergency_level === "critical" && (
          <div className="mb-2">
            <EmergencyBanner />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Consultation Schedule & Doctor Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Jadwal &amp; Dokter Praktik</h3>
                    <p className="text-xs text-slate-400">Informasi kedatangan dan dokter spesialis</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-emerald-600 flex items-center justify-center shadow-2xs border border-slate-200/60">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Tanggal Kunjungan</span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {formatDate(appointment.appointment_date)}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-blue-600 flex items-center justify-center shadow-2xs border border-slate-200/60">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Waktu / Sesi</span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 font-mono">
                      {formatTime(appointment.slot_time)} WIB
                    </p>
                  </div>
                </div>
              </div>

              {/* Doctor Details */}
              <div className="p-5 rounded-2xl bg-slate-50/50 border border-slate-200/60 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shadow-2xs">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider block">Dokter Penanggung Jawab</span>
                  <h4 className="text-base font-bold text-slate-900 mt-0.5">
                    Dr. {appointment.doctor?.user?.full_name || "Dokter Gigi Praktik"}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {appointment.doctor?.specialization || "Klinik Gigi NielCare"} • Terakreditasi
                  </p>
                </div>
              </div>
            </div>

            {/* AI Clinical Triage Insight Card */}
            {aiAnalysis && (
              <div
                className={`rounded-3xl p-6 sm:p-7 border shadow-sm ${priorityCfg.border} ${priorityCfg.bg}`}
              >
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200/70">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-white text-blue-700 flex items-center justify-center shadow-2xs">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Analisis Klinis AI Triage</h3>
                      <p className="text-xs text-slate-500">Hasil pemindaian gejala berbasis kecerdasan buatan</p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold shadow-2xs ${priorityCfg.badgeBg} ${priorityCfg.badgeText}`}
                  >
                    Urgensi: {priorityLabel}
                  </span>
                </div>

                <div className="space-y-4">
                  {aiAnalysis.reason && (
                    <div className="p-4 bg-white/95 rounded-2xl border border-slate-200/80 shadow-2xs">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Interpretasi Kondisi:
                      </span>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {aiAnalysis.reason}
                      </p>
                    </div>
                  )}

                  {aiAnalysis.recommendation && (
                    <div className="p-4 rounded-2xl bg-white/95 border border-emerald-200 shadow-2xs text-emerald-950">
                      <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-1">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        Saran Perawatan Awal:
                      </p>
                      <p className="text-xs text-emerald-800 leading-relaxed">
                        {aiAnalysis.recommendation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Medical Record / Examination Results */}
            {appointment.medical_record && (
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-emerald-200/80 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Rekam Medis Elektronik (EMR)</h3>
                      <p className="text-xs text-slate-400">Hasil diagnosa dan tindakan oleh dokter</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    Selesai Diperiksa ✓
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                      Diagnosa Dokter:
                    </span>
                    <p className="text-sm text-slate-800 mt-1 font-medium bg-slate-50/80 p-4 rounded-2xl border border-slate-200/60 leading-relaxed">
                      {appointment.medical_record.diagnosis_notes || "-"}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                      Tindakan Medis yang Diberikan:
                    </span>
                    <p className="text-sm text-slate-800 mt-1 font-medium bg-slate-50/80 p-4 rounded-2xl border border-slate-200/60 leading-relaxed">
                      {appointment.medical_record.treatment_given || "-"}
                    </p>
                  </div>

                  {appointment.medical_record.medications_prescribed && (
                    <div>
                      <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                        Resep Obat:
                      </span>
                      <p className="text-sm text-slate-800 mt-1 font-medium bg-emerald-50/40 p-4 rounded-2xl border border-emerald-100 leading-relaxed">
                        {appointment.medical_record.medications_prescribed}
                      </p>
                    </div>
                  )}

                  {appointment.medical_record.treatment_cost != null && (
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">Total Biaya Tindakan:</span>
                      <span className="text-xl font-extrabold text-emerald-700 font-mono">
                        {formatCurrency(appointment.medical_record.treatment_cost)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Symptoms Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                Keluhan Pasien:
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/60 leading-relaxed italic">
                &ldquo;{appointment.symptom_description || "Tidak ada rincian keluhan tambahan."}&rdquo;
              </p>
            </div>

            {/* Estimated Cost Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Perkiraan Biaya</h4>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Rentang Estimasi AI
                </span>
                <p className="text-lg font-extrabold text-emerald-700 mt-1 font-mono">
                  {aiAnalysis?.estimatedCostLabel || "Rp 150.000 – Rp 350.000"}
                </p>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  * Biaya akhir disesuaikan dengan jenis tindakan dokter serta obat yang diresepkan.
                </p>
              </div>
            </div>

            {/* Clinic Contact Info Card */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-3xl p-6 shadow-sm text-emerald-950 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white text-emerald-600 flex items-center justify-center shadow-2xs">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  Pusat Bantuan Klinik
                </h4>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Butuh perubahan jam kedatangan atau bantuan darurat? Hubungi customer service klinik kami.
              </p>
              <div className="pt-2 border-t border-emerald-200/60 text-xs font-semibold text-emerald-900 space-y-1">
                <p>NielCare Dental Center</p>
                <p className="font-mono text-emerald-700 font-bold">Hotline: (021) 555-0199</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
