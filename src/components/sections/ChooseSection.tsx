import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHOOSE_TIERS } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

gsap.registerPlugin(ScrollTrigger);

export function ChooseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const selectedTier = useScrollStore((s) => s.selectedTier);
  const setSelectedTier = useScrollStore((s) => s.setSelectedTier);
  const liveTiers = useScrollStore((s) => s.liveTiers);
  const setRegistrationOpen = useScrollStore((s) => s.setRegistrationOpen);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 60%',
      end: 'bottom 40%',
      onUpdate: (self) => {
        const store = useScrollStore.getState();
        store.setSectionProgress('choose', self.progress);
        if (self.isActive) store.setActiveSection('choose');
      },
      onEnter: () => useScrollStore.getState().setActiveSection('choose'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('choose'),
    });

    return () => trigger.kill();
  }, []);

  const tiers = liveTiers.length > 0 ? liveTiers : CHOOSE_TIERS;

  return (
    <section
      id="section-choose"
      ref={sectionRef}
      className="relative z-20 flex min-h-[125vh] flex-col justify-between bg-transparent px-[var(--gutter)] pt-24 pb-44"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono-label text-[10px] text-[#D94E1F]">
              SELECT PASS EDITION // STACKS IN 3D &bull; RAZORPAY CHECKOUT
            </span>
            <h2 className="mt-1 font-display text-[clamp(2.2rem,4.5vw,3.8rem)] font-bold tracking-[-0.04em] text-[#F5EEE0]">
              Choose your own
            </h2>
          </div>
          <div className="font-mono-label text-[11px] text-[#C8BFB0]/80">
            ACTIVE STACK: {selectedTier}x EMBLEM
          </div>
        </div>

        {/* 3-Column Comparison Grid */}
        <div className="grid grid-cols-1 border-t border-l border-[#F5EEE0]/12 md:grid-cols-3">
          {tiers.map((option) => {
            const isSelected = selectedTier === option.tier;
            const remaining = typeof option.remaining === 'number' ? option.remaining : null;
            return (
              <div
                key={option.tier}
                onClick={() => setSelectedTier(option.tier)}
                onMouseEnter={() => setSelectedTier(option.tier)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTier(option.tier);
                  }
                }}
                className={`group flex cursor-pointer flex-col border-r border-b border-[#F5EEE0]/12 p-6 text-left transition-all duration-300 ${
                  isSelected
                    ? 'bg-[#2A1A15]/75 ring-1 ring-inset ring-[#D94E1F]/65'
                    : 'bg-[#1A1513]/55 hover:bg-[#241814]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-bold tracking-[-0.03em] text-[#F5EEE0]">
                    {option.name}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono-label text-[9px] ${
                      isSelected
                        ? 'bg-[#D94E1F] text-[#F5EEE0]'
                        : 'border border-[#F5EEE0]/20 text-[#C8BFB0]'
                    }`}
                  >
                    {option.tier}X
                  </span>
                </div>

                <p className="mt-1.5 text-xs text-[#C8BFB0]/80">{option.subtitle}</p>
                <div className="mt-4 flex items-center justify-between font-mono-label text-xs text-[#E6A92E]">
                  <span>{option.price}</span>
                  {remaining !== null && (
                    <span className="text-[10px] text-[#C8BFB0]/75">
                      {remaining} LEFT
                    </span>
                  )}
                </div>

                <div className="mt-6 w-full divide-y divide-[#F5EEE0]/10 border-t border-[#F5EEE0]/10">
                  {option.specs.map((spec) => (
                    <div key={spec.label} className="py-3 text-center">
                      <div className="font-mono-label text-[9px] text-[#7F7467]">
                        {spec.label}
                      </div>
                      <div className="mt-0.5 font-mono-label text-[11px] text-[#F5EEE0]">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTier(option.tier);
                    setRegistrationOpen(true);
                  }}
                  className={`mt-5 w-full cursor-pointer rounded-full py-2.5 font-mono-label text-[10px] transition-colors ${
                    isSelected
                      ? 'bg-[#D94E1F] text-[#F5EEE0] hover:bg-[#E56A24]'
                      : 'border border-[#F5EEE0]/20 text-[#C8BFB0] hover:border-[#D94E1F] hover:text-[#F5EEE0]'
                  }`}
                >
                  PAY {option.price} &bull; {option.name.toUpperCase()} &rarr;
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reserved lower viewport stage where the 1x/2x/3x 3D Ignitia logo stacks cleanly */}
      <div className="pointer-events-none mt-8 flex h-40 items-end justify-center">
        <span className="rounded-full border border-[#F5EEE0]/15 bg-[#1A1513]/75 px-3.5 py-1 font-mono-label text-[10px] text-[#C8BFB0]">
          {selectedTier === 1
            ? '1X STANDARD CREST LOADED'
            : selectedTier === 2
              ? '2X PRO STACK ENGAGED'
              : '3X ALL-ACCESS TRIPLE STACK'}
        </span>
      </div>
    </section>
  );
}
