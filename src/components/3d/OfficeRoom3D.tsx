import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AgentPresence, FloorConfig } from '../../types/building';

function AgentAvatar({ agent }: { agent: AgentPresence }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = Math.abs(Math.sin(t * 2.4 + agent.position[0])) * 0.05;
  });

  return (
    <group ref={groupRef} position={agent.position}>
      {/* Corpo */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.34, 8, 16]} />
        <meshStandardMaterial color={agent.shirtColor} roughness={0.5} />
      </mesh>
      {/* Cabeça */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <sphereGeometry args={[0.2, 20, 20]} />
        <meshStandardMaterial color="#f1c29b" roughness={0.4} />
      </mesh>
      {/* Cabelo */}
      <mesh position={[0, 0.96, -0.02]}>
        <sphereGeometry args={[0.205, 16, 16, 0, Math.PI * 2, 0, Math.PI / 1.8]} />
        <meshStandardMaterial color="#2c1e16" />
      </mesh>

      {/* Etiqueta flutuante estilo Agent Office 3D */}
      <Html position={[0, 1.38, 0]} center distanceFactor={14}>
        <div className="agent-pill">
          <span className="agent-dot" style={{ background: agent.statusColor }} />
          <span>{agent.name}</span>
          <span className="agent-subdot" />
        </div>
      </Html>
    </group>
  );
}

function WorkstationCluster({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Tapete azul-petróleo */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[2.5, 0.02, 1.7]} />
        <meshStandardMaterial color="#4d908e" roughness={0.8} />
      </mesh>
      {/* Mesa */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.07, 1.05]} />
        <meshStandardMaterial color="#d4a373" roughness={0.5} />
      </mesh>
      {/* Pés */}
      {[-0.95, 0.95].map((x) =>
        [-0.42, 0.42].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.21, z]}>
            <boxGeometry args={[0.07, 0.42, 0.07]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        ))
      )}
      {/* 4 Monitores */}
      {[-0.55, 0.55].map((x) =>
        [-0.22, 0.22].map((z) => (
          <mesh key={`mon-${x}-${z}`} position={[x, 0.62, z]} castShadow>
            <boxGeometry args={[0.45, 0.28, 0.04]} />
            <meshStandardMaterial color="#0f172a" emissive="#1e3a8a" emissiveIntensity={0.4} />
          </mesh>
        ))
      )}
    </group>
  );
}

export function OfficeRoom3D({ floor }: { floor: FloorConfig }) {
  const holoRef = useRef<THREE.Mesh>(null);
  const agents = Array.isArray(floor.agents)
    ? floor.agents
    : [
        {
          id: 'default-agent',
          name: floor.agentName || 'Agente IA',
          role: 'Operação',
          statusColor: '#22c55e',
          position: [0, 0, 0] as [number, number, number],
          shirtColor: '#38bdf8',
        },
      ];

  useFrame(({ clock }) => {
    if (holoRef.current) {
      holoRef.current.rotation.y = clock.getElapsedTime() * 0.9;
    }
  });

  return (
    <group>
      {/* Piso de madeira clara */}
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <boxGeometry args={[10, 0.16, 8]} />
        <meshStandardMaterial color="#e8cfa9" roughness={0.65} />
      </mesh>

      {/* Área de copa/piso branco no canto direito */}
      <mesh position={[3.3, 0.005, 2.2]} receiveShadow>
        <boxGeometry args={[3.2, 0.01, 3.4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
      </mesh>

      {/* Parede traseira esquerda */}
      <mesh position={[0, 1.15, -4.05]} receiveShadow castShadow>
        <boxGeometry args={[10.2, 2.4, 0.16]} />
        <meshStandardMaterial color="#cbd5c0" roughness={0.7} />
      </mesh>

      {/* Parede traseira direita */}
      <mesh position={[-5.05, 1.15, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.16, 2.4, 8.2]} />
        <meshStandardMaterial color="#cbd5c0" roughness={0.7} />
      </mesh>

      {/* Sala de reunião envidraçada ao fundo */}
      <group position={[-1.4, 0, -2.5]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[1.9, 0.08, 0.95]} />
          <meshStandardMaterial color="#b07d4f" />
        </mesh>
        <mesh position={[0, 0.95, 1.35]}>
          <boxGeometry args={[3.4, 1.9, 0.05]} />
          <meshStandardMaterial color="#94a3b8" transparent opacity={0.25} />
        </mesh>
        <mesh position={[1.7, 0.95, 0]}>
          <boxGeometry args={[0.05, 1.9, 2.7]} />
          <meshStandardMaterial color="#94a3b8" transparent opacity={0.25} />
        </mesh>
      </group>

      {/* Painel digital na parede com o nome do setor */}
      <group position={[2.6, 1.25, -3.93]}>
        <mesh>
          <boxGeometry args={[2.3, 0.85, 0.06]} />
          <meshStandardMaterial color="#0b1324" />
        </mesh>
        <Html position={[0, 0, 0.05]} center transform scale={0.28}>
          <div className="wall-screen">
            <strong>&gt; {floor.name}</strong>
            <span>{floor.agentName}</span>
          </div>
        </Html>
      </group>

      {/* Ilhas de trabalho */}
      <WorkstationCluster position={[0.4, 0, -0.3]} />
      <WorkstationCluster position={[1.1, 0, 2.1]} />

      {/* Lounge / Recepção à esquerda */}
      <group position={[-3.3, 0, 1.2]}>
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[2.2, 0.02, 2.4]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[-0.5, 0.28, -0.4]} castShadow>
          <boxGeometry args={[0.65, 0.45, 1.4]} />
          <meshStandardMaterial color="#52796f" />
        </mesh>
        <mesh position={[0.2, 0.18, 0]} castShadow>
          <boxGeometry args={[0.55, 0.25, 0.85]} />
          <meshStandardMaterial color="#d4a373" />
        </mesh>
      </group>

      {/* Elemento especial para Engenharia (5º Andar) */}
      {floor.floorTheme === 'engineering' && (
        <mesh ref={holoRef} position={[2.9, 1.0, -1.6]}>
          <torusKnotGeometry args={[0.42, 0.12, 64, 12]} />
          <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.6} />
        </mesh>
      )}

      {/* Avatares dos agentes presentes no andar */}
      {agents.map((ag) => (
        <AgentAvatar key={ag.id} agent={ag} />
      ))}
    </group>
  );
}