import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useScrollStore } from '../../store/useScrollStore';
import { createMicroGrainTexture, useIgnitiaGeometry } from './useIgnitiaGeometry';
import { CuttingMatScene } from './CuttingMatScene';
import { GridFloor } from './GridFloor';
import { EmberParticles } from './EmberParticles';
import { ArticulatedHand3D } from './ArticulatedHand3D';

interface PoseTarget {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  visible: boolean;
  macroDarkness: number; // 0 = warm bronze-gold, 1 = charcoal alloy macro
  edgeSpin: boolean;
  matWeight: number;
  gridWeight: number;
  emberWeight: number;
}

function computePoseTarget(isMobile: boolean): PoseTarget {
  const { activeSection, sectionProgress, pointer, reducedMotion } = useScrollStore.getState();
  const px = reducedMotion ? 0 : pointer.x;
  const py = reducedMotion ? 0 : pointer.y;
  const mobScale = isMobile ? 0.72 : 1;

  const target: PoseTarget = {
    pos: [0, 0, 0],
    rot: [0, 0, 0],
    scale: 1 * mobScale,
    visible: true,
    macroDarkness: 0,
    edgeSpin: false,
    matWeight: 0,
    gridWeight: 0,
    emberWeight: 0,
  };

  switch (activeSection) {
    case 'hero': {
      const p = sectionProgress.hero;
      // Floating prominently over the hero background video, then centering into Statement
      target.pos = [0, -0.04 * (1 - p), p * 0.35];
      target.rot = [-0.12 * (1 - p) + py * 0.12, px * 0.18, -0.06 * (1 - p)];
      target.scale = (0.98 + p * 0.28) * mobScale;
      target.matWeight = 0;
      break;
    }
    case 'statement': {
      target.pos = [0, 0, 0];
      target.rot = [py * 0.18, px * 0.25, 0];
      target.scale = 1.28 * mobScale;
      break;
    }
    case 'powered': {
      // Positioned cleanly above the held hand silhouette
      target.pos = [0, 0.1, 0];
      target.rot = [py * 0.12, px * 0.22, 0];
      target.scale = 0.86 * mobScale;
      break;
    }
    case 'wearable': {
      const p = sectionProgress.wearable;
      if (p < 0.26) {
        // Flip edge-on inside the framed window (0..0.16), then snap back as ribbon passes
        const flipPhase = THREE.MathUtils.clamp(p / 0.16, 0, 1);
        const settlePhase = THREE.MathUtils.clamp((p - 0.16) / 0.1, 0, 1);
        const angle = flipPhase * (Math.PI * 0.48) * (1 - settlePhase);
        target.pos = [0, 0.04, 0];
        target.rot = [0.05, angle + px * 0.1, 0];
        target.scale = 0.72 * mobScale;
      } else {
        target.visible = false;
        target.scale = 0.001;
      }
      break;
    }
    case 'elevate': {
      target.visible = false;
      target.scale = 0.001;
      break;
    }
    case 'precision': {
      const p = sectionProgress.precision;
      target.pos = [0, 0, 0];
      target.rot = [py * 0.15, px * 0.25 + p * 0.2, 0];
      target.scale = 0.68 * mobScale;
      break;
    }
    case 'transition': {
      const p = sectionProgress.transition;
      if (p < 0.36) {
        target.visible = false;
        target.scale = 0.001;
      } else {
        // Macro close-up hovering cleanly above the perspective wireframe grid floor
        const mp = THREE.MathUtils.clamp((p - 0.36) / 0.64, 0, 1);
        const smoothIn = Math.min(1, mp * 2.4);
        target.pos = [0, 0.05 + mp * 0.08, 0.65];
        target.rot = [-0.58 + py * 0.05, 0.22 + mp * 0.32 + px * 0.12, -0.12];
        target.scale = (0.45 + smoothIn * 0.85) * mobScale;
        target.macroDarkness = 0.88;
        target.gridWeight = Math.min(1, mp * 2.2);
      }
      break;
    }
    case 'values': {
      target.visible = false;
      target.scale = 0.001;
      break;
    }
    case 'testimonials': {
      // Standing on edge in center, slowly rotating
      target.pos = [isMobile ? 0 : 0.08, -0.04, 0];
      target.rot = [0.08 + py * 0.08, 0, 0.02];
      target.scale = 1.05 * mobScale;
      target.edgeSpin = true;
      break;
    }
    case 'tiles': {
      target.visible = false;
      target.scale = 0.001;
      break;
    }
    case 'choose': {
      target.pos = [0, isMobile ? -1.45 : -1.25, 0.1];
      target.rot = [-0.62 + py * 0.08, 0.22 + px * 0.16, -0.1];
      target.scale = 0.52 * mobScale;
      break;
    }
    case 'footer': {
      target.visible = false;
      target.scale = 0.001;
      target.emberWeight = 1;
      break;
    }
  }

  return target;
}

export function IgnitiaEmblem({ isMobile }: { isMobile: boolean }) {
  const geometry = useIgnitiaGeometry();
  const grainTex = useMemo(() => createMicroGrainTexture(256), []);

  const groupRef = useRef<THREE.Group>(null);
  const stack2Ref = useRef<THREE.Mesh>(null);
  const stack3Ref = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const matWeightRef = useRef(1);
  const gridWeightRef = useRef(0);
  const emberWeightRef = useRef(0);
  const spinAngleRef = useRef(Math.PI * 0.44);

  // Use state-free refs to drive sub-scene visibility cleanly at 60fps
  const matGroupRef = useRef<THREE.Group>(null);
  const gridGroupRef = useRef<THREE.Group>(null);
  const emberGroupRef = useRef<THREE.Group>(null);

  const warmGold = useMemo(() => new THREE.Color('#D99B2E'), []);
  const macroDark = useMemo(() => new THREE.Color('#272320'), []);
  const hoverAccent = useMemo(() => new THREE.Color('#4A321F'), []);
  const zeroEmissive = useMemo(() => new THREE.Color('#000000'), []);
  const emberEmissive = useMemo(() => new THREE.Color('#782208'), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { isPoweredHovered, activeSection, selectedTier, reducedMotion } =
      useScrollStore.getState();

    const pose = computePoseTarget(isMobile);

    if (groupRef.current) {
      const g = groupRef.current;
      const dampSpeed = reducedMotion ? 18 : 7.5;

      g.position.x = THREE.MathUtils.damp(g.position.x, pose.pos[0], dampSpeed, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, pose.pos[1], dampSpeed, dt);
      g.position.z = THREE.MathUtils.damp(g.position.z, pose.pos[2], dampSpeed, dt);

      const targetScale = pose.visible ? pose.scale : 0.0001;
      const s = THREE.MathUtils.damp(g.scale.x, targetScale, dampSpeed, dt);
      g.scale.setScalar(s);
      g.visible = s > 0.005;

      if (pose.edgeSpin) {
        if (!reducedMotion) {
          spinAngleRef.current += dt * 0.42;
        }
        g.rotation.x = THREE.MathUtils.damp(g.rotation.x, pose.rot[0], dampSpeed, dt);
        g.rotation.y = THREE.MathUtils.damp(g.rotation.y, spinAngleRef.current, dampSpeed, dt);
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, pose.rot[2], dampSpeed, dt);
      } else {
        spinAngleRef.current = Math.PI * 0.44;
        g.rotation.x = THREE.MathUtils.damp(g.rotation.x, pose.rot[0], dampSpeed, dt);
        g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pose.rot[1], dampSpeed, dt);
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, pose.rot[2], dampSpeed, dt);
      }
    }

    // Material transition between brushed gold-bronze and macro charcoal alloy
    if (matRef.current) {
      const m = matRef.current;
      const targetColor = warmGold.clone().lerp(macroDark, pose.macroDarkness);
      if (activeSection === 'powered' && isPoweredHovered) {
        targetColor.lerp(hoverAccent, 0.25);
      }
      m.color.lerp(targetColor, Math.min(1, dt * 6));
      m.iridescence = THREE.MathUtils.damp(
        m.iridescence,
        activeSection === 'powered' && isPoweredHovered ? 1.0 : 0.08,
        6,
        dt
      );
      m.emissive.lerp(
        activeSection === 'powered' && isPoweredHovered ? emberEmissive : zeroEmissive,
        Math.min(1, dt * 6)
      );
      m.emissiveIntensity = THREE.MathUtils.damp(
        m.emissiveIntensity,
        activeSection === 'powered' && isPoweredHovered ? 0.55 : 0.05,
        6,
        dt
      );
    }

    // Stacked 1x / 2x / 3x emblems in "Choose your own"
    const isChoose = activeSection === 'choose';
    if (stack2Ref.current) {
      const show2 = isChoose && selectedTier >= 2;
      const s2 = THREE.MathUtils.damp(stack2Ref.current.scale.x, show2 ? 1 : 0.0001, 9, dt);
      stack2Ref.current.scale.setScalar(s2);
      stack2Ref.current.visible = s2 > 0.01;
      stack2Ref.current.position.z = THREE.MathUtils.damp(
        stack2Ref.current.position.z,
        show2 ? -0.34 : 0,
        9,
        dt
      );
      stack2Ref.current.position.x = THREE.MathUtils.damp(
        stack2Ref.current.position.x,
        show2 ? -0.18 : 0,
        9,
        dt
      );
    }
    if (stack3Ref.current) {
      const show3 = isChoose && selectedTier >= 3;
      const s3 = THREE.MathUtils.damp(stack3Ref.current.scale.x, show3 ? 1 : 0.0001, 9, dt);
      stack3Ref.current.scale.setScalar(s3);
      stack3Ref.current.visible = s3 > 0.01;
      stack3Ref.current.position.z = THREE.MathUtils.damp(
        stack3Ref.current.position.z,
        show3 ? -0.68 : 0,
        9,
        dt
      );
      stack3Ref.current.position.x = THREE.MathUtils.damp(
        stack3Ref.current.position.x,
        show3 ? -0.36 : 0,
        9,
        dt
      );
    }

    // Sub-scene weights
    matWeightRef.current = THREE.MathUtils.damp(matWeightRef.current, pose.matWeight, 8, dt);
    gridWeightRef.current = THREE.MathUtils.damp(gridWeightRef.current, pose.gridWeight, 8, dt);
    emberWeightRef.current = THREE.MathUtils.damp(emberWeightRef.current, pose.emberWeight, 8, dt);

    if (matGroupRef.current) {
      matGroupRef.current.visible = matWeightRef.current > 0.02;
      matGroupRef.current.position.y = (1 - matWeightRef.current) * 1.4;
    }
    if (gridGroupRef.current) {
      gridGroupRef.current.visible = gridWeightRef.current > 0.02;
    }
    if (emberGroupRef.current) {
      emberGroupRef.current.visible = emberWeightRef.current > 0.02;
    }

    // Subtle idle float when not in hero cutting mat
    if (groupRef.current && activeSection !== 'hero' && !reducedMotion) {
      groupRef.current.position.y += Math.sin(state.clock.elapsedTime * 1.4) * 0.018;
    }
  });

  return (
    <>
      <group ref={matGroupRef}>
        <CuttingMatScene visibleWeight={1} />
      </group>

      <group ref={gridGroupRef} visible={false}>
        <GridFloor visibleWeight={1} />
      </group>

      <group ref={emberGroupRef} visible={false}>
        <EmberParticles visibleWeight={1} count={isMobile ? 180 : 420} />
      </group>

      <ArticulatedHand3D isMobile={isMobile} />

      <group ref={groupRef}>
        <mesh geometry={geometry} castShadow receiveShadow>
          <meshPhysicalMaterial
            ref={matRef}
            color="#D99B2E"
            roughness={0.38}
            metalness={0.32}
            clearcoat={0.42}
            clearcoatRoughness={0.26}
            sheen={0.35}
            sheenColor="#F5EEE0"
            bumpMap={grainTex}
            bumpScale={0.018}
            roughnessMap={grainTex}
            iridescence={0.08}
            iridescenceIOR={1.38}
          />
        </mesh>

        {/* Secondary & tertiary stacked emblems for Section 12 */}
        <mesh ref={stack2Ref} geometry={geometry} visible={false} castShadow>
          <meshPhysicalMaterial
            color="#932E0F"
            roughness={0.42}
            metalness={0.3}
            clearcoat={0.35}
            bumpMap={grainTex}
            bumpScale={0.016}
          />
        </mesh>

        <mesh ref={stack3Ref} geometry={geometry} visible={false} castShadow>
          <meshPhysicalMaterial
            color="#E6A92E"
            roughness={0.36}
            metalness={0.4}
            clearcoat={0.48}
            bumpMap={grainTex}
            bumpScale={0.016}
          />
        </mesh>
      </group>
    </>
  );
}
