import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const VARIANT_CONFIG = {
  '14.2 kg': {
    color: 0xea3815,
    scaleY: 1.0,
    scaleXZ: 1.0,
  },
  '19 kg': {
    color: 0x2563eb,
    scaleY: 1.2,
    scaleXZ: 1.03,
  },
  '5 kg': {
    color: 0xf97316,
    scaleY: 0.74,
    scaleXZ: 0.85,
  },
};

export function InteractiveCylinder3D({ variant = '14.2 kg', autoRotate = true, heightClass = 'h-[380px] sm:h-[440px]' }) {
  const containerRef = useRef(null);
  const shellMatRef = useRef(null);
  const groupRef = useRef(null);
  const controlsRef = useRef(null);
  const targetScaleRef = useRef(new THREE.Vector3(1, 1, 1));
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let frameId;

    try {
      const width = container.clientWidth || 440;
      const height = container.clientHeight || 420;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
      camera.position.set(0, 1.35, 5.15);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // High-contrast studio lighting
      const ambient = new THREE.AmbientLight(0xffffff, 0.75);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.8);
      keyLight.position.set(4.5, 6.5, 5);
      scene.add(keyLight);

      const warmRim = new THREE.DirectionalLight(0xf97316, 2.2);
      warmRim.position.set(-5.5, 3, -4);
      scene.add(warmRim);

      const coolFill = new THREE.DirectionalLight(0x60a5fa, 1.2);
      coolFill.position.set(-4, 0, 4.5);
      scene.add(coolFill);

      // Cylinder assembly group
      const cylGroup = new THREE.Group();
      groupRef.current = cylGroup;
      scene.add(cylGroup);

      const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG['14.2 kg'];

      const shellMat = new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        metalness: 0.42,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });
      shellMatRef.current = shellMat;

      // Domed LPG tank profile
      const profile = [
        new THREE.Vector2(0.0, -1.05),
        new THREE.Vector2(0.62, -1.05),
        new THREE.Vector2(0.84, -0.88),
        new THREE.Vector2(0.86, -0.68),
        new THREE.Vector2(0.86, 0.52),
        new THREE.Vector2(0.82, 0.72),
        new THREE.Vector2(0.56, 0.96),
        new THREE.Vector2(0.24, 1.08),
        new THREE.Vector2(0.24, 1.15),
        new THREE.Vector2(0.0, 1.15),
      ];
      const bodyMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), shellMat);
      cylGroup.add(bodyMesh);

      // Center welded seam
      const seamMesh = new THREE.Mesh(new THREE.TorusGeometry(0.864, 0.014, 12, 64), shellMat);
      seamMesh.rotation.x = Math.PI / 2;
      seamMesh.position.y = -0.08;
      cylGroup.add(seamMesh);

      // Base foot ring
      const footMat = new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        metalness: 0.45,
        roughness: 0.25,
        clearcoat: 0.9,
        side: THREE.DoubleSide,
      });
      const footMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.71, 0.74, 0.22, 48, 1, true), footMat);
      footMesh.position.y = -1.12;
      cylGroup.add(footMesh);

      // Top collar handle ring + 3 pillars
      const handleRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 16, 64), shellMat);
      handleRing.rotation.x = Math.PI / 2;
      handleRing.position.y = 1.56;
      cylGroup.add(handleRing);

      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI * 2) / 3;
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.56, 16), shellMat);
        pillar.position.set(Math.cos(angle) * 0.53, 1.28, Math.sin(angle) * 0.53);
        cylGroup.add(pillar);
      }

      // Polished Brass Valve Assembly
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xe5b84b,
        metalness: 0.92,
        roughness: 0.18,
      });
      const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.26, 24), brassMat);
      valveStem.position.y = 1.26;
      cylGroup.add(valveStem);

      const valveNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 20), brassMat);
      valveNozzle.rotation.z = Math.PI / 2;
      valveNozzle.position.set(0.11, 1.31, 0);
      cylGroup.add(valveNozzle);

      const valveCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 24), brassMat);
      valveCap.position.y = 1.4;
      cylGroup.add(valveCap);

      // Architectural brushed dark slate pedestal + glowing orbital rings
      const pedestalMat = new THREE.MeshStandardMaterial({
        color: 0x162238,
        metalness: 0.7,
        roughness: 0.35,
      });
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.12, 64), pedestalMat);
      pedestal.position.y = -1.32;
      scene.add(pedestal);

      const glowRingMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.7,
      });
      const orbitRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.012, 12, 80), glowRingMat);
      orbitRing1.rotation.x = Math.PI / 2;
      orbitRing1.position.y = -1.26;
      scene.add(orbitRing1);

      const orbitRing2Mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.32,
      });
      const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.008, 12, 80), orbitRing2Mat);
      orbitRing2.rotation.x = Math.PI / 2 + 0.16;
      orbitRing2.position.y = -0.35;
      scene.add(orbitRing2);

      targetScaleRef.current.set(cfg.scaleXZ, cfg.scaleY, cfg.scaleXZ);
      cylGroup.scale.copy(targetScaleRef.current);
      cylGroup.position.y = 0.06;

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.minPolarAngle = Math.PI / 3.4;
      controls.maxPolarAngle = Math.PI / 1.85;
      controls.autoRotate = autoRotate;
      controls.autoRotateSpeed = 2.2;
      controlsRef.current = controls;

      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth || 440;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      window.addEventListener('resize', handleResize);

      const clock = new THREE.Clock();
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        cylGroup.position.y = 0.05 + Math.sin(t * 1.6) * 0.035;
        cylGroup.scale.lerp(targetScaleRef.current, 0.12);
        orbitRing2.rotation.z = t * 0.35;
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(frameId);
        controls.dispose();
        renderer.dispose();
      };
    } catch {
      setWebglError(true);
    }
  }, []);

  useEffect(() => {
    const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG['14.2 kg'];
    if (shellMatRef.current) {
      shellMatRef.current.color.setHex(cfg.color);
    }
    targetScaleRef.current.set(cfg.scaleXZ, cfg.scaleY, cfg.scaleXZ);
  }, [variant]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  if (webglError) {
    return (
      <div className="w-full h-[380px] flex items-center justify-center">
        <img
          src="/images/valves-inspection.jpg"
          alt="LPG cylinder inspection preview"
          className="h-72 object-cover rounded-2xl"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D LPG Cylinder Model — drag to rotate"
      className={`w-full ${heightClass} cursor-grab active:cursor-grabbing select-none`}
    />
  );
}
