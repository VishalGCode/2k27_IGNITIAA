import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useScrollStore } from '../../store/useScrollStore';

export function Preloader() {
  const [percent, setPercent] = useState(0);
  const [unmounted, setUnmounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const setPreloaderDone = useScrollStore((s) => s.setPreloaderDone);
  const setPreloaderProgress = useScrollStore((s) => s.setPreloaderProgress);
  const reducedMotion = useScrollStore((s) => s.reducedMotion);

  useEffect(() => {
    const obj = { val: 0 };
    const duration = reducedMotion ? 0.45 : 1.75;

    const tl = gsap.timeline({
      onComplete: () => {
        if (!containerRef.current) {
          setPreloaderDone(true);
          setUnmounted(true);
          return;
        }
        gsap.to(containerRef.current, {
          yPercent: -100,
          duration: reducedMotion ? 0.25 : 0.85,
          ease: 'power4.inOut',
          onStart: () => setPreloaderDone(true),
          onComplete: () => setUnmounted(true),
        });
      },
    });

    tl.to(obj, {
      val: 100,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        const p = Math.round(obj.val);
        setPercent(p);
        setPreloaderProgress(p);
      },
    });

    return () => {
      tl.kill();
    };
  }, [reducedMotion, setPreloaderDone, setPreloaderProgress]);

  if (unmounted) return null;

  // SVG annular ring with pie-fill wedge
  const radius = 56;
  const innerRadius = 26;
  const circumference = 2 * Math.PI * ((radius + innerRadius) / 2);
  const strokeWidth = radius - innerRadius;
  const ringMidRadius = (radius + innerRadius) / 2;
  const dashOffset = circumference * (1 - percent / 100);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center select-none"
      style={{ backgroundColor: 'var(--color-preloader-bg)' }}
      aria-label="Loading Ignitia"
    >
      <div className="relative flex items-center justify-center">
        <svg
          width="240"
          height="240"
          viewBox="0 0 240 240"
          className="overflow-visible"
        >
          {/* Outer technical bounding square & crosshair ticks */}
          <rect
            x="64"
            y="64"
            width="112"
            height="112"
            fill="none"
            stroke="rgba(156, 161, 129, 0.32)"
            strokeWidth="0.75"
          />
          <line x1="120" y1="36" x2="120" y2="58" stroke="rgba(156,161,129,0.4)" strokeWidth="0.75" />
          <line x1="120" y1="182" x2="120" y2="204" stroke="rgba(156,161,129,0.4)" strokeWidth="0.75" />
          <line x1="36" y1="120" x2="58" y2="120" stroke="rgba(156,161,129,0.4)" strokeWidth="0.75" />
          <line x1="182" y1="120" x2="204" y2="120" stroke="rgba(156,161,129,0.4)" strokeWidth="0.75" />

          {/* Wireframe inner and outer guide rings */}
          <circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke="var(--color-preloader-ring)"
            strokeWidth="1"
          />
          <circle
            cx="120"
            cy="120"
            r={innerRadius}
            fill="none"
            stroke="var(--color-preloader-ring)"
            strokeWidth="1"
          />

          {/* Pie-chart annular progress fill */}
          <circle
            cx="120"
            cy="120"
            r={ringMidRadius}
            fill="none"
            stroke="rgba(223, 213, 197, 0.36)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 120 120)"
          />

          {/* 4 cardinal bezier handle nodes & tangent lines */}
          {[
            { cx: 120, cy: 64, hx1: 92, hy1: 64, hx2: 148, hy2: 64 },
            { cx: 176, cy: 120, hx1: 176, hy1: 92, hx2: 176, hy2: 148 },
            { cx: 120, cy: 176, hx1: 92, hy1: 176, hx2: 148, hy2: 176 },
            { cx: 64, cy: 120, hx1: 64, hy1: 92, hx2: 64, hy2: 148 },
          ].map((pt, i) => (
            <g key={i}>
              <line
                x1={pt.hx1}
                y1={pt.hy1}
                x2={pt.hx2}
                y2={pt.hy2}
                stroke="rgba(156, 161, 129, 0.45)"
                strokeWidth="0.75"
              />
              <circle cx={pt.hx1} cy={pt.hy1} r="1.8" fill="#D48817" />
              <circle cx={pt.hx2} cy={pt.hy2} r="1.8" fill="#D48817" />
              <rect
                x={pt.cx - 2.5}
                y={pt.cy - 2.5}
                width="5"
                height="5"
                fill="#E5C07B"
                stroke="#4C5E3D"
                strokeWidth="0.75"
              />
            </g>
          ))}
        </svg>

        {/* Tiny technical telemetry & percentage beside ring */}
        <div className="absolute -right-8 top-1/2 -translate-y-1/2 font-mono-label text-[11px] text-[#DFD5C5]">
          {String(percent).padStart(3, '0')}%
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3 font-mono-label text-[#C8BFB0]">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#E6A92E]" />
        <span>CALIBRATING IGNITIA &apos;26 // PSIT KANPUR</span>
      </div>
    </div>
  );
}
