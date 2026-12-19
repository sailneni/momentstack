"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Crop } from "@/components/PhotoEditor";
import type { Design } from "@/components/DesignControls";
import type { Size } from "@/data/sizes";

export type PreviewPhoto = { id: string; file: File; crop: Crop; design: Design };

export type CalPreviewState = {
  activeSlot: number;
  startMonth: number;
  startYear: number;
  weekStart: 0 | 1;
  calendarTitle: string;
  photos: Array<{ file: File; crop: Crop } | null>;
  hasCoverPhoto: boolean;
  coverPhotoData: { file: File; crop: Crop } | null;
  accentColor?: string;
  photoBg?: string;
  isA4?: boolean;
  specialDates?: Record<number, number[]>;
};

type PreviewState = {
  photos: PreviewPhoto[];
  frameStyle: string;
  formatId: string;
  size: Size | null;
  step: number;
  calPreview: CalPreviewState | null;
  activePhotoIdx: number;
};

type PreviewCtx = PreviewState & {
  update: (patch: Partial<PreviewState>) => void;
};

const Ctx = createContext<PreviewCtx | null>(null);

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PreviewState>({
    photos: [],
    frameStyle: "",
    formatId: "",
    size: null,
    step: 0,
    calPreview: null,
    activePhotoIdx: 0,
  });

  function update(patch: Partial<PreviewState>) {
    setState((s) => ({ ...s, ...patch }));
  }

  return <Ctx.Provider value={{ ...state, update }}>{children}</Ctx.Provider>;
}

export function usePreview() {
  return useContext(Ctx);
}
