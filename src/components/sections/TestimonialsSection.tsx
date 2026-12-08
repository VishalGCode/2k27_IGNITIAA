import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TESTIMONIALS } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';
import { submitTestimonial } from '../../utils/api';

gsap.registerPlugin(ScrollTrigger);

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const activeTestimonial = useScrollStore((s) => s.activeTestimonial);
  const setActiveTestimonial = useScrollStore((s) => s.setActiveTestimonial);
  const liveTestimonials = useScrollStore((s) => s.liveTestimonials);
  const setLiveTestimonials = useScrollStore((s) => s.setLiveTestimonials);

  const [composerOpen, setComposerOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [quote, setQuote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 60%',
      end: 'bottom 40%',
      onUpdate: (self) => {
        const store = useScrollStore.getState();
        store.setSectionProgress('testimonials', self.progress);
        if (self.isActive) store.setActiveSection('testimonials');
      },
      onEnter: () => useScrollStore.getState().setActiveSection('testimonials'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('testimonials'),
    });

    return () => trigger.kill();
  }, []);

  const items = liveTestimonials.length > 0 ? liveTestimonials : TESTIMONIALS;
  const current = items[activeTestimonial] ?? items[0];

  const handleSaveVoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await submitTestimonial({
        name,
        role: role || 'ATTENDEE // PSIT KANPUR',
        quote,
        highlight: 'Ignitia',
        thumbTitle: 'STUDENT VOICE',
      });
      if (res.testimonials) {
        setLiveTestimonials(res.testimonials);
        setActiveTestimonial(res.testimonials.length - 1);
      }
      setName('');
      setRole('');
      setQuote('');
      setComposerOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit quote');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="section-testimonials"
      ref={sectionRef}
      className="relative z-20 flex min-h-screen items-center overflow-hidden px-[var(--gutter)] py-24"
    >
      <div className="warm-left-glow pointer-events-none absolute inset-0" />

      <div className="relative z-20 grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left: Giant Quote + Highlighted Orange Word + Rating + Attribution */}
        <div className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-3 font-mono-label text-[11px] text-[#E6A92E]">
            <div>
              <span>{current.rating}</span>
              <span className="ml-2 text-[#7F7467]">// CAMPUS VOICES</span>
            </div>
            <button
              type="button"
              onClick={() => setComposerOpen((v) => !v)}
              className="cursor-pointer rounded-full border border-[#F5EEE0]/15 px-3 py-1 text-[9px] text-[#C8BFB0] hover:border-[#D94E1F] hover:text-[#F5EEE0]"
            >
              {composerOpen ? 'CANCEL' : '+ ADD YOUR VOICE'}
            </button>
          </div>

          {composerOpen ? (
            <form
              onSubmit={handleSaveVoice}
              className="space-y-3 rounded-xl border border-[#F5EEE0]/15 bg-[#1A1513]/85 p-5 backdrop-blur-md"
            >
              <div className="font-mono-label text-[10px] text-[#D94E1F]">
                PUBLISH TO CAMPUS WALL
              </div>
              {error && <div className="text-xs text-[#D94E1F]">{error}</div>}
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full rounded-md border border-[#F5EEE0]/15 bg-[#120E0D] px-3 py-2 text-xs text-[#F5EEE0] focus:border-[#D94E1F] focus:outline-none"
              />
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Branch / Club (e.g. CSE '27)"
                className="w-full rounded-md border border-[#F5EEE0]/15 bg-[#120E0D] px-3 py-2 text-xs text-[#F5EEE0] focus:border-[#D94E1F] focus:outline-none"
              />
              <textarea
                required
                rows={3}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="What made Ignitia unforgettable?"
                className="w-full rounded-md border border-[#F5EEE0]/15 bg-[#120E0D] px-3 py-2 text-xs text-[#F5EEE0] focus:border-[#D94E1F] focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-full bg-[#932E0F] px-5 py-2 font-mono-label text-[10px] text-[#F5EEE0] hover:bg-[#D94E1F] disabled:opacity-50"
              >
                {saving ? 'SAVING...' : 'POST QUOTE →'}
              </button>
            </form>
          ) : (
            <>
              <blockquote className="font-display text-[clamp(1.85rem,3.3vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#F5EEE0]">
                &ldquo;{current.quoteBefore}
                <span className="text-[#D94E1F]">{current.highlight}</span>
                {current.quoteAfter}&rdquo;
              </blockquote>

              <div className="mt-8 border-t border-[#F5EEE0]/15 pt-4">
                <div className="font-mono-label text-[11px] font-medium text-[#F5EEE0]">
                  {current.name}
                </div>
                <div className="mt-0.5 font-mono-label text-[10px] text-[#7F7467]">
                  {current.role}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Center space for edge-standing slowly rotating 3D Ignitia emblem */}
        <div className="hidden h-72 lg:col-span-4 lg:block" />

        {/* Right: Thumbnail Strip */}
        <div className="flex flex-row gap-3 overflow-x-auto lg:col-span-3 lg:flex-col">
          {items.map((item, idx) => {
            const isActive = idx === activeTestimonial;
            return (
              <button
                key={`${item.id}-${item.name}`}
                type="button"
                onClick={() => setActiveTestimonial(idx)}
                className={`group relative flex h-24 w-full min-w-[180px] cursor-pointer items-end overflow-hidden rounded-lg border p-3.5 text-left transition-all duration-300 sm:h-28 ${
                  isActive
                    ? 'border-[#D94E1F] bg-gradient-to-br from-[#3A2922] to-[#1A1513] shadow-[0_0_24px_rgba(217,78,31,0.25)]'
                    : 'border-[#F5EEE0]/12 bg-[#1F1916]/80 opacity-65 hover:opacity-100'
                }`}
              >
                <div className="pointer-events-none absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#F5EEE0]/15 bg-[#120E0D]">
                  <img src="/logo.svg" alt="" className="h-5 w-5 opacity-85" />
                </div>
                <div>
                  <div className="font-mono-label text-[9px] text-[#D94E1F]">
                    0{idx + 1} // CLIP
                  </div>
                  <div className="font-display text-sm font-semibold text-[#F5EEE0]">
                    {item.thumbTitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
