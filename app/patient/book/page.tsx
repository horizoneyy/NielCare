"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatTime } from "@/lib/utils/formatters";
import {
  generateTimeSlots,
  filterPastSlots,
  filterBookedSlots,
  isDateInPast,
  getDayOfWeek,
} from "@/lib/utils/timeSlots";
import type { Doctor, DoctorSchedule, BookingState, AIAnalysisResult, Appointment } from "@/types";
import {
  Sparkles,
  Calendar,
  Clock,
  Stethoscope,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Bot,
  ArrowLeft,
} from "lucide-react";

const SPECIALIZATIONS = [
  { id: "General Dentist", label: "Dokter Gigi Umum", title: "" },
  { id: "Orthodontist", label: "Ortodontis", title: "Sp.Ort" },
  { id: "Periodontist", label: "Periodontis", title: "Sp.Perio" },
  { id: "Endodontist", label: "Endodontis", title: "Sp.KG" },
  { id: "Prosthodontist", label: "Prostodontis", title: "Sp.Pros" },
  { id: "Oral Surgeon", label: "Bedah Mulut", title: "Sp.BM" },
  { id: "Pediatric Dentist", label: "Dokter Gigi Anak", title: "Sp.KGA" },
];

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
    label: "Urgensi Sedang (Rekomendasi 1–2 Hari)",
  },
  routine: {
    bg: "bg-[#EDF4FB]",
    border: "border-[#BAD6EB]",
    badgeBg: "bg-white border border-[#BAD6EB]",
    badgeText: "text-[#3B63A8]",
    label: "Rutin / Terjadwal",
  },
};

export default function BookAppointmentPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const supabase = createClient();

  const [step, setStep] = useState(1);
  const [booking, setBooking] = useState<BookingState>({
    step: 1,
    emergencyLevel: "routine",
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [symptomError, setSymptomError] = useState("");
  const [selectedSpecOverride, setSelectedSpecOverride] = useState<string | null>(null);
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");

  const { data: doctors = [], isLoading: loadingDoctors } = useQuery<Doctor[]>({
    queryKey: ["active-doctors"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const res = await fetch("/api/doctors");
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : data?.doctors || [];
    },
  });

  const filteredDoctors = useMemo(() => {
    if (!selectedSpecOverride) return doctors;
    const matched = doctors.filter((d) => d.specialization === selectedSpecOverride);
    return matched.length > 0 ? matched : doctors;
  }, [doctors, selectedSpecOverride]);

  const setFilteredDoctors = (list: Doctor[]) => {
    if (list.length === doctors.length) {
      setSelectedSpecOverride(null);
    } else if (list[0]?.specialization) {
      setSelectedSpecOverride(list[0].specialization);
    }
  };

  const handleAnalyzeSymptoms = async () => {
    if (!booking.symptoms || booking.symptoms.trim().length < 10) {
      setSymptomError("Ceritakan keluhan Anda minimal 10 karakter agar Triase AI bekerja akurat.");
      return;
    }
    setSymptomError("");
    setAnalyzing(true);

    try {
      const res = await fetch("/api/ai/analyze-symptoms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms: booking.symptoms }),
      });

      if (!res.ok) {
        throw new Error("Gagal menganalisis keluhan.");
      }

      const result: AIAnalysisResult = await res.json();
      setBooking((prev) => ({
        ...prev,
        aiAnalysis: result,
        emergencyLevel: result.emergencyLevel,
      }));

      if (result.recommendedSpecialization && result.recommendedSpecialization !== "General Dentist") {
        const matched = doctors.filter((d) => d.specialization === result.recommendedSpecialization);
        setFilteredDoctors(matched.length > 0 ? matched : doctors);
      } else {
        setFilteredDoctors(doctors);
      }

      setStep(2);
    } catch (err) {
      console.error(err);
      setSymptomError("Layanan AI sedang sibuk. Anda tetap dapat melanjutkan pemilihan dokter.");
      setStep(2);
    } finally {
      setAnalyzing(false);
    }
  };

  const selectedDoctorId = booking.doctor?.id;

  useEffect(() => {
    if (!selectedDoctorId) return;
    async function loadSchedules() {
      setLoadingSchedules(true);
      try {
        const res = await fetch(`/api/doctors/${selectedDoctorId}/schedules`);
        if (res.ok) {
          const data = await res.json();
          setSchedules(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingSchedules(false);
      }
    }
    loadSchedules();
  }, [selectedDoctorId]);

  useEffect(() => {
    if (!selectedDoctorId || !booking.date) return;
    async function loadBooked() {
      try {
        const res = await fetch(
          `/api/appointments?doctor_id=${selectedDoctorId}&appointment_date=${booking.date}`
        );
        if (res.ok) {
          const data: Appointment[] = await res.json();
          const slots = data
            .filter((a) => ["pending", "approved"].includes(a.status))
            .map((a) => a.slot_time);
          setBookedSlots(slots);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadBooked();
  }, [selectedDoctorId, booking.date]);

  const availableSlots = useMemo(() => {
    if (!booking.date || schedules.length === 0) {
      return [];
    }

    const selectedDate = new Date(booking.date);
    const dayOfWeek = getDayOfWeek(selectedDate);
    const daySchedule = schedules.find((s) => s.day_of_week === dayOfWeek && s.is_available);

    if (!daySchedule) {
      return [];
    }

    const slots = generateTimeSlots(
      daySchedule.start_time,
      daySchedule.end_time,
      daySchedule.slot_duration_minutes || 30
    );

    const futureSlots = filterPastSlots(slots, booking.date);
    return filterBookedSlots(futureSlots, bookedSlots);
  }, [booking.date, schedules, bookedSlots]);

  const handleSubmit = async () => {
    if (!booking.doctor || !booking.date || !booking.time) {
      setBookingError("Mohon lengkapi dokter, tanggal, dan jam kunjungan.");
      return;
    }

    setSubmitting(true);
    setBookingError("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const payload = {
        patient_id: user.id,
        doctor_id: booking.doctor.id,
        appointment_date: booking.date,
        slot_time: booking.time,
        symptom_description: booking.symptoms,
        emergency_level: booking.emergencyLevel || "routine",
        ai_analysis_result: booking.aiAnalysis || null,
        status: "pending",
      };

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        setBookingError(errorData.error || "Gagal membuat janji temu.");
        setSubmitting(false);
        return;
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["patient-appointments"] }),
        queryClient.invalidateQueries({ queryKey: ["patient-dashboard"] }),
      ]);
      router.push("/patient/appointments");
    } catch (err) {
      console.error(err);
      setBookingError("Gagal terhubung ke server klinik.");
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];
  const level = booking.emergencyLevel || "routine";
  const priorityCfg = PRIORITY_CONFIG[level];
  const DAYS_OF_WEEK = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#CBE0F1]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
            Pesan Janji Konsultasi Gigi
          </h1>
        </div>

          <Link
            href="/patient/appointments"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#3B63A8] hover:text-[#091F5B] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Janji</span>
          </Link>
        </div>

        {/* 3-Step Horizontal Stepper Bar */}
        <div className="bg-white rounded-2xl p-3 sm:px-6 sm:py-4 border border-[#BAD6EB] shadow-2xs">
          <div className="grid grid-cols-3 gap-3 text-center sm:text-left">
            {[
              { s: 1, label: "1. Analisis Keluhan AI" },
              { s: 2, label: "2. Pilih Dokter & Jadwal" },
              { s: 3, label: "3. Tinjau & Konfirmasi" },
            ].map((item) => {
              const active = step === item.s;
              const done = step > item.s;
              return (
                <div
                  key={item.s}
                  className={`flex items-center justify-center sm:justify-start gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    active
                      ? "bg-[#EDF4FB] text-[#091F5B] border border-[#BAD6EB]"
                      : done
                      ? "text-[#3B63A8]"
                      : "text-[#475569]"
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      active ? "bg-[#091F5B]" : done ? "bg-[#3B63A8]" : "bg-[#BAD6EB]"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* STEP 1: Input Keluhan + Protokol 3 Tingkat + Panduan Tarif */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Main Complaint Form */}
              <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-[#BAD6EB] shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-extrabold text-[#091F5B]">
                    Ceritakan Keluhan Gigi Anda *
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] mt-1">
                    Pilih keluhan cepat di bawah atau tulis gejala secara lengkap untuk analisis triase AI (minimal 10 karakter).
                  </p>
                </div>

                {/* Quick Chips */}
                <div className="flex flex-wrap gap-2">
                  {[
                    "Nyeri geraham berdenyut",
                    "Gusi bengkak berdarah",
                    "Karang gigi rutin",
                    "Konsultasi behel ortodonti",
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        setBooking((p) => ({
                          ...p,
                          symptoms: p.symptoms ? `${p.symptoms}, ${chip}` : chip,
                        }))
                      }
                      className="text-xs bg-white hover:bg-[#EDF4FB] border border-[#BAD6EB] hover:border-[#3B63A8] text-[#091F5B] px-3.5 py-2 rounded-xl transition-all cursor-pointer font-semibold"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <Textarea
                    className={`min-h-[150px] text-sm p-4 rounded-2xl ${
                      symptomError ? "border-[#E9B3B8] bg-[#FBF0F1]" : ""
                    }`}
                    placeholder="Contoh: Geraham kanan bawah saya berdenyut tajam sejak 2 hari lalu, terutama saat minum air dingin. Gusi di sekitar gigi agak sensitif saat mengunyah."
                    value={booking.symptoms || ""}
                    onChange={(e) => {
                      setBooking((prev) => ({ ...prev, symptoms: e.target.value }));
                      if (symptomError) setSymptomError("");
                    }}
                    rows={5}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        (booking.symptoms || "").length >= 10 ? "text-[#3B63A8]" : "text-[#475569]"
                      }`}
                    >
                      {(booking.symptoms || "").length} / 1000 karakter ·{" "}
                      {(booking.symptoms || "").length >= 10
                        ? "Siap dianalisis AI"
                        : "Minimal 10 karakter"}
                    </span>

                    <Button
                      onClick={handleAnalyzeSymptoms}
                      disabled={!booking.symptoms?.trim() || analyzing}
                      className="bg-[#091F5B] hover:bg-[#112B70] text-white rounded-xl h-11 px-6 text-xs sm:text-sm font-bold"
                    >
                      {analyzing ? (
                        <>
                          <Sparkles className="w-4 h-4 animate-spin" />
                          Menganalisis Gejala...
                        </>
                      ) : (
                        <>Analisis Gejala &amp; Lanjut →</>
                      )}
                    </Button>
                  </div>
                </div>

                {symptomError && (
                  <div className="p-4 bg-[#FBF0F1] border border-[#E9B3B8] rounded-2xl text-xs text-[#9E333E] flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Perhatian</p>
                      <p className="mt-0.5">{symptomError}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Protokol 3 Tingkat Triase AI */}
              <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#BAD6EB] shadow-2xs space-y-4">
                <h3 className="text-base font-extrabold text-[#091F5B]">
                  Protokol 3 Tingkat Triase AI
                </h3>

                <div className="p-4 rounded-2xl bg-[#FBF0F1] border border-[#E9B3B8] space-y-1">
                  <p className="text-xs font-bold text-[#9E333E]">! Prioritas Darurat (Hari yang Sama)</p>
                  <p className="text-xs text-[#7F2932] leading-relaxed">
                    Nyeri akut hebat, pipi bengkak, abses, demam, atau perdarahan aktif.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FEF7E6] border border-[#F2D18A] space-y-1">
                  <p className="text-xs font-bold text-[#854D0E]">◐ Sedang (Rekomendasi 1–2 Hari)</p>
                  <p className="text-xs text-[#6E400C] leading-relaxed">
                    Nyeri berdenyut, ngilu dingin tajam, gusi berdarah saat sikat gigi.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#EDF4FB] border border-[#BAD6EB] space-y-1">
                  <p className="text-xs font-bold text-[#091F5B]">✓ Rutin (Pemeriksaan Terjadwal)</p>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    Scaling karang gigi berkala, kontrol behel, &amp; konsultasi estetis.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom 3 Specialty Tariff Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-[#CBE0F1] rounded-2xl p-5 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B63A8]">
                  KONSERVASI &amp; SARAF GIGI (SP.KG)
                </span>
                <p className="text-base font-extrabold text-[#091F5B] tabular-nums">
                  Rp 250.000 – Rp 650.000
                </p>
                <p className="text-xs text-[#475569]">
                  Ngilu berdenyut, karies dalam, perawatan saluran akar.
                </p>
              </div>

              <div className="bg-[#BAD6EB]/85 border border-[#6F96D1] rounded-2xl p-5 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#091F5B]">
                  ORTODONSIA &amp; PERAPI GIGI (SP.ORT)
                </span>
                <p className="text-base font-extrabold text-[#091F5B] tabular-nums">
                  Rp 150.000 – Rp 350.000
                </p>
                <p className="text-xs text-[#091F5B]/90">
                  Evaluasi behel konvensional, aligner, &amp; susunan rahang.
                </p>
              </div>

              <div className="bg-white border border-[#CBE0F1] rounded-2xl p-5 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B63A8]">
                  BEDAH MULUT &amp; BUNGSU (SP.BM)
                </span>
                <p className="text-base font-extrabold text-[#091F5B] tabular-nums">
                  Rp 450.000 – Rp 950.000
                </p>
                <p className="text-xs text-[#475569]">
                  Gigi bungsu impaksi, pencabutan bedah, abses gusi akut.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Hasil Triase AI & Pemilihan Dokter + Slot */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            {booking.aiAnalysis && (
              <div className={`rounded-3xl p-6 sm:p-7 border shadow-2xs ${priorityCfg.bg} ${priorityCfg.border}`}>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2 ${priorityCfg.badgeBg} ${priorityCfg.badgeText}`}
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>HASIL TRIASE AI · {priorityCfg.label}</span>
                    </span>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#091F5B] mt-1">
                      {booking.aiAnalysis.possibleCondition}
                    </h2>
                  </div>

                  <div className="sm:text-right shrink-0 bg-white px-4 py-3 rounded-2xl border border-[#BAD6EB]">
                    <p className="text-[11px] text-[#475569] uppercase tracking-wider font-bold">
                      ESTIMASI BIAYA TINDAKAN
                    </p>
                    <p className="font-extrabold text-base sm:text-lg text-[#091F5B] tabular-nums mt-0.5">
                      {booking.aiAnalysis.estimatedCostLabel}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#091F5B]/90 leading-relaxed mb-4">
                  {booking.aiAnalysis.reason}
                </p>

                <div className="p-4 bg-white rounded-2xl border border-[#CBE0F1] text-xs">
                  <span className="text-[#3B63A8] font-bold flex items-center gap-1.5 mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    Saran &amp; Rekomendasi Medis:
                  </span>
                  <p className="text-[#091F5B] leading-relaxed">{booking.aiAnalysis.recommendation}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#091F5B]">Pilih Dokter Praktik</h3>
                <p className="text-xs text-[#475569]">Pilih dokter spesialis sesuai rekomendasi AI atau preferensi Anda</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EDF4FB] text-[#091F5B] border border-[#BAD6EB]">
                {loadingDoctors ? "Memuat..." : `${filteredDoctors.length} dokter tersedia`}
              </span>
            </div>

            <div className="space-y-4">
              {filteredDoctors.map((doctor) => {
                const specData = SPECIALIZATIONS.find((s) => s.id === doctor.specialization);
                const title = specData?.title ? `, ${specData.title}` : "";
                const isSelected = booking.doctor?.id === doctor.id;
                const availableDays = [
                  ...new Set(schedules.map((s) => DAYS_OF_WEEK[s.day_of_week])),
                ].join(", ");

                return (
                  <div
                    key={doctor.id}
                    className={`bg-white rounded-3xl border transition-all duration-200 overflow-hidden shadow-2xs ${
                      isSelected
                        ? "border-[#091F5B] ring-2 ring-[#3B63A8]/20 shadow-sm"
                        : "border-[#BAD6EB] hover:border-[#3B63A8]"
                    }`}
                  >
                    <div
                      className={`p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                        isSelected ? "bg-[#EDF4FB]/55" : ""
                      }`}
                      onClick={() =>
                        setBooking((prev) => ({
                          ...prev,
                          doctor,
                          date: undefined,
                          time: undefined,
                        }))
                      }
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] border border-[#BAD6EB] flex items-center justify-center">
                          <Stethoscope className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-[#091F5B] text-base">
                            {doctor.user?.full_name?.startsWith("dr") ? "" : "drg. "}
                            {doctor.user?.full_name}
                            {title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="inline-block text-xs font-bold text-[#3B63A8] bg-[#EDF4FB] px-2.5 py-0.5 rounded-full border border-[#BAD6EB]">
                              {specData?.label || doctor.specialization}
                            </span>
                            <span className="text-xs text-[#475569]">
                              • {doctor.years_experience} Tahun Pengalaman
                            </span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`text-xs font-bold px-3.5 py-1.5 rounded-full transition-all shrink-0 ${
                          isSelected
                            ? "bg-[#3B63A8] text-white"
                            : "bg-[#F6F6F6] text-[#091F5B] border border-[#CBE0F1]"
                        }`}
                      >
                        {isSelected ? "✓ Dokter Dipilih" : "Pilih Dokter"}
                      </span>
                    </div>

                    {isSelected && (
                      <div className="p-5 sm:p-6 border-t border-[#CBE0F1] bg-white space-y-5">
                        <div className="p-4 bg-[#F6F6F6] rounded-2xl border border-[#CBE0F1] text-xs">
                          <span className="font-bold text-[#475569] uppercase tracking-wider block mb-1">
                            Jadwal Praktik Dokter:
                          </span>
                          {loadingSchedules ? (
                            <span className="text-[#475569]">Memuat jadwal dokter...</span>
                          ) : schedules.length > 0 ? (
                            <span className="font-bold text-[#091F5B]">{availableDays}</span>
                          ) : (
                            <span className="text-[#9E333E] font-semibold">
                              Belum ada jadwal praktik aktif untuk dokter ini.
                            </span>
                          )}
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-[#091F5B] flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#3B63A8]" />
                            Pilih Tanggal Kunjungan:
                          </label>
                          <Input
                            type="date"
                            min={today}
                            value={booking.date || ""}
                            onChange={(e) => {
                              if (!isDateInPast(new Date(e.target.value))) {
                                setBooking((prev) => ({
                                  ...prev,
                                  date: e.target.value,
                                  time: undefined,
                                }));
                              }
                            }}
                            className="max-w-sm"
                          />
                        </div>

                        {booking.date && (
                          <div className="space-y-2.5">
                            <label className="text-xs font-bold text-[#091F5B] flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#3B63A8]" />
                              Pilih Slot Jam Praktik (30 Menit):
                            </label>

                            {availableSlots.length === 0 ? (
                              <p className="p-4 bg-[#FBF0F1] text-[#9E333E] text-xs rounded-xl font-medium border border-[#E9B3B8] text-center">
                                Tidak ada slot kosong pada tanggal ini. Silakan pilih tanggal lain.
                              </p>
                            ) : (
                              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                                {availableSlots.map((slot) => {
                                  const isTimeSelected = booking.time === slot;
                                  return (
                                    <button
                                      key={slot}
                                      type="button"
                                      onClick={() => setBooking((prev) => ({ ...prev, time: slot }))}
                                      className={`py-2.5 px-3 rounded-xl text-xs font-bold tabular-nums transition-all cursor-pointer ${
                                        isTimeSelected
                                          ? "bg-[#091F5B] text-white shadow-xs ring-2 ring-[#3B63A8]"
                                          : "bg-[#EDF4FB] hover:bg-[#BAD6EB]/70 text-[#091F5B] border border-[#BAD6EB]"
                                      }`}
                                    >
                                      {formatTime(slot)}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex justify-end pt-3 border-t border-[#CBE0F1]">
                          <Button
                            onClick={() => setStep(3)}
                            disabled={!booking.date || !booking.time}
                            className="bg-[#091F5B] hover:bg-[#112B70] text-white"
                          >
                            Lanjutkan ke Konfirmasi →
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <Button variant="outline" size="sm" onClick={() => setStep(1)}>
              ← Ubah Deskripsi Keluhan
            </Button>
          </div>
        )}

        {/* STEP 3: Kartu Konfirmasi Midnight Navy */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-[#091F5B] border border-[#3B63A8] rounded-3xl p-6 sm:p-8 text-white shadow-sm space-y-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block mb-1.5">
                  LANGKAH 3 DARI 3 · RINGKASAN KONFIRMASI JANJI TEMU
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  {booking.doctor?.user?.full_name?.startsWith("dr") ? "" : "drg. "}
                  {booking.doctor?.user?.full_name} ·{" "}
                  {booking.date ? formatDate(booking.date) : "-"}{" "}
                  ({booking.time ? formatTime(booking.time) : "-"})
                </h2>
                {booking.symptoms && (
                  <p className="text-xs sm:text-sm text-[#BAD6EB] mt-2 leading-relaxed">
                    Keluhan Tercatat: &ldquo;{booking.symptoms}&rdquo;{" "}
                    {booking.aiAnalysis?.estimatedCostLabel
                      ? `· Estimasi Biaya AI: ${booking.aiAnalysis.estimatedCostLabel}`
                      : ""}
                  </p>
                )}
              </div>

              {bookingError && (
                <div className="p-4 rounded-2xl bg-[#FBF0F1] border border-[#E9B3B8] text-xs font-semibold text-[#9E333E] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{bookingError}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#3B63A8]/60">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto px-5 h-11 rounded-full border border-[#6F96D1] text-[#BAD6EB] hover:text-white hover:bg-[#112B70] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  ← Ubah Dokter / Jam
                </button>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="w-full sm:w-auto px-7 h-11 rounded-full bg-white hover:bg-[#EDF4FB] text-[#091F5B] text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#3B63A8]" />
                  <span>{submitting ? "Memproses Reservasi..." : "Konfirmasi & Buat Janji ✓"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
  );
}
