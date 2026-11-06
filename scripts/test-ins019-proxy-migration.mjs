// scripts/test-ins019-proxy-migration.mjs
// Automated verification for INS-019: Next.js 16 Proxy Migration

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

console.log("=== TC-WB-010 & TC-BB-019: Verification of INS-019 Next.js 16 Proxy Migration ===");

let assertions = 0;

// 1. Root middleware.ts must NOT exist
const rootMiddlewarePath = path.resolve(process.cwd(), "middleware.ts");
assert.ok(!fs.existsSync(rootMiddlewarePath), "Root middleware.ts must NOT exist");
assertions++;
console.log("✔ Root middleware.ts is deleted/moved as expected.");

// 2. Root proxy.ts must exist
const rootProxyPath = path.resolve(process.cwd(), "proxy.ts");
assert.ok(fs.existsSync(rootProxyPath), "Root proxy.ts MUST exist");
assertions++;
console.log("✔ Root proxy.ts exists.");

// 3. Inspect proxy.ts content
const proxyContent = fs.readFileSync(rootProxyPath, "utf-8");

assert.ok(
  proxyContent.includes("export async function proxy") || proxyContent.includes("export default function proxy"),
  "proxy.ts must export function proxy"
);
assertions++;
console.log("✔ proxy.ts exports proxy function conforming to Next.js 16 convention.");

assert.ok(
  proxyContent.includes("export const config ="),
  "proxy.ts must export matcher config"
);
assertions++;

assert.ok(
  proxyContent.includes("updateSession"),
  "proxy.ts must invoke updateSession for Supabase auth/RBAC"
);
assertions++;
console.log("✔ proxy.ts correctly wires session management and matcher config.");

// 4. Verify Next.js build does not emit middleware deprecation warning
console.log("Verifying next build output for deprecation notice...");
const buildOutput = execSync("npx next build", { encoding: "utf-8" });

assert.ok(
  !buildOutput.includes('The "middleware" file convention is deprecated'),
  "Build output must NOT contain middleware deprecation warning"
);
assertions++;

assert.ok(
  buildOutput.includes("Compiled successfully") || buildOutput.includes("Generating static pages"),
  "Build must compile and generate pages successfully"
);
assertions++;
console.log("✔ Next.js build completed with 0 deprecation warnings.");

console.log(`\n🎉 All ${assertions} verification checks passed successfully!`);

