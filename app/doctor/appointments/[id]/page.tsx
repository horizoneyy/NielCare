"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/shared/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { StatusBadge, EmergencyBadge } from "@/components/shared/StatusBadge";
import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { formatDate, formatTime, formatCurrency, formatNumber } from "@/lib/utils/formatters";
import { EMERGENCY_LEVEL_LABELS } from "@/types";
import type { Appointment, MedicalRecord } from "@/types";
import {
  User,
  Calendar,
  Clock,
  Stethoscope,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  FileText,
  Receipt,
  Bot,
  Activity,
  ShieldCheck,
  Mail
} from "lucide-react";

// Parse min/max from estimatedCostLabel like "Rp 300.000 – Rp 600.000"
function parseEstimatedRange(label: string | undefined): { min: number; max: number } | null {
  if (!label) return null;
  const numbers = label.replace(/\./g, "").match(/\d+/g);
  if (!numbers || numbers.length < 2) return null;
  return { min: parseInt(numbers[0]), max: parseInt(numbers[1]) };
}

function CostWarning({ cost, aiLabel }: { cost: number; aiLabel?: string }) {
  const range = parseEstimatedRange(aiLabel);
  if (!range || !cost) return null;

  if (cost > range.max) {
    const excess = formatCurrency(cost - range.max);
    return (
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg mt-2 text-amber-900 text-xs">
        <p className="font-bold">Cost Exceeds AI Estimate</p>
        <p className="mt-0.5 leading-relaxed">
          The entered cost <strong>{formatCurrency(cost)}</strong> exceeds the AI upper estimate (
          <strong>{aiLabel}</strong>) by <strong>{excess}</strong>.
        </p>
      </div>
    );
  }
  if (cost < range.min) {
    const diff = formatCurrency(range.min - cost);
    return (
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mt-2 text-blue-900 text-xs">
        <p className="font-bold">Cost Below AI Estimate</p>
        <p className="mt-0.5 leading-relaxed">
          The entered cost <strong>{formatCurrency(cost)}</strong> is below the AI lower estimate (
          <strong>{aiLabel}</strong>) by <strong>{diff}</strong>.
        </p>
      </div>
    );
  }
  return (
    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg mt-2 text-xs">
      <p className="font-semibold text-emerald-700">Cost is within the clinical AI estimated range ✓</p>
    </div>
  );
}

export default function DoctorAppointmentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [appointment, setAppointment] = useState<(Appointment & { medical_record?: MedicalRecord }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [record, setRecord] = useState({
    diagnosis_notes: "",
    treatment_given: "",
    medications_prescribed: "",
    treatment_cost: "",
  });

  useEffect(() => {
    async function fetchDetail() {
      try {
        const res = await fetch(`/api/appointments/${id}`);
        if (res.ok) {
          const data = await res.json();
          setAppointment(data);
          if (data.medical_record) {
            setRecord({
              diagnosis_notes: data.medical_record.diagnosis_notes || "",
              treatment_given: data.medical_record.treatment_given || "",
              medications_prescribed: data.medical_record.medications_prescribed || "",
              treatment_cost:
                data.medical_record.treatment_cost != null
                  ? formatNumber(data.medical_record.treatment_cost)
                  : "",
            });
          } else {
            try {
              const ai = data.ai_analysis_result
                ? typeof data.ai_analysis_result === "string"
                  ? JSON.parse(data.ai_analysis_result)
                  : data.ai_analysis_result
                : null;
              if (ai?.estimatedCost) {
                setRecord((prev) => ({ ...prev, treatment_cost: formatNumber(ai.estimatedCost) }));
              }
            } catch {
              /* ignore */
            }
          }
        }
      } catch (err) {
        console.error("Gagal mengambil detail janji temu:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id]);

  const updateStatus = async (status: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setAppointment((prev) => (prev ? { ...prev, status: status as Appointment["status"] } : null));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const saveRecord = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "done",
          diagnosis_notes: record.diagnosis_notes,
          treatment_given: record.treatment_given,
          medications_prescribed: record.medications_prescribed || null,
          treatment_cost: record.treatment_cost ? parseInt(record.treatment_cost.replace(/\D/g, ""), 10) : 0,
        }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        alert(`Failed to save: ${errorData.error || "An error occurred"}`);
        setSaving(false);
        return;
      }
      setAppointment((prev) => (prev ? { ...prev, status: "done" } : null));
      router.refresh();
    } catch (e) {
      alert("Failed to connect to the server. Please check your internet connection.");
    } finally {
      setSaving(false);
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
            The appointment may have been rescheduled or the data could not be loaded.
          </p>
          <Link href="/doctor/appointments" className="mt-4">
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
  const priorityLabel = EMERGENCY_LEVEL_LABELS[level] || "Routine";
  const appointmentTitle =
    aiAnalysis?.possibleCondition || appointment.symptom_description?.slice(0, 50) || "Dental Examination";
  const costValue = parseInt((record.treatment_cost || "").replace(/\D/g, ""), 10) || 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <StatusBadge status={appointment.status} />
              <EmergencyBadge level={appointment.emergency_level} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {appointmentTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manajemen rekam medis klinik dan persetujuan jadwal konsultasi pasien.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {appointment.status === "pending" && (
              <>
                <Button
                  onClick={() => updateStatus("approved")}
                  disabled={saving}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl text-xs h-10 px-4 shadow-sm hover:shadow transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Setujui Janji Temu
                </Button>
                <Button
                  variant="outline"
                  onClick={() => updateStatus("rejected")}
                  disabled={saving}
                  className="border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold rounded-xl text-xs h-10 px-4 shadow-2xs cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5 mr-1.5" />
                  Tolak
                </Button>
              </>
            )}

            <Link href="/doctor/appointments">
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
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Patient & Consultation Summary Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Informasi Pasien &amp; Jadwal</h3>
                    <p className="text-xs text-slate-400">Data identitas dan waktu kehadiran pasien</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Nama Pasien</span>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    {appointment.patient?.full_name || "-"}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Tanggal Kunjungan</span>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    {formatDate(appointment.appointment_date)}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Jam Praktik</span>
                  <p className="text-sm font-bold text-blue-700 mt-1 font-mono">
                    {formatTime(appointment.slot_time)} WIB
                  </p>
                </div>
              </div>

              {appointment.symptom_description && (
                <div className="p-4 rounded-2xl bg-slate-50/60 border border-slate-200/60">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Keluhan Mandiri Pasien:
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                    &ldquo;{appointment.symptom_description}&rdquo;
                  </p>
                </div>
              )}
            </div>

            {/* AI Clinical Triage Insight */}
            {aiAnalysis && (
              <div className="bg-gradient-to-br from-blue-50/60 to-indigo-50/40 rounded-3xl p-6 sm:p-7 border border-blue-200/80 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-blue-200/60">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-white text-blue-700 flex items-center justify-center shadow-2xs">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Hasil Analisis Klinis AI Triage</h3>
                      <p className="text-xs text-slate-500">Estimasi kondisi sebelum tindakan dokter</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-blue-800 shadow-2xs border border-blue-200/60">
                    Kategori: {priorityLabel}
                  </span>
                </div>

                <div className="space-y-3">
                  {aiAnalysis.reason && (
                    <div className="p-4 bg-white/95 rounded-2xl border border-blue-100 shadow-2xs">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Indikasi Medis AI:
                      </span>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {aiAnalysis.reason}
                      </p>
                    </div>
                  )}

                  {aiAnalysis.recommendation && (
                    <div className="p-4 bg-white/95 border border-blue-100 rounded-2xl text-xs text-slate-700 shadow-2xs">
                      <strong className="text-blue-900 flex items-center gap-1.5 mb-1">
                        <ShieldCheck className="w-4 h-4 text-blue-600" />
                        Saran Penanganan:
                      </strong>
                      <p className="leading-relaxed">{aiAnalysis.recommendation}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Treatment Form */}
            {appointment.status === "approved" && !appointment.medical_record && (
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-5">
                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Input Rekam Medis Pasien (EMR)</h3>
                    <p className="text-xs text-slate-400">Catat diagnosa, tindakan, dan biaya perawatan klinis</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-700">
                      Catatan Diagnosa Dokter <span className="text-rose-500">*</span>
                    </Label>
                    <Textarea
                      value={record.diagnosis_notes}
                      onChange={(e) => setRecord((p) => ({ ...p, diagnosis_notes: e.target.value }))}
                      placeholder="Contoh: Pulpitis ireversibel gigi 36 dengan karies profunda..."
                      className="rounded-2xl border-slate-200 text-sm p-3.5 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-700">
                      Tindakan Medis yang Diberikan <span className="text-rose-500">*</span>
                    </Label>
                    <Textarea
                      value={record.treatment_given}
                      onChange={(e) => setRecord((p) => ({ ...p, treatment_given: e.target.value }))}
                      placeholder="Contoh: Preparasi kavitas, ekstirpasi pulpa, aplikasi tumpatan sementara..."
                      className="rounded-2xl border-slate-200 text-sm p-3.5 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-700">
                        Resep Obat (Opsional)
                      </Label>
                      <Input
                        value={record.medications_prescribed}
                        onChange={(e) =>
                          setRecord((p) => ({ ...p, medications_prescribed: e.target.value }))
                        }
                        placeholder="Contoh: Amoxicillin 500mg, Asam Mefenamat..."
                        className="rounded-xl border-slate-200 text-sm h-11 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-700">
                        Total Biaya Tindakan (Rp)
                      </Label>
                      <Input
                        type="text"
                        value={record.treatment_cost}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "");
                          if (!digits) {
                            setRecord((p) => ({ ...p, treatment_cost: "" }));
                            return;
                          }
                          const num = parseInt(digits, 10);
                          setRecord((p) => ({ ...p, treatment_cost: formatNumber(num) }));
                        }}
                        placeholder={
                          aiAnalysis?.estimatedCost ? formatNumber(aiAnalysis.estimatedCost) : "0"
                        }
                        className="rounded-xl border-slate-200 text-sm h-11 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 font-mono"
                      />
                      {costValue > 0 && aiAnalysis?.estimatedCostLabel && (
                        <CostWarning cost={costValue} aiLabel={aiAnalysis.estimatedCostLabel} />
                      )}
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      onClick={saveRecord}
                      disabled={saving || !record.diagnosis_notes || !record.treatment_given}
                      className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl text-xs sm:text-sm h-11 px-7 shadow-sm hover:shadow transition-all cursor-pointer disabled:opacity-50"
                    >
                      {saving ? "Menyimpan Rekam Medis..." : "Selesaikan Pemeriksaan & Simpan EMR ✓"}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Existing Medical Record */}
            {appointment.medical_record && (
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-emerald-200/80 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Rekam Medis Terverifikasi
                      </h3>
                      <p className="text-xs text-slate-400">Pemeriksaan telah selesai diselenggarakan</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    Tindakan Selesai ✓
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                      Diagnosa Dokter:
                    </span>
                    <p className="text-sm text-slate-800 mt-1 font-medium bg-slate-50/80 p-4 rounded-2xl border border-slate-200/60 leading-relaxed">
                      {appointment.medical_record.diagnosis_notes}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                      Tindakan Medis:
                    </span>
                    <p className="text-sm text-slate-800 mt-1 font-medium bg-slate-50/80 p-4 rounded-2xl border border-slate-200/60 leading-relaxed">
                      {appointment.medical_record.treatment_given}
                    </p>
                  </div>

                  {appointment.medical_record.medications_prescribed && (
                    <div>
                      <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                        Resep Obat:
                      </span>
                      <p className="text-sm text-slate-800 mt-1 font-medium bg-blue-50/40 p-4 rounded-2xl border border-blue-100 leading-relaxed">
                        {appointment.medical_record.medications_prescribed}
                      </p>
                    </div>
                  )}

                  {appointment.medical_record.treatment_cost != null && (
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">Total Biaya Tindakan:</span>
                      <span className="text-xl font-extrabold text-slate-900 font-mono">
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
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Status Pasien &amp; Janji
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span className="text-slate-500">Status Janji:</span>
                  <StatusBadge status={appointment.status} />
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span className="text-slate-500">Tingkat Urgensi:</span>
                  <EmergencyBadge level={appointment.emergency_level} />
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-500">Email:</span>
                  <span className="text-slate-800 font-medium truncate max-w-[150px] font-mono">
                    {appointment.patient?.email || "-"}
                  </span>
                </div>
              </div>

              {appointment.status === "pending" && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2">
                  <Button
                    onClick={() => updateStatus("approved")}
                    disabled={saving}
                    size="sm"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold h-10 shadow-2xs cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                    Setujui Janji Temu
                  </Button>
                  <Button
                    onClick={() => updateStatus("rejected")}
                    disabled={saving}
                    size="sm"
                    variant="outline"
                    className="w-full border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-semibold h-10 shadow-2xs cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5 mr-1.5" />
                    Tolak Permintaan
                  </Button>
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Perkiraan Biaya AI</h4>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Rentang AI Triage
                </span>
                <p className="text-base sm:text-lg font-bold text-slate-900 mt-1 font-mono">
                  {aiAnalysis?.estimatedCostLabel || "Rp 150.000 – Rp 350.000"}
                </p>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Dokter berwenang menyesuaikan biaya riil tindakan berdasarkan kompleksitas kasus klinis pasien.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
