export type Format = {
  id: string;
  label: string;
  description: string;
  icon: string;
};

export const formats: Record<string, Format[]> = {
  "polaroid-cuts": [
    {
      id: "individual",
      label: "Individual prints",
      description: "Loose photo cuts — perfect for framing, gifting or scattering.",
      icon: "◻",
    },
    {
      id: "ring-bound",
      label: "Ring-bound collection",
      description: "Prints connected by a small metal binder ring with a punched hole.",
      icon: "⊙",
    },
  ],
  "mini-calendar": [
    {
      id: "easel",
      label: "Easel desk calendar",
      description: "12 individual monthly prints — one per month, each with your photo and calendar grid. Display on your own desk easel, swapping each month.",
      icon: "▲",
    },
    {
      id: "ring-bound",
      label: "Ring-bound flip calendar",
      description: "12 monthly prints connected at the top by two metal binder rings — flip each month on your wall or desk.",
      icon: "⊙",
    },
    {
      id: "a4",
      label: "A4 single-page poster",
      description: "All 12 months printed on one A4 sheet (8.27 × 11.69 in) — ready to frame or hang on a wall.",
      icon: "▭",
    },
  ],
};
