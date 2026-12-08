import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import vertexShader from '../../shaders/particleEmber.vert';
import fragmentShader from '../../shaders/particleEmber.frag';
import { useScrollStore } from '../../store/useScrollStore';

interface EmberParticlesProps {
  visibleWeight: number;
  count?: number;
}

export function EmberParticles({ visibleWeight, count = 420 }: EmberParticlesProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    let seed = 91823;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 11.5;
      positions[i * 3 + 1] = (rand() - 0.5) * 7.0;
      positions[i * 3 + 2] = (rand() - 0.5) * 3.5 - 0.5;
      scales[i] = 0.6 + rand() * 2.1;
      speeds[i] = 0.14 + rand() * 0.32;
      phases[i] = rand() * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((state) => {
    if (!matRef.current || visibleWeight <= 0.01) return;
    const { pointer, reducedMotion } = useScrollStore.getState();
    matRef.current.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
    matRef.current.uniforms.uMouse.value.lerp(new THREE.Vector2(pointer.x, pointer.y), 0.08);
  });

  if (visibleWeight <= 0.01) return null;

  return (
    <points geometry={geometry} position={[0, 0, -0.5]}>
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
