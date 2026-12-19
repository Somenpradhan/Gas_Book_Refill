import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const VARIANT_CONFIG = {
  '14.2 kg': {
    colorHex: '#D81E18',
    colorNum: 0xd81e18,
    scaleY: 1.0,
    scaleXZ: 1.0,
    label: '14.2 kg',
    tare: '15.3 kg',
  },
  '19 kg': {
    colorHex: '#1D4ED8',
    colorNum: 0x1d4ed8,
    scaleY: 1.22,
    scaleXZ: 1.02,
    label: '19.0 kg',
    tare: '19.2 kg',
  },
  '5 kg': {
    colorHex: '#EA580C',
    colorNum: 0xea580c,
    scaleY: 0.74,
    scaleXZ: 0.85,
    label: '5.0 kg',
    tare: '7.4 kg',
  },
};

function createCylinderTextures(variantKey) {
  const cfg = VARIANT_CONFIG[variantKey] || VARIANT_CONFIG['14.2 kg'];

  // Color + subtle powder-coat texture with front/back industrial markings
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 1024;
  colorCanvas.height = 512;
  const ctx = colorCanvas.getContext('2d');

  ctx.fillStyle = cfg.colorHex;
  ctx.fillRect(0, 0, colorCanvas.width, colorCanvas.height);

  // Subtle powder-coat metallic grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * colorCanvas.width;
    const y = Math.random() * colorCanvas.height;
    const alpha = Math.random() * 0.045;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Front face markings (at 25% horizontal)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = 'bold 34px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FlameGo', 256, 232);
  ctx.font = 'bold 18px Inter, sans-serif';
  ctx.fillText(`NET WT ${cfg.label}`, 256, 266);

  // Back face markings (at 75% horizontal so 360 rotation is clearly visible)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.font = 'bold 20px Inter, sans-serif';
  ctx.fillText(`TARE WT ${cfg.tare}`, 768, 224);
  ctx.font = '600 15px Inter, sans-serif';
  ctx.fillText('IS 3196 • BIS CERTIFIED', 768, 254);
  ctx.fillText('CHECK SEAL ON DELIVERY', 768, 278);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  // Bump map for authentic painted steel micro-texture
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

export function InteractiveCylinder3D({
  variant = '14.2 kg',
  autoRotate = true,
  heightClass = 'h-[360px] sm:h-[420px]',
  showAngleBar = true,
}) {
  const containerRef = useRef(null);
  const bodyMatRef = useRef(null);
  const partsMatRef = useRef(null);
  const groupRef = useRef(null);
  const controlsRef = useRef(null);
  const autoRotateRef = useRef(autoRotate);
  const targetScaleRef = useRef(new THREE.Vector3(1, 1, 1));
  const [angleDeg, setAngleDeg] = useState(0);
  const [viewPhoto, setViewPhoto] = useState(false);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (viewPhoto) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let frameId;
    let texBundle = createCylinderTextures(variant);

    try {
      const width = container.clientWidth || 440;
      const height = container.clientHeight || 400;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
      camera.position.set(0, 1.0, 5.25);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Studio lighting matched to the uploaded studio reference photo
      const ambient = new THREE.AmbientLight(0xffffff, 0.95);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.4);
      keyLight.position.set(-4.5, 5.5, 5.5);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xfde68a, 1.4);
      rimLight.position.set(5, 3, -3.5);
      scene.add(rimLight);

      const fillLight = new THREE.DirectionalLight(0xffffff, 0.85);
      fillLight.position.set(3.5, 0.5, 4);
      scene.add(fillLight);

      const cylGroup = new THREE.Group();
      groupRef.current = cylGroup;
      scene.add(cylGroup);

      const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG['14.2 kg'];

      // Painted steel shell material with powder-coat bump + stencil map
      const bodyMat = new THREE.MeshPhysicalMaterial({
        map: texBundle.map,
        bumpMap: texBundle.bumpMap,
        bumpScale: 0.008,
        metalness: 0.25,
        roughness: 0.28,
        clearcoat: 0.92,
        clearcoatRoughness: 0.14,
      });
      bodyMatRef.current = bodyMat;

      // Solid painted steel material for welded straps, handle ring, base ring & top wheel
      const partsMat = new THREE.MeshPhysicalMaterial({
        color: cfg.colorNum,
        bumpMap: texBundle.bumpMap,
        bumpScale: 0.006,
        metalness: 0.28,
        roughness: 0.3,
        clearcoat: 0.85,
        clearcoatRoughness: 0.16,
      });
      partsMatRef.current = partsMat;

      // Exact domed steel tank body matching the uploaded reference photo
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

      // Welded middle seam ring
      const seamMesh = new THREE.Mesh(new THREE.TorusGeometry(0.874, 0.015, 14, 64), partsMat);
      seamMesh.rotation.x = Math.PI / 2;
      seamMesh.position.y = -0.06;
      cylGroup.add(seamMesh);

      // Base foot ring + 4 realistic rectangular dark vent slots around 360°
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

      // Rolled tubular top guard ring matching the uploaded reference photo
      const handleRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.068, 20, 64), partsMat);
      handleRing.rotation.x = Math.PI / 2;
      handleRing.position.y = 1.62;
      cylGroup.add(handleRing);

      // 2 wide flat welded vertical shroud straps on opposite sides (matching the uploaded photo!)
      for (let i = 0; i < 2; i++) {
        const angle = i * Math.PI;
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.64, 0.24), partsMat);
        strap.position.set(Math.cos(angle) * 0.49, 1.29, Math.sin(angle) * 0.49);
        cylGroup.add(strap);
      }

      // Brass hex nut valve + stem + red ribbed handwheel knob (matching uploaded photo!)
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

      // Red ribbed handwheel knob on top of brass valve
      const handwheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.065, 18), partsMat);
      handwheel.position.y = 1.39;
      cylGroup.add(handwheel);

      const handwheelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.025, 16), partsMat);
      handwheelCap.position.y = 1.43;
      cylGroup.add(handwheelCap);

      // Ground contact shadow + subtle 360 degree ring track
      const shadowGeo = new THREE.CircleGeometry(1.18, 48);
      const shadowMat = new THREE.MeshBasicMaterial({
        color: 0x050912,
        transparent: true,
        opacity: 0.35,
      });
      const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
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

      targetScaleRef.current.set(cfg.scaleXZ, cfg.scaleY, cfg.scaleXZ);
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

      const clock = new THREE.Clock();
      let lastReported = 0;

      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const dt = clock.getDelta();

        // Guaranteed full 360° continuous Y rotation of the cylinder mesh itself
        if (autoRotateRef.current && groupRef.current) {
          groupRef.current.rotation.y = (groupRef.current.rotation.y + dt * 0.85) % (Math.PI * 2);
        }

        if (groupRef.current) {
          groupRef.current.scale.lerp(targetScaleRef.current, 0.14);
          const now = performance.now();
          if (now - lastReported > 90) {
            lastReported = now;
            const totalAngle = ((groupRef.current.rotation.y + controls.getAzimuthalAngle()) * 180) / Math.PI;
            const normalized = ((Math.round(totalAngle) % 360) + 360) % 360;
            setAngleDeg(normalized);
          }
        }

        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(frameId);
        texBundle.map.dispose();
        texBundle.bumpMap.dispose();
        controls.dispose();
        renderer.dispose();
      };
    } catch {
      setWebglError(true);
    }
  }, [viewPhoto]);

  useEffect(() => {
    const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG['14.2 kg'];
    targetScaleRef.current.set(cfg.scaleXZ, cfg.scaleY, cfg.scaleXZ);
    if (partsMatRef.current) {
      partsMatRef.current.color.setHex(cfg.colorNum);
    }
    if (bodyMatRef.current) {
      const nextTex = createCylinderTextures(variant);
      const oldMap = bodyMatRef.current.map;
      bodyMatRef.current.map = nextTex.map;
      bodyMatRef.current.needsUpdate = true;
      if (oldMap) oldMap.dispose();
    }
  }, [variant]);

  const handleManualAngle = (deg) => {
    const num = Number(deg);
    setAngleDeg(num);
    if (groupRef.current) {
      groupRef.current.rotation.y = (num * Math.PI) / 180;
    }
  };

  if (webglError || viewPhoto) {
    return (
      <div className="w-full space-y-3">
        <div className={`w-full ${heightClass} flex items-center justify-center p-2`}>
          <img
            src="/images/flamego-cylinder-ref.jpg"
            alt="14.2 kg LPG cylinder studio photo"
            className="h-full max-h-[370px] object-contain rounded-2xl shadow-lg"
          />
        </div>
        {showAngleBar && !webglError && (
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setViewPhoto(false)}
              className="px-4 py-1.5 rounded-full bg-[#EA580C] text-white text-xs font-semibold"
            >
              Switch Back to 360° Interactive 3D
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full space-y-2">
      <div
        ref={containerRef}
        aria-label="Interactive 360 degree 3D LPG Cylinder — drag to rotate"
        className={`w-full ${heightClass} cursor-grab active:cursor-grabbing select-none`}
      />

      {showAngleBar && (
        <div className="px-3 pb-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
          <span className="font-mono font-bold text-orange-300 tabular-nums w-16">
            {angleDeg}° / 360°
          </span>
          <input
            type="range"
            min="0"
            max="360"
            value={angleDeg}
            aria-label="Rotate cylinder 360 degrees"
            onChange={(e) => handleManualAngle(e.target.value)}
            className="flex-1 min-w-[120px] accent-[#F97316] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => setViewPhoto(true)}
            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold"
          >
            Ref Photo
          </button>
        </div>
      )}
    </div>
  );
}
