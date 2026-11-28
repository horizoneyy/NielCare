"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import type { User } from "@/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils/formatters";
import {
  LayoutDashboard,
  CalendarPlus,
  Calendar,
  User as UserIcon,
  Users,
  Clock,
  CalendarCheck,
  Stethoscope,
  BarChart3,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const ROLE_LINKS: Record<
  string,
  { label: string; href: string; icon: React.ElementType }[]
> = {
  patient: [
    { label: "Ringkasan", href: "/patient/dashboard", icon: LayoutDashboard },
    { label: "Pesan Janji AI", href: "/patient/book", icon: CalendarPlus },
    { label: "Janji Temu Saya", href: "/patient/appointments", icon: Calendar },
    { label: "Profil Saya", href: "/patient/profile", icon: UserIcon },
  ],
  doctor: [
    { label: "Ringkasan & Antrean", href: "/doctor/dashboard", icon: LayoutDashboard },
    { label: "Daftar Janji Pasien", href: "/doctor/appointments", icon: Calendar },
    { label: "Jadwal Harian", href: "/doctor/schedule", icon: Clock },
    { label: "Jam Praktik & Slot", href: "/doctor/availability", icon: CalendarCheck },
    { label: "Direktori Pasien", href: "/doctor/patients", icon: Users },
  ],
  owner: [
    { label: "Analitik Klinik", href: "/owner/dashboard", icon: LayoutDashboard },
    { label: "Manajemen Dokter", href: "/owner/doctors", icon: Stethoscope },
    { label: "Laporan Keuangan", href: "/owner/reports", icon: BarChart3 },
  ],
};

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const supabase = createClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const inferredRole = pathname.startsWith("/owner")
    ? "owner"
    : pathname.startsWith("/doctor")
    ? "doctor"
    : "patient";

  const { data: user } = useQuery<User | null>({
    queryKey: ["sidebar-user", inferredRole],
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    queryFn: async () => {
      // Baca sesi lokal terlebih dahulu (<1ms) untuk menghindari round-trip auth berulang
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const authUser = session?.user;
      if (!authUser) return null;

      const { data } = await supabase
        .from("users")
        .select("id, email, username, role, full_name, phone, is_active, created_at")
        .eq("id", authUser.id)
        .maybeSingle();

      if (data) return data as User;

      return {
        id: authUser.id,
        email: authUser.email || "",
        username: authUser.email?.split("@")[0] || "user",
        role: authUser.user_metadata?.role || inferredRole,
        full_name:
          authUser.user_metadata?.full_name ||
          authUser.email?.split("@")[0] ||
          "Pengguna",
        phone: authUser.user_metadata?.phone || undefined,
        is_active: true,
        created_at: new Date().toISOString(),
      };
    },
  });

  const handleLogout = async () => {
    queryClient.clear();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const activeRole = user?.role || inferredRole;
  const links = ROLE_LINKS[activeRole] || [];

  const sectionLabel =
    activeRole === "owner"
      ? "Menu Pemilik Klinik"
      : activeRole === "doctor"
      ? "Menu Dokter"
      : "Menu Pasien";

  return (
    <>
      {/* GLOBAL STYLE TO PUSH MAIN CONTENT ON DESKTOP */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @media (min-width: 768px) {
          main {
            margin-left: 16rem !important;
            max-width: calc(100% - 16rem) !important;
            padding-left: 2rem !important;
            padding-right: 2rem !important;
          }
        }
      `,
        }}
      />

      {/* MOBILE NAVBAR HEADER */}
      <div className="md:hidden sticky top-0 z-40 w-full border-b border-[#BAD6EB] bg-white/95 backdrop-blur-md px-4 h-16 flex items-center justify-between">
        <Link
          href={`/${activeRole}/dashboard`}
          className="flex items-center"
        >
          <span className="font-heading text-lg font-extrabold tracking-tight text-[#091F5B]">
            NielCare <span className="text-[#3B63A8]">Dental</span>
          </span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl border border-[#BAD6EB] text-[#091F5B] hover:bg-[#EDF4FB] transition-colors cursor-pointer"
          aria-label="Buka menu navigasi"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* SIDEBAR (DESKTOP) & MOBILE DRAWER */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-[#BAD6EB] transform transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 flex flex-col justify-between shadow-2xs`}
      >
        {/* Sidebar Header & Navigation Links */}
        <div>
          <div className="h-16 flex items-center justify-between px-6 border-b border-[#CBE0F1]">
            <Link
              href={`/${activeRole}/dashboard`}
              className="flex items-center group"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="font-heading text-xl font-extrabold tracking-tight text-[#091F5B] group-hover:text-[#3B63A8] transition-colors">
                NielCare Dental
              </span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-[#475569] hover:text-[#091F5B] p-1 cursor-pointer"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-1.5">
            <div className="px-3 py-1.5 mb-1">
              <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wider">
                {sectionLabel}
              </span>
            </div>

            {links.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/patient/dashboard" &&
                  link.href !== "/doctor/dashboard" &&
                  link.href !== "/owner/dashboard" &&
                  pathname.startsWith(link.href));
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-[#091F5B] text-white shadow-xs"
                      : "text-[#091F5B] hover:bg-[#EDF4FB] hover:text-[#091F5B]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? "text-[#BAD6EB]" : "text-[#3B63A8]"
                    }`}
                  />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer (User Profile & Logout) */}
        <div className="p-4 border-t border-[#CBE0F1] bg-[#F6F6F6]/70">
          {user && (
            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1] mb-2.5">
              <div className="relative">
                <Avatar className="h-9 w-9 border border-[#BAD6EB]">
                  <AvatarFallback className="bg-[#BAD6EB]/55 text-[#091F5B] font-bold text-xs">
                    {getInitials(user.full_name)}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#3B63A8] rounded-full border-2 border-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#091F5B] truncate">
                  {user.full_name}
                </p>
                <p className="text-[10px] text-[#475569] truncate">
                  {user.phone
                    ? `ID: ${user.phone}`
                    : user.role === "owner"
                    ? "Pemilik Klinik"
                    : user.role === "doctor"
                    ? "Dokter Gigi Praktik"
                    : "Pasien Terdaftar"}
                </p>
              </div>
            </div>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center gap-2 text-[#9E333E] hover:text-[#7F2932] hover:bg-[#F5E0E2] bg-[#FBF0F1] border border-[#E9B3B8] rounded-xl text-xs font-semibold cursor-pointer h-9 transition-colors"
            onClick={handleLogout}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Akun</span>
          </Button>
        </div>
      </aside>

      {/* Overlay for mobile drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-[#091F5B]/25 z-40 backdrop-blur-xs transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
