import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const VARIANT_CONFIG = {
  '14.2 kg': {
    color: 0xd91e18,
    scaleY: 1.0,
    scaleXZ: 1.0,
  },
  '19 kg': {
    color: 0x1d4ed8,
    scaleY: 1.24,
    scaleXZ: 1.03,
  },
  '5 kg': {
    color: 0xea580c,
    scaleY: 0.72,
    scaleXZ: 0.84,
  },
};

export function InteractiveCylinder3D({ variant = '14.2 kg', autoRotate = true }) {
  const containerRef = useRef(null);
  const shellMatRef = useRef(null);
  const groupRef = useRef(null);
  const controlsRef = useRef(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let frameId;

    try {
      const width = container.clientWidth || 420;
      const height = container.clientHeight || 380;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
      camera.position.set(0, 1.35, 5.1);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Studio lighting setup
      const ambient = new THREE.AmbientLight(0xffffff, 0.9);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfff5ea, 2.4);
      keyLight.position.set(4, 6, 5);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xf97316, 1.5);
      rimLight.position.set(-5, 3, -4);
      scene.add(rimLight);

      const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.9);
      fillLight.position.set(-4, -1, 4);
      scene.add(fillLight);

      // Cylinder group
      const cylGroup = new THREE.Group();
      groupRef.current = cylGroup;
      scene.add(cylGroup);

      const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG['14.2 kg'];

      // Glossy metallic clearcoat paint material
      const shellMat = new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        metalness: 0.35,
        roughness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      });
      shellMatRef.current = shellMat;

      // Lathe profile for authentic LPG steel tank body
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
      const bodyGeo = new THREE.LatheGeometry(profile, 64);
      const bodyMesh = new THREE.Mesh(bodyGeo, shellMat);
      cylGroup.add(bodyMesh);

      // Welded center seam ring
      const seamGeo = new THREE.TorusGeometry(0.863, 0.014, 12, 64);
      const seamMesh = new THREE.Mesh(seamGeo, shellMat);
      seamMesh.rotation.x = Math.PI / 2;
      seamMesh.position.y = -0.08;
      cylGroup.add(seamMesh);

      // Bottom base foot ring
      const footGeo = new THREE.CylinderGeometry(0.71, 0.74, 0.22, 48, 1, true);
      const footMat = new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        metalness: 0.4,
        roughness: 0.28,
        clearcoat: 0.85,
        side: THREE.DoubleSide,
      });
      const footMesh = new THREE.Mesh(footGeo, footMat);
      footMesh.position.y = -1.12;
      cylGroup.add(footMesh);

      // Top collar handle ring
      const handleRingGeo = new THREE.TorusGeometry(0.56, 0.045, 16, 64);
      const handleRing = new THREE.Mesh(handleRingGeo, shellMat);
      handleRing.rotation.x = Math.PI / 2;
      handleRing.position.y = 1.56;
      cylGroup.add(handleRing);

      // 3 shroud guard pillars connecting dome to top handle ring
      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI * 2) / 3;
        const pillarGeo = new THREE.CylinderGeometry(0.042, 0.048, 0.56, 16);
        const pillar = new THREE.Mesh(pillarGeo, shellMat);
        pillar.position.set(Math.cos(angle) * 0.53, 1.28, Math.sin(angle) * 0.53);
        cylGroup.add(pillar);
      }

      // Brass Valve Assembly
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd4a438,
        metalness: 0.88,
        roughness: 0.24,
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

      // Subtle glossy floor reflection ring
      const shadowGeo = new THREE.CircleGeometry(1.15, 48);
      const shadowMat = new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.22,
      });
      const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = -1.26;
      scene.add(shadowDisc);

      cylGroup.scale.set(cfg.scaleXZ, cfg.scaleY, cfg.scaleXZ);
      cylGroup.position.y = 0.05;

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.minPolarAngle = Math.PI / 3.2;
      controls.maxPolarAngle = Math.PI / 1.85;
      controls.autoRotate = autoRotate;
      controls.autoRotateSpeed = 2.0;
      controlsRef.current = controls;

      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth || 420;
        const h = container.clientHeight || 380;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      window.addEventListener('resize', handleResize);

      const animate = () => {
        frameId = requestAnimationFrame(animate);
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

  // Update variant color & scale live without recreating WebGL scene
  useEffect(() => {
    const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG['14.2 kg'];
    if (shellMatRef.current) {
      shellMatRef.current.color.setHex(cfg.color);
    }
    if (groupRef.current) {
      groupRef.current.scale.set(cfg.scaleXZ, cfg.scaleY, cfg.scaleXZ);
    }
  }, [variant]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  if (webglError) {
    return (
      <div className="w-full h-[360px] flex items-center justify-center">
        <img
          src="/images/flamego-cylinder-studio.jpg"
          alt="LPG cylinder studio preview"
          className="h-72 object-contain rounded-2xl"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D LPG Cylinder Model — drag to rotate"
      className="w-full h-[350px] sm:h-[400px] cursor-grab active:cursor-grabbing select-none"
    />
  );
}

