import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const VARIANT_CONFIG = {
  '14.2 kg': {
    colorHex: '#D81E18',
    collarHex: '#D81E18',
    colorNum: 0xd81e18,
    collarNum: 0xd81e18,
    scaleY: 1.0,
    scaleXZ: 1.0,
    label: '14.2 kg',
    stencilSub: 'NET WT 14.2 kg',
    tare: '15.3 kg',
    materialLabel: 'IS 3196 Carbon Steel',
    durationLabel: '30 Days',
    mediumLabel: 'DOMESTIC LPG',
    metalness: 0.25,
    roughness: 0.28,
    clearcoat: 0.92,
    structure: 'shroud',
    ribs: false,
  },
  '19 kg': {
    colorHex: '#D81E18',
    collarHex: '#372980',
    colorNum: 0xd81e18,
    collarNum: 0x372980,
    scaleY: 1.18,
    scaleXZ: 1.04,
    label: '19.0 kg',
    stencilSub: 'NET WT 19.0 kg',
    tare: '19.2 kg',
    materialLabel: 'IS 3196 Reinforced',
    durationLabel: '90 Days',
    mediumLabel: 'COMMERCIAL LPG',
    metalness: 0.26,
    roughness: 0.26,
    clearcoat: 0.92,
    structure: 'shroud',
    ribs: false,
  },
  '5 kg': {
    colorHex: '#EA580C',
    collarHex: '#EA580C',
    colorNum: 0xea580c,
    collarNum: 0xea580c,
    scaleY: 0.74,
    scaleXZ: 0.85,
    label: '5.0 kg',
    stencilSub: 'NET WT 5.0 kg',
    tare: '7.4 kg',
    materialLabel: 'Compact Steel',
    durationLabel: '30 Days',
    mediumLabel: 'COMPACT LPG',
    metalness: 0.24,
    roughness: 0.28,
    clearcoat: 0.9,
    structure: 'shroud',
    ribs: false,
  },
};

const MATERIAL_PRESETS = {
  carbon_steel: {
    colorHex: '#D81E18',
    colorNum: 0xd81e18,
    collarHex: '#372980',
    collarNum: 0x372980,
    metalness: 0.26,
    roughness: 0.26,
    clearcoat: 0.92,
    label: 'IS 3196 Carbon Steel',
  },
  ss316l: {
    colorHex: '#CBD5E1',
    colorNum: 0xcbd5e1,
    collarHex: '#475569',
    collarNum: 0x475569,
    metalness: 0.86,
    roughness: 0.22,
    clearcoat: 0.65,
    label: 'SS 316L Stainless Alloy',
  },
  crmo_alloy: {
    colorHex: '#C2410C',
    colorNum: 0xc2410c,
    collarHex: '#1E293B',
    collarNum: 0x1e293b,
    metalness: 0.38,
    roughness: 0.24,
    clearcoat: 0.88,
    label: 'Cr-Mo High-Pressure Alloy',
  },
  composite: {
    colorHex: '#1E293B',
    colorNum: 0x1e293b,
    collarHex: '#EA580C',
    collarNum: 0xea580c,
    metalness: 0.16,
    roughness: 0.44,
    clearcoat: 0.4,
    label: 'Type-IV Composite Wrap',
  },
};

function resolveTankVisuals(variant, customSpec) {
  if (!customSpec) {
    return VARIANT_CONFIG[variant] || VARIANT_CONFIG['14.2 kg'];
  }

  const weightKg = Number(customSpec.weightKg) || 14.2;
  const mat = MATERIAL_PRESETS[customSpec.materialType] || MATERIAL_PRESETS.carbon_steel;
  const durationKey = customSpec.storageDuration || 'short';
  const isLightBody = customSpec.materialType === 'ss316l';

  const norm = Math.min(1, Math.max(0, (weightKg - 5) / 95));
  const scaleXZ = 0.84 + norm * 0.36;
  const scaleY = 0.78 + norm * 0.62;

  const isIndustrialStructure =
    weightKg >= 35 ||
    customSpec.materialType === 'crmo_alloy' ||
    durationKey === 'long';

  const hasRibs = durationKey !== 'short' || weightKg >= 25;

  const useIndigoCollar =
    customSpec.materialType === 'carbon_steel' &&
    (durationKey === 'depot' || (weightKg >= 17 && weightKg < 35));

  const bodyColorHex =
    customSpec.materialType === 'carbon_steel' && weightKg >= 35
      ? '#DC4A12'
      : mat.colorHex;
  const bodyColorNum =
    customSpec.materialType === 'carbon_steel' && weightKg >= 35
      ? 0xdc4a12
      : mat.colorNum;

  const collarColorHex = useIndigoCollar ? '#372980' : mat.collarHex;
  const collarColorNum = useIndigoCollar ? 0x372980 : mat.collarNum;

  const durationText =
    durationKey === 'long'
      ? '12+ MONTHS RESERVE'
      : durationKey === 'depot'
      ? '3–12 MONTHS DEPOT'
      : '7–30 DAYS TRANSIT';

  return {
    colorHex: bodyColorHex,
    colorNum: bodyColorNum,
    collarHex: collarColorHex,
    collarNum: collarColorNum,
    isLightText: !isLightBody,
    scaleY,
    scaleXZ,
    label: `${weightKg} kg`,
    stencilSub: `NET WT ${weightKg} kg`,
    tare: customSpec.tareDisplay || `${(weightKg * (customSpec.materialType === 'composite' ? 0.52 : 0.96)).toFixed(1)} kg`,
    materialLabel: mat.label,
    durationLabel: durationText,
    mediumLabel: (customSpec.mediumLabel || 'DOMESTIC LPG').toUpperCase(),
    metalness: mat.metalness,
    roughness: mat.roughness,
    clearcoat: mat.clearcoat,
    structure: isIndustrialStructure ? 'industrial' : 'shroud',
    ribs: hasRibs,
  };
}

function createCylinderTextures(visuals) {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 1024;
  colorCanvas.height = 512;
  const ctx = colorCanvas.getContext('2d');

  ctx.fillStyle = visuals.colorHex;
  ctx.fillRect(0, 0, colorCanvas.width, colorCanvas.height);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * colorCanvas.width;
    const y = Math.random() * colorCanvas.height;
    const alpha = Math.random() * 0.045;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const fgColor = visuals.isLightText === false ? 'rgba(16, 29, 48, 0.94)' : 'rgba(255, 255, 255, 0.95)';
  const subColor = visuals.isLightText === false ? 'rgba(16, 29, 48, 0.78)' : 'rgba(255, 255, 255, 0.85)';

  // Front face markings (at 25% horizontal) — white flame emblem + "Bharat Fuel" stencil
  ctx.save();
  ctx.translate(256, 175);
  ctx.fillStyle = visuals.isLightText === false ? '#EA580C' : 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(6, -18, 22, -6, 20, 12);
  ctx.bezierCurveTo(26, 4, 28, -8, 25, -16);
  ctx.bezierCurveTo(34, -4, 34, 16, 22, 28);
  ctx.bezierCurveTo(15, 35, 6, 38, 0, 38);
  ctx.bezierCurveTo(-12, 38, -28, 28, -28, 10);
  ctx.bezierCurveTo(-28, -4, -18, -14, -14, -22);
  ctx.bezierCurveTo(-14, -14, -10, -8, -8, -6);
  ctx.bezierCurveTo(-10, -18, -4, -28, 0, -34);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = visuals.colorHex;
  ctx.beginPath();
  ctx.moveTo(2, 10);
  ctx.bezierCurveTo(10, 18, 12, 30, 0, 36);
  ctx.bezierCurveTo(-10, 30, -8, 18, 2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = fgColor;
  ctx.font = 'bold 34px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Bharat Fuel', 256, 246);
  ctx.font = 'bold 17px Inter, sans-serif';
  ctx.fillStyle = subColor;
  ctx.fillText(visuals.stencilSub || `NET WT ${visuals.label}`, 256, 276);

  // Back face technical inspection stamp (at 75% horizontal for 360 inspection)
  ctx.fillStyle = fgColor;
  ctx.font = 'bold 20px Inter, sans-serif';
  ctx.fillText(`TARE WT ${visuals.tare}`, 768, 224);
  ctx.font = '600 15px Inter, sans-serif';
  ctx.fillStyle = subColor;
  ctx.fillText('IS 3196 • BIS CERTIFIED', 768, 254);
  ctx.fillText('CHECK SEAL ON DELIVERY', 768, 278);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    const v = 115 + Math.floor(Math.random() * 28);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

function createResilientRenderer() {
  const attempts = [
    { antialias: true, alpha: true, powerPreference: 'default' },
    { antialias: true, alpha: true, failIfMajorPerformanceCaveat: false },
    { antialias: false, alpha: true, failIfMajorPerformanceCaveat: false },
  ];
  for (const opts of attempts) {
    try {
      const r = new THREE.WebGLRenderer(opts);
      const gl = r.getContext();
      if (gl && !gl.isContextLost()) {
        return r;
      }
      r.dispose();
    } catch {
      // Try next renderer option
    }
  }
  throw new Error('WebGL unavailable');
}

/**
 * Software 2D 360-degree interactive turntable fallback if hardware WebGL is disabled.
 * Never displays a static hero photo — renders a genuine rotatable shaded cylinder.
 */
function Fallback3DCylinderCanvas({ visuals, autoRotate, heightClass }) {
  const canvasRef = useRef(null);
  const angleRef = useRef(0);
  const dragRef = useRef({ active: false, lastX: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId;
    let lastTime = performance.now();

    const draw = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      if (autoRotate && !dragRef.current.active) {
        angleRef.current = (angleRef.current + dt * 0.85) % (Math.PI * 2);
      }

      const w = canvas.clientWidth || 440;
      const h = canvas.clientHeight || 420;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h * 0.56;
      const bodyW = 148 * visuals.scaleXZ;
      const bodyH = 190 * visuals.scaleY;

      // Ground glow orbit ring
      ctx.beginPath();
      ctx.ellipse(cx, cy + bodyH * 0.54 + 14, 118, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(5, 9, 18, 0.45)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.6)';
      ctx.stroke();

      // Base foot ring
      const footW = bodyW * 0.82;
      const footGrad = ctx.createLinearGradient(cx - footW / 2, 0, cx + footW / 2, 0);
      footGrad.addColorStop(0, '#7a0e0b');
      footGrad.addColorStop(0.35, visuals.colorHex);
      footGrad.addColorStop(0.6, '#ff6b57');
      footGrad.addColorStop(1, '#680b08');
      ctx.fillStyle = footGrad;
      ctx.beginPath();
      ctx.roundRect(cx - footW / 2, cy + bodyH * 0.36, footW, 34, [4, 4, 12, 12]);
      ctx.fill();

      // Shaded cylinder body with dome top & bottom
      const bodyGrad = ctx.createLinearGradient(cx - bodyW / 2, 0, cx + bodyW / 2, 0);
      bodyGrad.addColorStop(0, '#720e0b');
      bodyGrad.addColorStop(0.26, visuals.colorHex);
      bodyGrad.addColorStop(0.38, '#ff7763');
      bodyGrad.addColorStop(0.65, visuals.colorHex);
      bodyGrad.addColorStop(1, '#580a07');

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(cx - bodyW / 2, cy - bodyH * 0.45, bodyW, bodyH * 0.86, [54, 54, 24, 24]);
      ctx.fill();

      // Center welded seam
      ctx.beginPath();
      ctx.ellipse(cx, cy - bodyH * 0.01, bodyW * 0.502, 4, 0, 0, Math.PI);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Top collar straps & handle ring
      const collarW = bodyW * 0.62;
      ctx.fillStyle = visuals.collarHex;
      const a = angleRef.current;
      const strapOffset = Math.sin(a) * (collarW * 0.38);
      ctx.fillRect(cx - strapOffset - 7, cy - bodyH * 0.45 - 42, 14, 46);
      ctx.fillRect(cx + strapOffset - 7, cy - bodyH * 0.45 - 42, 14, 46);
      ctx.beginPath();
      ctx.ellipse(cx, cy - bodyH * 0.45 - 44, collarW * 0.48, 9, 0, 0, Math.PI * 2);
      ctx.lineWidth = 9;
      ctx.strokeStyle = visuals.collarHex;
      ctx.stroke();

      // Brass valve assembly
      ctx.fillStyle = '#D9A83E';
      ctx.fillRect(cx - 7, cy - bodyH * 0.45 - 26, 14, 24);
      ctx.fillStyle = visuals.colorHex;
      ctx.beginPath();
      ctx.ellipse(cx, cy - bodyH * 0.45 - 26, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rotating 360° stencil (front vs back based on cosine of angle)
      const cosA = Math.cos(a);
      const textX = cx + Math.sin(a) * (bodyW * 0.32);
      if (Math.abs(cosA) > 0.12) {
        ctx.save();
        ctx.translate(textX, cy - 8);
        ctx.scale(Math.abs(cosA), 1);
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.94)';
        if (cosA > 0) {
          ctx.font = 'bold 19px Manrope, sans-serif';
          ctx.fillText('Bharat Fuel', 0, -4);
          ctx.font = 'bold 11px Inter, sans-serif';
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.fillText(visuals.stencilSub, 0, 14);
        } else {
          ctx.font = 'bold 12px Inter, sans-serif';
          ctx.fillText(`TARE WT ${visuals.tare}`, 0, -6);
          ctx.font = '600 9px Inter, sans-serif';
          ctx.fillText('IS 3196 • BIS CERTIFIED', 0, 10);
        }
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [visuals, autoRotate]);

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        dragRef.current = { active: true, lastX: e.clientX };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.lastX;
        dragRef.current.lastX = e.clientX;
        angleRef.current = (angleRef.current + dx * 0.015) % (Math.PI * 2);
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
      }}
      aria-label="Interactive 360 degree 3D LPG Cylinder — drag to rotate"
      className={`w-full ${heightClass} cursor-grab active:cursor-grabbing select-none touch-none`}
    />
  );
}

export function InteractiveCylinder3D({
  variant = '14.2 kg',
  customSpec = null,
  autoRotate = true,
  heightClass = 'h-[380px] sm:h-[440px]',
}) {
  const containerRef = useRef(null);
  const bodyMatRef = useRef(null);
  const partsMatRef = useRef(null);
  const collarMatRef = useRef(null);
  const groupRef = useRef(null);
  const shroudGroupRef = useRef(null);
  const industrialNeckRef = useRef(null);
  const ribsGroupRef = useRef(null);
  const controlsRef = useRef(null);
  const autoRotateRef = useRef(autoRotate);
  const targetScaleRef = useRef(new THREE.Vector3(1, 1, 1));
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    let frameId;
    const visuals = resolveTankVisuals(variant, customSpec);
    const texBundle = createCylinderTextures(visuals);

    try {
      const width = container.clientWidth || 440;
      const height = container.clientHeight || 400;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
      camera.position.set(0, 1.0, 5.25);

      renderer = createResilientRenderer();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      setWebglUnavailable(false);

      const ambient = new THREE.AmbientLight(0xffffff, 0.96);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.45);
      keyLight.position.set(-4.5, 5.5, 5.5);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xfde68a, 1.45);
      rimLight.position.set(5, 3, -3.5);
      scene.add(rimLight);

      const fillLight = new THREE.DirectionalLight(0xffffff, 0.88);
      fillLight.position.set(3.5, 0.5, 4);
      scene.add(fillLight);

      const cylGroup = new THREE.Group();
      groupRef.current = cylGroup;
      scene.add(cylGroup);

      const bodyMat = new THREE.MeshPhysicalMaterial({
        map: texBundle.map,
        bumpMap: texBundle.bumpMap,
        bumpScale: 0.008,
        metalness: visuals.metalness,
        roughness: visuals.roughness,
        clearcoat: visuals.clearcoat,
        clearcoatRoughness: 0.14,
      });
      bodyMatRef.current = bodyMat;

      const partsMat = new THREE.MeshPhysicalMaterial({
        color: visuals.colorNum,
        bumpMap: texBundle.bumpMap,
        bumpScale: 0.006,
        metalness: visuals.metalness,
        roughness: visuals.roughness,
        clearcoat: visuals.clearcoat,
        clearcoatRoughness: 0.16,
      });
      partsMatRef.current = partsMat;

      const collarMat = new THREE.MeshPhysicalMaterial({
        color: visuals.collarNum,
        bumpMap: texBundle.bumpMap,
        bumpScale: 0.006,
        metalness: visuals.metalness,
        roughness: visuals.roughness,
        clearcoat: visuals.clearcoat,
        clearcoatRoughness: 0.16,
      });
      collarMatRef.current = collarMat;

      const profile = [
        new THREE.Vector2(0.0, -1.04),
        new THREE.Vector2(0.64, -1.04),
        new THREE.Vector2(0.84, -0.86),
        new THREE.Vector2(0.87, -0.66),
        new THREE.Vector2(0.87, 0.46),
        new THREE.Vector2(0.83, 0.68),
        new THREE.Vector2(0.56, 0.94),
        new THREE.Vector2(0.24, 1.07),
        new THREE.Vector2(0.24, 1.13),
        new THREE.Vector2(0.0, 1.13),
      ];
      const bodyMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), bodyMat);
      cylGroup.add(bodyMesh);

      const seamMesh = new THREE.Mesh(new THREE.TorusGeometry(0.874, 0.015, 14, 64), partsMat);
      seamMesh.rotation.x = Math.PI / 2;
      seamMesh.position.y = -0.06;
      cylGroup.add(seamMesh);

      const ribsGroup = new THREE.Group();
      [-0.56, 0.44].forEach((yPos) => {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.878, 0.018, 14, 64), collarMat);
        rib.rotation.x = Math.PI / 2;
        rib.position.y = yPos;
        ribsGroup.add(rib);
      });
      ribsGroup.visible = visuals.ribs;
      ribsGroupRef.current = ribsGroup;
      cylGroup.add(ribsGroup);

      const footRing = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.26, 48, 1, false), partsMat);
      footRing.position.y = -1.14;
      cylGroup.add(footRing);

      const footLip = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.022, 12, 48), partsMat);
      footLip.rotation.x = Math.PI / 2;
      footLip.position.y = -1.26;
      cylGroup.add(footLip);

      const slotMat = new THREE.MeshBasicMaterial({ color: 0x160707 });
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2 + Math.PI / 4;
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.075, 0.06), slotMat);
        slot.position.set(Math.cos(angle) * 0.685, -1.17, Math.sin(angle) * 0.685);
        slot.rotation.y = -angle + Math.PI / 2;
        cylGroup.add(slot);
      }

      const shroudGroup = new THREE.Group();
      const handleRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.068, 20, 64), collarMat);
      handleRing.rotation.x = Math.PI / 2;
      handleRing.position.y = 1.62;
      shroudGroup.add(handleRing);

      for (let i = 0; i < 2; i++) {
        const angle = i * Math.PI;
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.64, 0.24), collarMat);
        strap.position.set(Math.cos(angle) * 0.49, 1.29, Math.sin(angle) * 0.49);
        shroudGroup.add(strap);
      }
      shroudGroup.visible = visuals.structure === 'shroud';
      shroudGroupRef.current = shroudGroup;
      cylGroup.add(shroudGroup);

      const industrialNeck = new THREE.Group();
      const bossCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.14, 32), collarMat);
      bossCollar.position.y = 1.14;
      industrialNeck.add(bossCollar);

      const darkWheelMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.45,
        roughness: 0.45,
      });
      const indWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.06, 20), darkWheelMat);
      indWheel.position.y = 1.44;
      industrialNeck.add(indWheel);

      const indHub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), darkWheelMat);
      indHub.position.y = 1.48;
      industrialNeck.add(indHub);

      industrialNeck.visible = visuals.structure === 'industrial';
      industrialNeckRef.current = industrialNeck;
      cylGroup.add(industrialNeck);

      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd9a83e,
        metalness: 0.9,
        roughness: 0.22,
      });

      const brassHexBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 6), brassMat);
      brassHexBase.position.y = 1.18;
      cylGroup.add(brassHexBase);

      const brassStem = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.16, 24), brassMat);
      brassStem.position.y = 1.3;
      cylGroup.add(brassStem);

      const brassNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 20), brassMat);
      brassNozzle.rotation.z = Math.PI / 2;
      brassNozzle.position.set(0.09, 1.24, 0);
      cylGroup.add(brassNozzle);

      const handwheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.065, 18), partsMat);
      handwheel.position.y = 1.39;
      shroudGroup.add(handwheel);

      const handwheelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.025, 16), partsMat);
      handwheelCap.position.y = 1.43;
      shroudGroup.add(handwheelCap);

      const shadowDisc = new THREE.Mesh(
        new THREE.CircleGeometry(1.22, 48),
        new THREE.MeshBasicMaterial({ color: 0x050912, transparent: true, opacity: 0.35 })
      );
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = -1.29;
      scene.add(shadowDisc);

      const orbitTrack = new THREE.Mesh(
        new THREE.TorusGeometry(1.26, 0.01, 10, 80),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.55 })
      );
      orbitTrack.rotation.x = Math.PI / 2;
      orbitTrack.position.y = -1.29;
      scene.add(orbitTrack);

      targetScaleRef.current.set(visuals.scaleXZ, visuals.scaleY, visuals.scaleXZ);
      cylGroup.scale.copy(targetScaleRef.current);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.minAzimuthAngle = -Infinity;
      controls.maxAzimuthAngle = Infinity;
      controls.minPolarAngle = Math.PI / 6;
      controls.maxPolarAngle = Math.PI / 1.4;
      controls.rotateSpeed = 0.9;
      controlsRef.current = controls;

      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth || 440;
        const h = container.clientHeight || 400;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      let resizeObserver;
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);
      }

      const clock = new THREE.Clock();

      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const dt = clock.getDelta();

        if (autoRotateRef.current && groupRef.current) {
          groupRef.current.rotation.y = (groupRef.current.rotation.y + dt * 0.85) % (Math.PI * 2);
        }

        if (groupRef.current) {
          groupRef.current.scale.lerp(targetScaleRef.current, 0.14);
        }

        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        window.removeEventListener('resize', handleResize);
        resizeObserver?.disconnect();
        cancelAnimationFrame(frameId);
        texBundle.map.dispose();
        texBundle.bumpMap.dispose();
        controls.dispose();
        renderer.dispose();
      };
    } catch {
      texBundle.map.dispose();
      texBundle.bumpMap.dispose();
      setWebglUnavailable(true);
      return undefined;
    }
  }, []);

  useEffect(() => {
    const visuals = resolveTankVisuals(variant, customSpec);
    targetScaleRef.current.set(visuals.scaleXZ, visuals.scaleY, visuals.scaleXZ);

    if (shroudGroupRef.current) {
      shroudGroupRef.current.visible = visuals.structure === 'shroud';
    }
    if (industrialNeckRef.current) {
      industrialNeckRef.current.visible = visuals.structure === 'industrial';
    }
    if (ribsGroupRef.current) {
      ribsGroupRef.current.visible = visuals.ribs;
    }

    if (partsMatRef.current) {
      partsMatRef.current.color.setHex(visuals.colorNum);
      partsMatRef.current.metalness = visuals.metalness;
      partsMatRef.current.roughness = visuals.roughness;
      partsMatRef.current.clearcoat = visuals.clearcoat;
      partsMatRef.current.needsUpdate = true;
    }

    if (collarMatRef.current) {
      collarMatRef.current.color.setHex(visuals.collarNum);
      collarMatRef.current.metalness = visuals.metalness;
      collarMatRef.current.roughness = visuals.roughness;
      collarMatRef.current.clearcoat = visuals.clearcoat;
      collarMatRef.current.needsUpdate = true;
    }

    if (bodyMatRef.current) {
      const nextTex = createCylinderTextures(visuals);
      const oldMap = bodyMatRef.current.map;
      bodyMatRef.current.map = nextTex.map;
      bodyMatRef.current.metalness = visuals.metalness;
      bodyMatRef.current.roughness = visuals.roughness;
      bodyMatRef.current.clearcoat = visuals.clearcoat;
      bodyMatRef.current.needsUpdate = true;
      if (oldMap) oldMap.dispose();
    }
  }, [variant, customSpec]);

  if (webglUnavailable) {
    return (
      <Fallback3DCylinderCanvas
        visuals={resolveTankVisuals(variant, customSpec)}
        autoRotate={autoRotate}
        heightClass={heightClass}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 360 degree 3D LPG Cylinder — drag to rotate"
      className={`w-full ${heightClass} cursor-grab active:cursor-grabbing select-none`}
    />
  );
}
