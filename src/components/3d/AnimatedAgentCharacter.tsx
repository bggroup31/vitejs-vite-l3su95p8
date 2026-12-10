import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { CollaboratorProfile } from '../../types/building';

interface AnimatedAgentCharacterProps {
  member: CollaboratorProfile;
  position: [number, number, number];
  rotationY?: number;
  isSelected?: boolean;
  onSelect?: (member: CollaboratorProfile) => void;
}

export const AnimatedAgentCharacter: React.FC<AnimatedAgentCharacterProps> = ({
  member,
  position,
  rotationY = 0,
  isSelected = false,
  onSelect,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const holoPropRef = useRef<THREE.Mesh>(null);

  const { suitColor, accentColor, style, animationAction } = member.skin;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Respiração suave do corpo
    if (rootRef.current) {
      rootRef.current.position.y = position[1] + Math.sin(t * 2.4 + position[0]) * 0.025;
    }

    // Movimento natural da cabeça
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 1.3) * 0.18;
      headRef.current.rotation.x =
        animationAction === 'digitando' ? 0.16 : Math.sin(t * 1.8) * 0.06;
    }

    // Animação articulada dos braços conforme a função no RH
    if (leftArmRef.current && rightArmRef.current) {
      if (animationAction === 'digitando') {
        leftArmRef.current.rotation.x = -0.85 + Math.sin(t * 11) * 0.14;
        rightArmRef.current.rotation.x = -0.85 + Math.cos(t * 11) * 0.14;
      } else if (animationAction === 'holograma') {
        leftArmRef.current.rotation.x = -0.95 + Math.sin(t * 2.5) * 0.12;
        rightArmRef.current.rotation.x = -1.15 + Math.cos(t * 2.2) * 0.18;
        rightArmRef.current.rotation.z = -0.25;
      } else if (animationAction === 'inspecao') {
        leftArmRef.current.rotation.x = -0.35;
        rightArmRef.current.rotation.x = -1.05 + Math.sin(t * 3) * 0.15;
      } else {
        // prontidao
        leftArmRef.current.rotation.x = Math.sin(t * 2) * 0.08;
        rightArmRef.current.rotation.x = -0.45 + Math.sin(t * 3.5) * 0.22;
      }
    }

    // Rotação do elemento holográfico de trabalho
    if (holoPropRef.current) {
      holoPropRef.current.rotation.y = t * 1.8;
      holoPropRef.current.position.y = 1.05 + Math.sin(t * 3) * 0.05;
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (onSelect) onSelect(member);
      }}
    >
      {/* Anel Base de Seleção / Presença */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.34, 0.44, 32]} />
        <meshBasicMaterial
          color={isSelected ? '#ffffff' : accentColor}
          transparent
          opacity={isSelected ? 0.95 : 0.65}
        />
      </mesh>

      {/* Pernas / Base Executiva */}
      <mesh position={[-0.11, 0.34, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.42, 8, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      <mesh position={[0.11, 0.34, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.42, 8, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>

      {/* Tronco com Traje Configurado (Skin) */}
      <mesh position={[0, 0.86, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.44, 12, 16]} />
        <meshStandardMaterial
          color={suitColor}
          metalness={style === 'cyber_operador' ? 0.65 : 0.25}
          roughness={style === 'cyber_operador' ? 0.25 : 0.55}
        />
      </mesh>

      {/* Detalhe Neon Peitoral / Gravata Holográfica */}
      <mesh position={[0, 0.9, 0.19]}>
        <boxGeometry args={[style === 'executivo' ? 0.07 : 0.22, 0.28, 0.03]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.85}
        />
      </mesh>

      {/* Braço Esquerdo Articulado */}
      <mesh ref={leftArmRef} position={[-0.27, 0.92, 0.08]} castShadow>
        <capsuleGeometry args={[0.06, 0.38, 8, 12]} />
        <meshStandardMaterial color={suitColor} roughness={0.45} />
      </mesh>

      {/* Braço Direito Articulado */}
      <mesh ref={rightArmRef} position={[0.27, 0.92, 0.08]} castShadow>
        <capsuleGeometry args={[0.06, 0.38, 8, 12]} />
        <meshStandardMaterial color={suitColor} roughness={0.45} />
      </mesh>

      {/* Cabeça + Visor Tech */}
      <group ref={headRef} position={[0, 1.32, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.17, 20, 20]} />
          <meshStandardMaterial
            color={member.type === 'agente_ia' ? '#e2e8f0' : '#eab38f'}
            roughness={0.4}
          />
        </mesh>

        {/* Visor / Óculos AR do Personagem */}
        <mesh position={[0, 0.02, 0.145]}>
          <boxGeometry args={[0.24, 0.065, 0.05]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.1}
          />
        </mesh>
      </group>

      {/* Elemento Holográfico da Função Executada */}
      {(animationAction === 'holograma' || animationAction === 'inspecao') && (
        <mesh ref={holoPropRef} position={[0, 1.05, 0.46]}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.3}
            wireframe
          />
        </mesh>
      )}

      {/* Crachá Flutuante com Nome, Tipo (IA/Pessoa) e Função */}
      <Html position={[0, 1.75, 0]} center distanceFactor={14} zIndexRange={[10, 0]}>
        <div
          onClick={() => onSelect && onSelect(member)}
          style={{
            background: 'rgba(4, 11, 24, 0.88)',
            border: `1px solid ${accentColor}`,
            borderRadius: '8px',
            padding: '2px 7px',
            color: '#f8fafc',
            fontSize: '9.5px',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.45)',
          }}
        >
          <span>
            {member.type === 'agente_ia' ? '🤖' : '👤'} {member.name}
          </span>
        </div>
      </Html>
    </group>
  );
};