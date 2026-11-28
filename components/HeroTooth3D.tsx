"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0.0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

function smax(a: number, b: number, k: number): number {
  return -smin(-a, -b, k);
}

function sdEllipsoid(
  px: number,
  py: number,
  pz: number,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number
): number {
  const x = px - cx;
  const y = py - cy;
  const z = pz - cz;
  const k0 = Math.hypot(x / rx, y / ry, z / rz);
  if (k0 < 1e-6) return -Math.min(rx, ry, rz);
  const k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return (k0 * (k0 - 1.0)) / k1;
}

/**
 * Signed distance untuk segmen akar meruncing halus (rounded cone) dari titik A (r1) ke B (r2)
 */
function sdRoundCone(
  px: number,
  py: number,
  pz: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  r1: number,
  r2: number
): number {
  const bax = bx - ax;
  const bay = by - ay;
  const baz = bz - az;
  const l2 = bax * bax + bay * bay + baz * baz;
  const rr = r1 - r2;
  const a2 = l2 - rr * rr;
  const il2 = 1.0 / l2;

  const pax = px - ax;
  const pay = py - ay;
  const paz = pz - az;

  const y = pax * bax + pay * bay + paz * baz;
  const z = y - l2;
  const cx = pax * l2 - bax * y;
  const cy = pay * l2 - bay * y;
  const cz = paz * l2 - baz * y;
  const x2 = cx * cx + cy * cy + cz * cz;
  const y2 = y * y * l2;
  const z2 = z * z * l2;

  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) {
    return Math.sqrt(x2 + z2) * il2 - r2;
  }
  if (Math.sign(y) * a2 * y2 < k) {
    return Math.sqrt(x2 + y2) * il2 - r1;
  }
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

/**
 * Signed Distance Field (SDF) organik 1-bagian mulus yang meniru persis bentuk
 * gigi molar porselen 4-cusp & 4-akar pada public/images/tooth-3d.png
 */
function evaluateMolarSDF(x: number, y: number, z: number): number {
  // 1. Badan mahkota tengah (sedikit melebar di atas & melangsing lembut ke leher gigi)
  let dCrown = sdEllipsoid(x, y, z, 0, 0.42, 0, 0.78, 0.56, 0.78);

  // 2. Empat tonjolan cusp mahkota membulat penuh di 4 sudut simetris
  const cuspCoords: [number, number, number][] = [
    [0.42, 0.76, 0.42],
    [-0.42, 0.77, 0.42],
    [0.42, 0.77, -0.42],
    [-0.42, 0.80, -0.42],
  ];

  for (const [cx, cy, cz] of cuspCoords) {
    const dCusp = sdEllipsoid(x, y, z, cx, cy, cz, 0.44, 0.42, 0.44);
    dCrown = smin(dCrown, dCusp, 0.28);
  }

  // 3. Cekungan oklusal sentral + 4 alur silang halus pada puncak mahkota
  const dPit = sdEllipsoid(x, y, z, 0, 1.24, 0, 0.40, 0.28, 0.40);
  dCrown = smax(dCrown, -dPit, 0.16);

  const grooveEnds: [number, number][] = [
    [0.64, 0],
    [-0.64, 0],
    [0, 0.64],
    [0, -0.64],
  ];
  for (const [gx, gz] of grooveEnds) {
    const dGroove = sdRoundCone(x, y, z, 0, 1.20, 0, gx, 1.04, gz, 0.14, 0.12);
    dCrown = smax(dCrown, -dGroove, 0.14);
  }

  // 4. Empat akar gigi molar melengkung organik meruncing halus (dengan akar depan sedikit lebih panjang seperti referensi)
  const rootDefs: { sx: number; sz: number; tipY: number }[] = [
    { sx: 1, sz: 1, tipY: -1.34 }, // Akar depan (paling panjang & menonjol)
    { sx: -1, sz: 1, tipY: -1.20 }, // Akar kiri
    { sx: 1, sz: -1, tipY: -1.18 }, // Akar kanan
    { sx: -1, sz: -1, tipY: -1.14 }, // Akar belakang
  ];

  let dRoots = 1e6;
  for (const r of rootDefs) {
    const upper = sdRoundCone(
      x,
      y,
      z,
      r.sx * 0.36,
      0.06,
      r.sz * 0.36,
      r.sx * 0.46,
      -0.56,
      r.sz * 0.46,
      0.34,
      0.23
    );
    const lower = sdRoundCone(
      x,
      y,
      z,
      r.sx * 0.46,
      -0.56,
      r.sz * 0.46,
      r.sx * 0.36,
      r.tipY,
      r.sz * 0.36,
      0.23,
      0.085
    );
    const singleRoot = smin(upper, lower, 0.14);
    dRoots = smin(dRoots, singleRoot, 0.08);
  }

  // 5. Padukan mahkota dan keempat akar menjadi 1 permukaan porselen mulus tanpa sambungan
  let dTooth = smin(dCrown, dRoots, 0.25);

  // Pertegas lengkungan furkasi lembut tepat di bawah pusat mahkota antar-akar
  const dFurcation = sdEllipsoid(x, y, z, 0, -0.44, 0, 0.34, 0.34, 0.34);
  dTooth = smax(dTooth, -dFurcation, 0.16);

  return dTooth;
}

/**
 * Membangun mesh 3D seamless beresolusi tinggi via MarchingCubes dari SDF molar
 */
function buildSeamlessMolarMesh(material: THREE.Material): MarchingCubes {
  const resolution = 60;
  const mc = new MarchingCubes(resolution, material, false, false, 48000);
  mc.isolation = 0.0;

  const size = mc.size;
  const size2 = mc.size2;
  const half = mc.halfsize;
  const field = mc.field;

  // Domain evaluasi [-1.18, 1.18] x [-1.62, 1.48] x [-1.18, 1.18]
  const scaleX = 1.18;
  const scaleY = 1.56;
  const offsetY = -0.06;
  const scaleZ = 1.18;

  for (let z = 0; z < size; z++) {
    const fz = (z - half) / half;
    const wz = fz * scaleZ;
    const zOff = z * size2;

    for (let y = 0; y < size; y++) {
      const fy = (y - half) / half;
      const wy = fy * scaleY + offsetY;
      const yOff = zOff + y * size;

      for (let x = 0; x < size; x++) {
        // Jaga batas kubus tetap di luar permukaan agar mesh tertutup rapat
        if (
          x === 0 ||
          x === size - 1 ||
          y === 0 ||
          y === size - 1 ||
          z === 0 ||
          z === size - 1
        ) {
          field[yOff + x] = -1.0;
          continue;
        }
        const fx = (x - half) / half;
        const wx = fx * scaleX;
        // Negatifkan SDF: positif (> 0) berarti di dalam permukaan gigi
        field[yOff + x] = -evaluateMolarSDF(wx, wy, wz);
      }
    }
  }

  mc.update();
  mc.scale.set(scaleX, scaleY, scaleZ);
  mc.position.set(0, offsetY, 0);
  return mc;
}

/**
 * Tekstur bayangan kontak lembut di bawah gigi 3D
 */
function buildSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(9, 31, 91, 0.22)");
    grad.addColorStop(0.55, "rgba(9, 31, 91, 0.09)");
    grad.addColorStop(1, "rgba(9, 31, 91, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function hasWebGLSupport(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function HeroTooth3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(() => !hasWebGLSupport());

  useEffect(() => {
    if (webglFailed) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 420;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Kamera sedikit dari atas (persis sudut pandang tooth-3d.png agar 4 cusp & 4 akar terlihat utuh)
    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 50);
    camera.position.set(0, 0.92, 6.2);
    camera.lookAt(0, -0.06, 0);

    // Pantulan studio lembut untuk kilau enamel porselen
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Pencahayaan studio porselen putih-es mint lembut sesuai referensi tooth-3d.png
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xbde6e3, 1.08);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(-3.4, 5.2, 4.4);
    scene.add(keyLight);

    const rightSoftLight = new THREE.DirectionalLight(0xeef9fa, 0.95);
    rightSoftLight.position.set(4.0, 2.8, 2.6);
    scene.add(rightSoftLight);

    const rimLight = new THREE.DirectionalLight(0xcbece9, 0.9);
    rimLight.position.set(0.0, -2.5, -4.2);
    scene.add(rimLight);

    // Material porselen mutiara mengilap dengan sheen es-mint halus
    const porcelainMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f6fbfb"),
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.055,
      reflectivity: 0.92,
      sheen: 0.55,
      sheenRoughness: 0.35,
      sheenColor: new THREE.Color("#c2eae6"),
      envMapIntensity: 0.6,
    });

    const toothGroup = new THREE.Group();
    const molarMesh = buildSeamlessMolarMesh(porcelainMaterial);
    toothGroup.add(molarMesh);

    // Sudut awal 45° (posisi diamond 4-akar & 4-cusp persis seperti tooth-3d.png)
    toothGroup.position.set(0, 0.08, 0);
    toothGroup.rotation.set(0.05, Math.PI / 4, 0.02);
    scene.add(toothGroup);

    // Bayangan lantai lembut di bawah gigi
    const shadowTexture = buildSoftShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.2, 2.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.88,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -1.62, 0);
    scene.add(shadowMesh);

    // Interaksi drag + hover lembut
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let dragVelocityX = 0;
    let dragVelocityY = 0;
    let hoverTargetX = 0;
    let hoverTargetY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        dragVelocityY = dx * 0.011;
        dragVelocityX = dy * 0.008;
        toothGroup.rotation.y += dragVelocityY;
        toothGroup.rotation.x = THREE.MathUtils.clamp(
          toothGroup.rotation.x + dragVelocityX,
          -0.55,
          0.55
        );
      } else if (rect.width > 0 && rect.height > 0) {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        hoverTargetY = nx * 0.18;
        hoverTargetX = ny * 0.12;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };

    const onPointerLeave = () => {
      hoverTargetX = 0;
      hoverTargetY = 0;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointercancel", onPointerUp);
    domEl.addEventListener("pointerleave", onPointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Auto-pause saat keluar layar agar GPU 0% saat scroll ke bawah
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      if (!isDragging) {
        // Putaran 360° mulus otomatis + inersia lembut setelah drag
        toothGroup.rotation.y += dt * 0.62 + dragVelocityY;
        dragVelocityY *= 0.92;
        dragVelocityX *= 0.92;

        const targetX = 0.05 + Math.sin(elapsed * 0.85) * 0.045 + hoverTargetX;
        const targetZ = 0.02 + Math.cos(elapsed * 0.7) * 0.035 - hoverTargetY * 0.22;
        toothGroup.rotation.x += (targetX - toothGroup.rotation.x) * Math.min(1, dt * 4.5);
        toothGroup.rotation.z += (targetZ - toothGroup.rotation.z) * Math.min(1, dt * 4.5);
      }

      // Efek melayang lembut & bayangan sinkron
      const bob = Math.sin(elapsed * 1.45) * 0.095;
      toothGroup.position.y = 0.08 + bob;

      const shadowScale = 1 - bob * 0.55;
      shadowMesh.scale.set(shadowScale, shadowScale, 1);
      shadowMat.opacity = 0.86 - bob * 0.65;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointercancel", onPointerUp);
      domEl.removeEventListener("pointerleave", onPointerLeave);

      molarMesh.geometry.dispose();
      shadowGeo.dispose();
      shadowTexture.dispose();
      shadowMat.dispose();
      porcelainMaterial.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [webglFailed]);

  if (webglFailed) {
    return (
      <div className="relative w-full max-w-[380px] sm:max-w-[430px] flex items-center justify-center animate-tooth-orbit">
        <Image
          src="/images/tooth-3d.png"
          alt="Model Gigi Molar 3D Porselen NielCare Dental"
          width={436}
          height={420}
          priority
          className="w-full h-auto max-h-[420px] object-contain drop-shadow-[0_22px_32px_rgba(9,31,91,0.18)]"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Model Gigi Molar 3D Interaktif Porselen NielCare Dental"
      title="Geser untuk memutar model gigi 3D"
      className="relative w-full max-w-[390px] sm:max-w-[450px] h-[350px] sm:h-[430px] cursor-grab active:cursor-grabbing touch-none"
    />
  );
}
