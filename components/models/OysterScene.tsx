'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Sparkles } from '@react-three/drei';
import { Suspense } from 'react';
import { OysterModel } from './OysterModel';

export function OysterScene() {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        className="w-full h-full"
        gl={{ alpha: true, antialias: true }}
      >
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <spotLight
            position={[10, 10, 10]}
            angle={0.15}
            penumbra={1}
            intensity={1}
            castShadow
          />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4CA2FF" />
          
          {/* Underwater Atmosphere */}
          <Sparkles 
            count={50} 
            scale={8} 
            size={6} 
            speed={0.4} 
            opacity={0.4} 
            color="#CCFF00" 
          />
          <Sparkles 
            count={30} 
            scale={10} 
            size={10} 
            speed={0.2} 
            opacity={0.2} 
            color="#4CA2FF" 
          />

          {/* Model */}
          <OysterModel />
          
          {/* Environment and shadows */}
          <Environment preset="city" />
          <ContactShadows
            position={[0, -1.4, 0]}
            opacity={0.4}
            scale={10}
            blur={2.5}
            far={4}
          />
          
          {/* Optional: Allow user interaction */}
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 2.5}
            maxPolarAngle={Math.PI / 2.5}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
