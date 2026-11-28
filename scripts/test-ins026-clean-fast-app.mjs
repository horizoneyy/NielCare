// scripts/test-ins026-clean-fast-app.mjs
// Unified verification suite for INS-026:
// - 3D Three.js & hero visual removed cleanly (Hero right side intentionally empty)
// - 13 unused npm packages & obsolete files/folders removed
// - Full performance architecture (persistent layouts, React Query caching, parallel APIs,
//   singleton client, fast-path auth, passive SessionTimeout, clean CSS, optimized Next config)
// - Blue-Navy palette, DEC-006 login security, and clean portal headers preserved

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

console.log("=== TC-WB-017: Unified Verification of INS-026 Clean & Fast Architecture ===");

let assertions = 0;
const root = process.cwd();

function read(relPath) {
  const fullPath = path.resolve(root, relPath);
  assert.ok(fs.existsSync(fullPath), `File harus ada: ${relPath}`);
  assertions++;
  return fs.readFileSync(fullPath, "utf-8");
}

// 1. Verify 3D / unused files & folders are completely gone
for (const deadPath of [
  "components/HeroTooth3D.tsx",
  "public/images",
  "public/videos",
  "app/api/auth/register",
  "scripts/test-ins016-animation.mjs",
  "scripts/test-ins018-dashboard-redesign.mjs",
  "scripts/test-ins020-folder-structure.mjs",
  "scripts/test-ins021-blue-navy-redesign.mjs",
  "scripts/test-ins024-performance-and-cleanup.mjs",
  "scripts/test-ins025-threejs-tooth.mjs",
]) {
  assert.ok(!fs.existsSync(path.resolve(root, deadPath)), `Path mati harus sudah dihapus: ${deadPath}`);
  assertions++;
}
console.log("✔ Seluruh file & folder 3D/lama/tidak berguna sudah terhapus.");

// 2. Verify package.json has zero unused bloat packages
const pkg = JSON.parse(read("package.json"));
const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
for (const unusedPkg of [
  "three",
  "@types/three",
  "recharts",
  "@radix-ui/react-checkbox",
  "@radix-ui/react-dropdown-menu",
  "@radix-ui/react-popover",
  "@radix-ui/react-progress",
  "@radix-ui/react-radio-group",
  "@radix-ui/react-scroll-area",
  "@radix-ui/react-separator",
  "@radix-ui/react-switch",
  "@radix-ui/react-toast",
  "@radix-ui/react-tooltip",
]) {
  assert.ok(!allDeps[unusedPkg], `Package tidak terpakai tidak boleh ada di package.json: ${unusedPkg}`);
  assertions++;
}
console.log("✔ package.json bersih dari 13 package tidak terpakai.");

// 3. Verify IntroPage Hero right column is cleanly empty (no 3D, no tooth-3d.png) & smooth scroll intact
const intro = read("components/IntroPage.tsx");
assert.ok(!intro.includes("HeroTooth3D") && !intro.includes("tooth-3d.png"), "IntroPage tidak boleh memuat HeroTooth3D atau tooth-3d.png");
assert.ok(intro.includes("Lenis") && intro.includes("ScrollTrigger.batch"), "IntroPage tetap mempertahankan smooth scroll Lenis + GSAP");
assert.ok(intro.includes("#BAD6EB") && intro.includes("bg-[#091F5B]"), "IntroPage tetap memakai palet Blue-Navy");
assertions += 3;

const globalsCss = read("app/globals.css");
assert.ok(!globalsCss.includes("toothOrbit3d") && !globalsCss.includes("animate-float") && !globalsCss.includes("tooth-stage"), "globals.css bersih dari kelas animasi mati");
assertions++;
console.log("✔ Landing Page Hero bersih (sisi kanan kosong) & globals.css bebas dead CSS.");

// 4. Verify persistent layouts & all 15 portal pages clean
for (const layoutPath of ["app/patient/layout.tsx", "app/doctor/layout.tsx", "app/owner/layout.tsx"]) {
  assert.ok(read(layoutPath).includes("<Sidebar />"), `${layoutPath} harus merender persistent <Sidebar />`);
  assertions++;
}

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
  assert.ok(!/Portal\s+(Pasien|Dokter|Pemilik|Admin)/i.test(txt), `${pagePath} tidak boleh memiliki label 'Portal <Role>'`);
  assert.ok(!txt.includes("<Sidebar"), `${pagePath} tidak boleh merender <Sidebar /> ganda`);
  assert.ok(!txt.includes("SUPABASE_SERVICE_ROLE_KEY") && !txt.includes("GEMINI_API_KEY"), `${pagePath} tidak boleh membocorkan secret`);
  assertions += 3;
}
console.log("✔ Persistent layouts & 15 halaman portal terverifikasi bersih dan aman.");

// 5. Verify core performance optimizations across Next config, Supabase, Sidebar, and APIs
const nextCfg = read("next.config.ts");
assert.ok(nextCfg.includes("compress: true") && nextCfg.includes("poweredByHeader: false") && nextCfg.includes("optimizePackageImports"), "next.config.ts harus mengaktifkan compress, poweredByHeader:false, dan optimizePackageImports");
assert.ok(!nextCfg.includes("recharts"), "next.config.ts tidak boleh mereferensikan recharts yang sudah dihapus");
assertions += 2;

assert.ok(read("lib/supabase/client.ts").includes("let browserClient"), "Singleton browserClient harus aktif");
assert.ok(read("lib/supabase/middleware.ts").includes("hasAuthCookie"), "Fast-path cookie guard harus aktif di middleware");
assert.ok(read("app/page.tsx").includes("hasAuthCookie"), "Fast-path cookie guard harus aktif di HomePage");
assert.ok(read("components/shared/Sidebar.tsx").includes("useQuery") && read("components/shared/Sidebar.tsx").includes("queryClient.clear()"), "Sidebar harus memakai React Query & clear cache saat logout");
assert.ok(read("app/api/owner/reports/route.ts").includes("Promise.all"), "Owner reports API harus paralel Promise.all");
assert.ok(read("app/api/appointments/[id]/route.ts").includes("Promise.all"), "Appointment detail API harus paralel Promise.all");
assert.ok(read("app/api/owner/stats/route.ts").includes("hasOwnerMeta"), "Owner stats API harus prioritaskan JWT role");
assert.ok(read("app/patient/book/page.tsx").includes("useQuery"), "Halaman booking harus memakai useQuery cache untuk daftar dokter");
assert.ok(read("app/login/page.tsx").includes("queryClient.clear()"), "Halaman login harus membersihkan cache lintas akun");
assertions += 9;
console.log("✔ Seluruh optimasi performa (Next config, API paralel, React Query, fast-path auth) lolos.");

console.log(`\n🎉 Semua ${assertions}/${assertions} assertions TC-WB-017 (INS-026) LULUS 100%!`);
