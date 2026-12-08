import { FEST_INFO, NAV_ITEMS } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

interface FixedChromeProps {
  onNavigate: (target: string) => void;
}

export function FixedChrome({ onNavigate }: FixedChromeProps) {
  const activeSection = useScrollStore((s) => s.activeSection);
  const preloaderDone = useScrollStore((s) => s.preloaderDone);
  const setRegistrationOpen = useScrollStore((s) => s.setRegistrationOpen);

  const isLightBackdrop = activeSection === 'values';
  const isHero = activeSection === 'hero';
  const showScrollHint = activeSection !== 'footer' && activeSection !== 'choose';

  return (
    <>
      {/* Fixed Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-[var(--gutter)] py-5 transition-colors duration-500 ${
          isLightBackdrop ? 'text-[#2B221D]' : 'text-[#F5EEE0]'
        } ${preloaderDone ? 'opacity-100' : 'opacity-0'}`}
      >
        <button
          type="button"
          onClick={() => onNavigate('#section-hero')}
          className={`flex items-center gap-2.5 text-left transition-opacity duration-300 cursor-pointer ${
            isHero ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          aria-label="Back to top"
        >
          <span className="font-display text-sm font-bold tracking-[-0.03em] uppercase">
            {FEST_INFO.name}
          </span>
          <span className="font-mono-label text-[10px] opacity-60">
            {FEST_INFO.edition}
          </span>
        </button>

        <nav className="flex items-center gap-4 sm:gap-7" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.target)}
              className="group relative cursor-pointer font-mono-label text-[10px] sm:text-[11px] tracking-[0.12em] opacity-80 transition-opacity hover:opacity-100"
            >
              <span>{item.label}</span>
              <span
                className={`absolute -bottom-1 left-0 h-[1px] w-0 transition-all duration-300 group-hover:w-full ${
                  isLightBackdrop ? 'bg-[#932E0F]' : 'bg-[#D94E1F]'
                }`}
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setRegistrationOpen(true)}
            className="hidden cursor-pointer rounded-full bg-[#932E0F] px-3.5 py-1.5 font-mono-label text-[10px] text-[#F5EEE0] transition-colors hover:bg-[#D94E1F] sm:inline-flex"
          >
            PASSES
          </button>
        </nav>
      </header>

      {/* Scroll to continue cue */}
      <div
        className={`pointer-events-none fixed bottom-5 left-1/2 z-30 -translate-x-1/2 transition-all duration-500 ${
          showScrollHint && preloaderDone
            ? 'opacity-75 translate-y-0'
            : 'opacity-0 translate-y-3'
        }`}
      >
        <div
          className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono-label text-[10px] backdrop-blur-sm ${
            isLightBackdrop
              ? 'border-[#2B221D]/20 bg-[#E1D2BF]/70 text-[#2B221D]'
              : 'border-[#F5EEE0]/15 bg-[#1A1513]/65 text-[#C8BFB0]'
          }`}
        >
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#D94E1F]" />
          <span>SCROLL TO CONTINUE</span>
        </div>
      </div>
    </>
  );
}
