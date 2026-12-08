import { lazy, Suspense, useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollStore } from './store/useScrollStore';
import { Preloader } from './components/sections/Preloader';
import { FixedChrome } from './components/layout/FixedChrome';
import { HeroVideoBackdrop } from './components/sections/HeroVideoBackdrop';
import { HeroSection } from './components/sections/HeroSection';
import { StatementSection } from './components/sections/StatementSection';
import { PoweredSection } from './components/sections/PoweredSection';
import { RegistrationModal } from './components/modals/RegistrationModal';
import { fetchFestConfig } from './utils/api';

const IgnitiaCanvas = lazy(() =>
  import('./components/three/IgnitiaCanvas').then((m) => ({
    default: m.IgnitiaCanvas,
  }))
);
const WearableSection = lazy(() =>
  import('./components/sections/WearableSection').then((m) => ({
    default: m.WearableSection,
  }))
);
const ElevateSection = lazy(() =>
  import('./components/sections/ElevateSection').then((m) => ({
    default: m.ElevateSection,
  }))
);
const PrecisionSection = lazy(() =>
  import('./components/sections/PrecisionSection').then((m) => ({
    default: m.PrecisionSection,
  }))
);
const TransitionSection = lazy(() =>
  import('./components/sections/TransitionSection').then((m) => ({
    default: m.TransitionSection,
  }))
);
const ValuesSection = lazy(() =>
  import('./components/sections/ValuesSection').then((m) => ({
    default: m.ValuesSection,
  }))
);
const TestimonialsSection = lazy(() =>
  import('./components/sections/TestimonialsSection').then((m) => ({
    default: m.TestimonialsSection,
  }))
);
const TilesSection = lazy(() =>
  import('./components/sections/TilesSection').then((m) => ({
    default: m.TilesSection,
  }))
);
const ChooseSection = lazy(() =>
  import('./components/sections/ChooseSection').then((m) => ({
    default: m.ChooseSection,
  }))
);
const FooterSection = lazy(() =>
  import('./components/sections/FooterSection').then((m) => ({
    default: m.FooterSection,
  }))
);

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const setReducedMotion = useScrollStore((s) => s.setReducedMotion);
  const setGlobalProgress = useScrollStore((s) => s.setGlobalProgress);
  const setPointer = useScrollStore((s) => s.setPointer);
  const setRegisteredCount = useScrollStore((s) => s.setRegisteredCount);
  const setIgnitionCount = useScrollStore((s) => s.setIgnitionCount);
  const setLiveTiers = useScrollStore((s) => s.setLiveTiers);
  const setLiveTestimonials = useScrollStore((s) => s.setLiveTestimonials);
  const reducedMotion = useScrollStore((s) => s.reducedMotion);

  // Hydrate backend state across the application
  useEffect(() => {
    fetchFestConfig()
      .then((data) => {
        if (!data.ok) return;
        setRegisteredCount(data.registeredCount);
        setIgnitionCount(data.ignitionCount);
        setLiveTiers(data.tiers);
        setLiveTestimonials(data.testimonials);
      })
      .catch(() => {
        // Fallback to static bundled data if API is offline
      });
  }, [setIgnitionCount, setLiveTestimonials, setLiveTiers, setRegisteredCount]);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [setReducedMotion]);

  // Pointer tracking for 3D tilt & particle repulsion
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      setPointer(nx, ny);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [setPointer]);

  // Lenis + GSAP ScrollTrigger synchronization
  useEffect(() => {
    if (reducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      setGlobalProgress(e.progress || 0);
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 350);

    return () => {
      window.clearTimeout(refreshId);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, setGlobalProgress]);

  const handleNavigate = useCallback((selector: string) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target as HTMLElement, { duration: 1.25 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-[#1A1513] text-[#F5EEE0]">
      {/* Section 1: Olive-Green Technical Ring Preloader */}
      <Preloader />

      {/* Fixed Navigation & Scroll Prompt */}
      <FixedChrome onNavigate={handleNavigate} />

      {/* Hero Full-Bleed Background Video (z-0 behind bold IGNITIA & 3D emblem) */}
      <HeroVideoBackdrop />

      {/* Persistent Fixed 3D Ignitia Emblem Canvas (z-10) */}
      <Suspense fallback={null}>
        <IgnitiaCanvas />
      </Suspense>

      {/* Main Vertical Scroll Choreography */}
      <main className="relative">
        <HeroSection />
        <StatementSection />
        <PoweredSection />
        <Suspense fallback={<div className="min-h-screen bg-[#1A1513]" />}>
          <WearableSection />
          <ElevateSection />
          <PrecisionSection />
          <TransitionSection />
          <ValuesSection />
          <TestimonialsSection />
          <TilesSection />
          <ChooseSection />
          <FooterSection />
        </Suspense>
      </main>

      {/* Live Pass Registration & Verification Modal */}
      <RegistrationModal />
    </div>
  );
}

export default App;
