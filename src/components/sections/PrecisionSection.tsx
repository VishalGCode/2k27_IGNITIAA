import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRECISION_COPY } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

gsap.registerPlugin(ScrollTrigger);

export function PrecisionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reticleRef = useRef<SVGSVGElement>(null);
  const reducedMotion = useScrollStore((s) => s.reducedMotion);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 60%',
      end: 'bottom 40%',
      scrub: true,
      onUpdate: (self) => {
        const store = useScrollStore.getState();
        store.setSectionProgress('precision', self.progress);
        if (self.isActive) store.setActiveSection('precision');

        if (!reducedMotion && reticleRef.current) {
          reticleRef.current.style.transform = `rotate(${self.progress * 36}deg) scale(${
            0.94 + Math.sin(self.progress * Math.PI) * 0.08
          })`;
        }
      },
      onEnter: () => useScrollStore.getState().setActiveSection('precision'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('precision'),
    });

    return () => trigger.kill();
  }, [reducedMotion]);

  return (
    <section
      id="section-precision"
      ref={sectionRef}
      className="relative z-20 flex min-h-screen flex-col justify-between overflow-hidden px-[var(--gutter)] py-20"
    >
      {/* Warm center radial glow */}
      <div className="warm-radial-glow pointer-events-none absolute inset-0" />

      {/* Top-left badge & headline */}
      <div className="relative z-20 max-w-xs">
        <div className="mb-3 flex h-6 w-6 items-center justify-center rounded-full border border-[#F5EEE0]/30 font-mono-label text-[10px] text-[#F5EEE0]">
          {PRECISION_COPY.badge}
        </div>
        <h2 className="font-mono-label text-xs font-medium tracking-[0.12em] text-[#F5EEE0]">
          {PRECISION_COPY.title}
        </h2>
        <p className="mt-2.5 text-xs leading-relaxed text-[#C8BFB0] sm:text-sm">
          {PRECISION_COPY.body}
        </p>
      </div>

      {/* Center technical wireframe circle with orange bezier handles */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-15 -translate-x-1/2 -translate-y-1/2">
        <svg
          ref={reticleRef}
          width="320"
          height="320"
          viewBox="0 0 320 320"
          className="h-[230px] w-[230px] sm:h-[310px] sm:w-[310px]"
        >
          {/* Outer bounding box */}
          <rect
            x="64"
            y="64"
            width="192"
            height="192"
            fill="none"
            stroke="rgba(217, 78, 31, 0.35)"
            strokeWidth="1"
          />
          {/* Crosshair ticks */}
          <line x1="160" y1="24" x2="160" y2="56" stroke="rgba(245,238,224,0.22)" strokeWidth="1" />
          <line x1="160" y1="264" x2="160" y2="296" stroke="rgba(245,238,224,0.22)" strokeWidth="1" />
          <line x1="24" y1="160" x2="56" y2="160" stroke="rgba(245,238,224,0.22)" strokeWidth="1" />
          <line x1="264" y1="160" x2="296" y2="160" stroke="rgba(245,238,224,0.22)" strokeWidth="1" />

          {/* Main wireframe circle */}
          <circle
            cx="160"
            cy="160"
            r="96"
            fill="none"
            stroke="rgba(217, 78, 31, 0.72)"
            strokeWidth="1.25"
          />
          <circle
            cx="160"
            cy="160"
            r="68"
            fill="none"
            stroke="rgba(245, 238, 224, 0.16)"
            strokeWidth="0.75"
            strokeDasharray="4 4"
          />

          {/* Orange tangent lines and bezier handle dots */}
          {[
            { x: 160, y: 64, tx1: 112, ty1: 64, tx2: 208, ty2: 64 },
            { x: 256, y: 160, tx1: 256, ty1: 112, tx2: 256, ty2: 208 },
            { x: 160, y: 256, tx1: 112, ty1: 256, tx2: 208, ty2: 256 },
            { x: 64, y: 160, tx1: 64, ty1: 112, tx2: 64, ty2: 208 },
          ].map((h, i) => (
            <g key={i}>
              <line
                x1={h.tx1}
                y1={h.ty1}
                x2={h.tx2}
                y2={h.ty2}
                stroke="#D94E1F"
                strokeWidth="1"
                strokeOpacity="0.6"
              />
              <circle cx={h.tx1} cy={h.ty1} r="2.5" fill="#D94E1F" />
              <circle cx={h.tx2} cy={h.ty2} r="2.5" fill="#D94E1F" />
              <rect
                x={h.x - 3.5}
                y={h.y - 3.5}
                width="7"
                height="7"
                fill="#1A1513"
                stroke="#F5EEE0"
                strokeWidth="1.2"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Bottom stat + formula */}
      <div className="relative z-20 mt-auto flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="font-mono-label text-[11px] text-[#C8BFB0]">
            {PRECISION_COPY.statEyebrow}
          </div>
          <div className="font-display text-[clamp(2.2rem,4.5vw,4rem)] font-bold leading-none tracking-[-0.04em] text-[#F5EEE0]">
            {PRECISION_COPY.statMain}
          </div>
        </div>

        <div className="flex items-center gap-4 border-t border-[#F5EEE0]/15 pt-3">
          <span className="font-mono-label text-[10px] text-[#C8BFB0]/80">
            {PRECISION_COPY.formulaLabel}
          </span>
          <span className="font-display text-lg font-semibold text-[#F5EEE0]">
            {PRECISION_COPY.formulaMath}
          </span>
        </div>
      </div>
    </section>
  );
}
