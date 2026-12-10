import React from 'react';
import { PlacedFurnitureItem } from '../../types/building';

interface DetailedFurniture3DProps {
  item: PlacedFurnitureItem;
  isSelected: boolean;
  onSelect: (instanceId: string) => void;
}

export const DetailedFurniture3D: React.FC<DetailedFurniture3DProps> = ({
  item,
  isSelected,
  onSelect,
}) => {
  const handleClick = (e: any) => {
    e.stopPropagation();
    onSelect(item.instanceId);
  };

  const renderModel = () => {
    switch (item.typeId) {
      case 'desk_curva_widescreen':
        return (
          <group>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.35, 0.05, 0.65]} />
              <meshStandardMaterial color={item.color} roughness={0.45} />
            </mesh>
            <mesh position={[-0.48, 0.22, 0]} castShadow>
              <boxGeometry args={[0.32, 0.42, 0.58]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[0.48, 0.22, 0]} castShadow>
              <boxGeometry args={[0.32, 0.42, 0.58]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            {/* Monitor Curvo Ultrawide */}
            <mesh position={[0, 0.68, -0.14]} castShadow>
              <boxGeometry args={[0.74, 0.34, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0, 0.68, -0.118]}>
              <planeGeometry args={[0.7, 0.3]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
            <mesh position={[0, 0.48, -0.14]}>
              <boxGeometry args={[0.1, 0.1, 0.1]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            {/* Teclado e Mouse */}
            <mesh position={[0, 0.47, 0.1]}>
              <boxGeometry args={[0.34, 0.015, 0.12]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0.25, 0.47, 0.1]}>
              <boxGeometry args={[0.06, 0.015, 0.09]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>
        );

      case 'desk_l_madeira':
        return (
          <group>
            <mesh position={[-0.1, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.35, 0.05, 0.6]} />
              <meshStandardMaterial color={item.color} roughness={0.5} />
            </mesh>
            <mesh position={[0.45, 0.44, 0.45]} castShadow receiveShadow>
              <boxGeometry args={[0.55, 0.05, 0.85]} />
              <meshStandardMaterial color={item.color} roughness={0.5} />
            </mesh>
            <mesh position={[0.45, 0.22, 0.45]} castShadow>
              <boxGeometry args={[0.5, 0.42, 0.78]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            {/* Impressora Multifuncional */}
            <mesh position={[0.45, 0.56, 0.55]} castShadow>
              <boxGeometry args={[0.34, 0.2, 0.32]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[-0.15, 0.66, -0.14]} castShadow>
              <boxGeometry args={[0.55, 0.32, 0.03]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[-0.15, 0.66, -0.122]}>
              <planeGeometry args={[0.51, 0.28]} />
              <meshBasicMaterial color="#4ade80" />
            </mesh>
          </group>
        );

      case 'desk_dual_monitor':
        return (
          <group>
            <mesh position={[0, 0.44, 0]} castShadow>
              <boxGeometry args={[1.4, 0.05, 0.62]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[-0.58, 0.22, 0]} castShadow>
              <boxGeometry args={[0.18, 0.42, 0.56]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0.58, 0.22, 0]} castShadow>
              <boxGeometry args={[0.18, 0.42, 0.56]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            {/* Dois Monitores */}
            <mesh position={[-0.28, 0.66, -0.15]} rotation={[0, 0.12, 0]} castShadow>
              <boxGeometry args={[0.48, 0.3, 0.03]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0.28, 0.66, -0.15]} rotation={[0, -0.12, 0]} castShadow>
              <boxGeometry args={[0.48, 0.3, 0.03]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
          </group>
        );

      case 'desk_melancia':
        return (
          <group>
            <mesh position={[0, 0.44, 0]} rotation={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[0.68, 0.68, 0.06, 20, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[-0.5, 0.22, 0.1]} castShadow>
              <boxGeometry args={[0.06, 0.42, 0.4]} />
              <meshStandardMaterial color="#16a34a" />
            </mesh>
            <mesh position={[0.5, 0.22, 0.1]} castShadow>
              <boxGeometry args={[0.06, 0.42, 0.4]} />
              <meshStandardMaterial color="#16a34a" />
            </mesh>
            <mesh position={[0, 0.66, 0.12]} castShadow>
              <boxGeometry args={[0.52, 0.3, 0.03]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
          </group>
        );

      case 'desk_vidro_gelo':
        return (
          <group>
            <mesh position={[0, 0.44, 0]} castShadow>
              <boxGeometry args={[1.3, 0.05, 0.6]} />
              <meshStandardMaterial color={item.color} transparent opacity={0.78} roughness={0.15} />
            </mesh>
            <mesh position={[-0.54, 0.22, 0]}>
              <boxGeometry args={[0.08, 0.42, 0.52]} />
              <meshStandardMaterial color="#93c5fd" transparent opacity={0.8} />
            </mesh>
            <mesh position={[0.54, 0.22, 0]}>
              <boxGeometry args={[0.08, 0.42, 0.52]} />
              <meshStandardMaterial color="#93c5fd" transparent opacity={0.8} />
            </mesh>
            <mesh position={[0, 0.65, -0.14]} castShadow>
              <boxGeometry args={[0.5, 0.3, 0.03]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          </group>
        );

      case 'mesa_centro_redonda':
        return (
          <group>
            <mesh position={[0, 0.34, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.04, 24]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.17, 0]}>
              <cylinderGeometry args={[0.05, 0.18, 0.34, 12]} />
              <meshStandardMaterial color="#b4693e" />
            </mesh>
          </group>
        );

      case 'chair_ergo_roxa':
      case 'chair_gamer_pro':
        return (
          <group>
            <mesh position={[0, 0.26, 0]} castShadow>
              <boxGeometry args={[0.42, 0.06, 0.42]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.54, 0.18]} castShadow>
              <boxGeometry args={[0.4, 0.52, 0.06]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[-0.22, 0.38, 0.04]}>
              <boxGeometry args={[0.04, 0.2, 0.26]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0.22, 0.38, 0.04]}>
              <boxGeometry args={[0.04, 0.2, 0.26]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0.13, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.24, 10]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.03, 5]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>
        );

      case 'chair_amarela_design':
        return (
          <group>
            <mesh position={[0, 0.28, 0]} castShadow>
              <torusGeometry args={[0.18, 0.045, 10, 20]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.46, 0.14]} castShadow>
              <boxGeometry args={[0.36, 0.34, 0.06]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[-0.14, 0.14, -0.14]}>
              <cylinderGeometry args={[0.03, 0.03, 0.28, 8]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0.14, 0.14, -0.14]}>
              <cylinderGeometry args={[0.03, 0.03, 0.28, 8]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
          </group>
        );

      case 'poltrona_roxa':
      case 'poltrona_bege':
        return (
          <group>
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[0.72, 0.22, 0.68]} />
              <meshStandardMaterial color={item.color} roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.44, -0.24]} castShadow>
              <boxGeometry args={[0.72, 0.42, 0.18]} />
              <meshStandardMaterial color={item.color} roughness={0.65} />
            </mesh>
            <mesh position={[-0.3, 0.34, 0.04]} castShadow>
              <boxGeometry args={[0.12, 0.24, 0.58]} />
              <meshStandardMaterial color={item.color} roughness={0.65} />
            </mesh>
            <mesh position={[0.3, 0.34, 0.04]} castShadow>
              <boxGeometry args={[0.12, 0.24, 0.58]} />
              <meshStandardMaterial color={item.color} roughness={0.65} />
            </mesh>
            {/* Almofada azul turquesa igual à referência */}
            <mesh position={[0, 0.38, -0.08]} rotation={[0.25, 0, 0]} castShadow>
              <boxGeometry args={[0.26, 0.24, 0.08]} />
              <meshStandardMaterial color="#06b6d4" />
            </mesh>
          </group>
        );

      case 'sofa_corporativo':
        return (
          <group>
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[1.45, 0.24, 0.68]} />
              <meshStandardMaterial color={item.color} roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.46, -0.25]} castShadow>
              <boxGeometry args={[1.45, 0.44, 0.18]} />
              <meshStandardMaterial color={item.color} roughness={0.65} />
            </mesh>
            <mesh position={[-0.65, 0.34, 0]} castShadow>
              <boxGeometry args={[0.15, 0.26, 0.68]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0.65, 0.34, 0]} castShadow>
              <boxGeometry args={[0.15, 0.26, 0.68]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
          </group>
        );

      case 'puff_verde':
        return (
          <mesh position={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.42, 0.18, 0.42]} />
            <meshStandardMaterial color={item.color} roughness={0.7} />
          </mesh>
        );

      case 'estante_livros':
        return (
          <group>
            <mesh position={[-0.36, 0.72, 0]} castShadow>
              <boxGeometry args={[0.04, 1.44, 0.34]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0.36, 0.72, 0]} castShadow>
              <boxGeometry args={[0.04, 1.44, 0.34]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            {[0.25, 0.6, 0.95, 1.3].map((y, idx) => (
              <group key={y}>
                <mesh position={[0, y, 0]} castShadow>
                  <boxGeometry args={[0.72, 0.03, 0.32]} />
                  <meshStandardMaterial color={item.color} />
                </mesh>
                {/* Pastas coloridas */}
                <mesh position={[-0.14, y + 0.12, 0]}>
                  <boxGeometry args={[0.24, 0.2, 0.22]} />
                  <meshStandardMaterial color={idx % 2 === 0 ? '#7e22ce' : '#22c55e'} />
                </mesh>
                <mesh position={[0.16, y + 0.11, 0]}>
                  <boxGeometry args={[0.2, 0.18, 0.22]} />
                  <meshStandardMaterial color="#38bdf8" />
                </mesh>
              </group>
            ))}
          </group>
        );

      case 'quadro_kanban':
        return (
          <group>
            <mesh position={[0, 0.95, 0]} castShadow>
              <boxGeometry args={[1.35, 0.85, 0.05]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            {/* Post-its coloridos */}
            <mesh position={[-0.35, 1.05, 0.03]}>
              <boxGeometry args={[0.22, 0.22, 0.01]} />
              <meshBasicMaterial color="#facc15" />
            </mesh>
            <mesh position={[0, 1.05, 0.03]}>
              <boxGeometry args={[0.22, 0.22, 0.01]} />
              <meshBasicMaterial color="#4ade80" />
            </mesh>
            <mesh position={[0.35, 1.05, 0.03]}>
              <boxGeometry args={[0.22, 0.22, 0.01]} />
              <meshBasicMaterial color="#f472b6" />
            </mesh>
          </group>
        );

      case 'planta_vaso_branco':
        return (
          <group>
            <mesh position={[0, 0.22, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.14, 0.44, 16]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.56, 0]} castShadow>
              <dodecahedronGeometry args={[0.32, 1]} />
              <meshStandardMaterial color={item.color} roughness={0.6} />
            </mesh>
          </group>
        );

      case 'tapete_roxo':
        return (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
            <planeGeometry args={[1.8, 1.35]} />
            <meshStandardMaterial color={item.color} roughness={0.85} />
          </mesh>
        );

      case 'luminaria_pendente':
        return (
          <group>
            <mesh position={[0, 1.65, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.65, 8]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[0, 1.32, 0]}>
              <coneGeometry args={[0.24, 0.2, 18]} />
              <meshStandardMaterial color={item.color} emissive="#ffffff" emissiveIntensity={0.35} />
            </mesh>
          </group>
        );

      case 'bebedouro_agua':
        return (
          <group>
            <mesh position={[0, 0.35, 0]} castShadow>
              <boxGeometry args={[0.32, 0.7, 0.32]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 0.86, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.32, 14]} />
              <meshStandardMaterial color={item.color} transparent opacity={0.75} />
            </mesh>
          </group>
        );

      case 'gaveteiro_rodizio':
        return (
          <mesh position={[0, 0.26, 0]} castShadow>
            <boxGeometry args={[0.42, 0.52, 0.48]} />
            <meshStandardMaterial color={item.color} />
          </mesh>
        );

      case 'esteira_fitness':
        return (
          <group>
            <mesh position={[0, 0.08, 0]} castShadow>
              <boxGeometry args={[0.56, 0.12, 1.15]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.45, -0.45]} rotation={[-0.25, 0, 0]} castShadow>
              <boxGeometry args={[0.52, 0.72, 0.08]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 0.78, -0.42]}>
              <boxGeometry args={[0.28, 0.18, 0.05]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        );

      case 'foguete_decor':
        return (
          <group>
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.22, 0.65, 16]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 0.92, 0]} castShadow>
              <coneGeometry args={[0.14, 0.3, 16]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.48, 0.14]}>
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#38bdf8" />
            </mesh>
          </group>
        );

      case 'jukebox_retro':
        return (
          <group>
            <mesh position={[0, 0.45, 0]} castShadow>
              <boxGeometry args={[0.52, 0.9, 0.36]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.55, 0.185]}>
              <planeGeometry args={[0.36, 0.45]} />
              <meshBasicMaterial color="#fbbf24" />
            </mesh>
          </group>
        );

      case 'telescopio_hub':
        return (
          <group>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.03, 0.22, 0.7, 6]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[0, 0.75, 0]} rotation={[0.5, 0, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.06, 0.68, 14]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
          </group>
        );

      case 'cavalete_pintura':
        return (
          <group>
            <mesh position={[0, 0.5, 0]} rotation={[-0.15, 0, 0]}>
              <boxGeometry args={[0.08, 1.0, 0.08]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.62, 0.05]} rotation={[-0.15, 0, 0]} castShadow>
              <boxGeometry args={[0.52, 0.42, 0.03]} />
              <meshStandardMaterial color="#38bdf8" />
            </mesh>
          </group>
        );

      case 'teclado_musical':
        return (
          <group>
            <mesh position={[0, 0.32, 0]}>
              <boxGeometry args={[0.06, 0.64, 0.36]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 0.66, 0]} castShadow>
              <boxGeometry args={[0.88, 0.07, 0.26]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.7, 0.04]}>
              <boxGeometry args={[0.82, 0.02, 0.14]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        );

      default:
        return (
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[0.5, 0.5, 0.5]} />
            <meshStandardMaterial color={item.color} />
          </mesh>
        );
    }
  };

  return (
    <group
      position={item.offset}
      rotation={[0, item.rotationY, 0]}
      onClick={handleClick}
    >
      {renderModel()}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.55, 0.66, 24]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      )}
    </group>
  );
};