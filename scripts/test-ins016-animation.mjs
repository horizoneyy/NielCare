import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import SplitType from "split-type";

console.log("=== TC-WB-007: Whitebox Test INS-016 (Lenis, GSAP, Split-Type) ===");

let passed = 0;
let failed = 0;

function assert(condition, name) {
  if (condition) {
    console.log(`[PASS] ${name}`);
    passed++;
  } else {
    console.error(`[FAIL] ${name}`);
    failed++;
  }
}

// 1. Verifikasi ketersediaan package
assert(typeof Lenis === "function", "Lenis class tersedia dan terdefinisi");
assert(typeof SplitType === "function", "SplitType class tersedia dan terdefinisi");
assert(typeof gsap === "object" && typeof gsap.timeline === "function", "GSAP core & timeline tersedia");
assert(typeof ScrollTrigger === "function", "GSAP ScrollTrigger plugin tersedia");

// 2. Mock browser globals untuk verifikasi lifecycle instansiasi
global.Window = class Window {};
class MockWindow extends global.Window {
  matchMedia() { return { matches: false, addEventListener: () => {}, removeEventListener: () => {} }; }
  addEventListener() {}
  removeEventListener() {}
  scrollTo() {}
}
global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
global.window = new MockWindow();
global.window.scrollY = 0;
global.window.innerWidth = 1200;
global.window.innerHeight = 800;
const createClassList = () => {
  const set = new Set();
  return {
    add: (c) => set.add(c),
    remove: (c) => set.delete(c),
    contains: (c) => set.has(c),
    [Symbol.iterator]: () => set.values(),
  };
};

global.document = {
  documentElement: { clientHeight: 800, clientWidth: 1200, classList: createClassList() },
  body: { classList: createClassList() },
  querySelector: () => null,
  querySelectorAll: () => [],
};

// 3. Verifikasi registrasi plugin GSAP
gsap.registerPlugin(ScrollTrigger);
assert(typeof ScrollTrigger.create === "function", "ScrollTrigger berhasil didaftarkan ke GSAP");

// 4. Verifikasi instansiasi & cleanup Lenis
const lenis = new Lenis({
  duration: 1.2,
  smoothWheel: true,
});
assert(lenis && typeof lenis.raf === "function" && typeof lenis.scrollTo === "function", "Lenis instance memiliki method raf() dan scrollTo()");
lenis.destroy();
assert(true, "Lenis destroy() dapat dieksekusi dengan aman tanpa error saat unmount");

// 5. Verifikasi globals.css
const cssPath = resolve("app/globals.css");
assert(existsSync(cssPath), "app/globals.css ditemukan");
const cssContent = readFileSync(cssPath, "utf-8");
assert(cssContent.includes("lenis/dist/lenis.css"), "globals.css mengimpor lenis/dist/lenis.css");
assert(cssContent.includes(".split-parent") && cssContent.includes(".split-char"), "globals.css mendefinisikan utilitas Split-Type");

// 6. Verifikasi komponen IntroPage.tsx
const introPath = resolve("components/IntroPage.tsx");
assert(existsSync(introPath), "components/IntroPage.tsx ditemukan");
const introContent = readFileSync(introPath, "utf-8");

assert(introContent.includes('import Lenis from "lenis";'), "IntroPage mengimpor Lenis");
assert(introContent.includes('import gsap from "gsap";'), "IntroPage mengimpor GSAP");
assert(introContent.includes('import { ScrollTrigger } from "gsap/ScrollTrigger";'), "IntroPage mengimpor ScrollTrigger");
assert(introContent.includes('import SplitType from "split-type";'), "IntroPage mengimpor SplitType");

// Verifikasi scope isolasi dan cleanup
assert(introContent.includes("gsap.context("), "IntroPage menggunakan gsap.context untuk isolasi animasi");
assert(introContent.includes("ctx.revert()"), "IntroPage memanggil ctx.revert() saat unmount");
assert(introContent.includes("lenis.destroy()"), "IntroPage memanggil lenis.destroy() saat unmount");
assert(introContent.includes("gsap.ticker.remove("), "IntroPage melepaskan Lenis dari ticker GSAP saat unmount");
assert(introContent.includes("s.revert()"), "IntroPage me-revert semua instance SplitType saat unmount");

// Verifikasi elemen yang dianimasikan
assert(introContent.includes("split1.chars"), "Animasi teks kinetic typography karakter headline baris 1");
assert(introContent.includes("split2.chars"), "Animasi teks kinetic typography karakter headline baris 2");
assert(introContent.includes("aboutQuoteRef"), "Animasi Split-Type teks kutipan About");
assert(introContent.includes("about-feature-item"), "Animasi staggered kartu fitur sistem NielCare");
assert(introContent.includes("service-card-item"), "Animasi staggered kartu layanan klinik NielCare");
assert(introContent.includes("lenisRef.current.scrollTo"), "Navigasi tombol menggunakan Lenis scrollTo");

console.log(`\nHasil: ${passed} PASS, ${failed} FAIL`);
if (failed > 0) process.exit(1);
