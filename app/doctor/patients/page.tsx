"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/shared/Sidebar";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils/formatters";
import { Search, ChevronRight, UserCheck } from "lucide-react";

interface PatientRow {
  id: string;
  full_name: string;
  email: string;
  appointmentCount: number;
}

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchPatients() {
      try {
        const res = await fetch("/api/doctor/stats");
        if (res.ok) {
          const data = await res.json();
          setPatients(data.patients || []);
        }
      } catch (err) {
        console.error("Gagal memuat pasien:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPatients();
  }, []);

  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return patients;
    const q = searchQuery.toLowerCase();
    return patients.filter(
      (p) =>
        p.full_name?.toLowerCase().includes(q) ||
        p.email?.toLowerCase().includes(q)
    );
  }, [patients, searchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F6]">
        <Sidebar />
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-8 bg-[#E2E8F0] rounded w-72 mb-6" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-28 bg-white rounded-2xl border border-[#BAD6EB]" />
            <div className="h-28 bg-white rounded-2xl border border-[#BAD6EB]" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#CBE0F1]">
          <div>
            <span className="text-xs font-semibold text-[#475569] block mb-1">
              Portal Dokter / Direktori &amp; Riwayat Rekam Medis Pasien
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]">
              Direktori Pasien Klinik
            </h1>
          </div>

          <div className="flex items-center gap-3 px-4 py-2.5 bg-white rounded-2xl border border-[#BAD6EB] shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-[#475569] tracking-wider">
                Total Pasien Terdaftar
              </p>
              <p className="text-sm font-extrabold text-[#091F5B] tabular-nums">
                {patients.length} Pasien
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#475569] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            placeholder="Cari nama pasien atau alamat email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12 bg-white pl-11 pr-20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#3B63A8] hover:text-[#091F5B] font-bold px-2 py-1 rounded-lg cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        {/* Patient Grid List */}
        {filteredPatients.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white border border-dashed border-[#BAD6EB] rounded-3xl">
            <div className="w-12 h-12 rounded-2xl bg-[#EDF4FB] text-[#3B63A8] flex items-center justify-center mx-auto mb-3">
              <Search className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-[#091F5B]">
              {searchQuery ? "Pasien Tidak Ditemukan" : "Belum Ada Pasien"}
            </h2>
            <p className="text-xs text-[#475569] mt-1 max-w-sm mx-auto">
              {searchQuery
                ? `Tidak ada pasien yang cocok dengan kata kunci "${searchQuery}".`
                : "Pasien yang membuat janji konsultasi dengan Anda akan muncul di direktori ini."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPatients.map((p) => (
              <Link key={p.id} href={`/doctor/patients/${p.id}`} className="group block">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#BAD6EB] hover:border-[#3B63A8] hover:shadow-md transition-all duration-200 flex items-center justify-between gap-4 shadow-2xs">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar className="h-12 w-12 rounded-2xl border border-[#BAD6EB] shrink-0">
                      <AvatarFallback className="bg-[#EDF4FB] text-[#091F5B] font-bold text-sm rounded-2xl">
                        {getInitials(p.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm sm:text-base text-[#091F5B] group-hover:text-[#3B63A8] transition-colors truncate">
                        {p.full_name}
                      </h3>
                      <p className="text-xs text-[#475569] truncate mt-0.5 tabular-nums">{p.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-base font-extrabold text-[#3B63A8] tabular-nums">
                        {p.appointmentCount}
                      </span>
                      <p className="text-[10px] text-[#475569] font-semibold">Kunjungan</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#475569] group-hover:text-[#091F5B] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
