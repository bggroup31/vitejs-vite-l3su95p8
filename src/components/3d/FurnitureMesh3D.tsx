import React from 'react';
import { RoundedBox } from '@react-three/drei';
import { FurnitureItem3D } from '../../types/building';

interface FurnitureMesh3DProps {
  item: FurnitureItem3D;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const FurnitureMesh3D: React.FC<FurnitureMesh3DProps> = ({
  item,
  isSelected,
  onSelect,
}) => {
  const handleClick = (e: any) => {
    e.stopPropagation();
    onSelect(item.id);
  };

  return (
    <group
      position={item.position}
      rotation={[0, item.rotationY, 0]}
      onClick={handleClick}
    >
      {/* Anel de Seleção do Móvel */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.85, 1.0, 32]} />
          <meshBasicMaterial color="#2563eb" />
        </mesh>
      )}

      {item.kind === 'mesa_executiva' && (
        <group>
          {/* Tampo */}
          <RoundedBox args={[2.2, 0.1, 0.95]} radius={0.03} position={[0, 0.68, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={item.color} roughness={0.35} />
          </RoundedBox>
          {/* Pés Metálicos */}
          <mesh position={[-0.95, 0.34, 0]} castShadow>
            <boxGeometry args={[0.08, 0.68, 0.82]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
          <mesh position={[0.95, 0.34, 0]} castShadow>
            <boxGeometry args={[0.08, 0.68, 0.82]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
          {/* Monitor Ultrawide */}
          <mesh position={[0, 0.96, -0.2]} castShadow>
            <boxGeometry args={[0.95, 0.42, 0.05]} />
            <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.28} />
          </mesh>
          <mesh position={[0, 0.76, -0.2]}>
            <cylinderGeometry args={[0.04, 0.08, 0.12, 12]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      )}

      {item.kind === 'bancada_dev' && (
        <group>
          <RoundedBox args={[2.4, 0.1, 0.95]} radius={0.03} position={[0, 0.68, 0]} castShadow>
            <meshStandardMaterial color={item.color} roughness={0.4} />
          </RoundedBox>
          <mesh position={[-1.05, 0.34, 0]}>
            <boxGeometry args={[0.08, 0.68, 0.8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[1.05, 0.34, 0]}>
            <boxGeometry args={[0.08, 0.68, 0.8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {/* Duplo Monitor */}
          <mesh position={[-0.45, 0.96, -0.2]} rotation={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.78, 0.4, 0.04]} />
            <meshStandardMaterial color="#0f172a" emissive="#2dd4bf" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0.45, 0.96, -0.2]} rotation={[0, -0.12, 0]} castShadow>
            <boxGeometry args={[0.78, 0.4, 0.04]} />
            <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.35} />
          </mesh>
        </group>
      )}

      {item.kind === 'mesa_reuniao' && (
        <group>
          <RoundedBox args={[2.2, 0.1, 1.25]} radius={0.08} position={[0, 0.68, 0]} castShadow>
            <meshStandardMaterial color={item.color} roughness={0.4} />
          </RoundedBox>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.38, 0.68, 16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      )}

      {item.kind === 'mesa_podcast' && (
        <group>
          <mesh position={[0, 0.68, 0]} castShadow>
            <cylinderGeometry args={[1.15, 1.15, 0.1, 28]} />
            <meshStandardMaterial color={item.color} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.42, 0.68, 20]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {/* Microfones Broadcast */}
          <mesh position={[-0.55, 0.92, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.36, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
          </mesh>
          <mesh position={[0.55, 0.92, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.36, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
          </mesh>
        </group>
      )}

      {item.kind === 'cadeira_ergonomica' && (
        <group>
          <RoundedBox args={[0.52, 0.08, 0.5]} radius={0.03} position={[0, 0.42, 0]} castShadow>
            <meshStandardMaterial color={item.color} />
          </RoundedBox>
          <RoundedBox args={[0.48, 0.54, 0.08]} radius={0.03} position={[0, 0.72, -0.22]} castShadow>
            <meshStandardMaterial color={item.color} />
          </RoundedBox>
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.04, 0.24, 0.4, 12]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      )}

      {item.kind === 'sofa_lounge' && (
        <group>
          <RoundedBox args={[1.85, 0.32, 0.78]} radius={0.06} position={[0, 0.22, 0]} castShadow>
            <meshStandardMaterial color={item.color} roughness={0.75} />
          </RoundedBox>
          <RoundedBox args={[1.85, 0.45, 0.18]} radius={0.05} position={[0, 0.52, -0.3]} castShadow>
            <meshStandardMaterial color={item.color} roughness={0.75} />
          </RoundedBox>
          <RoundedBox args={[0.18, 0.38, 0.78]} radius={0.04} position={[-0.84, 0.42, 0]} castShadow>
            <meshStandardMaterial color={item.color} />
          </RoundedBox>
          <RoundedBox args={[0.18, 0.38, 0.78]} radius={0.04} position={[0.84, 0.42, 0]} castShadow>
            <meshStandardMaterial color={item.color} />
          </RoundedBox>
        </group>
      )}

      {item.kind === 'estante_arquivos' && (
        <group>
          <RoundedBox args={[1.2, 1.55, 0.44]} radius={0.03} position={[0, 0.78, 0]} castShadow>
            <meshStandardMaterial color={item.color} roughness={0.5} />
          </RoundedBox>
          <mesh position={[0, 1.15, 0.22]}>
            <boxGeometry args={[1.05, 0.04, 0.03]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[0, 0.75, 0.22]}>
            <boxGeometry args={[1.05, 0.04, 0.03]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        </group>
      )}

      {item.kind === 'planta_vaso' && (
        <group>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.18, 0.42, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow>
            <dodecahedronGeometry args={[0.34, 1]} />
            <meshStandardMaterial color={item.color} roughness={0.65} />
          </mesh>
        </group>
      )}
    </group>
  );
};