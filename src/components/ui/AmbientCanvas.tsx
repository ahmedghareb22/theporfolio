'use client';

import { Float } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { THREE_CONFIG } from '@/lib/constants';
import type { Mesh } from 'three';

function WireframePolyhedron() {
  const meshRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * THREE_CONFIG.ROTATION_SPEED_Y;
    meshRef.current.rotation.x += delta * THREE_CONFIG.ROTATION_SPEED_X;
  });

  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.4}>
      <mesh ref={meshRef}>
        <icosahedronGeometry
          args={[THREE_CONFIG.POLYHEDRON_RADIUS, THREE_CONFIG.POLYHEDRON_DETAIL]}
        />
        <meshStandardMaterial
          color={THREE_CONFIG.ACCENT_HEX}
          wireframe
          roughness={0.35}
          metalness={0.65}
        />
      </mesh>
    </Float>
  );
}

/**
 * Lightweight R3F / Three.js foundation canvas ready for Phase 1 Hero integration.
 */
export function AmbientCanvas({ className = '' }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{
          position: [0, 0, THREE_CONFIG.CAMERA_Z],
          fov: THREE_CONFIG.CAMERA_FOV,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 4, 4]} intensity={1.4} />
        <WireframePolyhedron />
      </Canvas>
    </div>
  );
}
