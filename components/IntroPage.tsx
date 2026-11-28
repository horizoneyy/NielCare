"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

const HeroTooth3D = dynamic(() => import("./HeroTooth3D"), {
  ssr: false,
  loading: () => (
    <div className="relative w-full max-w-[380px] sm:max-w-[430px] h-[340px] sm:h-[420px] flex items-center justify-center animate-tooth-orbit">
      <Image
        src="/images/tooth-3d.png"
        alt="Model Gigi Molar 3D Porselen NielCare Dental"
        width={436}
        height={420}
        priority
        className="w-full h-auto max-h-[400px] object-contain drop-shadow-[0_22px_32px_rgba(9,31,91,0.18)]"
      />
    </div>
  ),
});
import {
  ArrowRight,
  Phone,
  Mail,
  Clock,
  UserCheck,
  UserPlus,
  Loader2,
  AlertCircle,
  Menu,
  X,
} from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const SERVICES_ROW_1 = [
  {
    badge: "KONSERVASI & UMUM",
    title: "Dokter Gigi Umum",
    desc: "Pemeriksaan menyeluruh, pembersihan karang, & tambalan estetis sewarna gigi.",
    theme: "navy" as const,
  },
  {
    badge: "SP.ORT · PERAPI GIGI",
    title: "Ortodontis (Sp.Ort)",
    desc: "Pemasangan behel konvensional, self-ligating, hingga clear aligner transparan.",
    theme: "sky" as const,
  },
  {
    badge: "SP.PERIO · JARINGAN GUSI",
    title: "Periodontis (Sp.Perio)",
    desc: "Perawatan gusi berdarah (gingivitis), deep scaling, & jaringan penyangga gigi.",
    theme: "sky-muted" as const,
  },
];

const SERVICES_ROW_2 = [
  {
    badge: "SP.KG · SALURAN AKAR",
    title: "Endodontis (Sp.KG)",
    desc: "Terapi saluran akar, perawatan pulpa nyeri hebat, & konservasi gigi.",
    theme: "frost" as const,
  },
  {
    badge: "SP.PROS · RESTORASI",
    title: "Prostodontis (Sp.Pros)",
    desc: "Gigi tiruan lepasan & permanen, mahkota porselen, serta jembatan gigi.",
    theme: "white" as const,
  },
  {
    badge: "SP.BM · BEDAH ORAL",
    title: "Bedah Mulut (Sp.BM)",
    desc: "Odontektomi gigi bungsu impaksi, implan titanium, & bedah minor.",
    theme: "sky" as const,
  },
  {
    badge: "SP.KGA · PEDIATRIK",
    title: "Dokter Gigi Anak (Sp.KGA)",
    desc: "Perawatan gigi bayi & anak dengan pendekatan tenang tanpa trauma.",
    theme: "white" as const,
  },
];

export default function IntroPage() {
  const router = useRouter();
  const supabase = createClient();

  const containerRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const heroLine1Ref = useRef<HTMLHeadingElement>(null);
  const heroLine2Ref = useRef<HTMLHeadingElement>(null);
  const heroDescRef = useRef<HTMLParagraphElement>(null);
  const heroCtaRef = useRef<HTMLDivElement>(null);
  const heroToothRef = useRef<HTMLDivElement>(null);

  const aboutQuoteRef = useRef<HTMLHeadingElement>(null);
  const servicesTitleRef = useRef<HTMLHeadingElement>(null);
  const bookTitleRef = useRef<HTMLHeadingElement>(null);

  const [activeSection, setActiveSection] = useState<string>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [patientTab, setPatientTab] = useState<"new" | "existing">("new");
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<"male" | "female">("female");
  const [newPhone, setNewPhone] = useState("");
  const [existingPhone, setExistingPhone] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // ─── LENIS SMOOTH SCROLL + GSAP BI-DIRECTIONAL 1-BY-1 REVEALS ───────────
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    const splits: SplitType[] = [];
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. HERO KINETIC TYPOGRAPHY + 3D TOOTH SMOOTH ENTRANCE
        if (heroLine1Ref.current && heroLine2Ref.current) {
          const split1 = new SplitType(heroLine1Ref.current, { types: "chars,words" });
          const split2 = new SplitType(heroLine2Ref.current, { types: "chars,words" });
          splits.push(split1, split2);

          const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });
          heroTl
            .fromTo(
              split1.chars,
              { opacity: 0, y: 42, rotateX: -55, filter: "blur(8px)" },
              {
                opacity: 1,
                y: 0,
                rotateX: 0,
                filter: "blur(0px)",
                duration: 0.8,
                stagger: 0.028,
              }
            )
            .fromTo(
              split2.chars,
              { opacity: 0, y: 42, rotateX: -55, filter: "blur(8px)" },
              {
                opacity: 1,
                y: 0,
                rotateX: 0,
                filter: "blur(0px)",
                duration: 0.8,
                stagger: 0.028,
              },
              "-=0.5"
            )
            .fromTo(
              heroDescRef.current,
              { opacity: 0, y: 20, filter: "blur(4px)" },
              { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.68, ease: "power2.out" },
              "-=0.4"
            )
            .fromTo(
              heroCtaRef.current,
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
              "-=0.45"
            )
            .fromTo(
              heroToothRef.current,
              { opacity: 0, scale: 0.9, y: 26 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 1.0,
                ease: "power3.out",
                clearProps: "transform",
              },
              "-=0.65"
            );
        }

        // 2. SECTION HEADERS (BI-DIRECTIONAL REVEAL)
        const headings = [servicesTitleRef.current, bookTitleRef.current];
        headings.forEach((headingEl) => {
          if (!headingEl) return;
          const splitH = new SplitType(headingEl, { types: "words" });
          splits.push(splitH);

          gsap.set(splitH.words, { opacity: 0, y: 24, filter: "blur(6px)" });
          ScrollTrigger.create({
            trigger: headingEl,
            start: "top 95%",
            end: "bottom 2%",
            onEnter: () =>
              gsap.to(splitH.words, {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.62,
                stagger: 0.045,
                ease: "power3.out",
                overwrite: true,
              }),
            onLeave: () =>
              gsap.to(splitH.words, {
                opacity: 0,
                y: -16,
                filter: "blur(5px)",
                duration: 0.35,
                stagger: 0.02,
                ease: "power2.inOut",
                overwrite: true,
              }),
            onEnterBack: () =>
              gsap.fromTo(
                splitH.words,
                { opacity: 0, y: -18, filter: "blur(6px)" },
                {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  duration: 0.6,
                  stagger: { each: 0.045, from: "end" },
                  ease: "power3.out",
                  overwrite: true,
                }
              ),
            onLeaveBack: () =>
              gsap.to(splitH.words, {
                opacity: 0,
                y: 22,
                filter: "blur(6px)",
                duration: 0.35,
                stagger: { each: 0.02, from: "end" },
                ease: "power2.inOut",
                overwrite: true,
              }),
          });
        });

        // 3. ABOUT QUOTE WORDS STAGGER (BI-DIRECTIONAL)
        if (aboutQuoteRef.current) {
          const splitQuote = new SplitType(aboutQuoteRef.current, { types: "words" });
          splits.push(splitQuote);
          gsap.set(splitQuote.words, { opacity: 0.12, y: 12, filter: "blur(4px)" });

          ScrollTrigger.create({
            trigger: aboutQuoteRef.current,
            start: "top 95%",
            end: "bottom 2%",
            onEnter: () =>
              gsap.to(splitQuote.words, {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.48,
                stagger: 0.028,
                ease: "power2.out",
                overwrite: true,
              }),
            onLeaveBack: () =>
              gsap.to(splitQuote.words, {
                opacity: 0.12,
                y: 12,
                filter: "blur(4px)",
                duration: 0.35,
                stagger: { each: 0.015, from: "end" },
                ease: "power2.inOut",
                overwrite: true,
              }),
            onEnterBack: () =>
              gsap.to(splitQuote.words, {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.48,
                stagger: { each: 0.025, from: "end" },
                ease: "power2.out",
                overwrite: true,
              }),
          });
        }

        // 4. INDIVIDUAL CARDS & SEQUENTIAL BATCHES (MUNCUR 1-PER-1 ATAS & BAWAH)
        const registerSequentialBatch = (
          selector: string,
          staggerStep = 0.14,
          startPos = "top 95%",
          endPos = "bottom 2%"
        ) => {
          const items = gsap.utils.toArray<HTMLElement>(selector);
          if (items.length === 0) return;

          gsap.set(items, {
            opacity: 0,
            y: 34,
            scale: 0.97,
            filter: "blur(8px)",
          });

          ScrollTrigger.batch(items, {
            interval: 0.12,
            start: startPos,
            end: endPos,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                scale: 1,
                filter: "blur(0px)",
                duration: 0.72,
                stagger: staggerStep,
                ease: "power3.out",
                overwrite: true,
              }),
            onLeave: (batch) =>
              gsap.to(batch, {
                opacity: 0,
                y: -22,
                scale: 0.98,
                filter: "blur(6px)",
                duration: 0.42,
                stagger: 0.08,
                ease: "power2.inOut",
                overwrite: true,
              }),
            onEnterBack: (batch) =>
              gsap.fromTo(
                batch,
                { opacity: 0, y: -26, scale: 0.97, filter: "blur(8px)" },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                  duration: 0.72,
                  stagger: { each: staggerStep, from: "end" },
                  ease: "power3.out",
                  overwrite: true,
                }
              ),
            onLeaveBack: (batch) =>
              gsap.to(batch, {
                opacity: 0,
                y: 30,
                scale: 0.97,
                filter: "blur(8px)",
                duration: 0.42,
                stagger: { each: 0.08, from: "end" },
                ease: "power2.inOut",
                overwrite: true,
              }),
          });
        };

        registerSequentialBatch(".reveal-card-pair", 0.18, "top 95%", "bottom 2%");
        registerSequentialBatch(".about-feature-item", 0.14, "top 95%", "bottom 2%");
        registerSequentialBatch(".service-card-item", 0.14, "top 95%", "bottom 2%");
        registerSequentialBatch(".book-reveal-card", 0.18, "top 95%", "bottom 2%");
      });
    }, containerRef);

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 280);

    return () => {
      clearTimeout(refreshTimer);
      mm.revert();
      ctx.revert();
      splits.forEach((s) => {
        try {
          s.revert();
        } catch { }
      });
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // ─── SCROLL SPY NAVBAR ────────────────────────────────────────────────────
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "about", "services", "book-online"];
      const scrollPosition = window.scrollY + 180;
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(`#${id}`, {
        offset: -88,
        duration: 1.2,
      });
    } else {
      const element = document.getElementById(id);
      if (element) {
        const top = element.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  };

  // ─── SUBMIT PASIEN BARU ───────────────────────────────────────────────────
  const handleSubmitNewPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!fullName.trim() || !dateOfBirth || !gender || !newPhone.trim()) {
      setFormError("Nama lengkap, tanggal lahir, jenis kelamin, dan nomor WhatsApp wajib diisi.");
      return;
    }

    setFormLoading(true);
    try {
      const res = await fetch("/api/auth/patient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          full_name: fullName.trim(),
          date_of_birth: dateOfBirth,
          gender,
          phone: newPhone.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "already_registered") {
          setFormError("Nomor WhatsApp sudah terdaftar. Mengalihkan ke tab Pasien Lama...");
          setExistingPhone(newPhone.trim());
          setTimeout(() => {
            setPatientTab("existing");
            setFormError("Nomor Anda sudah tercatat di klinik. Silakan langsung klik 'Masuk ke Dashboard'.");
          }, 1200);
          setFormLoading(false);
          return;
        }

        setFormError(data.message || data.error || "Gagal mendaftarkan akun pasien.");
        setFormLoading(false);
        return;
      }

      if (data.email && data.password) {
        await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
      }

      router.push("/patient/dashboard");
      router.refresh();
    } catch {
      setFormError("Gagal terhubung ke server klinik. Periksa koneksi internet Anda.");
      setFormLoading(false);
    }
  };

  // ─── SUBMIT PASIEN LAMA ───────────────────────────────────────────────────
  const handleSubmitExistingPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!existingPhone.trim()) {
      setFormError("Masukkan nomor WhatsApp terdaftar Anda.");
      return;
    }

    setFormLoading(true);
    try {
      const res = await fetch("/api/auth/patient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "lookup",
          phone: existingPhone.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "not_found") {
          setFormError("Nomor WhatsApp belum terdaftar. Silakan pilih tab 'Pasien Baru'.");
        } else {
          setFormError(data.message || data.error || "Gagal memverifikasi nomor WhatsApp.");
        }
        setFormLoading(false);
        return;
      }

      setFormSuccess(`Selamat datang kembali, ${data.patient?.full_name}! Membuka dasbor pasien...`);

      if (data.email && data.password) {
        await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
      }

      router.push("/patient/dashboard");
      router.refresh();
    } catch {
      setFormError("Gagal terhubung ke server klinik. Periksa koneksi internet Anda.");
      setFormLoading(false);
    }
  };

  const navItems = [
    { id: "home", label: "Beranda" },
    { id: "about", label: "Tentang Kami" },
    { id: "services", label: "Layanan" },
    { id: "book-online", label: "Pesan Online" },
  ];

  const getServiceCardClasses = (theme: "navy" | "sky" | "sky-muted" | "frost" | "white") => {
    switch (theme) {
      case "navy":
        return {
          wrap: "bg-[#091F5B] border border-[#3B63A8] text-white",
          badge: "text-[#BAD6EB]",
          title: "text-white",
          desc: "text-[#BAD6EB]",
        };
      case "sky":
        return {
          wrap: "bg-[#C9DFF1] border border-[#6F96D1] text-[#091F5B]",
          badge: "text-[#091F5B]",
          title: "text-[#091F5B]",
          desc: "text-[#091F5B]/90",
        };
      case "sky-muted":
        return {
          wrap: "bg-[#C9DFF1] border border-[#6F96D1] text-[#091F5B]",
          badge: "text-[#091F5B]",
          title: "text-[#091F5B]",
          desc: "text-[#334155]",
        };
      case "frost":
        return {
          wrap: "bg-[#EDF4FB] border border-[#6F96D1] text-[#091F5B]",
          badge: "text-[#3B63A8]",
          title: "text-[#091F5B]",
          desc: "text-[#475569]",
        };
      default:
        return {
          wrap: "bg-white border border-[#BAD6EB] text-[#091F5B]",
          badge: "text-[#3B63A8]",
          title: "text-[#091F5B]",
          desc: "text-[#475569]",
        };
    }
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[#BAD6EB] text-[#091F5B] font-sans selection:bg-[#3B63A8] selection:text-white"
    >
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 1. FLOATING NAVBAR                                                  */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <header className="sticky top-4 z-50 px-4 sm:px-8 max-w-7xl mx-auto">
        <nav className="bg-white/95 backdrop-blur-md border border-[#BAD6EB] shadow-sm rounded-full px-6 py-3 flex items-center justify-between transition-all">
          <button
            type="button"
            onClick={() => scrollToSection("home")}
            className="flex items-center cursor-pointer text-left"
          >
            <span className="font-heading font-extrabold text-lg sm:text-xl tracking-tight text-[#091F5B]">
              NielCare Dental
            </span>
          </button>

          <div className="hidden md:flex items-center gap-7 text-xs sm:text-sm font-semibold">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative py-1 cursor-pointer transition-colors duration-200 ${activeSection === item.id
                  ? "text-[#3B63A8] font-bold"
                  : "text-[#091F5B] hover:text-[#3B63A8]"
                  }`}
              >
                <span>{item.label}</span>
                {activeSection === item.id && (
                  <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#3B63A8] rounded-full animate-fade-in" />
                )}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center">
            <Link
              href="/login"
              className="inline-flex items-center justify-center bg-[#091F5B] hover:bg-[#112B70] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-200 shadow-xs active:scale-95"
            >
              <span>Masuk Pihak Klinik</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full hover:bg-[#EDF4FB] text-[#091F5B] cursor-pointer"
            aria-label="Buka Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="md:hidden mt-2 bg-white rounded-3xl p-5 border border-[#BAD6EB] shadow-xl space-y-2 animate-fade-in">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`w-full text-left block px-3.5 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${activeSection === item.id
                  ? "text-[#3B63A8] bg-[#EDF4FB] font-bold"
                  : "text-[#091F5B] hover:bg-[#F6F6F6]"
                  }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[#CBE0F1]">
              <Link
                href="/login"
                className="w-full flex items-center justify-center bg-[#091F5B] hover:bg-[#112B70] text-white text-xs font-semibold py-3 rounded-2xl shadow-xs"
              >
                <span>Masuk Pihak Klinik</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 2. HERO SECTION — BERSIH TANPA OVERLAY DI ATAS LATAR #BAD6EB        */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="home" className="w-full pt-8 pb-12 md:pt-12 md:pb-16 overflow-hidden">
        <div className="px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-1">
                <h1
                  ref={heroLine1Ref}
                  className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#091F5B] leading-[1.08]"
                >
                  Senyum Sehat,
                </h1>
                <h1
                  ref={heroLine2Ref}
                  className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#091F5B] leading-[1.08]"
                >
                  Prioritas Utama
                </h1>
              </div>

              <p
                ref={heroDescRef}
                className="text-sm sm:text-base text-[#1E3A5F] max-w-lg leading-relaxed font-medium"
              >
                Perawatan gigi modern dengan analisis keluhan AI instan, dokter gigi spesialis berpengalaman, serta rekam medis elektronik yang aman dan menenangkan.
              </p>

              <div ref={heroCtaRef} className="pt-1 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection("book-online")}
                  className="inline-flex items-center gap-2.5 bg-[#091F5B] hover:bg-[#112B70] text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                >
                  <span>Pesan Janji Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("services")}
                  className="inline-flex items-center gap-2 bg-white hover:bg-[#EDF4FB] text-[#091F5B] border border-[#3B63A8] px-6 py-3.5 rounded-full font-semibold text-sm transition-all duration-200 cursor-pointer"
                >
                  <span>Jelajahi Layanan ↓</span>
                </button>
              </div>
            </div>

            <div
              ref={heroToothRef}
              className="lg:col-span-6 flex items-center justify-center lg:justify-end select-none tooth-stage"
            >
              <HeroTooth3D />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 3. TENTANG KAMI (MISI & 3 KEUNGGULAN PLATFORM MUNCUL 1-PER-1)       */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="about" className="w-full py-10 md:py-14">
        <div className="px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="reveal-card-pair lg:col-span-6 bg-white border border-[#BAD6EB] rounded-3xl p-7 sm:p-9 flex flex-col justify-between shadow-xs">
              <div className="space-y-4">
                <span className="text-[11px] font-bold tracking-wider uppercase text-[#3B63A8] block">
                  TENTANG NIELCARE DENTAL
                </span>
                <h2
                  ref={aboutQuoteRef}
                  className="text-xl sm:text-2xl lg:text-[26px] font-bold text-[#091F5B] leading-snug tracking-tight"
                >
                  Membantu Anda mendapatkan perawatan gigi terbaik secara mudah, cepat, dan profesional demi senyum sehat seumur hidup.
                </h2>
              </div>

              <div className="pt-8">
                <p className="text-sm font-bold text-[#091F5B]">— Andi Daniel</p>
              </div>
            </div>

            <div className="reveal-card-pair lg:col-span-6 bg-white border border-[#BAD6EB] rounded-3xl p-7 sm:p-9 flex flex-col justify-between shadow-xs space-y-4">
              <h3 className="text-lg sm:text-xl font-bold text-[#091F5B] tracking-tight">
                Platform Manajemen Klinik Gigi Modern
              </h3>

              <div className="space-y-3">
                {[
                  {
                    num: "01",
                    title: "Analisis Triase Gejala Berbasis AI",
                    desc: "Menilai urgensi keluhan otomatis & merekomendasikan dokter spesialis tepat.",
                  },
                  {
                    num: "02",
                    title: "Pesan Jadwal Kilat via Nomor WhatsApp",
                    desc: "Daftar pasien baru atau masuk kembali cukup dengan nomor WhatsApp aktif.",
                  },
                  {
                    num: "03",
                    title: "Rekam Medis Elektronik (EMR) Terpadu",
                    desc: "Catatan diagnosa, tindakan, resep dokter, & riwayat biaya transparan.",
                  },
                ].map((feat) => (
                  <div
                    key={feat.num}
                    className="about-feature-item flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F6F6F6] border border-[#CBE0F1]"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#3B63A8] text-white flex items-center justify-center shrink-0 text-xs font-bold tabular-nums">
                      {feat.num}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#091F5B]">{feat.title}</h4>
                      <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 4. 7 SPESIALISASI LAYANAN KLINIS (MUNCUL 1-PER-1 TANPA IKON PANAH)  */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="services" className="w-full py-10 md:py-14">
        <div className="px-4 sm:px-8 max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold tracking-wider uppercase text-[#091F5B] block mb-1">
                LAYANAN KLINIS RESMI
              </span>
              <h2
                ref={servicesTitleRef}
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#091F5B]"
              >
                7 Spesialisasi Dokter Gigi Terintegrasi AI
              </h2>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection("book-online")}
              className="text-xs font-semibold text-[#091F5B] hover:text-[#3B63A8] transition-colors text-left md:text-right cursor-pointer"
            >
              Semua layanan terhubung ke antrean &amp; rekam medis elektronik →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SERVICES_ROW_1.map((srv) => {
              const cls = getServiceCardClasses(srv.theme);
              return (
                <div
                  key={srv.title}
                  className={`service-card-item rounded-3xl p-6 sm:p-7 ${cls.wrap} shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300`}
                >
                  <span className={`text-[11px] font-bold uppercase tracking-wider block ${cls.badge}`}>
                    {srv.badge}
                  </span>
                  <h3 className={`text-lg font-bold mt-2.5 ${cls.title}`}>{srv.title}</h3>
                  <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${cls.desc}`}>
                    {srv.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICES_ROW_2.map((srv) => {
              const cls = getServiceCardClasses(srv.theme);
              return (
                <div
                  key={srv.title}
                  className={`service-card-item rounded-3xl p-6 ${cls.wrap} shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300`}
                >
                  <span className={`text-[11px] font-bold uppercase tracking-wider block ${cls.badge}`}>
                    {srv.badge}
                  </span>
                  <h3 className={`text-base font-bold mt-2 ${cls.title}`}>{srv.title}</h3>
                  <p className={`text-xs mt-2 leading-relaxed ${cls.desc}`}>{srv.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 5. PESAN JADWAL ONLINE (SPLIT NAVY + FORMULIR PASIEN)               */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="book-online" className="w-full py-10 pb-16 md:py-14 md:pb-20">
        <div className="px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="book-reveal-card lg:col-span-5 bg-[#091F5B] border border-[#3B63A8] rounded-3xl p-7 sm:p-9 text-white flex flex-col justify-between shadow-sm">
              <div className="space-y-5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                  PESAN JADWAL ONLINE · TANPA ANTRE LAMA
                </span>
                <h2
                  ref={bookTitleRef}
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-snug"
                >
                  3 Langkah Menuju Perawatan Gigi Tenang
                </h2>
                <div className="space-y-3 pt-2 text-xs sm:text-sm text-[#BAD6EB]">
                  <p>01 &nbsp; Daftar atau masuk cukup pakai nomor WhatsApp aktif</p>
                  <p>02 &nbsp; Ceritakan keluhan ke AI untuk rekomendasi spesialis tepat</p>
                  <p>03 &nbsp; Pilih jam praktik tersedia &amp; konfirmasi janji dalam detik</p>
                </div>
              </div>

              <div className="pt-8 border-t border-[#3B63A8]/60 mt-8">
                <p className="text-xs font-medium text-[#BAD6EB]">
                  ID Pasien Resmi: Nomor WhatsApp Terverifikasi · Aman &amp; Rahasia
                </p>
              </div>
            </div>

            <div className="book-reveal-card lg:col-span-7 bg-white border border-[#BAD6EB] rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-center">
              <div className="grid grid-cols-2 p-1 bg-[#F6F6F6] border border-[#BAD6EB] rounded-2xl mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setPatientTab("new");
                    setFormError("");
                    setFormSuccess("");
                  }}
                  className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${patientTab === "new"
                    ? "bg-[#091F5B] text-white shadow-xs"
                    : "text-[#091F5B] hover:bg-[#EDF4FB]"
                    }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ Pasien Baru</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPatientTab("existing");
                    setFormError("");
                    setFormSuccess("");
                  }}
                  className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${patientTab === "existing"
                    ? "bg-[#091F5B] text-white shadow-xs"
                    : "text-[#091F5B] hover:bg-[#EDF4FB]"
                    }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>✓ Pasien Lama [Cukup No HP]</span>
                </button>
              </div>

              {formError && (
                <div className="flex items-center gap-2 text-xs text-[#9E333E] bg-[#FBF0F1] border border-[#E9B3B8] rounded-xl p-3.5 mb-4 font-medium">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-center gap-2 text-xs text-[#091F5B] bg-[#EDF4FB] border border-[#BAD6EB] rounded-xl p-3.5 mb-4 font-semibold">
                  <UserCheck className="h-4 w-4 shrink-0 text-[#3B63A8]" />
                  <span>{formSuccess}</span>
                </div>
              )}

              {patientTab === "new" ? (
                <form onSubmit={handleSubmitNewPatient} className="space-y-4" autoComplete="off">
                  <div>
                    <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                      Nama Lengkap * (sesuai kartu identitas)
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Contoh: Andi Daniel"
                      className="w-full px-4 py-3 rounded-xl text-xs sm:text-sm bg-[#F6F6F6] border border-[#BAD6EB] focus:outline-none focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 focus:bg-white transition-all text-[#091F5B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                        Tanggal Lahir *
                      </label>
                      <input
                        type="date"
                        required
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl text-xs sm:text-sm bg-[#F6F6F6] border border-[#BAD6EB] focus:outline-none focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 focus:bg-white transition-all text-[#091F5B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                        Jenis Kelamin *
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value as "male" | "female")}
                        className="w-full px-4 py-3 rounded-xl text-xs sm:text-sm bg-[#F6F6F6] border border-[#BAD6EB] focus:outline-none focus:border-[#3B63A8] focus:ring-2 focus:ring-[#3B63A8]/20 focus:bg-white transition-all text-[#091F5B] h-[46px]"
                      >
                        <option value="female">Perempuan</option>
                        <option value="male">Laki-laki</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                      Nomor WhatsApp Aktif * (Format: 08xx-xxxx-xxxx)
                    </label>
                    <input
                      type="tel"
                      required
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="081244790007"
                      className="w-full px-4 py-3 rounded-xl text-xs sm:text-sm bg-white border border-[#3B63A8] focus:outline-none focus:ring-2 focus:ring-[#3B63A8]/25 transition-all text-[#091F5B] tabular-nums"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={formLoading}
                    className="w-full h-12 px-6 bg-[#091F5B] hover:bg-[#112B70] active:scale-[0.99] text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {formLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Mendaftarkan...
                      </>
                    ) : (
                      <>
                        Daftar &amp; Masuk Dashboard <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSubmitExistingPatient} className="space-y-4" autoComplete="off">
                  <div>
                    <label className="text-xs font-semibold text-[#091F5B] block mb-1.5">
                      Nomor WhatsApp Terdaftar *
                    </label>
                    <input
                      type="tel"
                      required
                      value={existingPhone}
                      onChange={(e) => setExistingPhone(e.target.value)}
                      placeholder="Contoh: 081244790007"
                      className="w-full px-4 py-3 rounded-xl text-xs sm:text-sm bg-white border border-[#3B63A8] focus:outline-none focus:ring-2 focus:ring-[#3B63A8]/25 transition-all text-[#091F5B] tabular-nums"
                    />
                    <p className="text-xs text-[#475569] mt-2.5 bg-[#F6F6F6] p-3.5 rounded-xl border border-[#CBE0F1] leading-relaxed">
                      Sistem mencocokkan nomor WhatsApp Anda secara otomatis dan membuka profil rekam medis tanpa kata sandi tambahan.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={formLoading}
                    className="w-full h-12 px-6 bg-[#091F5B] hover:bg-[#112B70] active:scale-[0.99] text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {formLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Memeriksa Data Pasien...
                      </>
                    ) : (
                      <>
                        Masuk ke Dashboard <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 6. FOOTER PENUH MIDNIGHT NAVY (#091F5B)                             */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <footer className="w-full bg-[#091F5B] text-white pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8">
            <div className="md:col-span-5 space-y-3">
              <span className="font-heading font-extrabold text-2xl tracking-tight text-white block">
                NielCare Dental
              </span>
              <p className="text-xs sm:text-sm text-[#BAD6EB] leading-relaxed max-w-md">
                Klinik perawatan gigi modern berbasis teknologi AI triase dan rekam medis elektronik untuk kenyamanan dan ketenangan pasien.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB] block">
                HUBUNGI KAMI
              </span>
              <div className="space-y-2 text-xs sm:text-sm text-white">
                <a
                  href="tel:081244790007"
                  className="flex items-center gap-2 hover:text-[#BAD6EB] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#BAD6EB] shrink-0" />
                  <span>Telepon / WhatsApp: 081244790007</span>
                </a>
                <a
                  href="mailto:neyy0127@gmail.com"
                  className="flex items-center gap-2 hover:text-[#BAD6EB] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#BAD6EB] shrink-0" />
                  <span>Email: neyy0127@gmail.com</span>
                </a>
                <a
                  href="https://instagram.com/andniell_"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:text-[#BAD6EB] transition-colors"
                >
                  <InstagramIcon className="w-3.5 h-3.5 text-[#BAD6EB] shrink-0" />
                  <span>Instagram: @andniell_</span>
                </a>
              </div>
            </div>

            <div className="md:col-span-4">
              <div className="bg-[#112B70] border border-[#3B63A8] rounded-2xl p-5 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#BAD6EB]" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#BAD6EB]">
                    JAM PRAKTIK KLINIK
                  </span>
                </div>
                <div className="space-y-1.5 text-xs sm:text-sm tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-white">Minggu – Kamis</span>
                    <span className="font-semibold text-white">08:00 – 17:00 WIB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white">Jumat</span>
                    <span className="font-semibold text-white">08:00 – 16:00 WIB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#FCA5A5] font-semibold">Sabtu</span>
                    <span className="text-[#FCA5A5] font-semibold">Tutup</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#3B63A8] flex flex-wrap items-center justify-between gap-4 text-xs text-[#BAD6EB]">
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToSection("about")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Tentang Kami
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("services")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Layanan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("book-online")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Pesan Online
              </button>
              <Link href="/login" className="hover:text-white transition-colors">
                Masuk Portal
              </Link>
            </div>
            <p>© {new Date().getFullYear()} NielCare Dental. Dirancang dengan standar aksesibilitas WCAG 2.2 AA.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
