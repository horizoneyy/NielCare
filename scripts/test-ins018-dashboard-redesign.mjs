// scripts/test-ins018-dashboard-redesign.mjs
// Automated verification for INS-018: Soft UI Evolution across all portals

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

console.log("=== TC-WB-009: Verification of INS-018 Soft UI Evolution Dashboards ===");

const filesToCheck = [
  "components/shared/Sidebar.tsx",
  "components/shared/AppointmentCard.tsx",
  "app/patient/dashboard/page.tsx",
  "app/patient/appointments/page.tsx",
  "app/patient/appointments/[id]/page.tsx",
  "app/patient/book/page.tsx",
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

let totalAssertions = 0;

for (const relPath of filesToCheck) {
  const fullPath = path.resolve(process.cwd(), relPath);
  assert.ok(fs.existsSync(fullPath), `File must exist: ${relPath}`);
  totalAssertions++;

  const content = fs.readFileSync(fullPath, "utf-8");

  // 1. Must NOT contain wireframe comments that stripped icons
  assert.ok(
    !content.includes("(Clean title, no top badge, no subtitle, no icons)"),
    `${relPath} must not have stripped wireframe header comments`
  );
  totalAssertions++;

  assert.ok(
    !content.includes("/* Search Bar (No icon) */"),
    `${relPath} must not have stripped wireframe search bar comments`
  );
  totalAssertions++;

  // 2. Must use rounded-2xl or rounded-3xl for Soft UI aesthetics
  const hasSoftRounded = content.includes("rounded-2xl") || content.includes("rounded-3xl");
  assert.ok(hasSoftRounded, `${relPath} must utilize rounded-2xl or rounded-3xl soft cards`);
  totalAssertions++;

  // 3. Must import and use Lucide icons
  const importsLucide = content.includes('from "lucide-react"');
  assert.ok(importsLucide, `${relPath} must import icons from lucide-react`);
  totalAssertions++;

  console.log(`✓ ${relPath} passed all Soft UI integrity checks`);
}

// Check specific elements in Sidebar
const sidebarContent = fs.readFileSync(path.resolve(process.cwd(), "components/shared/Sidebar.tsx"), "utf-8");
assert.ok(sidebarContent.includes("LayoutDashboard"), "Sidebar must include LayoutDashboard icon");
assert.ok(sidebarContent.includes("Calendar"), "Sidebar must include Calendar icon");
assert.ok(sidebarContent.includes("LogOut"), "Sidebar must include LogOut icon");
totalAssertions += 3;

// Check specific elements in AppointmentCard
const appointmentCardContent = fs.readFileSync(path.resolve(process.cwd(), "components/shared/AppointmentCard.tsx"), "utf-8");
assert.ok(appointmentCardContent.includes("rounded-2xl"), "AppointmentCard must have rounded-2xl container");
assert.ok(appointmentCardContent.includes("Calendar"), "AppointmentCard must render Calendar icon");
assert.ok(appointmentCardContent.includes("Clock"), "AppointmentCard must render Clock icon");
totalAssertions += 3;

// Check Patient Dashboard
const patientDashContent = fs.readFileSync(path.resolve(process.cwd(), "app/patient/dashboard/page.tsx"), "utf-8");
assert.ok(patientDashContent.includes("Sparkles"), "Patient dashboard must have Sparkles icon");
assert.ok(patientDashContent.includes("gradient-to-r"), "Patient dashboard must have gradient banner");
totalAssertions += 2;

// Check Doctor Dashboard
const doctorDashContent = fs.readFileSync(path.resolve(process.cwd(), "app/doctor/dashboard/page.tsx"), "utf-8");
assert.ok(doctorDashContent.includes("Stethoscope"), "Doctor dashboard must have Stethoscope icon");
assert.ok(doctorDashContent.includes("Users"), "Doctor dashboard must have Users icon");
totalAssertions += 2;

// Check Owner Dashboard
const ownerDashContent = fs.readFileSync(path.resolve(process.cwd(), "app/owner/dashboard/page.tsx"), "utf-8");
assert.ok(ownerDashContent.includes("TrendingUp"), "Owner dashboard must have TrendingUp icon");
assert.ok(ownerDashContent.includes("BarChart3"), "Owner dashboard must have BarChart3 icon");
totalAssertions += 2;

console.log(`\n=======================================================`);
console.log(`ALL CHECKS PASSED: ${totalAssertions}/${totalAssertions} assertions verified successfully!`);
console.log(`Soft UI Evolution (Healthcare Executive) standard enforced across all portals.`);
console.log(`=======================================================\n`);
