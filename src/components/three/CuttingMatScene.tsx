import { useMemo } from 'react';
import * as THREE from 'three';

function createCuttingMatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Rich studio cutting mat green (#244D38)
  ctx.fillStyle = '#244D38';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle surface vignette
  const grad = ctx.createRadialGradient(512, 384, 80, 512, 384, 620);
  grad.addColorStop(0, 'rgba(65, 130, 96, 0.22)');
  grad.addColorStop(1, 'rgba(14, 34, 24, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const pad = 48;
  const step = 32;

  // Minor grid lines
  ctx.strokeStyle = 'rgba(182, 224, 198, 0.16)';
  ctx.lineWidth = 1;
  for (let x = pad; x <= canvas.width - pad; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, pad);
    ctx.lineTo(x, canvas.height - pad);
    ctx.stroke();
  }
  for (let y = pad; y <= canvas.height - pad; y += step) {
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(canvas.width - pad, y);
    ctx.stroke();
  }

  // Major grid lines every 4 cells
  ctx.strokeStyle = 'rgba(210, 240, 220, 0.32)';
  ctx.lineWidth = 1.5;
  for (let x = pad; x <= canvas.width - pad; x += step * 4) {
    ctx.beginPath();
    ctx.moveTo(x, pad);
    ctx.lineTo(x, canvas.height - pad);
    ctx.stroke();
  }
  for (let y = pad; y <= canvas.height - pad; y += step * 4) {
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(canvas.width - pad, y);
    ctx.stroke();
  }

  // Outer perimeter ruler markings
  ctx.strokeStyle = 'rgba(225, 245, 232, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, canvas.width - pad * 2, canvas.height - pad * 2);

  // Diagonal 45° guide lines like an authentic studio cutting mat
  ctx.strokeStyle = 'rgba(210, 240, 220, 0.14)';
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(pad, canvas.height - pad);
  ctx.lineTo(canvas.height - pad + pad, pad);
  ctx.moveTo(canvas.width - pad, canvas.height - pad);
  ctx.lineTo(canvas.width - (canvas.height - pad) - pad, pad);
  ctx.stroke();
  ctx.setLineDash([]);

  // Technical corner labels
  ctx.fillStyle = 'rgba(225, 245, 232, 0.52)';
  ctx.font = '500 13px monospace';
  ctx.fillText('PSIT-KNP // MAT-A2 // IGNITIA-26', pad + 10, canvas.height - pad - 12);
  ctx.fillText('SCALE 1:1  MM', canvas.width - pad - 125, pad + 22);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface CuttingMatSceneProps {
  visibleWeight: number;
}

export function CuttingMatScene({ visibleWeight }: CuttingMatSceneProps) {
  const matTex = useMemo(() => createCuttingMatTexture(), []);

  if (visibleWeight <= 0.01) return null;

  return (
    <group position={[0, -0.35, -0.6]} rotation={[-0.04, 0, -0.07]}>
      {/* Warm wooden studio workbench underneath */}
      <mesh position={[0, 0, -0.08]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial
          color="#6A513C"
          roughness={0.85}
          metalness={0.04}
          transparent
          opacity={visibleWeight}
        />
      </mesh>

      {/* Green architectural cutting mat */}
      <mesh position={[0.45, -0.05, 0]} receiveShadow>
        <boxGeometry args={[6.4, 4.6, 0.04]} />
        <meshStandardMaterial
          map={matTex}
          roughness={0.78}
          metalness={0.06}
          transparent
          opacity={visibleWeight}
        />
      </mesh>

      {/* Small studio props: brushed aluminum scale ruler */}
      <group position={[-2.15, -1.4, 0.06]} rotation={[0, 0, 0.34]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.22, 0.035]} />
          <meshStandardMaterial
            color="#B8B0A4"
            roughness={0.35}
            metalness={0.82}
            transparent
            opacity={visibleWeight}
          />
        </mesh>
      </group>

      {/* Brass drafting stylus / pencil */}
      <group position={[1.95, 1.35, 0.07]} rotation={[0, 0, -0.68]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 2.1, 12]} />
          <meshStandardMaterial
            color="#D4A76E"
            roughness={0.42}
            metalness={0.55}
            transparent
            opacity={visibleWeight}
          />
        </mesh>
        <mesh position={[1.15, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.042, 0.22, 12]} />
          <meshStandardMaterial
            color="#2A1F1B"
            roughness={0.6}
            transparent
            opacity={visibleWeight}
          />
        </mesh>
      </group>

      {/* Small copper calibration ring / fest token prop */}
      <mesh position={[-2.45, 0.95, 0.05]} castShadow>
        <torusGeometry args={[0.24, 0.032, 14, 36]} />
        <meshStandardMaterial
          color="#D94E1F"
          roughness={0.35}
          metalness={0.65}
          transparent
          opacity={visibleWeight}
        />
      </mesh>
    </group>
  );
}
