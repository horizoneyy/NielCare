"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/shared/Sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils/formatters";
import type { Doctor } from "@/types";
import {
  Stethoscope,
  Plus,
  Mail,
  Phone,
  Award,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Search,
} from "lucide-react";

const SPECIALIZATIONS = [
  "General Dentist",
  "Orthodontist",
  "Periodontist",
  "Endodontist",
  "Prosthodontist",
  "Oral Surgeon",
  "Pediatric Dentist",
];

const SPECIALIZATION_LABELS: Record<string, string> = {
  "General Dentist": "Dokter Gigi Umum",
  Orthodontist: "Spesialis Ortodonti (Behel)",
  Periodontist: "Spesialis Periodonsia (Gusi)",
  Endodontist: "Spesialis Konservasi & Saluran Akar",
  Prosthodontist: "Spesialis Prostodonsia (Gigi Tiruan)",
  "Oral Surgeon": "Spesialis Bedah Mulut",
  "Pediatric Dentist": "Spesialis Kedokteran Gigi Anak",
};

export default function OwnerDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecFilter, setSelectedSpecFilter] = useState("ALL");

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    username: "",
    phone: "",
    password: "",
    specialization: "General Dentist",
    bio: "",
    years_experience: "3",
  });

  const fetchDoctors = async () => {
    try {
      const res = await fetch("/api/doctors");
      if (res.ok) {
        const data = await res.json();
        setDoctors(Array.isArray(data) ? data : data?.doctors || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/doctors")
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (active && data) {
          setDoctors(Array.isArray(data) ? data : data?.doctors || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.full_name,
          email: form.email,
          username: form.username,
          phone: form.phone,
          password: form.password,
          specialization: form.specialization,
          bio: form.bio,
          years_experience: Number(form.years_experience) || 0,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mendaftarkan dokter baru.");
        return;
      }

      setSuccessMsg(`Akun drg. ${form.full_name} berhasil didaftarkan ke klinik.`);
      setModalOpen(false);
      setForm({
        full_name: "",
        email: "",
        username: "",
        phone: "",
        password: "",
        specialization: "General Dentist",
        bio: "",
        years_experience: "3",
      });
      await fetchDoctors();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan sistem.");
    } finally {
      setSaving(false);
    }
  };

  const filteredDoctors = doctors.filter((doc) => {
    const matchesSpec =
      selectedSpecFilter === "ALL" || doc.specialization === selectedSpecFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (doc.user?.full_name || "").toLowerCase().includes(q) ||
      (doc.specialization || "").toLowerCase().includes(q) ||
      (SPECIALIZATION_LABELS[doc.specialization] || "").toLowerCase().includes(q) ||
      (doc.user?.email || "").toLowerCase().includes(q) ||
      (doc.user?.username || "").toLowerCase().includes(q);
    return matchesSpec && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse space-y-6">
          <div className="h-14 bg-white rounded-2xl border border-[#BAD6EB]" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-44 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-44 bg-white rounded-2xl border border-[#BAD6EB]" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* TOP HEADER & ADD DOCTOR DIALOG */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CBE0F1] pb-5">
          <div>
            <span className="text-xs font-medium text-[#475569] block mb-1">
              Portal Pemilik &nbsp;/&nbsp; Manajemen Dokter
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091F5B] tracking-tight flex items-center gap-2.5">
              <Stethoscope className="w-7 h-7 text-[#3B63A8]" />
              <span>Manajemen Tim Dokter</span>
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Kelola profil dokter gigi spesialis serta buat kredensial masuk portal dokter.
            </p>
          </div>

          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#091F5B] hover:bg-[#112B70] text-white font-bold rounded-full gap-2 h-11 px-6 shadow-xs shrink-0">
                <Plus className="w-4 h-4" />
                <span>Daftarkan Dokter Baru</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto border-[#BAD6EB] bg-white rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-extrabold text-[#091F5B] flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-[#3B63A8]" />
                  <span>Daftarkan Dokter Spesialis</span>
                </DialogTitle>
                <DialogDescription className="text-sm text-[#475569]">
                  Sistem akan langsung membuatkan akun autentikasi beserta jadwal praktik
                  default Senin–Sabtu (09:00–17:00 WIB) untuk dokter baru.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4 py-2">
                {error && (
                  <div className="p-3 bg-[#FBF0F1] border border-[#E9B3B8] text-[#9E333E] text-xs font-medium rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#091F5B]">
                      Nama Lengkap Dokter *
                    </Label>
                    <Input
                      required
                      placeholder="Contoh: Amanda Wijaya"
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#091F5B]">Username *</Label>
                    <Input
                      required
                      placeholder="drg.amanda"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#091F5B]">
                      Alamat Email *
                    </Label>
                    <Input
                      type="email"
                      required
                      placeholder="amanda@nielcare.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#091F5B]">Nomor Telepon</Label>
                    <Input
                      placeholder="+62 812 3456 7890"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#091F5B]">
                    Kata Sandi Awal *
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Minimal 6 karakter"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#091F5B] p-1 cursor-pointer"
                      aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#091F5B]">Spesialisasi *</Label>
                    <Select
                      value={form.specialization}
                      onValueChange={(val) => setForm({ ...form, specialization: val })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih spesialisasi" />
                      </SelectTrigger>
                      <SelectContent>
                        {SPECIALIZATIONS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {SPECIALIZATION_LABELS[s] || s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#091F5B]">
                      Pengalaman (Tahun)
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      max="60"
                      value={form.years_experience}
                      onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#091F5B]">
                    Biografi &amp; Latar Belakang Klinis
                  </Label>
                  <Textarea
                    rows={3}
                    placeholder="Riwayat pendidikan, sertifikasi klinis, dan keahlian utama dokter..."
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  />
                </div>

                <DialogFooter className="pt-3 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setModalOpen(false)}
                    disabled={saving}
                    className="rounded-full"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      saving ||
                      !form.full_name ||
                      !form.email ||
                      !form.username ||
                      !form.password ||
                      !form.specialization
                    }
                    className="bg-[#091F5B] hover:bg-[#112B70] text-white font-bold rounded-full px-6 gap-2"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{saving ? "Mendaftarkan..." : "Simpan Akun Dokter"}</span>
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* SUCCESS MESSAGE */}
        {successMsg && (
          <div className="p-4 bg-[#EDF4FB] border border-[#BAD6EB] rounded-2xl flex items-center gap-3 text-sm text-[#091F5B] shadow-2xs">
            <CheckCircle2 className="w-5 h-5 text-[#3B63A8] shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {/* FILTER & SEARCH BAR */}
        <div className="bg-white border border-[#BAD6EB] rounded-2xl p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Cari nama dokter, username, email, atau spesialisasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={selectedSpecFilter === "ALL" ? "default" : "outline"}
              onClick={() => setSelectedSpecFilter("ALL")}
              className="rounded-full h-9 text-xs"
            >
              Semua ({doctors.length})
            </Button>
            {SPECIALIZATIONS.filter((sp) =>
              doctors.some((d) => d.specialization === sp)
            ).map((sp) => (
              <Button
                key={sp}
                type="button"
                size="sm"
                variant={selectedSpecFilter === sp ? "default" : "outline"}
                onClick={() => setSelectedSpecFilter(sp)}
                className="rounded-full h-9 text-xs"
              >
                {SPECIALIZATION_LABELS[sp] || sp}
              </Button>
            ))}
          </div>
        </div>

        {/* DOCTORS GRID */}
        {filteredDoctors.length === 0 ? (
          <div className="bg-white border border-[#BAD6EB] rounded-3xl p-12 text-center shadow-2xs">
            <Stethoscope className="w-10 h-10 text-[#6F96D1] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#091F5B]">
              Tidak ada dokter yang cocok
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Sesuaikan kata kunci pencarian atau daftarkan dokter baru untuk mulai praktik.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredDoctors.map((doc) => (
              <Card
                key={doc.id}
                className="border-[#BAD6EB] shadow-2xs hover:shadow-md transition-all bg-white rounded-2xl overflow-hidden"
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-14 w-14 border border-[#BAD6EB] bg-[#EDF4FB] shrink-0">
                      <AvatarFallback className="bg-[#EDF4FB] text-[#091F5B] font-extrabold text-base">
                        {getInitials(doc.user?.full_name || "DR")}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-lg font-extrabold text-[#091F5B] truncate">
                          drg. {doc.user?.full_name}
                        </h3>
                        <Badge
                          variant={doc.user?.is_active !== false ? "approved" : "secondary"}
                          className="text-[11px] shrink-0"
                        >
                          {doc.user?.is_active !== false ? "Aktif Praktik" : "Nonaktif"}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <Badge variant="default" className="text-[11px]">
                          {SPECIALIZATION_LABELS[doc.specialization] || doc.specialization}
                        </Badge>
                        <span className="text-xs font-medium text-[#475569] flex items-center gap-1 tabular-nums">
                          <Award className="w-3.5 h-3.5 text-[#3B63A8]" />
                          {doc.years_experience} Tahun Pengalaman
                        </span>
                      </div>

                      {doc.bio && (
                        <p className="text-xs text-[#475569] mt-3 line-clamp-2 leading-relaxed">
                          {doc.bio}
                        </p>
                      )}

                      <div className="mt-4 pt-3 border-t border-[#CBE0F1] flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#475569]">
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#3B63A8]" />
                          <span>{doc.user?.email}</span>
                        </div>
                        {doc.user?.phone && (
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <Phone className="w-3.5 h-3.5 text-[#3B63A8]" />
                            <span>{doc.user.phone}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#3B63A8] font-semibold">
                          <span>@{doc.user?.username}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
