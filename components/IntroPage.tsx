"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import {
  ArrowRight,
  Phone,
  Mail,
  Clock,
  UserCheck,
  UserPlus,
  Loader2,
  AlertCircle,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function InstagramIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
    </svg>
  );
}

export default function IntroPage() {
  const router = useRouter();
  const supabase = createClient();

  // Root container ref for GSAP scope
  const containerRef = useRef<HTMLDivElement>(null);

  // Lenis instance ref
  const lenisRef = useRef<Lenis | null>(null);

  // DOM refs for GSAP + Split-Type animations
  const videoElementRef = useRef<HTMLVideoElement>(null);
  const heroLine1Ref = useRef<HTMLHeadingElement>(null);
  const heroLine2Ref = useRef<HTMLHeadingElement>(null);
  const heroDescRef = useRef<HTMLParagraphElement>(null);
  const heroCtaRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLDivElement>(null);

  const aboutTitleRef = useRef<HTMLHeadingElement>(null);
  const aboutQuoteRef = useRef<HTMLHeadingElement>(null);

  const servicesTitleRef = useRef<HTMLHeadingElement>(null);
  const bookTitleRef = useRef<HTMLHeadingElement>(null);
  const bookCardRef = useRef<HTMLDivElement>(null);

  // Active section indicator state
  const [activeSection, setActiveSection] = useState<string>("home");

  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Form Booking Online State (Pasien Baru vs Pasien Lama)
  const [patientTab, setPatientTab] = useState<"new" | "existing">("new");
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [newPhone, setNewPhone] = useState("");
  const [existingPhone, setExistingPhone] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Autoplay video secara eksplisit pada DOM element
  useEffect(() => {
    if (videoElementRef.current) {
      videoElementRef.current.defaultMuted = true;
      videoElementRef.current.muted = true;
      videoElementRef.current.play().catch(() => {});
    }
  }, []);

  // ─── 1. LENIS SMOOTH SCROLLING & GSAP + SPLIT-TYPE INTEGRATION ───────────
  useEffect(() => {
    // Inisialisasi Lenis Smooth Scrolling (khusus Landing Page)
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    // Sinkronisasi Lenis dengan GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    // Kumpulan instance SplitType untuk lifecycle cleanup
    const splits: SplitType[] = [];

    // GSAP Context untuk isolasi animasi & safe unmounting
    const ctx = gsap.context(() => {
      // ─── HERO KINETIC TYPOGRAPHY DENGAN SPLIT-TYPE ───
      if (heroLine1Ref.current && heroLine2Ref.current) {
        const split1 = new SplitType(heroLine1Ref.current, { types: "chars,words" });
        const spanEls = heroLine2Ref.current.querySelectorAll("span");
        const split2 = new SplitType(spanEls.length > 0 ? spanEls : heroLine2Ref.current, {
          types: "chars,words",
        });
        splits.push(split1, split2);

        const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });

        heroTl
          .fromTo(
            split1.chars,
            { opacity: 0, y: 48, rotateX: -65, filter: "blur(10px)" },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              filter: "blur(0px)",
              duration: 0.85,
              stagger: 0.03,
            }
          )
          .fromTo(
            split2.chars,
            { opacity: 0, y: 48, rotateX: -65, filter: "blur(10px)" },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              filter: "blur(0px)",
              duration: 0.85,
              stagger: 0.03,
            },
            "-=0.55"
          )
          .fromTo(
            heroDescRef.current,
            { opacity: 0, y: 22 },
            { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
            "-=0.4"
          )
          .fromTo(
            heroCtaRef.current,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
            "-=0.45"
          )
          .fromTo(
            heroVideoRef.current,
            { opacity: 0, scale: 0.92, y: 30 },
            { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: "power3.out" },
            "-=0.7"
          );
      }

      // ─── SECTION HEADERS SPLIT-TYPE REVEALS ───
      const headerElements = [aboutTitleRef.current, servicesTitleRef.current, bookTitleRef.current];
      headerElements.forEach((headingEl) => {
        if (!headingEl) return;
        const splitHeader = new SplitType(headingEl, { types: "chars,words" });
        splits.push(splitHeader);

        gsap.fromTo(
          splitHeader.chars,
          { opacity: 0, y: 32, filter: "blur(6px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.75,
            stagger: 0.022,
            ease: "power3.out",
            scrollTrigger: {
              trigger: headingEl,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      });

      // ─── ABOUT MISSION QUOTE WORDS STAGGER REVEAL ───
      if (aboutQuoteRef.current) {
        const splitQuote = new SplitType(aboutQuoteRef.current, { types: "words" });
        splits.push(splitQuote);

        gsap.fromTo(
          splitQuote.words,
          { opacity: 0.15, y: 14, filter: "blur(4px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.5,
            stagger: 0.025,
            ease: "power2.out",
            scrollTrigger: {
              trigger: aboutQuoteRef.current,
              start: "top 82%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      // ─── ABOUT SYSTEM FEATURE CARDS STAGGER (01, 02, 03) ───
      gsap.fromTo(
        ".about-feature-item",
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".about-feature-item",
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );

      // ─── OUR SERVICES CARDS STAGGER (6 items) ───
      gsap.fromTo(
        ".service-card-item",
        { opacity: 0, y: 40, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "#services",
            start: "top 78%",
            toggleActions: "play none none none",
          },
        }
      );

      // ─── BOOK ONLINE CARD SMOOTH ENTRANCE ───
      if (bookCardRef.current) {
        gsap.fromTo(
          bookCardRef.current,
          { opacity: 0, y: 40, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: bookCardRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, containerRef);

    // Refresh ScrollTrigger setelah kalkulasi layout siap
    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);

    // Cleanup saat unmount: bersihkan listener, ticker, GSAP tweens, & Lenis
    return () => {
      clearTimeout(refreshTimer);
      ctx.revert();
      splits.forEach((s) => {
        try {
          s.revert();
        } catch {}
      });
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // ─── 2. SCROLL SPY TO UPDATE ACTIVE NAVBAR INDICATOR ─────────────────────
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

  // ─── 3. SMOOTH SCROLL VIA LENIS (FALLBACK NATIVE JIKA NON-AKTIF) ──────────
  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(`#${id}`, {
        offset: -85,
        duration: 1.2,
      });
    } else {
      const element = document.getElementById(id);
      if (element) {
        const top = element.getBoundingClientRect().top + window.scrollY - 85;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  };

  // ─── 4. SUBMIT PASIEN BARU ───────────────────────────────────────────────
  const handleSubmitNewPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!fullName.trim() || !dateOfBirth || !gender || !newPhone.trim()) {
      setFormError("Full name, date of birth, gender, and phone number are required.");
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
          setFormError("Phone number already registered. Redirecting to Returning Patient...");
          setExistingPhone(newPhone.trim());
          setTimeout(() => {
            setPatientTab("existing");
            setFormError("Your phone number is already registered in the system. Simply click 'Enter Dashboard'.");
          }, 1200);
          setFormLoading(false);
          return;
        }

        setFormError(data.message || data.error || "Failed to register patient.");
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
      setFormError("Failed to connect to clinic server. Please check your internet connection.");
      setFormLoading(false);
    }
  };

  // ─── 5. SUBMIT RETURNING PATIENT ──────────────────────────────────────────
  const handleSubmitExistingPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!existingPhone.trim()) {
      setFormError("Please enter your phone number.");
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
          setFormError("Phone number not registered. Please switch to 'New Patient' to register.");
        } else {
          setFormError(data.message || data.error || "Failed to verify phone number.");
        }
        setFormLoading(false);
        return;
      }

      setFormSuccess(`Welcome back, ${data.patient?.full_name}! Loading your dashboard...`);

      if (data.email && data.password) {
        await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
      }

      router.push("/patient/dashboard");
      router.refresh();
    } catch {
      setFormError("Failed to connect to clinic server. Please check your internet connection.");
      setFormLoading(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900"
    >
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 1. FLOATING GLASSMORPHISM NAVBAR DENGAN INDIKATOR AKTIF              */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <header className="sticky top-4 z-50 px-4 sm:px-8 max-w-7xl mx-auto">
        <nav className="bg-white/70 backdrop-blur-xl border border-white/60 shadow-lg shadow-emerald-950/5 rounded-full px-6 py-3 flex items-center justify-between transition-all">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => scrollToSection("home")}
            className="flex items-center group cursor-pointer text-left"
          >
            <span className="font-bold text-xl tracking-tight text-slate-900 transition-colors group-hover:text-emerald-700">
              Niel<span className="text-emerald-600 font-extrabold">Care</span>
            </span>
          </button>

          {/* Center Links (Desktop) */}
          <div className="hidden md:flex items-center gap-7 text-xs font-semibold">
            {[
              { id: "home", label: "Home" },
              { id: "about", label: "About" },
              { id: "services", label: "Our Service" },
              { id: "book-online", label: "Book Online" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative py-1 cursor-pointer transition-colors duration-200 ${
                  activeSection === item.id
                    ? "text-emerald-700 font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>{item.label}</span>
                {activeSection === item.id && (
                  <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-emerald-600 rounded-full animate-fade-in" />
                )}
              </button>
            ))}
          </div>

          {/* Right Action: Doctor & Admin Login */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-all duration-200 shadow-xs active:scale-95"
            >
              <span>Doctor & Admin Login</span>
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full hover:bg-slate-100 text-slate-700 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 bg-white/90 backdrop-blur-xl rounded-3xl p-5 border border-white/80 shadow-xl space-y-2 animate-fade-in">
            {[
              { id: "home", label: "Home" },
              { id: "about", label: "About" },
              { id: "services", label: "Our Service" },
              { id: "book-online", label: "Book Online" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`w-full text-left block px-3 py-2 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                  activeSection === item.id
                    ? "text-emerald-700 bg-emerald-50/70 font-bold"
                    : "text-slate-700 hover:text-emerald-700"
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-slate-100">
              <Link
                href="/login"
                className="w-full flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-3 rounded-2xl shadow-xs"
              >
                <span>Doctor & Admin Login</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 2. HERO SECTION (HOME - GSAP + SPLIT-TYPE TEXT & 3D DENTAL VIDEO)    */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section
        id="home"
        className="relative w-full bg-white border-b border-slate-200/80 overflow-hidden"
      >
        <div className="min-h-[calc(100vh-5rem)] flex items-center py-8 md:py-12 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
            {/* Left Text Content with GSAP + Split-Type Headline */}
            <div className="lg:col-span-5 space-y-6 z-10">
              <div className="space-y-1 min-h-[120px] sm:min-h-[160px] md:min-h-[190px] flex flex-col justify-center">
                <h1
                  ref={heroLine1Ref}
                  className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.05]"
                >
                  Your Smile,
                </h1>
                <h1
                  ref={heroLine2Ref}
                  className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.05]"
                >
                  <span className="text-emerald-600">Our</span>{" "}
                  <span className="text-slate-900">Priority</span>
                </h1>
              </div>

              <p
                ref={heroDescRef}
                className="text-base sm:text-lg text-slate-600 max-w-md leading-relaxed font-normal"
              >
                Welcome to NielCare. Get the best dental care easily, quickly, and professionally.
              </p>

              <div ref={heroCtaRef} className="pt-2 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection("book-online")}
                  className="inline-flex items-center gap-3 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-full font-semibold text-sm transition-all duration-300 shadow-md shadow-emerald-600/25 active:scale-95 group cursor-pointer"
                >
                  <span>Book Now</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("about")}
                  className="text-xs sm:text-sm font-semibold text-slate-700 hover:text-emerald-700 px-5 py-4 transition-colors cursor-pointer"
                >
                  Explore Clinic &darr;
                </button>
              </div>
            </div>

            {/* Right Visual: Seamless 3D Floating Tooth */}
            <div
              ref={heroVideoRef}
              className="lg:col-span-7 relative flex items-center justify-center lg:justify-end select-none"
            >
              {/* Soft ambient contrast glow di belakang video gigi */}
              <div
                aria-hidden="true"
                className="absolute inset-0 max-w-xl mx-auto rounded-full bg-radial from-emerald-100/35 via-teal-50/15 to-transparent blur-3xl pointer-events-none scale-110"
              />

              <div
                className="w-full max-w-xl lg:max-w-2xl xl:max-w-3xl flex items-center justify-center relative"
                style={{
                  maskImage:
                    "radial-gradient(ellipse 75% 75% at 50% 50%, #000 45%, rgba(0,0,0,0.85) 60%, transparent 84%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 75% 75% at 50% 50%, #000 45%, rgba(0,0,0,0.85) 60%, transparent 84%)",
                }}
              >
                <video
                  ref={videoElementRef}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  onLoadedMetadata={(e) => {
                    const v = e.currentTarget;
                    v.muted = true;
                    v.play().catch(() => {});
                  }}
                  className="w-full h-auto max-h-[580px] object-contain transition-all duration-500"
                  style={{
                    mixBlendMode: "multiply",
                    filter: "contrast(1.16) brightness(1.08) drop-shadow(0 20px 30px rgba(0, 0, 0, 0.08))",
                  }}
                >
                  <source src="/videos/gemini_generated_video_1e5ea4ae.mp4" type="video/mp4" />
                  <source src="/gemini_generated_video_1e5ea4ae.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 3. ABOUT SECTION (MISSION QUOTE & SYSTEM CARDS)                     */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="about" className="w-full bg-[#f8fafc] border-b border-slate-200/90 py-20 md:py-28">
        <div className="px-4 sm:px-8 max-w-7xl mx-auto">
          <h2
            ref={aboutTitleRef}
            className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-10"
          >
            About
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Card: Mission Quote by Andi Daniel with Split-Type Words Reveal */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 flex flex-col justify-between shadow-xs">
              <div className="space-y-6">
                <h3
                  ref={aboutQuoteRef}
                  className="text-2xl sm:text-3xl md:text-4xl font-semibold text-slate-900 leading-snug tracking-tight min-h-[140px] sm:min-h-[160px]"
                >
                  Help you achieve the best dental care easily, quickly, and professionally for a{" "}
                  <span className="text-emerald-600 font-bold">
                    lifetime of healthy, confident smiles.
                  </span>
                </h3>
              </div>

              <div className="pt-8 text-right">
                <p className="text-sm font-bold text-slate-800 tracking-wide">— Andi Daniel</p>
              </div>
            </div>

            {/* Right Card: Modern Clinic Management System Explanation */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 flex flex-col justify-between shadow-xs space-y-6">
              <div className="space-y-5">
                <h4 className="text-lg font-bold text-slate-900 tracking-tight">
                  Modern Clinic Management System by NielCare
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  An integrated dental healthcare platform delivering efficiency and seamless access for patients and medical staff:
                </p>

                <div className="space-y-3.5 pt-1">
                  <div className="about-feature-item flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 text-xs font-bold">
                      01
                    </div>
                    <div>
                      <h5 className="text-xs sm:text-sm font-bold text-slate-800">AI Symptom Triage Analysis</h5>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        Automated AI-driven initial assessment to determine urgency levels and recommend the most suitable dental specialist.
                      </p>
                    </div>
                  </div>

                  <div className="about-feature-item flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 text-xs font-bold">
                      02
                    </div>
                    <div>
                      <h5 className="text-xs sm:text-sm font-bold text-slate-800">Fast Booking via Phone Number</h5>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        Streamlined new patient registration and instant return bookings with just a phone number—no password needed.
                      </p>
                    </div>
                  </div>

                  <div className="about-feature-item flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 text-xs font-bold">
                      03
                    </div>
                    <div>
                      <h5 className="text-xs sm:text-sm font-bold text-slate-800">Electronic Medical Records (EMR)</h5>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        Centralized and secure recording of odontograms, diagnostic history, clinical procedures, and doctor schedules.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 4. OUR SERVICE SECTION (7 LAYANAN RESMI DENGAN STAGGER MOTION)       */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="services" className="w-full bg-[#f0fdf4]/50 border-b border-emerald-100 py-20 md:py-28">
        <div className="px-4 sm:px-8 max-w-7xl mx-auto">
          <h2
            ref={servicesTitleRef}
            className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-10"
          >
            Our Services
          </h2>

          {/* Grid Kartu Layanan Resmi NielCare */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                id: "Orthodontist",
                title: "Orthodontics",
                desc: "Conventional braces and clear transparent dental aligners.",
              },
              {
                id: "Periodontist",
                title: "Periodontics",
                desc: "Gum health care, gingivitis treatment, and deep scaling tartar cleaning.",
              },
              {
                id: "Endodontist",
                title: "Endodontics",
                desc: "Root canal therapy, deep cavity pulp care, and tooth conservation.",
              },
              {
                id: "Prosthodontist",
                title: "Prosthodontics",
                desc: "Removable & permanent dentures, crowns, bridges, and restorations.",
              },
              {
                id: "Oral Surgeon",
                title: "Oral Surgery",
                desc: "Wisdom tooth extraction (odontectomy), permanent titanium dental implants, and minor oral surgery.",
              },
              {
                id: "Pediatric Dentist",
                title: "Pediatric Dentistry",
                desc: "Specialized dental care for infants and children with a friendly, trauma-free approach.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="service-card-item bg-white border border-emerald-200/80 rounded-3xl p-6 sm:p-7 text-left shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <h4 className="font-bold text-lg text-slate-800">
                  {item.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 mt-2.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 5. BOOK ONLINE NOW SECTION (FORMULIR TRANSAKSI PASIEN CEPAT)        */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="book-online" className="w-full bg-[#f8fafc] border-b border-slate-200 py-20 md:py-28">
        <div className="px-4 sm:px-8 max-w-7xl mx-auto">
          <div
            ref={bookCardRef}
            className="max-w-xl mx-auto bg-white border border-emerald-200/90 rounded-3xl p-6 sm:p-10 shadow-lg"
          >
            {/* Form Header */}
            <div className="text-center mb-6">
              <h2
                ref={bookTitleRef}
                className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              >
                Book Online Now
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                Your phone number serves as your unique patient ID at NielCare Dental.
              </p>
            </div>

            {/* Tab Selector: New Patient vs Returning Patient */}
            <div className="grid grid-cols-2 p-1.5 bg-slate-100 rounded-2xl mb-6 border border-slate-200/80">
              <button
                type="button"
                onClick={() => {
                  setPatientTab("new");
                  setFormError("");
                  setFormSuccess("");
                }}
                className={`py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  patientTab === "new"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>New Patient</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPatientTab("existing");
                  setFormError("");
                  setFormSuccess("");
                }}
                className={`py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  patientTab === "existing"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Returning Patient</span>
              </button>
            </div>

            {/* Alerts */}
            {formError && (
              <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl p-3.5 mb-5 animate-fade-in">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 mb-5 animate-fade-in">
                <UserCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{formSuccess}</span>
              </div>
            )}

            {/* FORM NEW PATIENT */}
            {patientTab === "new" && (
              <form onSubmit={handleSubmitNewPatient} className="space-y-4" autoComplete="off">
                <div>
                  <label className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., John Doe"
                    className="w-full px-4 py-3 rounded-2xl text-xs sm:text-sm bg-slate-50 border border-slate-200 focus:outline-hidden focus:border-emerald-600 focus:bg-white transition-all text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase block mb-1">
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      required
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl text-xs sm:text-sm bg-slate-50 border border-slate-200 focus:outline-hidden focus:border-emerald-600 focus:bg-white transition-all text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase block mb-1">
                      Gender *
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as "male" | "female")}
                      className="w-full px-4 py-3 rounded-2xl text-xs sm:text-sm bg-slate-50 border border-slate-200 focus:outline-hidden focus:border-emerald-600 focus:bg-white transition-all text-slate-800 h-[46px]"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase block mb-1">
                    Phone Number (WhatsApp) *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="08123456789"
                      className="w-full pl-11 pr-4 py-3 rounded-2xl text-xs sm:text-sm bg-slate-50 border border-slate-200 focus:outline-hidden focus:border-emerald-600 focus:bg-white transition-all text-slate-800"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white text-xs sm:text-sm font-bold rounded-2xl transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 mt-2 cursor-pointer"
                >
                  {formLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Registering...
                    </>
                  ) : (
                    <>
                      Register & Enter Dashboard <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* FORM RETURNING PATIENT */}
            {patientTab === "existing" && (
              <form onSubmit={handleSubmitExistingPatient} className="space-y-4" autoComplete="off">
                <div>
                  <label className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase block mb-1">
                    Registered Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={existingPhone}
                      onChange={(e) => setExistingPhone(e.target.value)}
                      placeholder="e.g., 08123456789"
                      className="w-full pl-11 pr-4 py-3 rounded-2xl text-xs sm:text-sm bg-slate-50 border border-slate-200 focus:outline-hidden focus:border-emerald-600 focus:bg-white transition-all text-slate-800"
                    />
                  </div>
                  <p className="text-[11px] text-slate-600 mt-2 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                    The system searches your number in the database and automatically retrieves your profile—no name entry or password required.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white text-xs sm:text-sm font-bold rounded-2xl transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 mt-2 cursor-pointer"
                >
                  {formLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Searching Patient Data...
                    </>
                  ) : (
                    <>
                      Enter Dashboard <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 6. FOOTER / BOTTOM PAGE                                             */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <footer className="w-full bg-slate-100 text-slate-700 pt-16 pb-12 border-t-2 border-emerald-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-12">
            {/* Brand & Description */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center">
                <span className="font-bold text-2xl tracking-tight text-slate-900">
                  Niel<span className="text-emerald-600 font-extrabold">Care</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm">
                NielCare Dental Clinic provides modern dental healthcare powered by AI triage technology, ensuring comfortable, prompt, and professional care.
              </p>
            </div>

            {/* Contact Details */}
            <div className="md:col-span-3 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">
                Contact Us
              </span>
              <div className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                <a
                  href="tel:081244790007"
                  className="flex items-center gap-2.5 hover:text-emerald-700 transition-colors"
                >
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">081244790007</span>
                </a>
                <a
                  href="mailto:neyy0127@gmail.com"
                  className="flex items-center gap-2.5 hover:text-emerald-700 transition-colors"
                >
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">neyy0127@gmail.com</span>
                </a>
                <a
                  href="https://instagram.com/andniell_"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 hover:text-emerald-700 transition-colors"
                >
                  <InstagramIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">@andniell_</span>
                </a>
              </div>
            </div>

            {/* Clinic Hours */}
            <div className="md:col-span-4 space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Clinic Hours
                </span>
              </div>
              <div className="space-y-2 text-xs sm:text-sm text-slate-700 max-w-[280px]">
                <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
                  <span className="text-slate-600 font-medium">Sunday - Thursday</span>
                  <span className="font-semibold text-slate-900">8am - 5pm</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
                  <span className="text-slate-600 font-medium">Friday</span>
                  <span className="font-semibold text-slate-900">8am - 4pm</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-600 font-medium">Saturday</span>
                  <span className="font-semibold text-rose-600">Closed</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links Nav */}
          <div className="pt-8 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-500">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => scrollToSection("about")}
                className="hover:text-emerald-700 transition-colors cursor-pointer"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("services")}
                className="hover:text-emerald-700 transition-colors cursor-pointer"
              >
                Our Services
              </button>
              <a
                href="https://instagram.com/andniell_"
                target="_blank"
                rel="noreferrer"
                className="hover:text-emerald-700 transition-colors flex items-center gap-1.5"
              >
                <InstagramIcon className="w-3.5 h-3.5" /> Instagram (@andniell_)
              </a>
            </div>
            <p className="text-slate-500">&copy; {new Date().getFullYear()} NielCare Dental. Built by a human who cares for your teeth.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
