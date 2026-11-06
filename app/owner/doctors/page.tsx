"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils/formatters";
import type { Doctor } from "@/types";
import {
  Stethoscope,
  UserPlus,
  Phone,
  Mail,
  Award,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const SPECIALIZATIONS = [
  { id: "General Dentist", label: "General Dentist (General Dental Practitioner)", title: "" },
  { id: "Orthodontist", label: "Orthodontist (Orthodontics Specialist)", title: "Sp.Ort" },
  { id: "Periodontist", label: "Periodontist (Periodontics Specialist)", title: "Sp.Perio" },
  { id: "Endodontist", label: "Endodontist (Endodontics & Restorative Specialist)", title: "Sp.KG" },
  { id: "Prosthodontist", label: "Prosthodontist (Prosthodontics Specialist)", title: "Sp.Pros" },
  { id: "Oral Surgeon", label: "Oral Surgeon (Oral & Maxillofacial Surgery)", title: "Sp.BM" },
  { id: "Pediatric Dentist", label: "Pediatric Dentist (Pedodontics Specialist)", title: "Sp.KGA" },
];

export default function OwnerDoctorsPage() {
  const supabase = createClient();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    username: "",
    phone: "",
    password: "",
    specialization: "",
    bio: "",
    years_experience: "3",
  });

  useEffect(() => {
    async function fetchDoctors() {
      try {
        const res = await fetch("/api/doctors");
        if (res.ok) {
          const data = await res.json();
          setDoctors(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDoctors();
  }, []);

  const handleCreate = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          years_experience: parseInt(form.years_experience) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create doctor account");
        setSaving(false);
        return;
      }
      setDialogOpen(false);
      setForm({
        full_name: "",
        email: "",
        username: "",
        phone: "",
        password: "",
        specialization: "",
        bio: "",
        years_experience: "3",
      });

      const refreshRes = await fetch("/api/doctors");
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json();
        setDoctors(refreshed);
      }
    } catch (err) {
      console.error(err);
      setError("Server connection failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60">
        <Sidebar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-16 bg-slate-200 rounded-3xl mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="h-44 bg-white rounded-3xl border border-slate-200/60 p-6" />
            <div className="h-44 bg-white rounded-3xl border border-slate-200/60 p-6" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-slate-200/80 mb-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200/60">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Medical Personnel Directory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Doctor Accounts &amp; Specialist Team
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Manage clinical credentials, practice specialties, and attending dentist profiles.
            </p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs h-11 px-5 shadow-sm shadow-indigo-600/20 inline-flex items-center gap-2 cursor-pointer">
                <UserPlus className="w-4 h-4" />
                <span>Register New Doctor</span>
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-8">
              <DialogHeader>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-2">
                  <UserPlus className="w-5 h-5" />
                </div>
                <DialogTitle className="text-xl font-bold text-slate-900">
                  Doctor Account Registration
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  Create credentials for a new attending dental specialist. They will immediately have access to appointments and EMR.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-4">
                {error && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Full Name *</Label>
                    <Input
                      autoComplete="off"
                      placeholder="Dr. John Doe"
                      value={form.full_name}
                      onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                      className="rounded-xl border-slate-200 text-xs h-10 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Username *</Label>
                    <Input
                      autoComplete="off"
                      placeholder="dr.john"
                      value={form.username}
                      onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                      className="rounded-xl border-slate-200 text-xs h-10 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Email Address *</Label>
                  <Input
                    autoComplete="off"
                    type="email"
                    placeholder="dr.john@nielcare.test"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="rounded-xl border-slate-200 text-xs h-10 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Phone / WhatsApp</Label>
                  <Input
                    autoComplete="off"
                    placeholder="08123456789"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    className="rounded-xl border-slate-200 text-xs h-10 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Dental Specialization *</Label>
                  <Select
                    value={form.specialization}
                    onValueChange={(v) => setForm((p) => ({ ...p, specialization: v }))}
                  >
                    <SelectTrigger className="w-full rounded-xl border-slate-200 text-xs h-10 focus:ring-2 focus:ring-indigo-500/20">
                      <SelectValue placeholder="Select Specialization" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl">
                      {SPECIALIZATIONS.map((spec) => (
                        <SelectItem key={spec.id} value={spec.id} className="text-xs">
                          {spec.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Bio &amp; Clinical Focus</Label>
                  <Textarea
                    placeholder="Focus on aesthetic restorations, teeth scaling, orthodontic braces..."
                    value={form.bio}
                    onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                    rows={2}
                    className="rounded-xl border-slate-200 text-xs resize-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Experience (Yrs)</Label>
                    <Input
                      type="number"
                      min="0"
                      value={form.years_experience}
                      onChange={(e) => {
                        const v = parseInt(e.target.value) || 0;
                        setForm((p) => ({ ...p, years_experience: Math.max(0, v).toString() }));
                      }}
                      className="rounded-xl border-slate-200 text-xs h-10 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Password *</Label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        value={form.password}
                        onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                        className="rounded-xl border-slate-200 text-xs h-10 pr-14 focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-800"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleCreate}
                  disabled={
                    saving ||
                    !form.full_name ||
                    !form.email ||
                    !form.username ||
                    !form.password ||
                    !form.specialization
                  }
                  className="w-full mt-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-11 shadow-sm shadow-indigo-600/20 cursor-pointer"
                >
                  {saving ? "Registering Doctor..." : "Create Doctor Account"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Doctors Grid (Soft Radii & Squircle Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {doctors.map((d) => {
            const specData = SPECIALIZATIONS.find((s) => s.id === d.specialization);
            const title = specData?.title ? `, ${specData.title}` : "";

            return (
              <div
                key={d.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/70 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3.5">
                      <Avatar className="h-13 w-13 border-2 border-slate-100 ring-2 ring-indigo-50">
                        <AvatarFallback className="bg-indigo-50 text-indigo-700 font-bold text-base">
                          {d.user ? getInitials(d.user.full_name) : "DR"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base leading-snug">
                          {d.user?.full_name?.startsWith("dr") ? "" : "drg. "}
                          {d.user?.full_name}
                          {title}
                        </h3>
                        <span className="inline-block mt-1 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200/60">
                          {d.specialization}
                        </span>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Active Practice
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-5">
                    {d.bio || "Certified dental practitioner at NielCare Dental Clinic."}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      <Award className="w-3.5 h-3.5 text-indigo-600" />
                      {d.years_experience} Years Exp
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-400">
                      <Mail className="w-3.5 h-3.5" />
                      {d.user?.email}
                    </span>
                  </div>

                  {d.user?.phone && (
                    <span className="inline-flex items-center gap-1.5 text-slate-600 font-mono font-medium">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {d.user.phone}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
