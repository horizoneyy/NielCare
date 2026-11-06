"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils/formatters";
import type { User } from "@/types";
import {
  User as UserIcon,
  Phone,
  Calendar,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export default function PatientProfilePage() {
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();
        if (!authUser) return;
        const { data } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .single();
        if (data) {
          setUser(data as User);
        } else {
          setUser({
            id: authUser.id,
            email: authUser.email || "",
            username:
              authUser.user_metadata?.phone ||
              authUser.email?.split("@")[0] ||
              "user",
            full_name: authUser.user_metadata?.full_name || "Patient",
            phone: authUser.user_metadata?.phone || "",
            gender: "male",
            role: "patient",
            is_active: true,
            created_at: new Date().toISOString(),
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60">
        <Sidebar />
        <main className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-16 bg-slate-200 rounded-3xl mb-8" />
          <div className="h-72 bg-white rounded-3xl border border-slate-200/60 p-8" />
        </main>
      </div>
    );
  }

  const birthDateFormatted = user?.date_of_birth
    ? new Date(user.date_of_birth).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased">
      <Sidebar />

      <main className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="pb-6 border-b border-slate-200/80 mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/60 mb-2">
            <UserIcon className="w-3.5 h-3.5" />
            <span>Personal Health Identity</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Patient Identity &amp; Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Verified patient biometrics and registration credentials recorded at NielCare Dental.
          </p>
        </div>

        {/* Profile Card (Soft Radii & Squircles) */}
        <div className="bg-white rounded-3xl border border-slate-200/70 shadow-2xs overflow-hidden">
          {/* Header Banner */}
          <div className="p-6 sm:p-8 bg-gradient-to-r from-emerald-50/90 via-teal-50/40 to-white border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="h-16 w-16 border-2 border-white ring-2 ring-emerald-100 shadow-sm">
                  <AvatarFallback className="bg-emerald-600 text-white font-black text-xl">
                    {user ? getInitials(user.full_name) : "PS"}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-emerald-500/20" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 leading-snug">
                  {user?.full_name}
                </h2>
                <div className="mt-1 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-white px-3 py-0.5 rounded-full border border-emerald-200/70 shadow-2xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Verified Patient
                  </span>
                </div>
              </div>
            </div>

            <div className="hidden sm:block">
              <span className="text-xs font-semibold text-slate-500 font-mono bg-white px-3 py-1.5 rounded-xl border border-slate-200/70 shadow-2xs">
                ID: {user?.phone || user?.id?.slice(0, 8)}
              </span>
            </div>
          </div>

          {/* 4 Essential Fields */}
          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 hover:bg-white hover:border-emerald-200 transition-all duration-200">
                <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                  <UserIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[11px] font-bold tracking-wider uppercase">
                    Full Name
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900">{user?.full_name || "-"}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 hover:bg-white hover:border-emerald-200 transition-all duration-200">
                <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[11px] font-bold tracking-wider uppercase">
                    Registered WhatsApp Phone
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 font-mono">{user?.phone || "-"}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 hover:bg-white hover:border-emerald-200 transition-all duration-200">
                <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[11px] font-bold tracking-wider uppercase">
                    Gender
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 capitalize">
                  {user?.gender === "male" ? "Male" : user?.gender === "female" ? "Female" : "-"}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 hover:bg-white hover:border-emerald-200 transition-all duration-200">
                <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[11px] font-bold tracking-wider uppercase">
                    Date of Birth
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900">{birthDateFormatted}</p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span>Patient profile securely managed by Supabase RLS.</span>
              <span className="text-emerald-700 font-bold">NielCare Dental Clinic</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
