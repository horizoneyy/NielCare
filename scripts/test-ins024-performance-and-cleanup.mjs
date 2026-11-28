// scripts/test-ins024-performance-and-cleanup.mjs
// Automated verification for INS-024:
// 1. Removal of "Portal <Role> / ..." breadcrumb labels across all portal pages
// 2. Performance architecture (persistent portal layouts, React Query caching, parallel owner reports API, singleton client, fast-path middleware/HomePage, optimizePackageImports)
// 3. Smooth 3D tooth animation (Opsi A: animate-tooth-orbit + prefers-reduced-motion)
// 4. Cleanup of verified unused legacy files/folders

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

console.log("=== TC-WB-015: Verification of INS-024 Performance, Portal Header Cleanup, 3D Tooth Motion & Dead Code Removal ===");

let assertions = 0;
const root = process.cwd();

function read(relPath) {
  const fullPath = path.resolve(root, relPath);
  assert.ok(fs.existsSync(fullPath), `File harus ada: ${relPath}`);
  assertions++;
  return fs.readFileSync(fullPath, "utf-8");
}

// 1. Verify NO "Portal Pasien /", "Portal Dokter /", "Portal Pemilik /", or duplicate <Sidebar /> in all 15 portal pages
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
  assert.ok(!/Portal\s+(Pasien|Dokter|Pemilik|Admin)/i.test(txt), `${pagePath} tidak boleh mengandung label 'Portal <Role>'`);
  assert.ok(!txt.includes("<Sidebar"), `${pagePath} tidak boleh merender <Sidebar /> ganda (sudah di persistent layout)`);
  assertions += 2;
}
console.log("✔ Seluruh 15 halaman portal bersih dari label 'Portal <Role>' & duplikasi <Sidebar />.");

// 2. Verify persistent portal layouts exist and mount <Sidebar />
for (const layoutPath of ["app/patient/layout.tsx", "app/doctor/layout.tsx", "app/owner/layout.tsx"]) {
  const txt = read(layoutPath);
  assert.ok(txt.includes("<Sidebar />"), `${layoutPath} harus memasang persistent <Sidebar />`);
  assertions++;
}
console.log("✔ Persistent layouts (patient, doctor, owner) terverifikasi.");

// 3. Verify performance optimizations across core files
const nextCfg = read("next.config.ts");
assert.ok(nextCfg.includes("optimizePackageImports") && nextCfg.includes("lucide-react"), "next.config.ts harus mengaktifkan optimizePackageImports");
assertions++;

const clientLib = read("lib/supabase/client.ts");
assert.ok(clientLib.includes("let browserClient"), "lib/supabase/client.ts harus mememoisasi singleton browserClient");
assertions++;

const middlewareLib = read("lib/supabase/middleware.ts");
assert.ok(middlewareLib.includes("hasAuthCookie") && middlewareLib.includes("pathname === '/'"), "lib/supabase/middleware.ts harus memiliki fast-path cookie & landing page");
assertions++;

const homePage = read("app/page.tsx");
assert.ok(homePage.includes("hasAuthCookie") && homePage.includes("user.user_metadata?.role"), "app/page.tsx harus memiliki fast-path cookie & prioritas JWT role");
assertions++;

const sidebar = read("components/shared/Sidebar.tsx");
assert.ok(sidebar.includes("useQuery") && sidebar.includes("queryClient.clear()"), "Sidebar harus memakai React Query cache dan membersihkan cache saat logout");
assertions++;

const reportsApi = read("app/api/owner/reports/route.ts");
assert.ok(reportsApi.includes("Promise.all"), "app/api/owner/reports/route.ts harus mengeksekusi query paralel Promise.all");
assertions++;

const sessionTimeout = read("components/shared/SessionTimeout.tsx");
assert.ok(sessionTimeout.includes("passive: true") && sessionTimeout.includes("ACTIVITY_THROTTLE_MS"), "SessionTimeout harus menggunakan passive listeners & throttle");
assertions++;

const doctorDash = read("app/doctor/dashboard/page.tsx");
assert.ok(doctorDash.includes("useQuery") && doctorDash.includes("&date="), "DoctorDashboard harus memakai useQuery & filter parameter date=");
assertions++;
console.log("✔ Optimasi performa inti (next.config, singleton client, middleware/HomePage fast-path, React Query, parallel reports API) lolos.");

// 4. Verify smooth 3D tooth animation (Opsi A)
const globalsCss = read("app/globals.css");
assert.ok(globalsCss.includes("@keyframes toothOrbit3d") && globalsCss.includes(".animate-tooth-orbit") && globalsCss.includes("prefers-reduced-motion"), "globals.css harus mendefinisikan animasi toothOrbit3d dengan prefers-reduced-motion");
assertions++;

const introPage = read("components/IntroPage.tsx");
assert.ok(introPage.includes("animate-tooth-orbit") && introPage.includes("/images/tooth-3d.png"), "IntroPage harus menerapkan kelas animate-tooth-orbit pada /images/tooth-3d.png");
assertions++;
console.log("✔ Animasi putar 3D halus (Opsi A) pada model gigi Landing Page terverifikasi.");

// 5. Verify deleted legacy files/folders are gone
for (const deadPath of [
  "app/api/auth/register",
  "public/videos",
  "scripts/test-ins016-animation.mjs",
  "scripts/test-ins018-dashboard-redesign.mjs",
  "scripts/test-ins020-folder-structure.mjs",
]) {
  assert.ok(!fs.existsSync(path.resolve(root, deadPath)), `Path tidak berguna harus sudah dihapus: ${deadPath}`);
  assertions++;
}
console.log("✔ Seluruh file dan folder lama yang tidak terpakai telah dibersihkan.");

console.log(`\n🎉 Semua ${assertions}/${assertions} assertions TC-WB-015 (INS-024) LULUS 100%!`);
