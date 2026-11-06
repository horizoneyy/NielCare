"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils/formatters";
import { generateTimeSlots, filterPastSlots, filterBookedSlots, isDateInPast, getDayOfWeek } from "@/lib/utils/timeSlots";
import { EMERGENCY_LEVEL_LABELS } from "@/types";
import type { Doctor, DoctorSchedule, BookingState, AIAnalysisResult } from "@/types";
import {
  Sparkles,
  Calendar,
  Clock,
  User,
  Stethoscope,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  FileText,
  ChevronRight,
  Bot,
  Info
} from "lucide-react";

const SPECIALIZATIONS = [
  { id: "General Dentist", label: "General Dentist", title: "" },
  { id: "Orthodontist", label: "Orthodontist", title: "Sp.Ort" },
  { id: "Periodontist", label: "Periodontist", title: "Sp.Perio" },
  { id: "Endodontist", label: "Endodontist", title: "Sp.KG" },
  { id: "Prosthodontist", label: "Prosthodontist", title: "Sp.Pros" },
  { id: "Oral Surgeon", label: "Oral Surgeon", title: "Sp.BM" },
  { id: "Pediatric Dentist", label: "Pediatric Dentist", title: "Sp.KGA" },
];

const PRIORITY_CONFIG = {
  critical: {
    bg: "bg-rose-50",
    border: "border-rose-200",
    badgeBg: "bg-rose-100",
    badgeText: "text-rose-700",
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

export default function BookAppointmentPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState(1);
  const [booking, setBooking] = useState<BookingState>({
    step: 1,
    emergencyLevel: "routine",
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [symptomError, setSymptomError] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    async function loadDoctors() {
      setLoadingDoctors(true);
      try {
        const res = await fetch("/api/doctors");
        if (res.ok) {
          const data = await res.json();
          setDoctors(data);
          setFilteredDoctors(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingDoctors(false);
      }
    }
    loadDoctors();
  }, []);

  const handleAnalyzeSymptoms = async () => {
    if (!booking.symptoms || booking.symptoms.trim().length < 10) {
      setSymptomError("Please describe your symptoms with at least 10 characters.");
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
        throw new Error("Failed to analyze symptoms.");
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
      setSymptomError("Failed to reach AI triage service. You can still proceed with doctor selection.");
      setStep(2);
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    if (!booking.doctor) return;
    async function loadSchedules() {
      setLoadingSchedules(true);
      try {
        const res = await fetch(`/api/doctors/${booking.doctor?.id}/schedules`);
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
  }, [booking.doctor?.id]);

  useEffect(() => {
    if (!booking.doctor || !booking.date) return;
    async function loadBooked() {
      try {
        const res = await fetch(
          `/api/appointments?doctor_id=${booking.doctor?.id}&appointment_date=${booking.date}`
        );
        if (res.ok) {
          const data = await res.json();
          const slots = data
            .filter((a: any) => ["pending", "approved"].includes(a.status))
            .map((a: any) => a.slot_time);
          setBookedSlots(slots);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadBooked();
  }, [booking.doctor?.id, booking.date]);

  useEffect(() => {
    if (!booking.date || schedules.length === 0) {
      setAvailableSlots([]);
      return;
    }

    const selectedDate = new Date(booking.date);
    const dayOfWeek = getDayOfWeek(selectedDate);
    const daySchedule = schedules.find((s) => s.day_of_week === dayOfWeek && s.is_available);

    if (!daySchedule) {
      setAvailableSlots([]);
      return;
    }

    const slots = generateTimeSlots(
      daySchedule.start_time,
      daySchedule.end_time,
      daySchedule.slot_duration_minutes || 30
    );

    const futureSlots = filterPastSlots(slots, booking.date);
    const available = filterBookedSlots(futureSlots, bookedSlots);
    setAvailableSlots(available);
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
        setBookingError(errorData.error || "Failed to create appointment.");
        setSubmitting(false);
        return;
      }

      router.push("/patient/appointments");
    } catch (err) {
      console.error(err);
      setBookingError("Failed to connect to the clinic server.");
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];
  const level = booking.emergencyLevel || "routine";
  const priorityCfg = PRIORITY_CONFIG[level];
  const stepLabels = ["Symptoms & AI Triage", "Choose Doctor & Slot", "Confirmation"];
  const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-2 border border-emerald-200/60">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Smart Triage &amp; Booking</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Buat Janji Temu Pemeriksaan Gigi
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Konsultasikan keluhan Anda untuk estimasi penanganan akurat dan pemilihan dokter terbaik.
            </p>
          </div>

          <Link href="/patient/appointments">
            <Button
              variant="outline"
              size="sm"
              className="bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-xl text-xs h-10 px-4 shadow-2xs"
            >
              <Calendar className="w-3.5 h-3.5 mr-1.5" />
              Lihat Riwayat Janji
            </Button>
          </Link>
        </div>

        {/* STEP PROGRESS BAR */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
          <div className="grid grid-cols-3 gap-2 sm:gap-4 relative">
            {[
              { s: 1, label: "Gejala & AI Triage", icon: Bot },
              { s: 2, label: "Pilih Dokter & Waktu", icon: User },
              { s: 3, label: "Konfirmasi Akhir", icon: CheckCircle2 },
            ].map(({ s, label, icon: Icon }) => (
              <div key={s} className="flex flex-col items-center text-center">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs mb-2 transition-all duration-200 shadow-2xs ${
                    s < step
                      ? "bg-emerald-600 text-white"
                      : s === step
                      ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm ring-4 ring-blue-100"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {s < step ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                </div>
                <span
                  className={`text-xs font-semibold leading-tight ${
                    s === step
                      ? "text-blue-700 font-bold"
                      : s < step
                      ? "text-emerald-700"
                      : "text-slate-400"
                  }`}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* STEP 1: Symptoms & AI Triage */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Deskripsikan Keluhan atau Gejala Gigi Anda
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  AI kami akan menganalisis tingkat urgensi, perkiraan kondisi medis, serta estimasi biaya perawatan.
                </p>
              </div>

              {/* Sample symptom chips */}
              <div className="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-blue-600" />
                  Contoh Gejala Umum (Klik untuk menambahkan):
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Sakit gigi berdenyut tajam di geraham belakang",
                    "Gusi bengkak kemerahan dan berdarah saat sikat gigi",
                    "Gigi berlubang ngilu hebat terkena air dingin",
                    "Konsultasi pemasangan behel / kawat gigi",
                    "Pembersihan karang gigi rutin (scaling)",
                    "Gigi patah atau goyang akibat benturan",
                  ].map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() =>
                        setBooking((p) => ({
                          ...p,
                          symptoms: p.symptoms ? p.symptoms + ", " + ex : ex,
                        }))
                      }
                      className="text-xs bg-white hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-800 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-2xs font-medium"
                    >
                      + {ex}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Textarea
                  className={`rounded-2xl min-h-[140px] text-xs sm:text-sm transition-colors p-4 ${
                    symptomError
                      ? "border-rose-300 bg-rose-50/50"
                      : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  }`}
                  placeholder="Ceritakan keluhan Anda secara spesifik... (Contoh: Gigi geraham kiri bawah sudah berdenyut 2 hari, gusi sedikit membengkak, sulit mengunyah makanan keras)"
                  value={booking.symptoms || ""}
                  onChange={(e) => {
                    setBooking((prev) => ({ ...prev, symptoms: e.target.value }));
                    if (symptomError) setSymptomError("");
                  }}
                  rows={5}
                />

                <div className="flex items-center justify-between text-xs px-1">
                  <span
                    className={
                      (booking.symptoms || "").length < 10
                        ? "text-slate-400"
                        : "text-emerald-700 font-medium"
                    }
                  >
                    {(booking.symptoms || "").length} / 1000 karakter
                    {(booking.symptoms || "").length < 10 && " (minimal 10 karakter)"}
                  </span>
                </div>
              </div>

              {symptomError && (
                <div className="p-4 bg-rose-50 border border-rose-200/80 rounded-2xl text-xs text-rose-800 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Perhatian</p>
                    <p className="mt-0.5 text-rose-700">{symptomError}</p>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-5 border-t border-slate-100">
                <Button
                  onClick={handleAnalyzeSymptoms}
                  disabled={!booking.symptoms?.trim() || analyzing}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs sm:text-sm font-semibold h-11 px-6 shadow-sm hover:shadow transition-all cursor-pointer disabled:opacity-50"
                >
                  {analyzing ? (
                    <>
                      <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                      Menganalisis Klinis AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Analisis Triage AI &amp; Lanjutkan →
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Doctor Selection & Time Slot */}
        {step === 2 && (
          <div className="space-y-6">
            {/* AI Result Card */}
            {booking.aiAnalysis && (
              <div
                className={`rounded-3xl p-6 sm:p-7 border shadow-sm ${priorityCfg.bg} ${priorityCfg.border}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2 bg-white/90 shadow-2xs border border-slate-200/60">
                      <Bot className="w-3.5 h-3.5 text-blue-600" />
                      <span>Hasil AI Triage: {EMERGENCY_LEVEL_LABELS[level]}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">
                      {booking.aiAnalysis.possibleCondition}
                    </h3>
                  </div>
                  <div className="sm:text-right flex-shrink-0 bg-white/95 p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                      Perkiraan Biaya
                    </p>
                    <p className="font-extrabold text-base text-slate-900 font-mono">
                      {booking.aiAnalysis.estimatedCostLabel}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-4">
                  {booking.aiAnalysis.reason}
                </p>

                <div className="p-4 bg-white/90 rounded-2xl border border-slate-200/80 text-xs shadow-2xs">
                  <span className="text-emerald-700 font-bold flex items-center gap-1.5 mb-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Saran &amp; Rekomendasi Medis:
                  </span>
                  <p className="text-slate-800 leading-relaxed">{booking.aiAnalysis.recommendation}</p>
                </div>
              </div>
            )}

            {/* Doctors selection header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Pilih Dokter Praktik
                </h3>
                <p className="text-xs text-slate-500">Pilih dokter spesialis sesuai preferensi Anda</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                {filteredDoctors.length} dokter tersedia
              </span>
            </div>

            {/* Doctors List */}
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
                    className={`bg-white rounded-3xl border transition-all duration-200 overflow-hidden shadow-xs hover:shadow-md ${
                      isSelected
                        ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-md"
                        : "border-slate-200/80 hover:border-slate-300"
                    }`}
                  >
                    <div
                      className={`p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                        isSelected ? "bg-emerald-50/40" : ""
                      }`}
                      onClick={() => {
                        setBooking((prev) => ({
                          ...prev,
                          doctor,
                          date: undefined,
                          time: undefined,
                        }));
                      }}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center font-bold text-sm shadow-2xs">
                          <Stethoscope className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-base">
                            Dr. {doctor.user?.full_name}
                            {title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="inline-block text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/60">
                              {doctor.specialization}
                            </span>
                            <span className="text-xs text-slate-500">
                              • {doctor.years_experience} Tahun Pengalaman
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <span
                          className={`text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all ${
                            isSelected
                              ? "bg-emerald-600 text-white shadow-2xs"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {isSelected ? "Terpilih ✓" : "Pilih Dokter"}
                        </span>
                      </div>
                    </div>

                    {/* Schedule & Slot Picker when selected */}
                    {isSelected && (
                      <div className="p-5 sm:p-6 border-t border-slate-100 bg-white space-y-5">
                        <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/60 text-xs">
                          <span className="font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                            Hari Praktik Dokter:
                          </span>
                          {loadingSchedules ? (
                            <span className="text-slate-400">Memuat jadwal dokter...</span>
                          ) : schedules.length > 0 ? (
                            <span className="font-bold text-slate-800">{availableDays}</span>
                          ) : (
                            <span className="text-rose-500 font-medium">
                              Belum ada jadwal praktik aktif untuk dokter ini.
                            </span>
                          )}
                        </div>

                        {/* Date Picker */}
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-blue-600" />
                            Pilih Tanggal Janji Temu:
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
                            className="rounded-xl border-slate-200 text-xs sm:text-sm h-11 max-w-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                          />
                        </div>

                        {/* Time Slots */}
                        {booking.date && (
                          <div className="space-y-2 pt-2">
                            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-blue-600" />
                              Pilih Jam / Sesi Konsultasi:
                            </label>

                            {availableSlots.length === 0 ? (
                              <p className="p-4 bg-rose-50 text-rose-600 text-xs rounded-xl font-medium border border-rose-200/60 text-center">
                                Tidak ada jam kosong tersedia pada tanggal ini. Silakan pilih hari/tanggal lain.
                              </p>
                            ) : (
                              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-1">
                                {availableSlots.map((slot) => {
                                  const isTimeSelected = booking.time === slot;
                                  return (
                                    <button
                                      key={slot}
                                      type="button"
                                      onClick={() => setBooking((prev) => ({ ...prev, time: slot }))}
                                      className={`py-2.5 px-3 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer shadow-2xs ${
                                        isTimeSelected
                                          ? "bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300"
                                          : "bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200"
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

                        <div className="flex justify-end pt-4 border-t border-slate-100">
                          <Button
                            onClick={() => setStep(3)}
                            disabled={!booking.date || !booking.time}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold h-11 px-6 shadow-sm hover:shadow transition-all disabled:opacity-50"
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

            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep(1)}
              className="rounded-xl text-xs border-slate-200 font-medium"
            >
              ← Ubah Deskripsi Gejala
            </Button>
          </div>
        )}

        {/* STEP 3: Review & Final Confirmation */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-900">
                  Ringkasan Janji Temu Konsultasi
                </h3>
                <p className="text-xs text-slate-500">
                  Periksa kembali detail reservasi Anda sebelum menekan tombol konfirmasi.
                </p>
              </div>

              {booking.aiAnalysis && (
                <div className={`p-5 rounded-2xl border ${priorityCfg.bg} ${priorityCfg.border}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${priorityCfg.badgeBg} ${priorityCfg.badgeText}`}
                    >
                      Tingkat Urgensi: {EMERGENCY_LEVEL_LABELS[level]}
                    </span>
                    <span className="font-extrabold text-sm text-slate-900 font-mono">
                      {booking.aiAnalysis.estimatedCostLabel}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900 text-base">{booking.aiAnalysis.possibleCondition}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Dokter Pemeriksa
                  </span>
                  <p className="font-bold text-slate-900 text-sm">
                    Dr. {booking.doctor?.user?.full_name}
                  </p>
                  <p className="text-slate-500 mt-0.5">{booking.doctor?.specialization}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Waktu Konsultasi
                  </span>
                  <p className="font-bold text-slate-900 text-sm">
                    {booking.date ? formatDate(booking.date) : "-"}
                  </p>
                  <p className="text-emerald-700 font-mono font-bold mt-0.5">
                    {booking.time ? formatTime(booking.time) : "-"} WIB
                  </p>
                </div>
              </div>

              {booking.symptoms && (
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Gejala yang Dikeluhkan:
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed italic">
                    &ldquo;{booking.symptoms}&rdquo;
                  </p>
                </div>
              )}

              {bookingError && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{bookingError}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-100">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="rounded-xl text-xs w-full sm:w-auto h-11 px-5 font-medium border-slate-200"
                >
                  ← Ubah Jadwal &amp; Dokter
                </Button>

                <Button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs sm:text-sm font-semibold h-11 px-8 w-full sm:w-auto shadow-sm hover:shadow transition-all disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Memproses Reservasi..." : "Konfirmasi & Buat Janji Temu ✓"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
