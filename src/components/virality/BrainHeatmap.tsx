"use client";

import React, { useRef, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment } from "@react-three/drei";
import * as THREE from "three";

// ─── Types ───────────────────────────────────────────────────────────────────────

export interface BrainScores {
  visualImpact: number;
  textPull: number;
  emotionScore: number;
  clickImpulse: number;
  distractionRisk: number;
  curiosityGap: number;
}

interface BrainHeatmapProps {
  scores: BrainScores;
  hoveredRegion: keyof BrainScores | null;
  onRegionHover: (key: keyof BrainScores | null) => void;
}

// ─── Region Layout ───────────────────────────────────────────────────────────────
// Offsets are RELATIVE to the brain's bounding box (range roughly -0.5 to 0.5)
// This means the layout works for any brain GLB regardless of scale

const REGION_LAYOUT: Array<{
  key: keyof BrainScores;
  offset: [number, number, number]; // x, y, z multiplied by bbox size
  color: string;
  label: string;
}> = [
    // Frontal lobe right — Click Impulse (decision making)
    { key: "clickImpulse", offset: [0.22, 0.18, 0.32], color: "#ec4899", label: "Click Impulse" },
    // Frontal lobe left — Visual Impact (visual cortex front)
    { key: "visualImpact", offset: [-0.22, 0.18, 0.32], color: "#f472b6", label: "Visual Impact" },
    // Temporal right — Text Pull (language)
    { key: "textPull", offset: [0.4, -0.08, 0.05], color: "#10b981", label: "Text Pull" },
    // Temporal left — Curiosity Gap (memory/anticipation)
    { key: "curiosityGap", offset: [-0.4, -0.08, 0.05], color: "#ec4899", label: "Curiosity Gap" },
    // Occipital — Distraction Risk (back of brain)
    { key: "distractionRisk", offset: [0, 0.1, -0.4], color: "#f59e0b", label: "Distraction Risk" },
    // Limbic/center — Emotion (deep center)
    { key: "emotionScore", offset: [0, -0.18, 0.0], color: "#a78bfa", label: "Emotion" },
  ];

// ─── Brain Mesh with Unified Material ────────────────────────────────────────────
// Traverses ALL meshes in the GLB and applies the same material.
// This works regardless of what the nodes are named.

function BrainMesh({
  scene,
  hoveredColor,
}: {
  scene: THREE.Group;
  hoveredColor: string;
}) {
  const matRef = useRef<THREE.MeshPhysicalMaterial | null>(null);

  // Create material once
  const material = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: "#1a0a14", // Deep brain-tissue base
      emissive: new THREE.Color(hoveredColor),
      emissiveIntensity: 0.2,
      roughness: 0.55,
      metalness: 0.05,
      clearcoat: 0.4,
      clearcoatRoughness: 0.4,
      transparent: false,
    });
    matRef.current = mat;
    return mat;
  }, []);

  // Apply material to ALL meshes in the scene (works regardless of node naming)
  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).material = material;
        (child as THREE.Mesh).castShadow = false;
        (child as THREE.Mesh).receiveShadow = false;
      }
    });
  }, [scene, material]);

  // Smoothly transition emissive color based on hovered region
  useFrame(() => {
    if (!matRef.current) return;
    const target = new THREE.Color(hoveredColor);
    matRef.current.emissive.lerp(target, 0.06);
  });

  return <primitive object={scene} />;
}

// ─── Region Marker (glowing sphere + point light) ────────────────────────────────

interface RegionMarkerProps {
  position: THREE.Vector3;
  score: number;
  color: string;
  regionKey: keyof BrainScores;
  isHovered: boolean;
  isAnyHovered: boolean;
  onHover: (key: keyof BrainScores | null) => void;
}

function RegionMarker({
  position,
  score,
  color,
  regionKey,
  isHovered,
  isAnyHovered,
  onHover,
}: RegionMarkerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const haloMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const intensity = score / 100;

  useFrame((state) => {
    if (!groupRef.current || !coreMatRef.current || !haloMatRef.current || !lightRef.current) return;
    const t = state.clock.getElapsedTime();
    const pulse = Math.sin(t * 3 + score * 0.1) * 0.15 + 0.85;

    if (isHovered) {
      groupRef.current.scale.setScalar(1.5);
      coreMatRef.current.opacity = 1;
      haloMatRef.current.opacity = 0.45 * pulse;
      lightRef.current.intensity = 6 * intensity;
    } else if (isAnyHovered) {
      groupRef.current.scale.setScalar(0.6);
      coreMatRef.current.opacity = 0.35;
      haloMatRef.current.opacity = 0.06;
      lightRef.current.intensity = 0.6 * intensity;
    } else {
      groupRef.current.scale.setScalar(1);
      coreMatRef.current.opacity = 0.9;
      haloMatRef.current.opacity = 0.22 * pulse;
      lightRef.current.intensity = 2.5 * intensity;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Point light — bathes nearby brain surface in this color */}
      <pointLight ref={lightRef} color={color} intensity={2.5 * intensity} distance={1.2} decay={2} />

      {/* Halo glow */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
          onHover(regionKey);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          onHover(null);
        }}
      >
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshBasicMaterial
          ref={haloMatRef}
          color={color}
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Inner core (small bright dot) */}
      <mesh>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial ref={coreMatRef} color={color} transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

// ─── Brain Model (loads GLB and positions everything) ────────────────────────────

function BrainModel({ scores, hoveredRegion, onRegionHover }: BrainHeatmapProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF("/brain.glb");

  // Clone scene to avoid mutating the cached version
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  // Compute brain bounding box → use for region positioning + auto-scaling
  const { center, size, normalizeScale } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(clonedScene);
    const c = box.getCenter(new THREE.Vector3());
    const s = box.getSize(new THREE.Vector3());
    // Scale so brain's largest dimension is ~2 units regardless of source model
    const maxDim = Math.max(s.x, s.y, s.z);
    const normalize = maxDim > 0 ? 2 / maxDim : 1;
    return { center: c, size: s, normalizeScale: normalize };
  }, [clonedScene]);

  // Compute region positions relative to bbox center
  const regionPositions = useMemo(() => {
    return REGION_LAYOUT.map((layout) => ({
      ...layout,
      position: new THREE.Vector3(
        layout.offset[0] * size.x * normalizeScale,
        layout.offset[1] * size.y * normalizeScale,
        layout.offset[2] * size.z * normalizeScale
      ),
    }));
  }, [size, normalizeScale]);

  const hoveredColor =
    hoveredRegion !== null
      ? REGION_LAYOUT.find((r) => r.key === hoveredRegion)?.color || "#ec4899"
      : "#ec4899";

  // Auto-rotate
  useFrame((state, delta) => {
    if (groupRef.current) {
      const speed = hoveredRegion ? 0.04 : 0.18;
      groupRef.current.rotation.y += delta * speed;
    }
  });

  return (
    <group ref={groupRef} scale={normalizeScale} position={[-center.x * normalizeScale, -center.y * normalizeScale, -center.z * normalizeScale]}>
      <BrainMesh scene={clonedScene} hoveredColor={hoveredColor} />
      <group position={[center.x, center.y, center.z]}>
        {regionPositions.map((region) => (
          <RegionMarker
            key={region.key}
            position={region.position}
            score={scores[region.key]}
            color={region.color}
            regionKey={region.key}
            isHovered={hoveredRegion === region.key}
            isAnyHovered={hoveredRegion !== null}
            onHover={onRegionHover}
          />
        ))}
      </group>
    </group>
  );
}

// ─── Scene ───────────────────────────────────────────────────────────────────────

function BrainScene({ scores, hoveredRegion, onRegionHover }: BrainHeatmapProps) {
  return (
    <>
      {/* Base ambient + key lights */}
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 4]} intensity={0.9} color="#ffe5f0" />
      <directionalLight position={[-3, -2, -2]} intensity={0.3} color="#a78bfa" />

      {/* Soft env reflections */}
      <Environment preset="night" />

      <BrainModel
        scores={scores}
        hoveredRegion={hoveredRegion}
        onRegionHover={onRegionHover}
      />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.6}
      />
    </>
  );
}

// ─── Main Export ─────────────────────────────────────────────────────────────────

export default function BrainHeatmap({
  scores,
  hoveredRegion,
  onRegionHover,
}: BrainHeatmapProps) {
  const hoveredColor =
    hoveredRegion !== null
      ? REGION_LAYOUT.find((r) => r.key === hoveredRegion)?.color || "#ec4899"
      : "#ec4899";
  const hoveredLabel =
    hoveredRegion !== null
      ? REGION_LAYOUT.find((r) => r.key === hoveredRegion)?.label
      : null;

  return (
    <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-[#07060b]">
      {/* Glow background — shifts color based on hovered region */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 55% 50% at 50% 55%, ${hoveredColor}1f 0%, transparent 65%)`,
        }}
      />

      {/* Corner marks (scientific aesthetic) */}
      <div className="absolute top-3 left-3 w-4 h-4 border-l border-t border-white/[0.08]" />
      <div className="absolute top-3 right-3 w-4 h-4 border-r border-t border-white/[0.08]" />
      <div className="absolute bottom-3 left-3 w-4 h-4 border-l border-b border-white/[0.08]" />
      <div className="absolute bottom-3 right-3 w-4 h-4 border-r border-b border-white/[0.08]" />

      {/* Hover label */}
      {hoveredLabel && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/[0.1] z-10 shadow-lg">
          <span className="text-[10px] font-semibold text-white tracking-wide uppercase">
            {hoveredLabel}
          </span>
        </div>
      )}

      <Canvas
        camera={{ position: [0, 0.2, 3.4], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <BrainScene
          scores={scores}
          hoveredRegion={hoveredRegion}
          onRegionHover={onRegionHover}
        />
      </Canvas>
    </div>
  );
}

useGLTF.preload("/brain.glb");