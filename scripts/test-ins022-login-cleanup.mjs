// scripts/test-ins022-login-cleanup.mjs
// Automated verification for INS-022: Removal of patient registration link
// ("Daftar / Masuk Pasien →" -> /register) from /login page (TC-WB-013)

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

console.log("=== TC-WB-013: Verification of INS-022 Login Page Cleanup ===");

let assertions = 0;
const root = process.cwd();
const loginPath = path.resolve(root, "app", "login", "page.tsx");

assert.ok(fs.existsSync(loginPath), "File app/login/page.tsx harus ada");
assertions++;

const content = fs.readFileSync(loginPath, "utf-8");

// 1. Removed elements must NOT exist
assert.ok(
  !content.includes("Daftar / Masuk Pasien"),
  "Tautan 'Daftar / Masuk Pasien' tidak boleh lagi tampil di app/login/page.tsx"
);
assertions++;

assert.ok(
  !content.includes("Pasien masuk atau daftar cepat via WhatsApp"),
  "Teks pengantar daftar pasien cepat via WhatsApp tidak boleh tersisa di app/login/page.tsx"
);
assertions++;

assert.ok(
  !content.includes('href="/register"') && !content.includes("href='/register'"),
  "Tautan href='/register' tidak boleh ada di app/login/page.tsx"
);
assertions++;

// 2. Core login functionality & Blue-Navy / DEC-006 integrity must remain intact
assert.ok(content.includes("Masuk ke NielCare Portal"), "Judul form login harus tetap ada");
assert.ok(content.includes("Masuk ke Portal"), "Tombol submit 'Masuk ke Portal' harus tetap ada");
assert.ok(content.includes("Kembali ke Beranda") && content.includes('href="/"'), "Tautan '← Kembali ke Beranda' harus tetap ada");
assert.ok(content.includes("supabase.auth.signInWithPassword"), "Autentikasi Supabase harus tetap utuh");
assert.ok(content.includes("#091F5B") && content.includes("#F6F6F6"), "Palet Blue-Navy harus tetap utuh");
assert.ok(!content.includes("Pemilik Klinik") && !content.includes("select role"), "Kepatuhan DEC-006 (tanpa opsi role) harus tetap terjaga");
assertions += 6;

// 3. Dedicated /register route must remain untouched
const registerPath = path.resolve(root, "app", "register", "page.tsx");
assert.ok(fs.existsSync(registerPath), "Halaman app/register/page.tsx tetap utuh dan tidak dihapus");
assertions++;

console.log(`🎉 Semua ${assertions}/${assertions} assertions TC-WB-013 (INS-022 Login Cleanup) LULUS 100%!`);
