// scripts/test-ins021-blue-navy-redesign.mjs
// Automated verification for INS-021: Clean & Fresh Blue-Navy Redesign,
// Bidirectional 1-by-1 Stagger Scroll Motion (Lenis + GSAP + SplitType),
// Porcelain 3D Tooth Asset, & Multi-Portal Design Token Integrity (TC-WB-012)

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

console.log("=== TC-WB-012: Verification of INS-021 Blue-Navy Redesign & Motion ===");

let assertions = 0;
const root = process.cwd();

function read(relPath) {
  const fullPath = path.resolve(root, relPath);
  assert.ok(fs.existsSync(fullPath), `File harus ada: ${relPath}`);
  assertions++;
  return fs.readFileSync(fullPath, "utf-8");
}

// 1. Verify porcelain 3D tooth image asset
const toothImgPath = path.resolve(root, "public", "images", "tooth-3d.png");
assert.ok(fs.existsSync(toothImgPath), "Aset 3D gigi PNG harus ada di public/images/tooth-3d.png");
assertions++;
const toothSize = fs.statSync(toothImgPath).size;
assert.ok(toothSize > 100_000, `Aset tooth-3d.png harus valid (>100KB), aktual: ${toothSize} bytes`);
assertions++;
console.log(`✔ public/images/tooth-3d.png terverifikasi (${toothSize} bytes).`);

// 2. Verify typography & Blue-Navy root tokens in layout.tsx & globals.css
const layoutCss = read("app/layout.tsx");
assert.ok(layoutCss.includes("Poppins") && layoutCss.includes("Inter"), "layout.tsx harus memuat font Poppins dan Inter");
assert.ok(layoutCss.includes("--font-poppins") && layoutCss.includes("--font-inter"), "layout.tsx harus mendefinisikan CSS variables font");
assert.ok(layoutCss.includes("#F6F6F6") && layoutCss.includes("#091F5B"), "layout.tsx body harus menerapkan canvas #F6F6F6 dan ink #091F5B");
assertions += 3;

const globalsCss = read("app/globals.css");
for (const hex of ["#F6F6F6", "#FFFFFF", "#BAD6EB", "#EDF4FB", "#3B63A8", "#6F96D1", "#091F5B"]) {
  assert.ok(globalsCss.toUpperCase().includes(hex), `globals.css harus mendefinisikan token warna ${hex}`);
  assertions++;
}
assert.ok(globalsCss.includes("lenis/dist/lenis.css"), "globals.css harus mengimpor lenis.css");
assertions++;
console.log("✔ Foundation typography (Poppins + Inter) & token Blue-Navy di layout.tsx + globals.css lolos.");

// 3. Verify Landing Page (components/IntroPage.tsx) matches approved + user-revised FigCraft design & bidirectional stagger
const intro = read("components/IntroPage.tsx");
assert.ok(intro.includes("/images/tooth-3d.png"), "IntroPage harus menampilkan /images/tooth-3d.png");
assert.ok(intro.includes("#BAD6EB"), "Hero IntroPage harus menggunakan latar belakang Ice Sky #BAD6EB");
assert.ok(intro.includes("bg-[#091F5B]"), "Footer & CTA utama IntroPage harus menggunakan Midnight Navy #091F5B");
assert.ok(intro.includes("Lenis"), "IntroPage harus menggunakan Lenis smooth scroll");
assert.ok(intro.includes("ScrollTrigger.batch"), "IntroPage harus menggunakan ScrollTrigger.batch untuk kemunculan kartu 1 per 1");
assert.ok(intro.includes("onEnter") && intro.includes("onEnterBack"), "ScrollTrigger.batch harus mendukung scroll turun (onEnter) dan naik kembali (onEnterBack)");
assert.ok(intro.includes("stagger:"), "ScrollTrigger.batch harus mengatur stagger per item agar muncul 1 per 1");
assert.ok(intro.includes("prefers-reduced-motion"), "IntroPage harus menghormati preferensi aksesibilitas prefers-reduced-motion");
assert.ok(intro.includes("ctx.revert()") && intro.includes("lenis.destroy()"), "IntroPage harus membersihkan animasi & Lenis saat unmount");
assert.ok(intro.includes("/api/auth/patient"), "IntroPage tetap terhubung ke endpoint booking cepat pasien /api/auth/patient");
assertions += 10;
console.log("✔ IntroPage.tsx (FigCraft Board 210 + bidirectional 1-by-1 stagger motion) lolos.");

// 4. Verify Auth pages (Login & Register) & DEC-006 compliance
const loginPage = read("app/login/page.tsx");
assert.ok(loginPage.includes("#091F5B") && loginPage.includes("#F6F6F6"), "app/login harus menerapkan palet Blue-Navy");
assert.ok(!loginPage.includes("Pemilik Klinik") && !loginPage.includes("select role"), "app/login wajib mematuhi DEC-006 (tidak memaparkan pilihan role/owner di UI)");
assert.ok(loginPage.includes("supabase.auth.signInWithPassword"), "app/login tetap menggunakan autentikasi Supabase");
assertions += 3;

const registerPage = read("app/register/page.tsx");
assert.ok(registerPage.includes("#091F5B") && registerPage.includes("/api/auth/patient"), "app/register harus menerapkan tema Blue-Navy & /api/auth/patient");
assertions++;
console.log("✔ Halaman Login (DEC-006 compliant) & Register terverifikasi.");

// 5. Verify Shared components & UI Primitives
const sidebar = read("components/shared/Sidebar.tsx");
assert.ok(sidebar.includes("bg-[#091F5B]") && sidebar.includes("border-[#BAD6EB]"), "Sidebar harus memakai palet Blue-Navy");
assert.ok(!sidebar.includes("PORTAL PASIEN") && !sidebar.includes("PORTAL DOKTER"), "Sidebar header harus bersih dari role badge pill sesuai revisi FigCraft");
assertions += 2;

const uiPrimitives = [
  "components/ui/button.tsx",
  "components/ui/badge.tsx",
  "components/ui/card.tsx",
  "components/ui/dialog.tsx",
  "components/ui/input.tsx",
  "components/ui/select.tsx",
  "components/ui/tabs.tsx",
  "components/ui/textarea.tsx",
];
for (const file of uiPrimitives) {
  const txt = read(file);
  assert.ok(
    txt.includes("#091F5B") || txt.includes("#3B63A8") || txt.includes("#BAD6EB"),
    `${file} harus menerapkan token Blue-Navy`
  );
  assertions++;
}
console.log("✔ Komponen bersama & primitif UI terverifikasi.");

// 6. Verify all 15 Portal Pages across Patient, Doctor, Owner
const portalPages = [
  "app/patient/dashboard/page.tsx",
  "app/patient/book/page.tsx",
  "app/patient/appointments/page.tsx",
  "app/patient/appointments/[id]/page.tsx",
  "app/patient/profile/page.tsx",
  "app/doctor/dashboard/page.tsx",
  "app/doctor/appointments/page.tsx",
  "app/doctor/appointments/[id]/page.tsx",
  "app/doctor/schedule/page.tsx",
  "app/doctor/availability/page.tsx",
  "app/doctor/patients/page.tsx",
  "app/doctor/patients/[id]/page.tsx",
  "app/owner/dashboard/page.tsx",
  "app/owner/doctors/page.tsx",
  "app/owner/reports/page.tsx",
];
for (const pagePath of portalPages) {
  const txt = read(pagePath);
  assert.ok(txt.includes("#091F5B") || txt.includes("#3B63A8"), `${pagePath} harus menggunakan warna tema Blue-Navy`);
  assert.ok(!txt.includes("from-emerald-") && !txt.includes("bg-emerald-"), `${pagePath} tidak boleh menyisakan kelas warna emerald lama`);
  assert.ok(!txt.includes("SUPABASE_SERVICE_ROLE_KEY") && !txt.includes("GEMINI_API_KEY") && !txt.includes("NVAPI_KEY"), `${pagePath} tidak boleh mengandung secret server`);
  assertions += 3;
}

// Verify critical API endpoint contracts preserved
assert.ok(read("app/owner/dashboard/page.tsx").includes("/api/owner/stats"), "Owner dashboard harus memanggil /api/owner/stats");
assert.ok(read("app/owner/doctors/page.tsx").includes("Array.isArray(data)"), "Owner doctors harus menangani array langsung dari GET /api/doctors");
assert.ok(read("app/owner/reports/page.tsx").includes("/api/owner/reports"), "Owner reports harus memanggil /api/owner/reports");
assertions += 3;

console.log(`\n🎉 Semua ${assertions} assertions TC-WB-012 (INS-021 Blue-Navy Redesign) LULUS 100%!`);
