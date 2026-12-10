import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function PenthouseCommand() {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.9;
      coreRef.current.position.y = 1.25 + Math.sin(t * 2.2) * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.65;
    }
  });

  return (
    <group>
      <mesh ref={coreRef} position={[0, 1.25, 0]}>
        <octahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={1.4}
          wireframe
        />
      </mesh>
      <mesh ref={ringRef} position={[0, 1.25, 0]} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[0.98, 0.03, 12, 48]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={1.1}
        />
      </mesh>
    </group>
  );
}