import { useState } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

interface StudioProp {
  id: string;
  label: string;
  color: string;
  size: [number, number, number];
  pos: [number, number, number];
}

const INITIAL_PROPS: StudioProp[] = [
  { id: 'cam', label: 'Câmera OBS', color: '#38bdf8', size: [0.45, 0.45, 0.45], pos: [-1.6, 0.6, 1.4] },
  { id: 'light', label: 'Key Light', color: '#facc15', size: [0.35, 0.7, 0.35], pos: [1.6, 0.72, 1.2] },
  { id: 'desk', label: 'Bancada Podcast', color: '#a855f7', size: [1.4, 0.4, 0.65], pos: [0, 0.58, -0.6] },
];

export function PodcastStudioProps({
  interactive,
  onDragStateChange,
}: {
  interactive: boolean;
  onDragStateChange: (dragging: boolean) => void;
}) {
  const [items, setItems] = useState<StudioProp[]>(INITIAL_PROPS);
  const [activeId, setActiveId] = useState<string | null>(null);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>, id: string) => {
    if (!interactive) return;
    e.stopPropagation();
    setActiveId(id);
    onDragStateChange(true);
  };

  const handlePlaneMove = (e: ThreeEvent<PointerEvent>) => {
    if (!activeId || !interactive) return;
    e.stopPropagation();
    const localPoint = e.object.worldToLocal(e.point.clone());
    setItems((prev) =>
      prev.map((item) =>
        item.id === activeId
          ? {
              ...item,
              pos: [
                THREE.MathUtils.clamp(localPoint.x, -2.4, 2.4),
                item.pos[1],
                THREE.MathUtils.clamp(localPoint.z, -2.4, 2.4),
              ],
            }
          : item
      )
    );
  };

  const handlePointerUp = () => {
    if (activeId) {
      setActiveId(null);
      onDragStateChange(false);
    }
  };

  return (
    <group onPointerUp={handlePointerUp}>
      {interactive && (
        <mesh
          position={[0, 0.4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          onPointerMove={handlePlaneMove}
          visible={false}
        >
          <planeGeometry args={[6, 6]} />
          <meshBasicMaterial />
        </mesh>
      )}
      {items.map((item) => (
        <mesh
          key={item.id}
          position={item.pos}
          onPointerDown={(e) => handlePointerDown(e, item.id)}
        >
          <boxGeometry args={item.size} />
          <meshStandardMaterial
            color={item.color}
            emissive={item.color}
            emissiveIntensity={activeId === item.id ? 0.75 : 0.25}
          />
        </mesh>
      ))}
    </group>
  );
}