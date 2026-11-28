// scripts/test-ins025-threejs-tooth.mjs
// Automated verification for INS-025: Real Three.js 3D Porcelain Molar Tooth in Hero Section (TC-WB-016)

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

console.log("=== TC-WB-016: Verification of INS-025 Three.js 3D Porcelain Molar Tooth ===");

let assertions = 0;
const root = process.cwd();

function read(relPath) {
  const fullPath = path.resolve(root, relPath);
  assert.ok(fs.existsSync(fullPath), `File harus ada: ${relPath}`);
  assertions++;
  return fs.readFileSync(fullPath, "utf-8");
}

// 1. Verify package.json has three & @types/three
const pkg = JSON.parse(read("package.json"));
assert.ok(Boolean(pkg.dependencies?.three), "package.json dependencies harus memiliki 'three'");
assert.ok(Boolean(pkg.devDependencies?.["@types/three"]), "package.json devDependencies harus memiliki '@types/three'");
assertions += 2;
console.log(`✔ Dependencies terverifikasi: three (${pkg.dependencies.three}), @types/three (${pkg.devDependencies["@types/three"]}).`);

// 2. Verify HeroTooth3D.tsx structure, PBR material, continuous 360 rotation, auto-pause & cleanup
const hero3d = read("components/HeroTooth3D.tsx");
assert.ok(hero3d.includes('from "three"'), "HeroTooth3D harus mengimpor Three.js");
assert.ok(hero3d.includes("RoomEnvironment"), "HeroTooth3D harus menggunakan studio RoomEnvironment untuk kilau porselen");
assert.ok(hero3d.includes("MeshPhysicalMaterial") && hero3d.includes("clearcoat"), "HeroTooth3D harus memakai MeshPhysicalMaterial clearcoat");
assert.ok(hero3d.includes("evaluateMolarSDF") && hero3d.includes("MarchingCubes"), "HeroTooth3D harus membangun geometri molar 4-cusp & 4-akar seamless via SDF + MarchingCubes");
assert.ok(hero3d.includes("toothGroup.rotation.y +="), "HeroTooth3D harus memutar model 3D 360° otomatis secara kontinu");
assert.ok(hero3d.includes("IntersectionObserver"), "HeroTooth3D harus auto-pause render saat off-screen demi performa");
assert.ok(hero3d.includes("renderer.dispose()") && hero3d.includes("molarMesh.geometry.dispose()"), "HeroTooth3D harus membersihkan resource WebGL saat unmount");
assert.ok(hero3d.includes("webglFailed") && hero3d.includes("/images/tooth-3d.png"), "HeroTooth3D harus menyediakan fallback gambar jika WebGL gagal");
assertions += 8;
console.log("✔ Komponen HeroTooth3D.tsx (geometri 3D, PBR clearcoat, rotasi 360°, auto-pause, WebGL cleanup) lulus.");

// 3. Verify IntroPage lazy-loads HeroTooth3D with ssr: false
const intro = read("components/IntroPage.tsx");
assert.ok(intro.includes('dynamic(() => import("./HeroTooth3D")') && intro.includes("ssr: false"), "IntroPage harus memuat HeroTooth3D secara lazy dengan next/dynamic (ssr: false)");
assert.ok(intro.includes("<HeroTooth3D />"), "IntroPage harus merender <HeroTooth3D /> pada Hero section");
assertions += 2;
console.log("✔ Integrasi lazy-load HeroTooth3D di IntroPage.tsx terverifikasi.");

console.log(`\n🎉 Semua ${assertions}/${assertions} assertions TC-WB-016 (INS-025 Three.js 3D Tooth) LULUS 100%!`);
