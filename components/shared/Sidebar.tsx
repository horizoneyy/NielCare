"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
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
  Shield,
  Activity,
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function getUser() {
      if (user) return;

      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (authUser && isMounted) {
        const pathRole = pathname.startsWith("/owner")
          ? "owner"
          : pathname.startsWith("/doctor")
          ? "doctor"
          : "patient";

        const initialUser: User = {
          id: authUser.id,
          email: authUser.email || "",
          username: authUser.email?.split("@")[0] || "user",
          role: authUser.user_metadata?.role || pathRole,
          full_name:
            authUser.user_metadata?.full_name ||
            authUser.email?.split("@")[0] ||
            "User",
          is_active: true,
          created_at: new Date().toISOString(),
        };
        setUser(initialUser);

        const { data } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .single();

        if (data && isMounted) {
          setUser(data as User);
        }
      }
    }
    getUser();
    return () => {
      isMounted = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const roleLinks: Record<
    string,
    { label: string; href: string; icon: React.ElementType }[]
  > = {
    patient: [
      { label: "Dashboard", href: "/patient/dashboard", icon: LayoutDashboard },
      { label: "Book Appointment", href: "/patient/book", icon: CalendarPlus },
      { label: "Appointments", href: "/patient/appointments", icon: Calendar },
      { label: "My Profile", href: "/patient/profile", icon: UserIcon },
    ],
    doctor: [
      { label: "Dashboard", href: "/doctor/dashboard", icon: LayoutDashboard },
      { label: "Appointments", href: "/doctor/appointments", icon: Calendar },
      { label: "Patients", href: "/doctor/patients", icon: Users },
      { label: "Schedule", href: "/doctor/schedule", icon: Clock },
      { label: "Availability", href: "/doctor/availability", icon: CalendarCheck },
    ],
    owner: [
      { label: "Dashboard", href: "/owner/dashboard", icon: LayoutDashboard },
      { label: "Doctors", href: "/owner/doctors", icon: Stethoscope },
      { label: "Reports", href: "/owner/reports", icon: BarChart3 },
    ],
  };

  const links = user ? roleLinks[user.role] || [] : [];

  const colorStyles = {
    patient: {
      active:
        "bg-emerald-500/10 text-emerald-700 font-bold border border-emerald-500/20 shadow-xs",
      iconActive: "text-emerald-600",
      roleBadge: "bg-emerald-50 text-emerald-700 border border-emerald-200/60",
      accentDot: "bg-emerald-500",
    },
    doctor: {
      active:
        "bg-blue-500/10 text-blue-700 font-bold border border-blue-500/20 shadow-xs",
      iconActive: "text-blue-600",
      roleBadge: "bg-blue-50 text-blue-700 border border-blue-200/60",
      accentDot: "bg-blue-500",
    },
    owner: {
      active:
        "bg-indigo-500/10 text-indigo-700 font-bold border border-indigo-500/20 shadow-xs",
      iconActive: "text-indigo-600",
      roleBadge: "bg-indigo-50 text-indigo-700 border border-indigo-200/60",
      accentDot: "bg-indigo-500",
    },
  };

  const userRole = (user?.role || "patient") as keyof typeof colorStyles;
  const theme = colorStyles[userRole] || colorStyles.patient;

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
      <div className="md:hidden sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 h-16 flex items-center justify-between">
        <Link
          href={user ? `/${user.role}/dashboard` : "/login"}
          className="flex items-center gap-2"
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black shadow-xs">
            N
          </div>
          <span className="text-xl font-extrabold tracking-tight font-sans">
            <span className="text-slate-900">Niel</span>
            <span className="text-emerald-600">Care</span>
          </span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          aria-label="Toggle mobile menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* SIDEBAR (DESKTOP) & MOBILE DRAWER */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-white/95 backdrop-blur-xl border-r border-slate-200/80 transform transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 flex flex-col justify-between shadow-xs`}
      >
        {/* Sidebar Header & Navigation Links */}
        <div>
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
            <Link
              href={user ? `/${user.role}/dashboard` : "/login"}
              className="flex items-center gap-2.5 group"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-black shadow-sm group-hover:scale-105 transition-transform">
                N
              </div>
              <span className="text-xl font-extrabold tracking-tight font-sans">
                <span className="text-slate-900">Niel</span>
                <span className="text-emerald-600">Care</span>
              </span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-1.5">
            <div className="flex items-center justify-between px-3 py-1 mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Navigation
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${theme.roleBadge}`}
              >
                {user?.role || "portal"}
              </span>
            </div>

            {links.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? theme.active
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/90"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? theme.iconActive : "text-slate-400"
                    }`}
                  />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer (User Profile & Logout) */}
        {user && (
          <div className="p-4 border-t border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3 p-2 rounded-2xl bg-white border border-slate-200/70 shadow-2xs mb-2.5">
              <div className="relative">
                <Avatar className="h-9 w-9 border border-slate-200">
                  <AvatarFallback className="bg-emerald-50 text-emerald-800 font-bold text-xs">
                    {getInitials(user.full_name)}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-emerald-500/20" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">
                  {user.full_name}
                </p>
                <p className="text-[10px] text-slate-500 truncate capitalize">
                  {user.role === "owner"
                    ? "Clinic Administrator"
                    : user.role === "doctor"
                    ? "Attending Doctor"
                    : "Registered Patient"}
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-center gap-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-semibold cursor-pointer border border-rose-100/80 bg-white shadow-2xs h-9 transition-colors"
              onClick={handleLogout}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </Button>
          </div>
        )}
      </aside>

      {/* Overlay for mobile drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-slate-900/20 z-40 backdrop-blur-xs transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
