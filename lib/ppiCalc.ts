/**
 * Calculates the effective print PPI for a photo given its crop settings
 * and the physical print area dimensions.
 *
 * We compute how many original pixels are "used" after zoom and rotation,
 * then divide by the physical dimension in inches.
 */

import type { Crop } from "@/components/PhotoEditor";
import type { Size } from "@/data/sizes";

// ── Calendar-specific photo area fractions ────────────────────────
// Values represent the fraction of the physical print dimension occupied
// by the photo area in each calendar template.
// Landscape templates render with width/height swapped.

const CAL_LANDSCAPE_TEMPLATES = new Set([
  "classic", "minimalist", "simple-year", "editorial", "modern", "cal-minimal",
  "mini-stamp", "mini-neon",
  "std-journal", "std-cover",
]);

type CalArea = { wf: number; hf: number };

const calPhotoAreas: Record<string, CalArea> = {
  // ── Legacy templates (kept for backward compatibility) ─────────────────────
  "classic":     { wf: 0.47, hf: 0.90 },
  "minimalist":  { wf: 0.47, hf: 0.90 },
  "simple-year": { wf: 0.47, hf: 0.90 },
  "editorial":   { wf: 0.62, hf: 1.00 },
  "modern":      { wf: 0.62, hf: 1.00 },
  "cal-minimal": { wf: 0.44, hf: 1.00 },
  "botanical":   { wf: 0.88, hf: 0.50 },
  "pastel":      { wf: 0.90, hf: 0.52 },
  "vintage":     { wf: 0.90, hf: 0.52 },
  // ── Mini-exclusive templates (54 × 86 mm portrait, or landscape for stamp/neon)
  "mini-memory": { wf: 1.00, hf: 0.50 }, // portrait, full-width photo top 50%
  "mini-film":   { wf: 0.80, hf: 0.54 }, // portrait, inset 80% wide, photo ~54% tall
  "mini-stamp":  { wf: 0.50, hf: 0.94 }, // landscape, photo left 50%, full height
  "mini-arch":   { wf: 1.00, hf: 0.53 }, // portrait, full-width arch photo top 53%
  "mini-polar":  { wf: 0.84, hf: 0.44 }, // portrait, inset polaroid photo 84% × 44%
  "mini-neon":   { wf: 0.52, hf: 1.00 }, // landscape, photo right 52%, full height
  // ── Standard-exclusive templates (101.6 × 152.4 mm portrait, or landscape)
  "std-story":   { wf: 1.00, hf: 0.53 }, // portrait, full-width photo top 53%
  "std-luxe":    { wf: 0.88, hf: 0.52 }, // portrait, inset 88% wide, photo ~52% tall
  "std-journal": { wf: 0.52, hf: 0.94 }, // landscape, photo left 52%, full height
  "std-cover":   { wf: 1.00, hf: 1.00 }, // landscape, full-bleed photo
  "std-stack":   { wf: 0.86, hf: 0.57 }, // portrait, photo 86% wide, ~57% tall
  "std-type":    { wf: 1.00, hf: 0.43 }, // portrait, full-width photo top 43%
  // ── A4 annual templates (210 × 297 mm portrait)
  // Photos are thumbnails relative to the full page; fractions reflect the actual
  // photo area in mm divided by the A4 page dimensions.
  "a4-minimalist":      { wf: 1.00, hf: 0.27 }, // full-width banner, h=38cqw≈80mm
  "a4-minimalist-dark": { wf: 1.00, hf: 0.27 },
  "a4-modern":          { wf: 1.00, hf: 0.28 }, // full-width banner, h=40cqw≈84mm
  "a4-collage":         { wf: 0.45, hf: 0.34 }, // large hero photo ~95×101mm
  "a4-polaroid-grid":   { wf: 0.23, hf: 0.11 }, // per-slot polaroid ~48×34mm
  "a4-floral":          { wf: 0.40, hf: 0.28 }, // round photo, 40cqw≈84mm diameter
  "a4-floral-rose":     { wf: 0.40, hf: 0.28 },
  "a4-elegant":         { wf: 0.84, hf: 0.25 }, // framed photo ~176×74mm
  "a4-elegant-silver":  { wf: 0.84, hf: 0.25 },
  "a4-family":          { wf: 0.88, hf: 0.23 }, // wide photo ~185×67mm
  "a4-family-dark":     { wf: 0.88, hf: 0.23 },
  "a4-creative":        { wf: 1.00, hf: 0.25 }, // full-width strip, h=36cqw≈76mm
  "a4-creative-light":  { wf: 1.00, hf: 0.25 },
};

/** Physical photo-area dimensions in inches, excluding template borders. */
const printableAreaInches: Record<string, { widthFraction: number; heightFraction: number }> = {
  // [top%, side%, bottom%] from paddings in printPdf.ts
  // widthFraction = (1 - 2*side%) and heightFraction = (1 - top% - bottom% - captionHeight%)
  // captionHeight is ~16% of width; we use a conservative printable area
  polaroid:       { widthFraction: 0.88, heightFraction: 0.68 },
  film:           { widthFraction: 1.00, heightFraction: 0.78 },
  minimal:        { widthFraction: 0.94, heightFraction: 0.82 },
  retro:          { widthFraction: 0.90, heightFraction: 0.75 },
  scrapbook:      { widthFraction: 0.84, heightFraction: 0.68 },
  pastel:         { widthFraction: 0.90, heightFraction: 0.75 },
  cute:           { widthFraction: 0.86, heightFraction: 0.70 },
  travel:         { widthFraction: 0.92, heightFraction: 0.78 },
  "bow-heart":    { widthFraction: 0.88, heightFraction: 0.68 },
  "heart-simple": { widthFraction: 0.88, heightFraction: 0.68 },
  "color-frame":  { widthFraction: 0.84, heightFraction: 0.66 },
};

const MM_PER_INCH = 25.4;

export type PpiResult = {
  ppi: number;
  widthPpi: number;
  heightPpi: number;
  originalW: number;
  originalH: number;
};

/**
 * Returns the effective PPI (minimum of width and height PPI).
 *
 * @param naturalW  Original image naturalWidth (pixels)
 * @param naturalH  Original image naturalHeight (pixels)
 * @param crop      Current crop settings (zoom, rotation)
 * @param size      Physical print size (mm)
 * @param templateId Template identifier (for border fractions)
 */
export function calcPpi(
  naturalW: number,
  naturalH: number,
  crop: Crop,
  size: Size,
  templateId: string
): PpiResult {
  const fractions = printableAreaInches[templateId] ?? printableAreaInches.polaroid;

  // Physical printable area in inches
  const printWin = (size.widthMm * fractions.widthFraction)  / MM_PER_INCH;
  const printHin = (size.heightMm * fractions.heightFraction) / MM_PER_INCH;

  // After zoom, we see (naturalW / zoom) × (naturalH / zoom) pixels
  // If rotated 90°/270°, width and height swap
  const needsSwap = crop.rotation === 90 || crop.rotation === 270;
  const usedW = needsSwap ? naturalH / crop.zoom : naturalW / crop.zoom;
  const usedH = needsSwap ? naturalW / crop.zoom : naturalH / crop.zoom;

  // The image is scaled to cover the print area; we calculate the
  // scale factor and derive how many source pixels map to each inch.
  const scaleToFitW = usedW / printWin;
  const scaleToFitH = usedH / printHin;
  const scale = Math.min(scaleToFitW, scaleToFitH); // "cover" = max, but we want available pixels

  // Effective PPI = source pixels per print inch (available after zoom/rotation)
  const widthPpi  = scaleToFitW;
  const heightPpi = scaleToFitH;
  const ppi = Math.min(widthPpi, heightPpi);

  return { ppi: Math.round(ppi), widthPpi: Math.round(widthPpi), heightPpi: Math.round(heightPpi), originalW: naturalW, originalH: naturalH };
}

/**
 * Effective PPI for a calendar photo, accounting for landscape orientation
 * and template-specific photo area fractions.
 */
export function calcCalendarPpi(
  naturalW: number,
  naturalH: number,
  crop: Crop,
  size: Size,
  templateId: string
): PpiResult {
  const isLandscape = CAL_LANDSCAPE_TEMPLATES.has(templateId);
  // Landscape renders with width and height swapped
  const physW = isLandscape ? size.heightMm : size.widthMm;
  const physH = isLandscape ? size.widthMm  : size.heightMm;

  const area = calPhotoAreas[templateId] ?? { wf: 0.88, hf: 0.52 };
  const printWin = (physW * area.wf) / MM_PER_INCH;
  const printHin = (physH * area.hf) / MM_PER_INCH;

  const needsSwap = crop.rotation === 90 || crop.rotation === 270;
  const usedW = needsSwap ? naturalH / crop.zoom : naturalW / crop.zoom;
  const usedH = needsSwap ? naturalW / crop.zoom : naturalH / crop.zoom;

  const widthPpi  = usedW / printWin;
  const heightPpi = usedH / printHin;
  const ppi = Math.min(widthPpi, heightPpi);

  return {
    ppi: Math.round(ppi),
    widthPpi: Math.round(widthPpi),
    heightPpi: Math.round(heightPpi),
    originalW: naturalW,
    originalH: naturalH,
  };
}

/** Loads an image and returns its natural dimensions. */
export async function getNaturalDimensions(file: File): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload  = () => { URL.revokeObjectURL(url); resolve({ w: img.naturalWidth, h: img.naturalHeight }); };
    img.onerror = () => { URL.revokeObjectURL(url); resolve({ w: 9999, h: 9999 }); };
    img.src = url;
  });
}
