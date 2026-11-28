"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { StatusBadge, EmergencyBadge } from "@/components/shared/StatusBadge";
import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { formatDate, formatTime, formatCurrency, formatNumber } from "@/lib/utils/formatters";
import type { Appointment, MedicalRecord, AIAnalysisResult } from "@/types";
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
  FileText,
  Receipt,
  Bot,
  ShieldCheck,
} from "lucide-react";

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
      <div className="p-3 bg-[#FEF7E6] border border-[#F2D18A] rounded-xl mt-2 text-[#854D0E] text-xs">
        <p className="font-bold">Biaya Melebihi Estimasi Atas AI</p>
        <p className="mt-0.5 leading-relaxed text-[#6E400C]">
          Nominal <strong>{formatCurrency(cost)}</strong> melebihi patokan AI (
          <strong>{aiLabel}</strong>) sebesar <strong>{excess}</strong>. Pastikan catatan tindakan mendukung nominal ini.
        </p>
      </div>
    );
  }
  if (cost < range.min) {
    const diff = formatCurrency(range.min - cost);
    return (
      <div className="p-3 bg-[#EDF4FB] border border-[#BAD6EB] rounded-xl mt-2 text-[#091F5B] text-xs">
        <p className="font-bold">Biaya di Bawah Estimasi Bawah AI</p>
        <p className="mt-0.5 leading-relaxed text-[#3B63A8]">
          Nominal <strong>{formatCurrency(cost)}</strong> berada {diff} di bawah estimasi AI (
          <strong>{aiLabel}</strong>).
        </p>
      </div>
    );
  }
  return (
    <div className="p-2.5 bg-[#EDF4FB] border border-[#BAD6EB] rounded-xl mt-2 text-xs">
      <p className="font-bold text-[#091F5B]">✓ Sesuai rentang estimasi klinis AI ({aiLabel})</p>
    </div>
  );
}

export default function DoctorAppointmentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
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
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] }),
          queryClient.invalidateQueries({ queryKey: ["doctor-dashboard"] }),
          queryClient.invalidateQueries({ queryKey: ["doctor-schedule"] }),
        ]);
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
          treatment_cost: record.treatment_cost
            ? parseInt(record.treatment_cost.replace(/\D/g, ""), 10)
            : 0,
        }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        alert(`Gagal menyimpan: ${errorData.error || "Terjadi kesalahan"}`);
        setSaving(false);
        return;
      }
      setAppointment((prev) => (prev ? { ...prev, status: "done" } : null));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] }),
        queryClient.invalidateQueries({ queryKey: ["doctor-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["doctor-schedule"] }),
        queryClient.invalidateQueries({ queryKey: ["owner-stats"] }),
        queryClient.invalidateQueries({ queryKey: ["owner-reports"] }),
      ]);
      router.refresh();
    } catch {
      alert("Gagal terhubung ke server klinik.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div className="h-8 bg-[#E2E8F0] rounded w-72 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 h-72 bg-white rounded-3xl border border-[#BAD6EB]" />
          <div className="h-72 bg-white rounded-3xl border border-[#BAD6EB]" />
        </div>
      </main>
    );
  }

  if (!appointment) {
    return (
      <main className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <h2 className="text-lg font-bold text-[#091F5B]">Janji Temu Tidak Ditemukan</h2>
        <p className="text-xs text-[#475569] mt-1 max-w-sm">
          Data konsultasi mungkin telah dihapus atau Anda tidak memiliki akses.
        </p>
        <Link href="/doctor/appointments" className="mt-4">
          <Button size="sm" variant="outline">
            Kembali ke Antrean
          </Button>
        </Link>
      </main>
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

  const appointmentTitle =
    aiAnalysis?.possibleCondition ||
    appointment.symptom_description?.slice(0, 60) ||
    "Pemeriksaan & Input Rekam Medis";
  const costValue = parseInt((record.treatment_cost || "").replace(/\D/g, ""), 10) || 0;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#CBE0F1]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <StatusBadge status={appointment.status} />
              <EmergencyBadge level={appointment.emergency_level} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
              {appointmentTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Manajemen rekam medis klinik dan persetujuan jadwal konsultasi pasien.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {appointment.status === "pending" && (
              <>
                <Button
                  onClick={() => updateStatus("approved")}
                  disabled={saving}
                  className="bg-[#091F5B] hover:bg-[#112B70] text-white font-bold rounded-full text-xs h-10 px-4"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Setujui Janji Temu</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => updateStatus("rejected")}
                  disabled={saving}
                  className="border-[#E9B3B8] bg-[#FBF0F1] text-[#9E333E] hover:bg-[#F5E0E2] font-bold rounded-full text-xs h-10 px-4"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Tolak</span>
                </Button>
              </>
            )}

            <Link href="/doctor/appointments">
              <Button variant="outline" size="sm" className="rounded-full h-10 px-4">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Antrean</span>
              </Button>
            </Link>
          </div>
        </div>

        {appointment.emergency_level === "critical" && <EmergencyBanner />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Context Cards */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-3xl p-6 border border-[#BAD6EB] shadow-2xs space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B63A8] block">
                IDENTITAS PASIEN
              </span>
              <h2 className="text-xl font-extrabold text-[#091F5B]">
                {appointment.patient?.full_name || "Pasien"}
              </h2>
              <p className="text-xs text-[#475569] leading-relaxed">
                {appointment.patient?.gender === "female"
                  ? "Perempuan"
                  : appointment.patient?.gender === "male"
                  ? "Laki-laki"
                  : "-"}{" "}
                · WA {appointment.patient?.phone || "-"}
              </p>
              <div className="pt-2 border-t border-[#CBE0F1] text-xs space-y-1 text-[#091F5B]">
                <p>
                  <span className="text-[#475569]">Jadwal: </span>
                  <strong>{formatDate(appointment.appointment_date)}</strong>
                </p>
                <p className="tabular-nums">
                  <span className="text-[#475569]">Jam Praktik: </span>
                  <strong>{formatTime(appointment.slot_time)} WIB</strong>
                </p>
              </div>
              {appointment.patient_id && (
                <Link
                  href={`/doctor/patients/${appointment.patient_id}`}
                  className="inline-block text-xs font-bold text-[#3B63A8] hover:text-[#091F5B] pt-1"
                >
                  Lihat profil lengkap pasien →
                </Link>
              )}
            </div>

            {aiAnalysis && (
              <div className="bg-[#FEF7E6] rounded-3xl p-6 border border-[#F2D18A] space-y-3">
                <div className="flex items-center gap-2 text-[#854D0E]">
                  <Bot className="w-4 h-4" />
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    TRIASE AI · PATOKAN BIAYA
                  </span>
                </div>
                {appointment.symptom_description && (
                  <p className="text-xs text-[#091F5B] italic leading-relaxed">
                    &ldquo;{appointment.symptom_description}&rdquo;
                  </p>
                )}
                <div className="bg-white rounded-2xl p-3.5 border border-[#BAD6EB]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#475569] block">
                    PATOKAN ESTIMASI BIAYA AI
                  </span>
                  <p className="text-lg font-extrabold text-[#091F5B] tabular-nums mt-0.5">
                    {aiAnalysis.estimatedCostLabel || "Rp 150.000 – Rp 350.000"}
                  </p>
                </div>
                {aiAnalysis.recommendation && (
                  <p className="text-xs text-[#6E400C] leading-relaxed">
                    <ShieldCheck className="w-3.5 h-3.5 inline mr-1" />
                    {aiAnalysis.recommendation}
                  </p>
                )}
              </div>
            )}

            {/* Solid Midnight Navy Validation Info Card */}
            <div className="bg-[#091F5B] border border-[#3B63A8] rounded-3xl p-6 text-white space-y-2.5 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                ATURAN VALIDASI KLINIS (ATURAN-DESAIN)
              </span>
              <p className="text-xs text-white/95 leading-relaxed">
                • Diagnosa dan tindakan klinis wajib terisi minimal 5 karakter sebelum disimpan.
              </p>
              <p className="text-xs text-[#BAD6EB] leading-relaxed">
                • Biaya melebihi batas atas AI memicu peringatan amber untuk mencegah kesalahan input nominal.
              </p>
            </div>
          </div>

          {/* Right EMR Form Column */}
          <div className="lg:col-span-8 space-y-6">
            {appointment.status === "approved" && !appointment.medical_record && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#BAD6EB] shadow-2xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#CBE0F1]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#091F5B]">
                        Formulir Rekam Medis Elektronik (EMR)
                      </h2>
                      <p className="text-xs text-[#475569]">
                        Catat diagnosa, tindakan medis, resep obat, dan biaya final
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>
                      Diagnosa Klinis <span className="text-[#9E333E]">*</span>
                    </Label>
                    <Textarea
                      value={record.diagnosis_notes}
                      onChange={(e) => setRecord((p) => ({ ...p, diagnosis_notes: e.target.value }))}
                      placeholder="Contoh: Pulpitis ireversibel pada gigi molar bawah kanan (#46) dengan karies oklusal dalam."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>
                      Tindakan Medis yang Dilakukan <span className="text-[#9E333E]">*</span>
                    </Label>
                    <Textarea
                      value={record.treatment_given}
                      onChange={(e) => setRecord((p) => ({ ...p, treatment_given: e.target.value }))}
                      placeholder="Contoh: Preparasi kavitas, pembukaan akses saluran akar, ekstripasi pulpa, irigasi NaOCl, dan tambalan sementara."
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Resep Obat &amp; Instruksi Pasien</Label>
                      <Input
                        value={record.medications_prescribed}
                        onChange={(e) =>
                          setRecord((p) => ({ ...p, medications_prescribed: e.target.value }))
                        }
                        placeholder="Amoxicillin 500mg (3x1), Asam Mefenamat 500mg..."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Total Biaya Final (Rp) *</Label>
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
                        className="tabular-nums font-bold"
                      />
                    </div>
                  </div>

                  {costValue > 0 && aiAnalysis?.estimatedCostLabel && (
                    <CostWarning cost={costValue} aiLabel={aiAnalysis.estimatedCostLabel} />
                  )}

                  {costValue > 0 && (
                    <div className="p-4 rounded-2xl bg-[#091F5B] text-white flex items-center justify-between border border-[#3B63A8]">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#BAD6EB]">
                        TOTAL BIAYA FINAL TERINPUT
                      </span>
                      <span className="text-xl sm:text-2xl font-extrabold tabular-nums">
                        {formatCurrency(costValue)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-end pt-3 border-t border-[#CBE0F1]">
                    <Button
                      onClick={saveRecord}
                      disabled={saving || !record.diagnosis_notes || !record.treatment_given}
                      className="bg-[#091F5B] hover:bg-[#112B70] text-white rounded-full px-7 h-11 font-bold"
                    >
                      {saving ? "Menyimpan Rekam Medis..." : "Selesaikan & Simpan Rekam Medis ✓"}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {appointment.medical_record && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#BAD6EB] shadow-2xs space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#CBE0F1]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-[#091F5B]">
                        Rekam Medis Terverifikasi
                      </h2>
                      <p className="text-xs text-[#475569]">Pemeriksaan telah selesai disimpan</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#091F5B] bg-[#BAD6EB] px-3 py-1 rounded-full">
                    ✓ Tindakan Selesai
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold tracking-wider text-[#475569] uppercase">
                      Diagnosa Klinis:
                    </span>
                    <p className="text-sm text-[#091F5B] mt-1 font-semibold bg-[#F6F6F6] p-4 rounded-2xl border border-[#CBE0F1] leading-relaxed">
                      {appointment.medical_record.diagnosis_notes}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-bold tracking-wider text-[#475569] uppercase">
                      Tindakan Medis:
                    </span>
                    <p className="text-sm text-[#091F5B] mt-1 font-medium bg-[#F6F6F6] p-4 rounded-2xl border border-[#CBE0F1] leading-relaxed">
                      {appointment.medical_record.treatment_given}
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
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#091F5B] text-white flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#BAD6EB]">
                        TOTAL BIAYA TINDAKAN FINAL
                      </span>
                      <span className="text-xl sm:text-2xl font-extrabold tabular-nums">
                        {formatCurrency(appointment.medical_record.treatment_cost)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {appointment.status === "pending" && !appointment.medical_record && (
              <div className="bg-white rounded-3xl p-8 border border-[#BAD6EB] text-center space-y-3">
                <Receipt className="w-8 h-8 text-[#3B63A8] mx-auto" />
                <h3 className="text-base font-bold text-[#091F5B]">
                  Setujui Janji Temu Terlebih Dahulu
                </h3>
                <p className="text-xs text-[#475569] max-w-md mx-auto">
                  Formulir pengisian rekam medis elektronik (EMR) akan aktif setelah Anda menyetujui jadwal kunjungan pasien ini.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
  );
}
