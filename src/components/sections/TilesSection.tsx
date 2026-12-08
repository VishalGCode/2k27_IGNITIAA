import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TILES_COPY } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

gsap.registerPlugin(ScrollTrigger);

export function TilesSection() {
  const outerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useScrollStore((s) => s.reducedMotion);

  useEffect(() => {
    const outer = outerRef.current;
    const track = trackRef.current;
    if (!outer || !track) return;

    const trigger = ScrollTrigger.create({
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const store = useScrollStore.getState();
        store.setSectionProgress('tiles', self.progress);
        if (self.isActive) store.setActiveSection('tiles');
      },
      onEnter: () => useScrollStore.getState().setActiveSection('tiles'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('tiles'),
    });

    let tween: gsap.core.Tween | null = null;
    if (!reducedMotion) {
      tween = gsap.fromTo(
        track,
        { xPercent: 10 },
        {
          xPercent: -14,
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

    return () => {
      trigger.kill();
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, [reducedMotion]);

  return (
    <section
      id="section-tiles"
      ref={outerRef}
      className="relative z-25 h-[165vh] bg-[#14100E]"
    >
      <div className="sticky top-0 flex h-screen w-full items-center overflow-hidden">
        <div
          ref={trackRef}
          className="grid h-[78vh] w-[108vw] shrink-0 grid-cols-1 gap-3 px-4 md:grid-cols-3 will-change-transform"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {TILES_COPY.map((tile) => {
            if (tile.variant === 'red') {
              return (
                <div
                  key={tile.id}
                  className="relative flex flex-col justify-between overflow-hidden rounded-lg bg-[#881208] p-7 text-[#F5EEE0]"
                  style={{ transform: 'translateZ(0)' }}
                >
                  <div className="font-mono-label text-[10px] text-[#F5EEE0]/80">
                    {tile.eyebrow}
                  </div>
                  <div className="my-auto">
                    <div className="font-display text-[clamp(3.6rem,7vw,6.8rem)] font-bold leading-none tracking-[-0.05em]">
                      {tile.headline}
                    </div>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <p className="max-w-xs text-xs text-[#F5EEE0]/85">{tile.subtext}</p>
                    <img src="/logo.svg" alt="" className="h-12 w-12 opacity-90" />
                  </div>
                </div>
              );
            }

            if (tile.variant === 'macro') {
              return (
                <div
                  key={tile.id}
                  className="relative flex flex-col justify-between overflow-hidden rounded-lg p-7 text-[#F5EEE0]"
                  style={{
                    transform: 'translateZ(0)',
                    background:
                      'radial-gradient(circle at 38% 45%, #D4A76E 0%, #8C582B 42%, #2B1A12 88%)',
                  }}
                >
                  <div className="relative z-10 font-mono-label text-[10px] text-[#F5EEE0]/85">
                    {tile.eyebrow}
                  </div>
                  <div className="relative z-10 my-auto flex items-center justify-center">
                    <div className="flex h-52 w-52 items-center justify-center rounded-full border-4 border-[#F5EEE0]/20 bg-[#1A1513]/35 shadow-xl">
                      <img src="/logo.svg" alt="" className="h-32 w-32" />
                    </div>
                  </div>
                  <div className="relative z-10">
                    <div className="font-display text-2xl font-bold">{tile.headline}</div>
                    <p className="mt-1 text-xs text-[#F5EEE0]/85">{tile.subtext}</p>
                  </div>
                </div>
              );
            }

            // Drop-test / Bass-test tile
            return (
              <div
                key={tile.id}
                className="relative flex flex-col justify-between overflow-hidden rounded-lg bg-[#4A3B10] p-7 text-[#F5EEE0]"
                style={{
                  transform: 'translateZ(0)',
                  background:
                    'linear-gradient(160deg, #5B4B16 0%, #3E310D 58%, #211B09 100%)',
                }}
              >
                <div className="font-mono-label text-[10px] text-[#E6A92E]">
                  {tile.eyebrow}
                </div>
                <div>
                  <h3 className="font-display text-[clamp(2.8rem,5vw,4.8rem)] font-bold leading-none tracking-[-0.04em]">
                    {tile.headline}
                  </h3>
                </div>
                <div className="relative flex h-44 items-center justify-center">
                  <div className="h-24 w-56 rounded-full bg-[#E6A92E]/18" />
                  <img
                    src="/logo.svg"
                    alt=""
                    className="absolute h-28 w-28 rotate-[18deg]"
                  />
                </div>
                <p className="text-xs text-[#F5EEE0]/85">{tile.subtext}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
