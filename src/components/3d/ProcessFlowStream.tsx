import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function ProcessFlowStream({
  floorCount,
  spacing,
  visible,
}: {
  floorCount: number;
  spacing: number;
  visible: boolean;
}) {
  const particleRefs = useRef<(THREE.Mesh | null)[]>([]);

  const { curve, tubeGeo } = useMemo(() => {
    const pts = Array.from({ length: floorCount }, (_, i) =>
      new THREE.Vector3(
        Math.cos(i * 0.85) * 3.55,
        i * spacing + 0.45,
        Math.sin(i * 0.85) * 3.55
      )
    );
    const c = new THREE.CatmullRomCurve3(pts);
    return {
      curve: c,
      tubeGeo: new THREE.TubeGeometry(c, 96, 0.035, 8, false),
    };
  }, [floorCount, spacing]);

  useFrame(({ clock }) => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    particleRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const u = (t * 0.12 + idx / 16) % 1;
      mesh.position.copy(curve.getPointAt(u));
    });
  });

  if (!visible) return null;

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.38} />
      </mesh>
      {Array.from({ length: 16 }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            particleRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshBasicMaterial color="#7dd3fc" />
        </mesh>
      ))}
    </group>
  );
}