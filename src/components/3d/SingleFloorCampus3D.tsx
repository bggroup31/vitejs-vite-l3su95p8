import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, RoundedBox, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  SectorConfig,
  CollaboratorProfile,
  FurnitureItem3D,
} from '../../types/building';
import { PROCESS_PIPELINE } from '../../data/floorsData';
import { AnimatedAgentCharacter } from './AnimatedAgentCharacter';
import { FurnitureMesh3D } from './FurnitureMesh3D';

interface SingleFloorCampus3DProps {
  sectors: SectorConfig[];
  members: CollaboratorProfile[];
  furniture: FurnitureItem3D[];
  selectedSectorId: string | null;
  selectedFurnitureId: string | null;
  activeFlowSectorId: string | null;
  onSelectSector: (sectorId: string) => void;
  onSelectFurniture: (furnitureId: string) => void;
  onSelectMember?: (member: CollaboratorProfile) => void;
}

const ROOM_ARCHITECTURAL_PALETTE: Record<
  string,
  { floor: string; trim: string; wall: string; glass: string }
> = {
  recepcao: { floor: '#9f2b4b', trim: '#be185d', wall: '#f8fafc', glass: '#bae6fd' },
  administrativo: { floor: '#b4692e', trim: '#d97706', wall: '#f8fafc', glass: '#bae6fd' },
  financeiro: { floor: '#d4d96a', trim: '#eab308', wall: '#f8fafc', glass: '#bae6fd' },
  rh: { floor: '#e56b55', trim: '#f43f5e', wall: '#f8fafc', glass: '#bae6fd' },
  design: { floor: '#86b843', trim: '#65a30d', wall: '#f8fafc', glass: '#bae6fd' },
  engenharia: { floor: '#3b82b6', trim: '#0284c7', wall: '#f8fafc', glass: '#bae6fd' },
  desenvolvimento: { floor: '#14888c', trim: '#06b6d4', wall: '#f8fafc', glass: '#bae6fd' },
  podcast: { floor: '#7c4dff', trim: '#a855f7', wall: '#f8fafc', glass: '#ddd6fe' },
};

// Controlador de Câmera que dá Foco e Zoom suave no Setor Selecionado
const CameraFocusController: React.FC<{
  selectedSector: SectorConfig | null;
}> = ({ selectedSector }) => {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const targetPos = useRef(new THREE.Vector3(0, 0, 0));
  const desiredCamPos = useRef(new THREE.Vector3(0, 23, 27));

  useFrame((_, delta) => {
    if (selectedSector) {
      const [sx, , sz] = selectedSector.position;
      targetPos.current.set(sx, 0.5, sz);
      desiredCamPos.current.set(sx + 6.5, 11.5, sz + 11.5);
    } else {
      targetPos.current.set(0, 0, 0);
      desiredCamPos.current.set(0, 24, 28);
    }

    camera.position.lerp(desiredCamPos.current, Math.min(1, delta * 3.2));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetPos.current, Math.min(1, delta * 4.5));
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={Math.PI / 2.15}
      minDistance={6}
      maxDistance={52}
    />
  );
};

// Área Externa do Prédio: Gramado, Rua Asfaltada, Faixas, Postes e Árvores
const ExteriorCampusEnvironment: React.FC = () => {
  const treePositions: [number, number, number][] = [
    [-21, 0, -13],
    [-21, 0, -3],
    [-21, 0, 7],
    [-21, 0, 14],
    [21, 0, -13],
    [21, 0, -2],
    [21, 0, 9],
    [-14, 0, 15.2],
    [14, 0, 15.2],
  ];

  return (
    <group>
      {/* Gramado Externo Amplo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 0]} receiveShadow>
        <planeGeometry args={[95, 80]} />
        <meshStandardMaterial color="#4d9e39" roughness={0.85} />
      </mesh>

      {/* Rua Asfaltada Frontal e Lateral (estilo Avenida Corporativa) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.11, 21.5]} receiveShadow>
        <planeGeometry args={[95, 7.5]} />
        <meshStandardMaterial color="#334155" roughness={0.75} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-28.5, -0.11, 0]} receiveShadow>
        <planeGeometry args={[7.5, 80]} />
        <meshStandardMaterial color="#334155" roughness={0.75} />
      </mesh>

      {/* Faixas Brancas Tracejadas da Avenida */}
      {[-32, -22, -12, -2, 8, 18, 28].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.09, 21.5]}>
          <planeGeometry args={[4.2, 0.28]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      ))}

      {/* Calçada Perimetral Clara ao redor do Edifício */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[41, 0.12, 29.5]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
      </mesh>

      {/* Piso Base Interno do Pavimento BG Group */}
      <mesh position={[0, -0.01, 0]} receiveShadow>
        <boxGeometry args={[37.5, 0.08, 26.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>

      {/* Sebes / Jardins Perimetrais */}
      <mesh position={[-11, 0.35, 14.3]} castShadow>
        <boxGeometry args={[12, 0.7, 0.7]} />
        <meshStandardMaterial color="#2f7d24" roughness={0.8} />
      </mesh>
      <mesh position={[11, 0.35, 14.3]} castShadow>
        <boxGeometry args={[12, 0.7, 0.7]} />
        <meshStandardMaterial color="#2f7d24" roughness={0.8} />
      </mesh>

      {/* Árvores Paisagísticas Externas */}
      {treePositions.map(([tx, , tz], i) => (
        <group key={i} position={[tx, 0, tz]}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 1.5, 10]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 2.0, 0]} castShadow>
            <dodecahedronGeometry args={[1.05, 1]} />
            <meshStandardMaterial color="#3f912d" roughness={0.75} />
          </mesh>
          <mesh position={[0.45, 1.65, 0.35]} castShadow>
            <dodecahedronGeometry args={[0.72, 1]} />
            <meshStandardMaterial color="#55b33e" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Postes de Iluminação na Calçada */}
      {[-15, 0, 15].map((px) => (
        <group key={px} position={[px, 0, 17.2]}>
          <mesh position={[0, 1.9, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.09, 3.8, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} />
          </mesh>
          <mesh position={[0, 3.8, 0.35]}>
            <boxGeometry args={[0.25, 0.12, 0.85]} />
            <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const SingleFloorCampus3D: React.FC<SingleFloorCampus3DProps> = ({
  sectors,
  members,
  furniture,
  selectedSectorId,
  selectedFurnitureId,
  activeFlowSectorId,
  onSelectSector,
  onSelectFurniture,
  onSelectMember,
}) => {
  const selectedSector = sectors.find((s) => s.id === selectedSectorId) || null;

  return (
    <group>
      {/* Céu Diurno Corporativo + Iluminação Natural */}
      <color attach="background" args={['#dbeafe']} />
      <hemisphereLight args={['#ffffff', '#4d9e39', 0.95]} />
      <directionalLight
        position={[18, 32, 22]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Controle de Câmera com Foco Automático no Setor */}
      <CameraFocusController selectedSector={selectedSector} />

      {/* Ambiente Externo (Gramado, Rua, Árvores e Calçada do Prédio) */}
      <ExteriorCampusEnvironment />

      {/* Passarelas / Corredores Conectando os Setores */}
      {PROCESS_PIPELINE.map((secId, idx) => {
        if (idx === PROCESS_PIPELINE.length - 1) return null;
        const from = sectors.find((s) => s.id === secId);
        const to = sectors.find((s) => s.id === PROCESS_PIPELINE[idx + 1]);
        if (!from || !to) return null;

        const start = new THREE.Vector3(from.position[0], 0.08, from.position[2]);
        const end = new THREE.Vector3(to.position[0], 0.08, to.position[2]);
        const mid = start.clone().add(end).multiplyScalar(0.5);
        const dist = start.distanceTo(end);
        const angle = Math.atan2(end.x - start.x, end.z - start.z);
        const isFlowing = activeFlowSectorId === from.id || activeFlowSectorId === to.id;

        return (
          <group key={`${from.id}-${to.id}`} position={[mid.x, 0.06, mid.z]} rotation={[0, angle, 0]}>
            <mesh receiveShadow>
              <boxGeometry args={[1.25, 0.08, dist]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[isFlowing ? 0.3 : 0.14, 0.03, dist]} />
              <meshStandardMaterial
                color={isFlowing ? '#2563eb' : '#e2e8f0'}
                emissive={isFlowing ? '#2563eb' : '#000000'}
                emissiveIntensity={isFlowing ? 1.2 : 0}
              />
            </mesh>
          </group>
        );
      })}

      {/* Salas Coloridas + Mobiliário Editável + Personagens Animados */}
      {sectors.map((sector) => {
        const isSelected = selectedSectorId === sector.id;
        const hasAnySelection = selectedSectorId !== null;
        const roomWidth = 8.4;
        const roomDepth = 7.2;
        const wallHeight = 1.75;

        const sectorMembers = members.filter((m) => m.sectorId === sector.id);
        const sectorFurniture = furniture.filter((f) => f.sectorId === sector.id);

        const palette = ROOM_ARCHITECTURAL_PALETTE[sector.id] || {
          floor: sector.color,
          trim: sector.color,
          wall: '#f8fafc',
          glass: '#bae6fd',
        };

        return (
          <group key={sector.id} position={sector.position}>
            {/* Piso Colorido Temático */}
            <RoundedBox
              args={[roomWidth, 0.22, roomDepth]}
              radius={0.12}
              position={[0, 0.11, 0]}
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                onSelectSector(sector.id);
              }}
            >
              <meshStandardMaterial
                color={palette.floor}
                roughness={0.45}
                metalness={0.05}
                transparent={hasAnySelection && !isSelected}
                opacity={hasAnySelection && !isSelected ? 0.65 : 1}
              />
            </RoundedBox>

            {/* Aro de Destaque quando o Setor está em Foco */}
            {isSelected && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.24, 0]}>
                <ringGeometry args={[4.45, 4.75, 4]} />
                <meshBasicMaterial color="#2563eb" />
              </mesh>
            )}

            {/* Parede Traseira com Janelão de Vidro */}
            <group position={[0, wallHeight / 2 + 0.22, -roomDepth / 2 + 0.1]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[roomWidth, wallHeight, 0.16]} />
                <meshStandardMaterial color={palette.wall} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.08, 0.02]}>
                <boxGeometry args={[roomWidth - 0.85, wallHeight - 0.45, 0.18]} />
                <meshPhysicalMaterial
                  color={palette.glass}
                  transparent
                  opacity={0.55}
                  roughness={0.1}
                />
              </mesh>
            </group>

            {/* Parede Lateral Esquerda com Janelão de Vidro */}
            <group position={[-roomWidth / 2 + 0.1, wallHeight / 2 + 0.22, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.16, wallHeight, roomDepth]} />
                <meshStandardMaterial color={palette.wall} roughness={0.4} />
              </mesh>
              <mesh position={[0.02, 0.08, 0]}>
                <boxGeometry args={[0.18, wallHeight - 0.45, roomDepth - 0.85]} />
                <meshPhysicalMaterial
                  color={palette.glass}
                  transparent
                  opacity={0.55}
                  roughness={0.1}
                />
              </mesh>
            </group>

            {/* Mobiliário da Sala (Pré-carregado + Adicionados pelo Usuário) */}
            <group position={[0, 0.22, 0]}>
              {sectorFurniture.map((item) => (
                <FurnitureMesh3D
                  key={item.id}
                  item={item}
                  isSelected={selectedFurnitureId === item.id}
                  onSelect={(fid) => {
                    onSelectSector(sector.id);
                    onSelectFurniture(fid);
                  }}
                />
              ))}
            </group>

            {/* Placa Identificadora Moderna */}
            <Html
              position={[0, 2.75, -roomDepth * 0.42]}
              center
              distanceFactor={16}
              zIndexRange={[10, 0]}
            >
              <div
                onClick={() => onSelectSector(sector.id)}
                style={{
                  background: isSelected ? '#0f172a' : 'rgba(255, 255, 255, 0.95)',
                  color: isSelected ? '#ffffff' : '#0f172a',
                  border: `2px solid ${isSelected ? '#2563eb' : palette.floor}`,
                  borderRadius: '10px',
                  padding: '4px 11px',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.16)',
                }}
              >
                {sector.wingCode} • {sector.shortName} ({sectorMembers.length})
              </div>
            </Html>

            {/* Colaboradores e Agentes IA Animados */}
            {sectorMembers.map((member, index) => {
              const col = index % 3;
              const row = Math.floor(index / 3);
              const offsetX = (col - (Math.min(sectorMembers.length, 3) - 1) / 2) * 1.65;
              const offsetZ = 0.2 + row * 1.45;

              return (
                <AnimatedAgentCharacter
                  key={member.id}
                  member={member}
                  position={[offsetX, 0.22, offsetZ]}
                  rotationY={Math.PI}
                  isSelected={isSelected && index === 0}
                  onSelect={onSelectMember}
                />
              );
            })}
          </group>
        );
      })}
    </group>
  );
};