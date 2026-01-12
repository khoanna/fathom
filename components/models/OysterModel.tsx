'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export function OysterModel() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF('/oyster-3d-model.glb');

  // Slow rotation animation
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
      // Gentle floating animation
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={2.5} />
    </group>
  );
}

// Preload the model
useGLTF.preload('/oyster-3d-model.glb');
