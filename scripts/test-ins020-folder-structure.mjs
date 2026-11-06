// scripts/test-ins020-folder-structure.mjs
// Automated verification for INS-020: Clean & Professional Project Directory Structure

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

console.log("=== Verification of INS-020: Clean Professional Project Structure ===");

let assertions = 0;

// 1. Verify root database folder
const dbPath = path.resolve(process.cwd(), "database");
assert.ok(fs.existsSync(dbPath), "Root database/ must exist");
assertions++;

assert.ok(fs.existsSync(path.join(dbPath, "schema.sql")), "database/schema.sql must exist");
assertions++;

assert.ok(fs.existsSync(path.join(dbPath, "migrations", "MIG-000_baseline_schema.sql")), "database/migrations/MIG-000 must exist");
assertions++;

assert.ok(fs.existsSync(path.join(dbPath, "seeds", "seed_initial_data.sql")), "database/seeds/seed_initial_data.sql must exist");
assertions++;

assert.ok(fs.existsSync(path.join(dbPath, "backups")), "database/backups must exist");
assertions++;
console.log("✔ Root database/ artifacts successfully verified.");

// 2. Verify root tests folder
const testsPath = path.resolve(process.cwd(), "tests");
assert.ok(fs.existsSync(testsPath), "Root tests/ must exist");
assertions++;

assert.ok(fs.existsSync(path.join(testsPath, "blackbox", "README.md")), "tests/blackbox/README.md must exist");
assertions++;

assert.ok(fs.existsSync(path.join(testsPath, "whitebox", "README.md")), "tests/whitebox/README.md must exist");
assertions++;

assert.ok(fs.existsSync(path.join(testsPath, "whitebox", "patient-phone-flow.test.ts")), "tests/whitebox/patient-phone-flow.test.ts must exist");
assertions++;
console.log("✔ Root tests/ structure and patient-phone-flow test restored and verified.");

// 3. Verify niel-care-agent is deleted
const agentPath = path.resolve(process.cwd(), "niel-care-agent");
assert.ok(!fs.existsSync(agentPath), "Redundant niel-care-agent folder must NOT exist");
assertions++;
console.log("✔ Redundant niel-care-agent template folder eliminated.");

// 4. Verify tsconfig.json clean
const tsconfig = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "tsconfig.json"), "utf-8"));
assert.ok(!tsconfig.exclude?.includes("niel-care-agent"), "tsconfig.json must not exclude niel-care-agent");
assertions++;
console.log("✔ tsconfig.json cleaned up.");

// 5. Verify public video consolidation
const publicVideoPath = path.resolve(process.cwd(), "public", "videos", "gemini_generated_video_1e5ea4ae.mp4");
const publicRootVideoPath = path.resolve(process.cwd(), "public", "gemini_generated_video_1e5ea4ae.mp4");
assert.ok(fs.existsSync(publicVideoPath), "public/videos/gemini_generated_video_1e5ea4ae.mp4 must exist");
assertions++;
assert.ok(!fs.existsSync(publicRootVideoPath), "public/gemini_generated_video_1e5ea4ae.mp4 in root must NOT exist");
assertions++;
console.log("✔ Media assets cleanly consolidated.");

// 6. Verify Next.js build
console.log("Verifying next build...");
const buildOutput = execSync("npx next build", { encoding: "utf-8" });
assert.ok(
  buildOutput.includes("Compiled successfully") || buildOutput.includes("Generating static pages"),
  "Build must compile successfully"
);
assertions++;
console.log("✔ Next.js production build succeeded with 0 errors.");

console.log(`\n🎉 All ${assertions} verification checks passed successfully!`);
