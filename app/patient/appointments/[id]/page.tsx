"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/shared/Sidebar";
import { StatusBadge, EmergencyBadge } from "@/components/shared/StatusBadge";
import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils/formatters";
import { Button } from "@/components/ui/button";
import type { Appointment, MedicalRecord, AIAnalysisResult } from "@/types";
import {
  Calendar,
  Clock,
  Stethoscope,
  ArrowLeft,
  ShieldCheck,
  FileText,
  PhoneCall,
  Receipt,
  XCircle,
  Bot,
} from "lucide-react";

const PRIORITY_CONFIG = {
  critical: {
    bg: "bg-[#FBF0F1]",
    border: "border-[#E9B3B8]",
    badgeBg: "bg-white border border-[#E9B3B8]",
    badgeText: "text-[#9E333E]",
    label: "Prioritas Darurat",
  },
  moderate: {
    bg: "bg-[#FEF7E6]",
    border: "border-[#F2D18A]",
    badgeBg: "bg-white border border-[#F2D18A]",
    badgeText: "text-[#854D0E]",
    label: "Sedang",
  },
  routine: {
    bg: "bg-[#EDF4FB]",
    border: "border-[#BAD6EB]",
    badgeBg: "bg-white border border-[#BAD6EB]",
    badgeText: "text-[#3B63A8]",
    label: "Rutin",
  },
};

export default function PatientAppointmentDetailPage() {
  const { id } = useParams();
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
        console.error("Gagal memuat detail janji temu:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id]);

  const handleCancel = async () => {
    if (!confirm("Yakin ingin membatalkan janji temu ini? Slot jadwal akan dilepas kembali.")) return;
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
      console.error("Gagal membatalkan janji temu:", err);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-8 bg-[#E2E8F0] rounded w-72 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 h-72 bg-white rounded-3xl border border-[#BAD6EB]" />
            <div className="h-72 bg-white rounded-3xl border border-[#BAD6EB]" />
          </div>
        </main>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
          <h2 className="text-lg font-bold text-[#091F5B]">Janji Temu Tidak Ditemukan</h2>
          <p className="text-xs text-[#475569] mt-1 max-w-sm">
            Janji temu mungkin telah dihapus atau Anda tidak memiliki akses untuk melihatnya.
          </p>
          <Link href="/patient/appointments" className="mt-4">
            <Button size="sm" variant="outline">
              Kembali ke Daftar Janji
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  let aiAnalysis: AIAnalysisResult | null = null;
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

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#CBE0F1]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <StatusBadge status={appointment.status} />
              <EmergencyBadge
                level={appointment.emergency_level}
                label={aiAnalysis?.emergencyLevel ?? null}
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
              {aiAnalysis?.possibleCondition || "Detail Konsultasi & Rekam Medis"}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Rincian janji temu klinis, hasil triase AI, dan rekam medis elektronik pasien.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {appointment.status === "pending" && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={cancelling}
                className="border-[#E9B3B8] bg-[#FBF0F1] text-[#9E333E] hover:bg-[#F5E0E2] font-bold rounded-full h-10 px-4"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{cancelling ? "Membatalkan..." : "Batalkan Janji"}</span>
              </Button>
            )}
            <Link href="/patient/appointments">
              <Button variant="outline" size="sm" className="rounded-full h-10 px-4">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali</span>
              </Button>
            </Link>
          </div>
        </div>

        {appointment.emergency_level === "critical" && <EmergencyBanner />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Left Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Jadwal & Dokter */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#BAD6EB] shadow-2xs space-y-5">
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#CBE0F1]">
                <div className="w-9 h-9 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#091F5B]">Jadwal &amp; Dokter Praktik</h2>
                  <p className="text-xs text-[#475569]">Informasi kedatangan dan dokter spesialis</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#3B63A8] flex items-center justify-center border border-[#BAD6EB]">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wider block">
                      Tanggal Kunjungan
                    </span>
                    <p className="text-sm font-bold text-[#091F5B] mt-0.5">
                      {formatDate(appointment.appointment_date)}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#3B63A8] flex items-center justify-center border border-[#BAD6EB]">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wider block">
                      Waktu / Sesi
                    </span>
                    <p className="text-sm font-bold text-[#091F5B] mt-0.5 tabular-nums">
                      {formatTime(appointment.slot_time)} WIB
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#EDF4FB]/55 border border-[#BAD6EB] flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white text-[#3B63A8] border border-[#BAD6EB] flex items-center justify-center">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#3B63A8] uppercase tracking-wider block">
                    Dokter Penanggung Jawab
                  </span>
                  <h3 className="text-base font-bold text-[#091F5B] mt-0.5">
                    {appointment.doctor?.user?.full_name?.startsWith("dr") ? "" : "drg. "}
                    {appointment.doctor?.user?.full_name || "Dokter Gigi Praktik"}
                  </h3>
                  <p className="text-xs text-[#475569] mt-0.5">
                    {appointment.doctor?.specialization || "Klinik Gigi NielCare"} • Terakreditasi
                  </p>
                </div>
              </div>
            </div>

            {/* Medical Record / Examination Results */}
            {appointment.medical_record && (
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#BAD6EB] shadow-2xs space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#CBE0F1]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#091F5B]">Rekam Medis Elektronik (EMR)</h2>
                      <p className="text-xs text-[#475569]">Hasil diagnosa dan tindakan oleh dokter</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#3B63A8] bg-[#EDF4FB] px-3 py-1 rounded-full border border-[#BAD6EB]">
                    ✓ Pemeriksaan Selesai
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold tracking-wider text-[#475569] uppercase">
                      Diagnosa Dokter:
                    </span>
                    <p className="text-sm text-[#091F5B] mt-1 font-semibold bg-[#F6F6F6] p-4 rounded-2xl border border-[#CBE0F1] leading-relaxed">
                      {appointment.medical_record.diagnosis_notes || "-"}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-bold tracking-wider text-[#475569] uppercase">
                      Tindakan Medis yang Diberikan:
                    </span>
                    <p className="text-sm text-[#091F5B] mt-1 font-medium bg-[#F6F6F6] p-4 rounded-2xl border border-[#CBE0F1] leading-relaxed">
                      {appointment.medical_record.treatment_given || "-"}
                    </p>
                  </div>

                  {appointment.medical_record.medications_prescribed && (
                    <div>
                      <span className="text-xs font-bold tracking-wider text-[#475569] uppercase">
                        Resep Obat:
                      </span>
                      <p className="text-sm text-[#3B63A8] mt-1 font-semibold bg-[#EDF4FB] p-4 rounded-2xl border border-[#BAD6EB] leading-relaxed">
                        {appointment.medical_record.medications_prescribed}
                      </p>
                    </div>
                  )}

                  {appointment.medical_record.treatment_cost != null && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#BAD6EB]/85 border border-[#6F96D1] flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-bold text-[#091F5B]">
                        Total Biaya Tindakan Terverifikasi
                      </span>
                      <span className="text-xl sm:text-2xl font-extrabold text-[#091F5B] tabular-nums">
                        {formatCurrency(appointment.medical_record.treatment_cost)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* AI Clinical Triage Insight */}
            {aiAnalysis && (
              <div className={`rounded-3xl p-6 sm:p-7 border shadow-2xs ${priorityCfg.border} ${priorityCfg.bg}`}>
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-black/10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-white text-[#3B63A8] flex items-center justify-center border border-[#BAD6EB]">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#091F5B]">Analisis Klinis AI Triage</h3>
                      <p className="text-xs text-[#475569]">Hasil pemindaian gejala sebelum konsultasi</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${priorityCfg.badgeBg} ${priorityCfg.badgeText}`}>
                    Urgensi: {priorityCfg.label}
                  </span>
                </div>

                <div className="space-y-3">
                  {aiAnalysis.reason && (
                    <div className="p-4 bg-white rounded-2xl border border-[#CBE0F1]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569] block mb-1">
                        Interpretasi Kondisi:
                      </span>
                      <p className="text-xs sm:text-sm text-[#091F5B] leading-relaxed">
                        {aiAnalysis.reason}
                      </p>
                    </div>
                  )}

                  {aiAnalysis.recommendation && (
                    <div className="p-4 rounded-2xl bg-white border border-[#BAD6EB]">
                      <p className="text-xs font-bold text-[#3B63A8] flex items-center gap-1.5 mb-1">
                        <ShieldCheck className="w-4 h-4" />
                        Saran Perawatan Awal:
                      </p>
                      <p className="text-xs text-[#091F5B] leading-relaxed">
                        {aiAnalysis.recommendation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-[#BAD6EB] shadow-2xs space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                  ESTIMASI BIAYA AWAL AI
                </h3>
              </div>
              <p className="text-xl font-extrabold text-[#091F5B] tabular-nums">
                {aiAnalysis?.estimatedCostLabel || "Rp 150.000 – Rp 350.000"}
              </p>
              <p className="text-xs text-[#475569] leading-relaxed">
                Biaya final sesuai tindakan klinis aktual &amp; resep obat dokter.
              </p>
            </div>

            {appointment.symptom_description && (
              <div className="bg-white rounded-3xl p-6 border border-[#BAD6EB] shadow-2xs space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#3B63A8]" />
                  KELUHAN TERCATAT PASIEN
                </h3>
                <p className="text-xs sm:text-sm text-[#091F5B] bg-[#F6F6F6] p-4 rounded-2xl border border-[#CBE0F1] leading-relaxed italic">
                  &ldquo;{appointment.symptom_description}&rdquo;
                </p>
              </div>
            )}

            {/* Solid Midnight Navy Clinic Support Card */}
            <div className="bg-[#091F5B] border border-[#3B63A8] rounded-3xl p-6 shadow-sm text-white space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#112B70] border border-[#3B63A8] text-[#BAD6EB] flex items-center justify-center">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#BAD6EB]">
                  PUSAT BANTUAN KLINIK NIELCARE
                </h3>
              </div>
              <p className="text-xs text-white/95 leading-relaxed">
                Perlu ubah jadwal atau keluhan darurat? Hubungi admin klinik secara langsung:
              </p>
              <div className="pt-2 border-t border-[#3B63A8]/60 text-xs font-bold text-white tabular-nums">
                WhatsApp / Telp: 081244790007
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
