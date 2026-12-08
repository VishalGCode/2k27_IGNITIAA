import { create } from 'zustand';
import type { LiveTestimonial, LiveTier } from '../utils/api';

export type SectionId =
  | 'hero'
  | 'statement'
  | 'powered'
  | 'wearable'
  | 'elevate'
  | 'precision'
  | 'transition'
  | 'values'
  | 'testimonials'
  | 'tiles'
  | 'choose'
  | 'footer';

export interface ScrollState {
  preloaderDone: boolean;
  preloaderProgress: number;
  globalProgress: number;
  activeSection: SectionId;
  sectionProgress: Record<SectionId, number>;
  isPoweredHovered: boolean;
  selectedTier: 1 | 2 | 3;
  activeTestimonial: number;
  reducedMotion: boolean;
  pointer: { x: number; y: number };

  // Backend-hydrated state
  registrationOpen: boolean;
  registeredCount: number;
  ignitionCount: number;
  liveTiers: LiveTier[];
  liveTestimonials: LiveTestimonial[];

  setPreloaderDone: (done: boolean) => void;
  setPreloaderProgress: (progress: number) => void;
  setGlobalProgress: (progress: number) => void;
  setActiveSection: (section: SectionId) => void;
  setSectionProgress: (section: SectionId, progress: number) => void;
  setPoweredHovered: (hovered: boolean) => void;
  setSelectedTier: (tier: 1 | 2 | 3) => void;
  setActiveTestimonial: (idx: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setPointer: (x: number, y: number) => void;

  setRegistrationOpen: (open: boolean) => void;
  setRegisteredCount: (count: number) => void;
  setIgnitionCount: (count: number) => void;
  setLiveTiers: (tiers: LiveTier[]) => void;
  setLiveTestimonials: (items: LiveTestimonial[]) => void;
}

const initialSectionProgress: Record<SectionId, number> = {
  hero: 0,
  statement: 0,
  powered: 0,
  wearable: 0,
  elevate: 0,
  precision: 0,
  transition: 0,
  values: 0,
  testimonials: 0,
  tiles: 0,
  choose: 0,
  footer: 0,
};

export const useScrollStore = create<ScrollState>((set) => ({
  preloaderDone: false,
  preloaderProgress: 0,
  globalProgress: 0,
  activeSection: 'hero',
  sectionProgress: { ...initialSectionProgress },
  isPoweredHovered: false,
  selectedTier: 1,
  activeTestimonial: 0,
  reducedMotion: false,
  pointer: { x: 0, y: 0 },

  registrationOpen: false,
  registeredCount: 1842,
  ignitionCount: 1428,
  liveTiers: [],
  liveTestimonials: [],

  setPreloaderDone: (done) => set({ preloaderDone: done }),
  setPreloaderProgress: (progress) => set({ preloaderProgress: progress }),
  setGlobalProgress: (progress) => set({ globalProgress: progress }),
  setActiveSection: (section) => set({ activeSection: section }),
  setSectionProgress: (section, progress) =>
    set((state) => {
      state.sectionProgress[section] = progress;
      return state;
    }),
  setPoweredHovered: (hovered) => set({ isPoweredHovered: hovered }),
  setSelectedTier: (tier) => set({ selectedTier: tier }),
  setActiveTestimonial: (idx) => set({ activeTestimonial: idx }),
  setReducedMotion: (reduced) => set({ reducedMotion: reduced }),
  setPointer: (x, y) => set({ pointer: { x, y } }),

  setRegistrationOpen: (open) => set({ registrationOpen: open }),
  setRegisteredCount: (count) => set({ registeredCount: count }),
  setIgnitionCount: (count) => set({ ignitionCount: count }),
  setLiveTiers: (tiers) => set({ liveTiers: tiers }),
  setLiveTestimonials: (items) => set({ liveTestimonials: items }),
}));
