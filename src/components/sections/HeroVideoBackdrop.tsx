import { useScrollStore } from '../../store/useScrollStore';

export function HeroVideoBackdrop() {
  const activeSection = useScrollStore((s) => s.activeSection);
  const heroProgress = useScrollStore((s) => s.sectionProgress.hero);
  const preloaderDone = useScrollStore((s) => s.preloaderDone);

  const visible = activeSection === 'hero' || heroProgress < 0.98;
  const opacity =
    activeSection === 'hero'
      ? Math.max(0, 1 - Math.max(0, heroProgress - 0.15) * 1.25)
      : 0;

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#1A1513] transition-opacity duration-500"
      style={{ opacity: preloaderDone ? opacity : 0 }}
      aria-hidden="true"
    >
      <video
        src="/media/hero-bg.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="h-full w-full object-cover brightness-[0.68] contrast-[1.06]"
      />
      {/* Warm editorial vignette so bold IGNITIA typography & 3D emblem pop cleanly */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(26,21,19,0.58) 0%, rgba(26,21,19,0.18) 45%, rgba(26,21,19,0.72) 100%)',
        }}
      />
    </div>
  );
}
