'use client';
import { createContext, useContext } from 'react';
import type Lenis from 'lenis';
import type { FX } from '@/lib/fx';

export type ExperienceApi = {
  navigate: (href: string) => void;
  getLenis: () => Lenis | null;
  getFx: () => FX | null;
};

export const ExperienceContext = createContext<ExperienceApi>({
  navigate: href => { window.location.href = href; },
  getLenis: () => null,
  getFx: () => null,
});

export const useExperience = () => useContext(ExperienceContext);
