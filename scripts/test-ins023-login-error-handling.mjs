// scripts/test-ins023-login-error-handling.mjs
// Automated verification for INS-023: Prevent Next.js 16 Console AuthApiError overlay
// on invalid login credentials by handling authError via inline UI alert without console.error (TC-WB-014)

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

console.log("=== TC-WB-014: Verification of INS-023 Login AuthApiError Handling ===");

let assertions = 0;
const root = process.cwd();
const loginPath = path.resolve(root, "app", "login", "page.tsx");

assert.ok(fs.existsSync(loginPath), "File app/login/page.tsx harus ada");
assertions++;

const content = fs.readFileSync(loginPath, "utf-8");

// 1. Must NOT call console.error on expected login failure (triggers Next.js 16 Dev Error Overlay)
assert.ok(
  !content.includes("console.error("),
  "app/login/page.tsx tidak boleh memanggil console.error() yang memicu Next.js Console AuthApiError overlay"
);
assertions++;

// 2. Must still handle authError cleanly via inline UI error state
assert.ok(
  content.includes("if (authError)") &&
    content.includes('setError("Email atau kata sandi salah. Periksa kembali kredensial Anda.")'),
  "app/login/page.tsx harus tetap menampilkan pesan error inline saat kredensial salah"
);
assertions++;

// 3. Must normalize email input (trim + toLowerCase)
assert.ok(
  content.includes("data.email.trim().toLowerCase()"),
  "Email input harus dinormalisasi dengan trim().toLowerCase()"
);
assertions++;

// 4. Must still reset loading state on error & preserve Supabase auth
assert.ok(content.includes("setLoading(false)"), "Loading state harus di-reset saat terjadi error");
assert.ok(content.includes("supabase.auth.signInWithPassword"), "Autentikasi Supabase harus tetap aktif");
assertions += 2;

console.log(`🎉 Semua ${assertions}/${assertions} assertions TC-WB-014 (INS-023 Login Error Handling) LULUS 100%!`);
