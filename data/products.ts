export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  accentFrom: string;
  accentTo: string;
  /* Pricing — admin-controlled, all in CAD */
  pricePerUnit: number;   // cost per print (polaroid) or per month page (calendar)
  minUnits: number;       // minimum order quantity
  currency: string;       // ISO 4217
};

export const products: Product[] = [
  {
    slug: "polaroid-cuts",
    name: "Polaroid Photo Cuts",
    tagline: "Mini prints, big memories.",
    description:
      "Upload your favourite photos and print them as beautiful Polaroid-style cuts. Choose from individual loose prints or a ring-bound collection held together by a small metal binder ring.",
    accentFrom: "from-rose-50",
    accentTo: "to-amber-50",
    pricePerUnit: 0.75,
    minUnits: 1,
    currency: "CAD",
  },
  {
    slug: "mini-calendar",
    name: "Photo Calendar",
    tagline: "Twelve months of your memories.",
    description:
      "Create a personalized photo calendar. Mini and Standard sizes give you 12 individual monthly cards — displayed on an easel or flipped on a ring binder. A4 (210 × 297 mm) fits all 12 months on a single page, perfect for a wall or desk.",
    accentFrom: "from-sky-50",
    accentTo: "to-teal-50",
    pricePerUnit: 1.50,
    minUnits: 12,
    currency: "CAD",
  },
];
