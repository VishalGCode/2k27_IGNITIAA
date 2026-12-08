import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { IgnitiaEmblem } from './IgnitiaEmblem';
import { useScrollStore } from '../../store/useScrollStore';

export function IgnitiaCanvas() {
  const [isMobile, setIsMobile] = useState(false);
  const reducedMotion = useScrollStore((s) => s.reducedMotion);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10"
      aria-hidden="true"
    >
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.35] : [1, 2]}
        camera={{ position: [0, 0, 5.2], fov: 38, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <ambientLight intensity={0.45} color="#F5EEE0" />
        <directionalLight
          position={[3.5, 4.5, 5]}
          intensity={1.85}
          color="#FFF2DC"
          castShadow={!isMobile}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-3.2, -1.5, 3.0]} intensity={1.35} color="#D94E1F" />
        <pointLight position={[2.8, -2.2, -1.8]} intensity={0.9} color="#E6A92E" />

        {/* Procedural Studio HDRI Environment */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#FFF0D6"
              position={[0, 4, 2]}
              scale={[8, 4, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={1.6}
              color="#D94E1F"
              position={[-4, -1, 2]}
              scale={4}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#C8BFB0"
              position={[5, 0, 3]}
              scale={[3, 6, 1]}
              target={[0, 0, 0]}
            />
          </group>
        </Environment>

        <Suspense fallback={null}>
          <IgnitiaEmblem isMobile={isMobile} />
          {!isMobile && (
            <ContactShadows
              position={[0, -1.55, 0]}
              opacity={0.42}
              scale={9}
              blur={2.4}
              far={4}
              color="#0D0806"
            />
          )}
        </Suspense>

        {!isMobile && !reducedMotion && (
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.28}
              luminanceThreshold={0.86}
              luminanceSmoothing={0.25}
              mipmapBlur
            />
            <Vignette eskil={false} offset={0.22} darkness={0.45} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
