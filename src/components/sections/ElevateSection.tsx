import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ELEVATE_COPY } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

gsap.registerPlugin(ScrollTrigger);

export function ElevateSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointer = useScrollStore((s) => s.pointer);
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
        store.setSectionProgress('elevate', self.progress);
        if (self.isActive) store.setActiveSection('elevate');

        if (!reducedMotion && stageRef.current) {
          const zoom = 1 + self.progress * 0.16;
          stageRef.current.style.transform = `scale(${zoom}) perspective(1200px) rotateX(${
            pointer.y * -2.2
          }deg) rotateY(${pointer.x * 2.8}deg)`;
        }
      },
      onEnter: () => useScrollStore.getState().setActiveSection('elevate'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('elevate'),
    });

    return () => trigger.kill();
  }, [pointer.x, pointer.y, reducedMotion]);

  return (
    <section
      id="section-elevate"
      ref={sectionRef}
      className="relative z-25 flex min-h-[115vh] flex-col justify-between overflow-hidden bg-[#D9D4CB] px-[var(--gutter)] py-16 text-[#1E1916]"
    >
      {/* Backstage / Festival Stage Multi-Layer Parallax Rig */}
      <div
        ref={stageRef}
        className="pointer-events-none absolute inset-0 origin-center transition-transform duration-150 ease-out"
      >
        {/* Warm sunlit + backstage studio wall gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #E2DDD4 0%, #CFC7BA 52%, #594435 53%, #2E2119 100%)',
          }}
        />

        {/* Backstage perforated pegboard / acoustic panel grid */}
        <div
          className="absolute left-0 right-0 top-0 h-[53%] opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(#5A4E45 1.5px, transparent 1.5px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Overhead stage truss, flanking speakers & PSIT stage photo filling center carpet/stage zone */}
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="spotBeam" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="rgba(255, 224, 175, 0.52)" />
              <stop offset="100%" stopColor="rgba(255, 224, 175, 0)" />
            </linearGradient>
            <clipPath id="stagePhotoClip">
              <rect x="295" y="255" width="850" height="390" rx="10" />
            </clipPath>
          </defs>

          {/* Overhead aluminum lighting truss */}
          <rect x="260" y="36" width="920" height="22" fill="#3B3632" />
          <path
            d="M 280 36 L 310 58 L 340 36 L 370 58 L 400 36 L 430 58 L 460 36 L 490 58 L 520 36 L 550 58 L 580 36 L 610 58 L 640 36 L 670 58 L 700 36 L 730 58 L 760 36 L 790 58 L 820 36 L 850 58 L 880 36 L 910 58 L 940 36 L 970 58 L 1000 36 L 1030 58 L 1060 36 L 1090 58 L 1120 36 L 1150 58"
            stroke="#8E867E"
            strokeWidth="2"
            fill="none"
          />

          {/* Volumetric light cones */}
          <polygon points="480,60 280,520 680,520" fill="url(#spotBeam)" />
          <polygon points="720,60 520,520 920,520" fill="url(#spotBeam)" />
          <polygon points="960,60 760,520 1160,520" fill="url(#spotBeam)" />

          {/* Backstage rack / controller console on wall */}
          <rect x="1030" y="96" width="220" height="110" rx="8" fill="#2A2624" />
          <rect x="1048" y="114" width="184" height="44" rx="4" fill="#1C3D2D" />
          <circle cx="1068" cy="182" r="7" fill="#D94E1F" />
          <circle cx="1094" cy="182" r="7" fill="#E6A92E" />
          <circle cx="1120" cy="182" r="7" fill="#458464" />

          {/* Center stage frame & PSIT Kanpur fest photo filling between the two speakers */}
          <rect
            x="289"
            y="249"
            width="862"
            height="402"
            rx="14"
            fill="#171311"
            stroke="#4CA880"
            strokeOpacity="0.45"
            strokeWidth="2.5"
          />
          <image
            href="/media/psit-stage.jpg"
            x="295"
            y="255"
            width="850"
            height="390"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#stagePhotoClip)"
          />
          {/* Subtle top/bottom stage lighting gradient over photo */}
          <rect
            x="295"
            y="255"
            width="850"
            height="390"
            rx="10"
            fill="url(#spotBeam)"
            opacity="0.18"
          />

          {/* Stage speaker stacks flanking left & right of the image */}
          <rect x="165" y="320" width="115" height="220" rx="8" fill="#211D1B" stroke="#3A312C" strokeWidth="2" />
          <circle cx="222" cy="378" r="28" fill="#141110" stroke="#4D443E" strokeWidth="3" />
          <circle cx="222" cy="462" r="36" fill="#141110" stroke="#4D443E" strokeWidth="3" />

          <rect x="1160" y="320" width="115" height="220" rx="8" fill="#211D1B" stroke="#3A312C" strokeWidth="2" />
          <circle cx="1218" cy="378" r="28" fill="#141110" stroke="#4D443E" strokeWidth="3" />
          <circle cx="1218" cy="462" r="36" fill="#141110" stroke="#4D443E" strokeWidth="3" />
        </svg>
      </div>

      {/* Top-Left Feature Card Overlay */}
      <div className="relative z-20 max-w-sm rounded-xl bg-[#1A1513]/78 p-6 text-[#F5EEE0] backdrop-blur-md">
        <div className="mb-3 flex h-6 w-6 items-center justify-center rounded-full border border-[#F5EEE0]/30 font-mono-label text-[10px]">
          {ELEVATE_COPY.badge}
        </div>
        <h2 className="font-display whitespace-pre-line text-xl font-bold leading-tight tracking-[-0.02em]">
          {ELEVATE_COPY.title}
        </h2>
        <p className="mt-3 text-xs leading-relaxed text-[#C8BFB0] sm:text-sm">
          {ELEVATE_COPY.body}
        </p>
      </div>

      {/* Bottom Formula Overlay */}
      <div className="relative z-20 mt-auto flex flex-wrap items-end justify-between gap-4 pt-10 text-[#F5EEE0]">
        <div className="font-display text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
          ELEVATE YOUR FEST EXPERIENCE
        </div>
        <div className="flex items-center gap-4 rounded-lg border border-[#F5EEE0]/15 bg-[#1A1513]/80 px-4 py-2.5 backdrop-blur-md">
          <span className="font-mono-label text-[10px] text-[#C8BFB0]">
            {ELEVATE_COPY.formulaLabel}
          </span>
          <span className="font-display text-xl font-semibold text-[#F5EEE0]">
            {ELEVATE_COPY.formulaMath}
          </span>
        </div>
      </div>
    </section>
  );
}
