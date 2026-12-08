import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VALUES_COPY } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

gsap.registerPlugin(ScrollTrigger);

export function ValuesSection() {
  const outerRef = useRef<HTMLElement>(null);
  const cardsTrackRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useScrollStore((s) => s.reducedMotion);

  useEffect(() => {
    const outer = outerRef.current;
    const track = cardsTrackRef.current;
    if (!outer || !track) return;

    const trigger = ScrollTrigger.create({
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const store = useScrollStore.getState();
        store.setSectionProgress('values', self.progress);
        if (self.isActive) store.setActiveSection('values');
      },
      onEnter: () => useScrollStore.getState().setActiveSection('values'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('values'),
    });

    let trackTween: gsap.core.Tween | null = null;
    let wordTween: gsap.core.Tween | null = null;

    if (!reducedMotion) {
      trackTween = gsap.fromTo(
        track,
        { x: () => window.innerWidth * 0.92 },
        {
          x: () => -(track.scrollWidth - window.innerWidth * 0.72),
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: outer,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        }
      );

      if (wordmarkRef.current) {
        wordTween = gsap.fromTo(
          wordmarkRef.current,
          { opacity: 1, y: 0 },
          {
            opacity: 0.2,
            y: -28,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: outer,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.45,
            },
          }
        );
      }
    }

    return () => {
      trigger.kill();
      trackTween?.scrollTrigger?.kill();
      trackTween?.kill();
      wordTween?.scrollTrigger?.kill();
      wordTween?.kill();
    };
  }, [reducedMotion]);

  return (
    <section
      id="section-values"
      ref={outerRef}
      className="relative z-25 h-[320vh] bg-[#E1D2BF] text-[#2A201A]"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-center overflow-hidden px-[var(--gutter)]">
        {/* Soft Animated Leaf / Palm Shadow Overlay */}
        <svg
          viewBox="0 0 900 700"
          className="leaf-shadow-animate pointer-events-none absolute -right-24 top-0 h-full w-[68vw] opacity-22 mix-blend-multiply"
          aria-hidden="true"
        >
          <defs>
            <filter id="leafBlur">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>
          <g filter="url(#leafBlur)" fill="#7A654F">
            <path d="M 880 -20 C 720 120, 620 260, 510 520 C 570 390, 690 230, 880 80 Z" />
            <path d="M 920 80 C 760 150, 620 210, 440 310 C 620 260, 770 210, 920 160 Z" />
            <path d="M 900 220 C 730 270, 580 340, 400 470 C 570 400, 730 340, 900 300 Z" />
            <path d="M 860 360 C 700 410, 570 490, 430 620 C 590 540, 720 470, 880 430 Z" />
            <path d="M 740 -40 C 660 110, 600 250, 550 420 C 630 270, 710 140, 810 -10 Z" />
          </g>
        </svg>

        {/* Centered Editorial Wordmark */}
        <div
          ref={wordmarkRef}
          className="relative z-10 mx-auto max-w-6xl text-center will-change-transform"
        >
          <div className="mb-3 font-mono-label text-[11px] text-[#5C4E41]">
            {VALUES_COPY.eyebrow}
          </div>
          <h2 className="font-display text-[clamp(3.8rem,13vw,11.5rem)] font-bold leading-[0.88] tracking-[-0.05em] text-[#C4B29D]">
            {VALUES_COPY.wordmark}
          </h2>
          <p className="mx-auto mt-6 max-w-md text-xs leading-relaxed text-[#5C4E41] sm:text-sm">
            {VALUES_COPY.subcopy}
          </p>
        </div>

        {/* Horizontal Cards Track (6 Cards) */}
        <div
          ref={cardsTrackRef}
          className="absolute left-0 top-1/2 z-20 flex -translate-y-1/2 items-stretch gap-5 will-change-transform"
        >
          {/* Card 1: Green Card with Huge Number 20 */}
          <div className="relative flex h-[390px] w-[280px] shrink-0 flex-col justify-between overflow-hidden rounded-lg bg-[#5E6D49] p-6 text-[#F5EEE0] shadow-xl sm:w-[320px]">
            <div className="font-mono-label whitespace-pre-line text-[11px] leading-snug text-[#F5EEE0]/90">
              {VALUES_COPY.greenCard.eyebrow}
            </div>
            <div className="pointer-events-none select-none font-display text-[11rem] font-bold leading-[0.75] tracking-[-0.06em] text-[#458464]/55">
              {VALUES_COPY.greenCard.bigNumber}
            </div>
            <p className="relative z-10 text-xs leading-relaxed text-[#F5EEE0]/90">
              {VALUES_COPY.greenCard.caption}
            </p>
          </div>

          {/* Card 2: Line Illustration in Circle */}
          <div className="flex h-[390px] w-[300px] shrink-0 flex-col justify-between rounded-lg bg-[#F4E2CD] p-6 text-[#2A201A] shadow-xl sm:w-[340px]">
            <div className="my-auto flex items-center justify-center">
              <div className="flex h-44 w-44 items-center justify-center rounded-full bg-[#458464]/90 p-5">
                <svg viewBox="0 0 140 140" className="h-full w-full">
                  <g fill="none" stroke="#F4E2CD" strokeWidth="2.2" strokeLinecap="round">
                    <rect x="28" y="24" width="84" height="92" rx="6" />
                    <line x1="48" y1="24" x2="48" y2="116" />
                    <line x1="70" y1="24" x2="70" y2="116" />
                    <line x1="92" y1="24" x2="92" y2="116" />
                    <path d="M 28 52 Q 70 42 112 52" />
                    <path d="M 28 84 Q 70 94 112 84" />
                    <circle cx="70" cy="70" r="14" fill="#5E6D49" />
                  </g>
                </svg>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#4F4135]">
              {VALUES_COPY.circleCard.caption}
            </p>
          </div>

          {/* Card 3: Pill-Cluster Diagram */}
          <div className="flex h-[390px] w-[300px] shrink-0 flex-col justify-between rounded-lg bg-[#F4E2CD] p-6 text-[#2A201A] shadow-xl sm:w-[340px]">
            <div className="my-auto flex flex-col items-center gap-2">
              {VALUES_COPY.pillsCard.pills.map((pill, idx) => (
                <div
                  key={pill}
                  className="rounded-full bg-[#2B201A] px-5 py-1.5 font-mono-label text-[10px] tracking-[0.12em] text-[#F5EEE0]"
                  style={{
                    transform: `translateX(${idx % 2 === 0 ? '-14px' : '14px'})`,
                  }}
                >
                  {pill}
                </div>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-[#4F4135]">
              {VALUES_COPY.pillsCard.caption}
            </p>
          </div>

          {/* Card 4: Burnt Orange 48-Hour Marathon Card */}
          <div className="relative flex h-[390px] w-[280px] shrink-0 flex-col justify-between overflow-hidden rounded-lg bg-[#932E0F] p-6 text-[#F5EEE0] shadow-xl sm:w-[320px]">
            <div className="font-mono-label whitespace-pre-line text-[11px] leading-snug text-[#F5EEE0]/90">
              {VALUES_COPY.marathonCard.eyebrow}
            </div>
            <div className="pointer-events-none select-none font-display text-[10.5rem] font-bold leading-[0.75] tracking-[-0.06em] text-[#D94E1F]/65">
              {VALUES_COPY.marathonCard.bigNumber}
            </div>
            <p className="relative z-10 text-xs leading-relaxed text-[#F5EEE0]/90">
              {VALUES_COPY.marathonCard.caption}
            </p>
          </div>

          {/* Card 5: Open Lab Telemetry Waveform */}
          <div className="flex h-[390px] w-[300px] shrink-0 flex-col justify-between rounded-lg bg-[#F4E2CD] p-6 text-[#2A201A] shadow-xl sm:w-[340px]">
            <div className="font-mono-label text-[10px] text-[#5C4E41]">
              {VALUES_COPY.waveCard.eyebrow}
            </div>
            <div className="my-auto flex items-center justify-center">
              <svg viewBox="0 0 240 120" className="w-full">
                {[18, 36, 54, 72, 90, 108, 126, 144, 162, 180, 198, 216].map((x, i) => {
                  const h = [24, 48, 86, 62, 102, 74, 96, 52, 82, 44, 68, 30][i];
                  return (
                    <rect
                      key={x}
                      x={x}
                      y={60 - h / 2}
                      width="10"
                      height={h}
                      rx="5"
                      fill={i % 3 === 0 ? '#932E0F' : '#2B201A'}
                    />
                  );
                })}
              </svg>
            </div>
            <p className="text-xs leading-relaxed text-[#4F4135]">
              {VALUES_COPY.waveCard.caption}
            </p>
          </div>

          {/* Card 6: Dark Espresso Community Footprint Card */}
          <div className="relative flex h-[390px] w-[290px] shrink-0 flex-col justify-between overflow-hidden rounded-lg bg-[#2A201A] p-6 text-[#F5EEE0] shadow-xl sm:w-[330px]">
            <div className="flex items-center justify-between font-mono-label text-[10px] text-[#E6A92E]">
              <span>{VALUES_COPY.communityCard.eyebrow}</span>
              <img src="/logo.svg" alt="" className="h-6 w-6" />
            </div>
            <div className="font-display text-6xl font-bold tracking-[-0.05em] text-[#F5EEE0]">
              {VALUES_COPY.communityCard.bigNumber}
            </div>
            <p className="text-xs leading-relaxed text-[#C8BFB0]">
              {VALUES_COPY.communityCard.caption}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
