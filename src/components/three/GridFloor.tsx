import { useMemo } from 'react';
import * as THREE from 'three';

interface GridFloorProps {
  visibleWeight: number;
}

export function GridFloor({ visibleWeight }: GridFloorProps) {
  const gridTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0B0908';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(200, 191, 176, 0.22)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    tex.anisotropy = 8;
    return tex;
  }, []);

  if (visibleWeight <= 0.01) return null;

  return (
    <mesh position={[0, -1.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial
        map={gridTex}
        roughness={0.88}
        metalness={0.1}
        transparent
        opacity={visibleWeight}
      />
    </mesh>
  );
}
