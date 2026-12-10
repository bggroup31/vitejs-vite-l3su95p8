import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const PIPELINE_WAYPOINTS: { label: string; pos: [number, number, number]; color: string }[] = [
  { label: '1. Recepção', pos: [0, 0.88, 5.5], color: '#f97316' },
  { label: '2. Administrativo', pos: [-7.5, 0.88, 4.2], color: '#3b82f6' },
  { label: '3. Financeiro', pos: [-2.2, 0.88, 1.2], color: '#f59e0b' },
  { label: '4. Design', pos: [2.2, 0.88, -2.2], color: '#ec4899' },
  { label: '5. Engenharia', pos: [7.2, 0.88, -2.5], color: '#06b6d4' },
  { label: '6. Revisão / Sistemas', pos: [6.5, 0.88, 3.2], color: '#ef4444' },
  { label: '7. Aprovação Final', pos: [-1.5, 0.88, -6.5], color: '#0ea5e9' },
  { label: '8. Entrega', pos: [0, 0.88, 7.6], color: '#22c55e' },
];

export function FloorPipelineTubes3D({ visible = true }: { visible?: boolean }) {
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  const { curve, outerTubeGeo, innerTubeGeo } = useMemo(() => {
    const points = PIPELINE_WAYPOINTS.map((wp) => new THREE.Vector3(...wp.pos));
    const c = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.35);

    return {
      curve: c,
      outerTubeGeo: new THREE.TubeGeometry(c, 180, 0.085, 12, false),
      innerTubeGeo: new THREE.TubeGeometry(c, 180, 0.032, 8, false),
    };
  }, []);

  useFrame(({ clock }) => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    const totalPulses = pulseRefs.current.length;

    pulseRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const u = (t * 0.11 + idx / totalPulses) % 1;
      const point = curve.getPointAt(u);
      mesh.position.copy(point);
      const scale = 0.85 + Math.sin(t * 6 + idx) * 0.25;
      mesh.scale.setScalar(scale);
    });
  });

  if (!visible) return null;

  return (
    <group>
      {/* Tubo externo translúcido */}
      <mesh geometry={outerTubeGeo}>
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.65}
          transparent
          opacity={0.28}
          roughness={0.2}
        />
      </mesh>

      {/* Núcleo luminoso interno */}
      <mesh geometry={innerTubeGeo}>
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.85} />
      </mesh>

      {/* Nós conectores verticais em cada sala do fluxo */}
      {PIPELINE_WAYPOINTS.map((wp) => (
        <group key={wp.label} position={[wp.pos[0], 0, wp.pos[2]]}>
          {/* Haste luminosa da sala até o tubo */}
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.88, 10]} />
            <meshBasicMaterial color={wp.color} transparent opacity={0.65} />
          </mesh>
          {/* Anel luminoso no piso da estação */}
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.18, 0.28, 24]} />
            <meshBasicMaterial color={wp.color} side={THREE.DoubleSide} />
          </mesh>
          {/* Esfera de junção no tubo */}
          <mesh position={[0, wp.pos[1], 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial
              color={wp.color}
              emissive={wp.color}
              emissiveIntensity={1.2}
            />
          </mesh>
        </group>
      ))}

      {/* Partículas de energia percorrendo da Recepção até a Entrega */}
      {Array.from({ length: 24 }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            pulseRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshBasicMaterial color="#e0f2fe" />
        </mesh>
      ))}
    </group>
  );
}