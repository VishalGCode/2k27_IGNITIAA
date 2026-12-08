import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useScrollStore } from '../../store/useScrollStore';

interface FingerAnatomy {
  x: number;
  y: number;
  z: number;
  splayZ: number;
  yawY: number;
  lengths: [number, number, number];
  baseRadius: number;
  restCurl: [number, number, number];
  phase: number;
}

// Anatomical human proportions & natural palmar arc (index -> pinky)
const FINGER_ANATOMY: FingerAnatomy[] = [
  {
    x: -0.31,
    y: 0.41,
    z: 0.03,
    splayZ: 0.11,
    yawY: 0.08,
    lengths: [0.38, 0.24, 0.19],
    baseRadius: 0.078,
    restCurl: [0.34, 0.44, 0.26],
    phase: 0.0,
  },
  {
    x: -0.1,
    y: 0.46,
    z: 0.045,
    splayZ: 0.025,
    yawY: 0.02,
    lengths: [0.43, 0.27, 0.21],
    baseRadius: 0.082,
    restCurl: [0.38, 0.48, 0.28],
    phase: 0.45,
  },
  {
    x: 0.12,
    y: 0.42,
    z: 0.035,
    splayZ: -0.055,
    yawY: -0.03,
    lengths: [0.39, 0.25, 0.195],
    baseRadius: 0.077,
    restCurl: [0.42, 0.52, 0.3],
    phase: 0.9,
  },
  {
    x: 0.32,
    y: 0.33,
    z: 0.0,
    splayZ: -0.14,
    yawY: -0.1,
    lengths: [0.3, 0.19, 0.155],
    baseRadius: 0.065,
    restCurl: [0.46, 0.56, 0.32],
    phase: 1.35,
  },
];

/**
 * Generates an organic human skin micro-pore & subtle palm crease bump texture.
 */
function createHumanSkinTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  let seed = 7331;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Fine skin pores & micro-grain
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 1.1;
    const shade = 110 + Math.floor(rand() * 38);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle horizontal knuckle & skin creases
  ctx.strokeStyle = 'rgba(72, 72, 72, 0.24)';
  ctx.lineWidth = 1;
  for (let y = 14; y < size; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y + (rand() - 0.5) * 4);
    ctx.bezierCurveTo(
      size * 0.33,
      y + (rand() - 0.5) * 6,
      size * 0.66,
      y + (rand() - 0.5) * 6,
      size,
      y + (rand() - 0.5) * 4
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Sculpted anatomical palm geometry with cupped palmar arch,
 * thenar/hypothenar muscle pads, and smooth wrist taper.
 */
function createSculptedPalmGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.5, 48, 36);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    // Flatten into hand cross-section (wider X, taller Y, thinner Z)
    let x = v.x * 0.96;
    let y = v.y * 1.06;
    let z = v.z * 0.42;

    // Slightly narrower wrist at bottom (y < 0), broader across knuckles (y > 0)
    const widthTaper = THREE.MathUtils.lerp(0.76, 1.06, (v.y + 0.5));
    x *= widthTaper;

    // Gentle palmar cup (front z > 0 slightly concave in center, dorsal z < 0 arched)
    const centerDist = Math.abs(v.x);
    if (v.z > 0) {
      z -= (1 - Math.min(1, centerDist * 2.2)) * 0.045;
      // Thenar thumb pad mound (bottom-left front)
      const thenar = Math.exp(-((v.x + 0.26) ** 2 * 10 + (v.y + 0.14) ** 2 * 8));
      z += thenar * 0.095;
      // Hypothenar pinky edge pad (bottom-right front)
      const hypo = Math.exp(-((v.x - 0.28) ** 2 * 12 + (v.y + 0.1) ** 2 * 7));
      z += hypo * 0.055;
    } else {
      // Subtle dorsal arch across back of hand
      z -= (1 - Math.min(1, centerDist * 1.8)) * 0.03;
    }

    // Soft knuckle arch along top edge
    if (v.y > 0.15) {
      y -= (v.x * v.x) * 0.18;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Organic tapered forearm + wrist geometry via LatheGeometry.
 */
function createWristForearmGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = bottom forearm, 1 = wrist junction
    const y = -1.38 + t * 1.02;
    const r =
      0.34 -
      0.075 * Math.sin(t * Math.PI * 0.85) +
      0.045 * Math.pow(t, 3);
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.scale(1.02, 1, 0.62); // Anatomical oval wrist cross-section
  geo.computeVertexNormals();
  return geo;
}

/**
 * Organic tapered human phalanx segment with natural joint flare and fingertip pad.
 */
function createPhalanxGeometry(
  length: number,
  rBase: number,
  rTip: number,
  isDistal: boolean
): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 16;

  // Rounded base socket so joints blend organically without robotic balls
  pts.push(new THREE.Vector2(0.001, -rBase * 0.35));
  pts.push(new THREE.Vector2(rBase * 0.82, -rBase * 0.2));

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * length;
    let r = THREE.MathUtils.lerp(rBase, rTip, t);
    // Subtle fleshy belly in the middle of the phalanx
    r += Math.sin(t * Math.PI) * rBase * 0.09;
    if (isDistal && t > 0.68) {
      // Soft fingertip pad taper
      const tipT = (t - 0.68) / 0.32;
      r *= Math.cos(tipT * Math.PI * 0.46);
    }
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  pts.push(new THREE.Vector2(0.001, length + rTip * 0.15));

  const geo = new THREE.LatheGeometry(pts, 24);
  geo.scale(1.0, 1.0, 0.88); // Slightly wider side-to-side like real fingers
  geo.computeVertexNormals();
  return geo;
}

export function ArticulatedHand3D({ isMobile }: { isMobile: boolean }) {
  const rootRef = useRef<THREE.Group>(null);
  const wristRef = useRef<THREE.Group>(null);
  const fingerJointRefs = useRef<(THREE.Group | null)[][]>(
    FINGER_ANATOMY.map(() => [null, null, null])
  );
  const thumbJointRefs = useRef<(THREE.Group | null)[]>([null, null]);

  const skinTexture = useMemo(() => createHumanSkinTexture(), []);
  const palmGeo = useMemo(() => createSculptedPalmGeometry(), []);
  const forearmGeo = useMemo(() => createWristForearmGeometry(), []);

  // Pre-build organic tapered geometry for each phalanx of each finger + thumb
  const fingerGeos = useMemo(
    () =>
      FINGER_ANATOMY.map((f) => [
        createPhalanxGeometry(f.lengths[0], f.baseRadius, f.baseRadius * 0.86, false),
        createPhalanxGeometry(f.lengths[1], f.baseRadius * 0.84, f.baseRadius * 0.72, false),
        createPhalanxGeometry(f.lengths[2], f.baseRadius * 0.7, f.baseRadius * 0.56, true),
      ]),
    []
  );

  const thumbGeos = useMemo(
    () => [
      createPhalanxGeometry(0.32, 0.098, 0.084, false),
      createPhalanxGeometry(0.24, 0.082, 0.068, true),
    ],
    []
  );

  const skinMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#9C6850',
        roughness: 0.54,
        metalness: 0.0,
        clearcoat: 0.08,
        clearcoatRoughness: 0.68,
        sheen: 0.42,
        sheenRoughness: 0.65,
        sheenColor: '#F3B496',
        thickness: 0.85,
        attenuationColor: new THREE.Color('#B23A1C'),
        attenuationDistance: 0.7,
        bumpMap: skinTexture,
        bumpScale: 0.008,
        iridescence: 0.0,
      }),
    [skinTexture]
  );

  const nailMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#D8B4A0',
        roughness: 0.24,
        metalness: 0.02,
        clearcoat: 0.65,
        clearcoatRoughness: 0.2,
      }),
    []
  );

  const normalSkinColor = useMemo(() => new THREE.Color('#9C6850'), []);
  const hoverSkinColor = useMemo(() => new THREE.Color('#B5795D'), []);
  const zeroEmissive = useMemo(() => new THREE.Color('#000000'), []);
  const hoverEmissive = useMemo(() => new THREE.Color('#5A1C08'), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { activeSection, isPoweredHovered, pointer, reducedMotion } =
      useScrollStore.getState();

    const active = activeSection === 'powered';
    const mobScale = isMobile ? 0.78 : 1;

    if (rootRef.current) {
      const targetScale = active ? 1.12 * mobScale : 0.0001;
      const s = THREE.MathUtils.damp(rootRef.current.scale.x, targetScale, 7.5, dt);
      rootRef.current.scale.setScalar(s);
      rootRef.current.visible = s > 0.01;

      const targetY = active ? (isPoweredHovered ? -1.14 : -1.22) : -2.65;
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        targetY,
        6.5,
        dt
      );
    }

    if (!active) return;

    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const hoverAmount = isPoweredHovered ? 1 : 0;

    if (wristRef.current) {
      const targetRotY =
        (reducedMotion ? 0 : pointer.x * 0.22) + Math.sin(t * 0.75) * 0.04;
      const targetRotX =
        -0.2 + (reducedMotion ? 0 : pointer.y * 0.1) + hoverAmount * 0.07;
      wristRef.current.rotation.y = THREE.MathUtils.damp(
        wristRef.current.rotation.y,
        targetRotY,
        6,
        dt
      );
      wristRef.current.rotation.x = THREE.MathUtils.damp(
        wristRef.current.rotation.x,
        targetRotX,
        6,
        dt
      );
    }

    // Natural organic finger breathing + gentle spread on hover
    FINGER_ANATOMY.forEach((f, fi) => {
      const wave = reducedMotion ? 0 : Math.sin(t * 1.45 + f.phase) * 0.055;
      const open = hoverAmount * 0.14;
      const j0 = fingerJointRefs.current[fi]?.[0];
      const j1 = fingerJointRefs.current[fi]?.[1];
      const j2 = fingerJointRefs.current[fi]?.[2];

      if (j0) j0.rotation.x = THREE.MathUtils.damp(j0.rotation.x, f.restCurl[0] - open + wave, 7, dt);
      if (j1) j1.rotation.x = THREE.MathUtils.damp(j1.rotation.x, f.restCurl[1] - open * 0.8 + wave * 1.1, 7, dt);
      if (j2) j2.rotation.x = THREE.MathUtils.damp(j2.rotation.x, f.restCurl[2] - open * 0.6 + wave * 0.8, 7, dt);
    });

    const tWave = reducedMotion ? 0 : Math.sin(t * 1.3 + 0.4) * 0.05;
    if (thumbJointRefs.current[0]) {
      thumbJointRefs.current[0].rotation.z = THREE.MathUtils.damp(
        thumbJointRefs.current[0].rotation.z,
        0.48 + hoverAmount * 0.1,
        7,
        dt
      );
      thumbJointRefs.current[0].rotation.x = THREE.MathUtils.damp(
        thumbJointRefs.current[0].rotation.x,
        0.28 + tWave,
        7,
        dt
      );
    }
    if (thumbJointRefs.current[1]) {
      thumbJointRefs.current[1].rotation.x = THREE.MathUtils.damp(
        thumbJointRefs.current[1].rotation.x,
        0.34 - hoverAmount * 0.09,
        7,
        dt
      );
    }

    skinMaterial.color.lerp(isPoweredHovered ? hoverSkinColor : normalSkinColor, dt * 6);
    skinMaterial.emissive.lerp(isPoweredHovered ? hoverEmissive : zeroEmissive, dt * 6);
    skinMaterial.emissiveIntensity = THREE.MathUtils.damp(
      skinMaterial.emissiveIntensity,
      isPoweredHovered ? 0.25 : 0.02,
      6,
      dt
    );
  });

  return (
    <group ref={rootRef} position={[0, -2.65, -0.18]} scale={0.0001} visible={false}>
      <group ref={wristRef}>
        {/* Organic tapered forearm & wrist */}
        <mesh geometry={forearmGeo} material={skinMaterial} castShadow receiveShadow />

        {/* Sculpted human palm with palmar cup & muscle mounds */}
        <mesh
          geometry={palmGeo}
          material={skinMaterial}
          position={[0, 0.06, 0]}
          castShadow
          receiveShadow
        />

        {/* 4 Tapered Organic Fingers + Fingernails */}
        {FINGER_ANATOMY.map((f, fi) => (
          <group
            key={fi}
            position={[f.x, f.y, f.z]}
            rotation={[0, f.yawY, f.splayZ]}
          >
            <group
              ref={(el) => {
                fingerJointRefs.current[fi][0] = el;
              }}
            >
              <mesh geometry={fingerGeos[fi][0]} material={skinMaterial} castShadow />

              <group
                position={[0, f.lengths[0], 0]}
                ref={(el) => {
                  fingerJointRefs.current[fi][1] = el;
                }}
              >
                <mesh geometry={fingerGeos[fi][1]} material={skinMaterial} castShadow />

                <group
                  position={[0, f.lengths[1], 0]}
                  ref={(el) => {
                    fingerJointRefs.current[fi][2] = el;
                  }}
                >
                  <mesh geometry={fingerGeos[fi][2]} material={skinMaterial} castShadow />
                  {/* Subtle sculpted dorsal fingernail */}
                  <mesh
                    position={[0, f.lengths[2] * 0.62, -f.baseRadius * 0.44]}
                    scale={[0.72, 1.0, 0.32]}
                    material={nailMaterial}
                  >
                    <sphereGeometry args={[f.baseRadius * 0.56, 12, 10]} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        ))}

        {/* Natural Opposable Thumb + Thenar Bridge */}
        <group position={[-0.36, -0.06, 0.08]} rotation={[0.28, 0.46, 0.52]}>
          {/* Smooth muscle bridge joining thumb to palm */}
          <mesh
            position={[0.04, 0.02, -0.02]}
            scale={[0.9, 1.35, 0.72]}
            material={skinMaterial}
            castShadow
          >
            <sphereGeometry args={[0.14, 18, 14]} />
          </mesh>

          <group
            ref={(el) => {
              thumbJointRefs.current[0] = el;
            }}
          >
            <mesh geometry={thumbGeos[0]} material={skinMaterial} castShadow />

            <group
              position={[0, 0.32, 0]}
              ref={(el) => {
                thumbJointRefs.current[1] = el;
              }}
            >
              <mesh geometry={thumbGeos[1]} material={skinMaterial} castShadow />
              {/* Thumbnail */}
              <mesh
                position={[0, 0.14, -0.048]}
                scale={[0.76, 1.05, 0.3]}
                material={nailMaterial}
              >
                <sphereGeometry args={[0.052, 12, 10]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
