export type Size = {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
  note: string;
};

export const sizes: Record<string, Size[]> = {
  "polaroid-cuts": [
    {
      id: "mini",
      label: "Mini",
      widthMm: 54,
      heightMm: 86,
      note: "Approx. 2 × 3.4 in · final size TBC",
    },
  ],
  "mini-calendar": [
    {
      id: "standard",
      label: "Standard",
      widthMm: 101.6,
      heightMm: 152.4,
      note: "Approx. 4 × 6 in · final size TBC",
    },
    {
      id: "mini",
      label: "Mini",
      widthMm: 54,
      heightMm: 86,
      note: "Approx. 2 × 3.4 in · final size TBC",
    },
  ],
};
