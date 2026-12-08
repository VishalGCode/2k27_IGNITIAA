import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FEST_INFO } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

gsap.registerPlugin(ScrollTrigger);

export function TransitionSection() {
  const outerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const macroLabelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const trigger = ScrollTrigger.create({
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        const store = useScrollStore.getState();
        store.setSectionProgress('transition', p);
        if (self.isActive) store.setActiveSection('transition');

        // Phase 1: Wordmark fade in/out (0..0.45)
        if (wordmarkRef.current) {
          const wOpacity =
            p < 0.44 ? Math.sin(Math.min(1, p / 0.44) * Math.PI) : 0;
          const wScale = gsap.utils.interpolate(0.95, 1.06, Math.min(1, p / 0.44));
          wordmarkRef.current.style.opacity = String(wOpacity);
          wordmarkRef.current.style.transform = `scale(${wScale})`;
        }

        // Phase 2: Macro tech label (0.45..1.0)
        if (macroLabelRef.current) {
          const mOpacity =
            p > 0.46 ? Math.min(1, (p - 0.46) / 0.16) : 0;
          macroLabelRef.current.style.opacity = String(mOpacity);
        }
      },
      onEnter: () => useScrollStore.getState().setActiveSection('transition'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('transition'),
    });

    return () => trigger.kill();
  }, []);

  return (
    <section
      id="section-transition"
      ref={outerRef}
      className="relative z-20 h-[230vh]"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden px-[var(--gutter)]">
        {/* Warm radial glow during wordmark phase */}
        <div className="warm-left-glow pointer-events-none absolute inset-0" />

        {/* Phase 1: Huge muted wordmark fading in and out */}
        <div
          ref={wordmarkRef}
          className="pointer-events-none text-center opacity-0 will-change-transform"
        >
          <span className="font-display text-[clamp(4.5rem,17vw,15rem)] font-bold tracking-[-0.055em] text-[#C8BFB0]/28">
            {FEST_INFO.name}
          </span>
        </div>

        {/* Phase 2: Macro surface + perspective grid floor overlay label */}
        <div
          ref={macroLabelRef}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between py-20 opacity-0"
        >
          <div className="mt-16 text-center">
            <span className="font-mono-label text-[11px] tracking-[0.28em] text-[#C8BFB0]/45">
              IGNITION ARCHITECTURE
            </span>
          </div>
          <div className="mb-8 flex items-center gap-3 rounded-full border border-[#F5EEE0]/15 bg-[#0E0B0A]/75 px-4 py-1.5 font-mono-label text-[10px] text-[#C8BFB0] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D94E1F]" />
            <span>MACRO SURFACE // BEVEL TOLERANCE 0.02MM</span>
          </div>
        </div>
      </div>
    </section>
  );
}
