import { jsPDF } from "jspdf";
import { months, LANDSCAPE_TEMPLATES } from "@/components/CalendarPage";
import type { Crop } from "@/components/PhotoEditor";
import type { Size } from "@/data/sizes";
import { sharpenCanvas } from "@/lib/canvasSharpen";

type MonthPhoto = { file: File; crop: Crop };

export type CalPdfSettings = {
  photos: Array<MonthPhoto | null>;
  templateId: string;
  size: Size;
  /** Actual month/year for each of the 12 slots (slot 0 = first page). */
  monthsMap: Array<{ month: number; year: number }>;
  formatId?: string;
  specialDates?: Record<number, number[]>;
  weekStart?: 0 | 1;
  calendarTitle?: string;
  /** Optional 13th cover page rendered before the 12 monthly pages. */
  coverPhoto?: MonthPhoto | null;
  /** Year shown on the cover page. */
  coverYear?: number;
  /** Override template's primary accent/frame colour. */
  accentColor?: string;
  /** Override photo area background colour. */
  photoBg?: string;
};

const DPI   = 1200;
const BLEED = 3; // mm
const toPx  = (mm: number) => Math.round((mm / 25.4) * DPI);

// ── Shared helpers ────────────────────────────────────────────────────────────

async function drawPhoto(
  ctx: CanvasRenderingContext2D,
  photo: MonthPhoto | null,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: number[] = [0, 0, 0, 0]
) {
  if (!photo) return;
  const image   = await createImageBitmap(photo.file, { colorSpaceConversion: "none" });
  const { crop } = photo;
  const scale   = Math.max(w / image.width, h / image.height);
  const dw      = image.width  * scale;
  const dh      = image.height * scale;
  const originX = (w * crop.x) / 100;
  const originY = (h * crop.y) / 100;
  const left    = originX + crop.zoom * (((w - dw) * crop.x) / 100 - originX);
  const top     = originY + crop.zoom * (((h - dh) * crop.y) / 100 - originY);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radii);
  ctx.clip();
  ctx.drawImage(image, x + left, y + top, dw * crop.zoom, dh * crop.zoom);
  ctx.restore();
  image.close();
}

function drawCalGrid(
  ctx: CanvasRenderingContext2D,
  month: number,
  year: number,
  specialDates: number[],
  gx: number,
  gy: number,
  cw: number,
  ch: number,
  accentColor: string,
  textColor: string,
  fontSize: number,
  weekStart: 0 | 1 = 0
) {
  const rawFirstDay = new Date(year, month, 1).getDay();
  const firstDay    = weekStart === 1 ? (rawFirstDay + 6) % 7 : rawFirstDay;
  const dayCount    = new Date(year, month + 1, 0).getDate();
  const dayLabels   = weekStart === 1
    ? ["M", "T", "W", "T", "F", "S", "S"]
    : ["S", "M", "T", "W", "T", "F", "S"];

  ctx.textAlign    = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = accentColor;
  ctx.font = `bold ${fontSize}px Arial, sans-serif`;
  dayLabels.forEach((d, i) => {
    ctx.fillText(d, gx + (i + 0.5) * cw, gy + 0.5 * ch);
  });

  ctx.font = `${fontSize}px Arial, sans-serif`;
  for (let day = 1; day <= dayCount; day++) {
    const idx = firstDay + day - 1;
    const col = idx % 7;
    const row = Math.floor(idx / 7) + 1;
    const cx  = gx + (col + 0.5) * cw;
    const cy  = gy + (row + 0.5) * ch;

    if (specialDates.includes(day)) {
      ctx.fillStyle = "#f43f5e";
      ctx.font = `${fontSize * 1.3}px Arial, sans-serif`;
      ctx.fillText("♥", cx, cy);
      ctx.font = `${fontSize}px Arial, sans-serif`;
    } else {
      ctx.fillStyle = textColor;
      ctx.fillText(String(day), cx, cy);
    }
  }
}

function ringHoles(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  cy: number,
  r: number,
  fillColor: string,
  strokeColor: string,
  lineWidth: number
) {
  ctx.fillStyle   = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth   = lineWidth;
  for (const hx of [canvasWidth * 0.25, canvasWidth * 0.75]) {
    ctx.beginPath();
    ctx.arc(hx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

// ── Cover page ────────────────────────────────────────────────────────────────

type CoverVariant = "standard" | "dark" | "full-bleed";
type CoverTheme = { variant: CoverVariant; bg: string; accent: string; textPrimary: string; textSecondary: string; fontFamily: string };

function getCoverPdfTheme(templateId: string): CoverTheme {
  const serif = "Georgia, 'Times New Roman', serif";
  const sans  = "Arial, Helvetica, sans-serif";
  const mono  = "'Courier New', Courier, monospace";
  switch (templateId) {
    case "classic": case "minimalist": case "simple-year":
      return { variant: "standard",   bg: "#fdf8f3", accent: "#7C5C3A", textPrimary: "#4A3220", textSecondary: "#7C5C3A", fontFamily: serif };
    case "editorial": case "modern":
      return { variant: "dark",       bg: "#1C1917", accent: "#D4A853", textPrimary: "#FFFFFF", textSecondary: "#D4A853", fontFamily: serif };
    case "cal-minimal":
      return { variant: "standard",   bg: "#FFFFFF", accent: "#78716C", textPrimary: "#44403C", textSecondary: "#A8A29E", fontFamily: sans  };
    case "botanical":
      return { variant: "standard",   bg: "#F0F7F0", accent: "#1A6B2E", textPrimary: "#1A6B2E", textSecondary: "#4B9C5F", fontFamily: serif };
    case "mini-memory":
      return { variant: "standard",   bg: "#FDFAF5", accent: "#C1440E", textPrimary: "#C1440E", textSecondary: "#A8A29E", fontFamily: serif };
    case "mini-memory-dark":
      return { variant: "dark",       bg: "#1A1A1A", accent: "#C1440E", textPrimary: "#FFFFFF", textSecondary: "#C1440E", fontFamily: serif };
    case "mini-memory-ocean":
      return { variant: "standard",   bg: "#EFF6FF", accent: "#1D4ED8", textPrimary: "#1D4ED8", textSecondary: "#60A5FA", fontFamily: serif };
    case "mini-memory-number":
      return { variant: "standard",   bg: "#FDFAF5", accent: "#111111", textPrimary: "#111111", textSecondary: "#78716C", fontFamily: serif };
    case "mini-film":
      return { variant: "dark",       bg: "#111111", accent: "#D4A017", textPrimary: "#FFFFFF", textSecondary: "#D4A017", fontFamily: mono  };
    case "mini-film-silver":
      return { variant: "dark",       bg: "#1A1A2E", accent: "#C0C0C0", textPrimary: "#FFFFFF", textSecondary: "#C0C0C0", fontFamily: mono  };
    case "mini-film-forest":
      return { variant: "dark",       bg: "#0F1E16", accent: "#4ADE80", textPrimary: "#FFFFFF", textSecondary: "#4ADE80", fontFamily: mono  };
    case "mini-stamp":
      return { variant: "standard",   bg: "#FFF8EE", accent: "#1E3A5F", textPrimary: "#1E3A5F", textSecondary: "#2D5986", fontFamily: sans  };
    case "mini-stamp-burgundy":
      return { variant: "standard",   bg: "#FFF5F5", accent: "#6B1A2A", textPrimary: "#6B1A2A", textSecondary: "#9B3A4E", fontFamily: sans  };
    case "mini-stamp-forest":
      return { variant: "standard",   bg: "#F0F7F0", accent: "#1A4A2E", textPrimary: "#1A4A2E", textSecondary: "#2D7A4A", fontFamily: sans  };
    case "mini-arch":
      return { variant: "standard",   bg: "#FFFFFF", accent: "#6B21A8", textPrimary: "#6B21A8", textSecondary: "#9333EA", fontFamily: serif };
    case "mini-arch-rose":
      return { variant: "standard",   bg: "#FFF5F7", accent: "#BE185D", textPrimary: "#BE185D", textSecondary: "#F472B6", fontFamily: serif };
    case "mini-arch-navy":
      return { variant: "standard",   bg: "#F0F4FF", accent: "#1E3A8A", textPrimary: "#1E3A8A", textSecondary: "#3B82F6", fontFamily: serif };
    case "mini-polar":
      return { variant: "standard",   bg: "#FAFAF8", accent: "#78716C", textPrimary: "#292524", textSecondary: "#78716C", fontFamily: serif };
    case "mini-polar-sage":
      return { variant: "standard",   bg: "#EDF3ED", accent: "#78716C", textPrimary: "#292524", textSecondary: "#78716C", fontFamily: serif };
    case "mini-polar-rose":
      return { variant: "standard",   bg: "#FEF0F3", accent: "#78716C", textPrimary: "#292524", textSecondary: "#78716C", fontFamily: serif };
    case "mini-floral":
    case "mini-floral-rose":
    case "mini-floral-polar":
      return { variant: "standard",   bg: "#F5FBF0", accent: templateId === "mini-floral-rose" ? "#BE185D" : "#2D5A1B", textPrimary: templateId === "mini-floral-rose" ? "#BE185D" : "#2D5A1B", textSecondary: templateId === "mini-floral-rose" ? "#F472B6" : "#5A9A3B", fontFamily: serif };
    case "mini-neon":
      return { variant: "dark",       bg: "#0D1B2A", accent: "#2DD4BF", textPrimary: "#FFFFFF", textSecondary: "#2DD4BF", fontFamily: sans  };
    case "mini-neon-coral":
      return { variant: "dark",       bg: "#1A0A0A", accent: "#FF6B6B", textPrimary: "#FFFFFF", textSecondary: "#FF6B6B", fontFamily: sans  };
    case "mini-neon-purple":
      return { variant: "dark",       bg: "#120A1E", accent: "#A855F7", textPrimary: "#FFFFFF", textSecondary: "#A855F7", fontFamily: sans  };
    case "mini-music-mosaic":
      return { variant: "dark",       bg: "#0A0A0A", accent: "#F43F5E", textPrimary: "#FFFFFF", textSecondary: "#F43F5E", fontFamily: sans  };
    case "std-story":
      return { variant: "standard",   bg: "#FFFFFF", accent: "#9B2335", textPrimary: "#9B2335", textSecondary: "#A8A29E", fontFamily: serif };
    case "std-story-sage":
      return { variant: "standard",   bg: "#F0F7F0", accent: "#2D5A3A", textPrimary: "#2D5A3A", textSecondary: "#6BA07E", fontFamily: serif };
    case "std-story-navy":
      return { variant: "standard",   bg: "#F0F4FF", accent: "#1E3A8A", textPrimary: "#1E3A8A", textSecondary: "#60A5FA", fontFamily: serif };
    case "std-luxe":
      return { variant: "standard",   bg: "#FEFDF9", accent: "#8B6914", textPrimary: "#8B6914", textSecondary: "#A8A29E", fontFamily: serif };
    case "std-luxe-silver":
      return { variant: "dark",       bg: "#1A1A2E", accent: "#C0C0C0", textPrimary: "#FFFFFF", textSecondary: "#C0C0C0", fontFamily: serif };
    case "std-luxe-copper":
      return { variant: "standard",   bg: "#FDF6F0", accent: "#B87333", textPrimary: "#7C4A1E", textSecondary: "#D4885A", fontFamily: serif };
    case "std-journal":
      return { variant: "standard",   bg: "#FEF6E8", accent: "#1A237E", textPrimary: "#1A237E", textSecondary: "#3949AB", fontFamily: sans  };
    case "std-journal-linen":
      return { variant: "standard",   bg: "#F5EFE0", accent: "#5C4A32", textPrimary: "#3A2E1E", textSecondary: "#8B7355", fontFamily: sans  };
    case "std-journal-sage":
      return { variant: "standard",   bg: "#EEF4EE", accent: "#2D5A3A", textPrimary: "#1A3A24", textSecondary: "#5A8A6A", fontFamily: sans  };
    case "std-cover":
      return { variant: "full-bleed", bg: "#000000", accent: "#F0C040", textPrimary: "#FFFFFF", textSecondary: "#F0C040", fontFamily: serif };
    case "std-cover-navy":
      return { variant: "full-bleed", bg: "#000000", accent: "#60A5FA", textPrimary: "#FFFFFF", textSecondary: "#60A5FA", fontFamily: serif };
    case "std-cover-forest":
      return { variant: "full-bleed", bg: "#000000", accent: "#4ADE80", textPrimary: "#FFFFFF", textSecondary: "#4ADE80", fontFamily: serif };
    case "std-stack":
      return { variant: "standard",   bg: "#F2F0EB", accent: "#3B4C5C", textPrimary: "#3B4C5C", textSecondary: "#94A3B8", fontFamily: serif };
    case "std-stack-sage":
      return { variant: "standard",   bg: "#F0F4EF", accent: "#2D4A3E", textPrimary: "#2D4A3E", textSecondary: "#7EAA92", fontFamily: serif };
    case "std-stack-blush":
      return { variant: "standard",   bg: "#F8F0F3", accent: "#7D3D5A", textPrimary: "#7D3D5A", textSecondary: "#C49AAE", fontFamily: serif };
    case "std-type":
      return { variant: "standard",   bg: "#F9F9F7", accent: "#111111", textPrimary: "#111111", textSecondary: "#6B7280", fontFamily: sans  };
    case "std-type-forest":
      return { variant: "standard",   bg: "#F0F7F2", accent: "#1A3A28", textPrimary: "#1A3A28", textSecondary: "#5A8C6E", fontFamily: sans  };
    case "std-type-rose":
      return { variant: "standard",   bg: "#FBF5F7", accent: "#6B2D3E", textPrimary: "#6B2D3E", textSecondary: "#B07080", fontFamily: sans  };
    case "vintage":
      return { variant: "standard",   bg: "#FFFBEB", accent: "#92400E", textPrimary: "#92400E", textSecondary: "#D97706", fontFamily: serif };
    default: // pastel
      return { variant: "standard",   bg: "#FFF0F7", accent: "#DB2777", textPrimary: "#DB2777", textSecondary: "#F472B6", fontFamily: serif };
  }
}

async function drawCover(
  photo: MonthPhoto | null,
  calendarTitle: string,
  year: number,
  size: Size,
  formatId = "easel",
  templateId = "pastel"
): Promise<string> {
  const isRingBound = formatId === "ring-bound";
  const isLandscape = LANDSCAPE_TEMPLATES.has(templateId);
  const { variant, bg, accent, textPrimary, textSecondary, fontFamily } = getCoverPdfTheme(templateId);

  // Landscape cover swaps dimensions to match monthly pages
  const width  = isLandscape ? toPx(size.heightMm) : toPx(size.widthMm);
  const height = isLandscape ? toPx(size.widthMm)  : toPx(size.heightMm);
  const bleed  = toPx(BLEED);
  const u      = width / 100;

  const canvas = document.createElement("canvas");
  canvas.width  = width  + bleed * 2;
  canvas.height = height + bleed * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const c = ctx; // non-null alias for use inside closures
  // Fill the full canvas (including bleed area) with white before translating.
  // Without this the bleed strip is transparent → black in JPEG output.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(bleed, bleed);

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Ring holes
  if (isRingBound) {
    const holeBg = variant === "dark" ? "#2a2a2a" : bg;
    ringHoles(ctx, width, 4.5 * u, 2.5 * u, holeBg, accent, 0.8 * u);
  }
  const topOff = isRingBound ? 9 * u : 0;

  // Helper to truncate text to fit width
  function fitText(text: string, maxW: number): string {
    let t = text;
    while (c.measureText(t).width > maxW && t.length > 4) t = t.slice(0, -1);
    return t !== text ? t + "…" : t;
  }

  if (isLandscape && variant === "full-bleed") {
    // Landscape full-bleed: photo fills card, gradient + text in bottom-left
    if (photo) {
      await drawPhoto(ctx, photo, 0, topOff, width, height - topOff);
    } else {
      ctx.fillStyle = "#555555";
      ctx.fillRect(0, topOff, width, height - topOff);
    }
    const gradH = Math.round(0.5 * height);
    const grad  = ctx.createLinearGradient(0, height - gradH, 0, height);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.6, "rgba(0,0,0,0.85)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, height - gradH, width, gradH);
    const baseY = height - 8 * u;
    // Accent rule
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(4 * u, baseY, 20 * u, 0.8 * u, 0.4 * u);
    ctx.fill();
    // Title
    const title = calendarTitle || "My Calendar";
    ctx.fillStyle    = textPrimary;
    ctx.font         = `bold ${6.5 * u}px ${fontFamily}`;
    ctx.textAlign    = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(fitText(title, width * 0.55), 4 * u, baseY - 1.5 * u);
    // Year
    ctx.fillStyle    = textSecondary;
    ctx.font         = `${3.5 * u}px ${fontFamily}`;
    ctx.textBaseline = "bottom";
    ctx.fillText(String(year), 4 * u, baseY - 9 * u);

  } else if (isLandscape) {
    // Landscape standard/dark: photo left 60%, text panel right 40%
    const photoW = Math.round(0.60 * width);
    const panelX = photoW + Math.round(1.5 * u);
    if (photo) {
      await drawPhoto(ctx, photo, 0, topOff, photoW, height - topOff);
    } else {
      ctx.fillStyle = variant === "dark" ? "#2a2a2a" : "#f1f0ee";
      ctx.fillRect(0, topOff, photoW, height - topOff);
    }
    // Accent line separator
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(photoW, topOff, Math.round(1.5 * u), height - topOff);
    ctx.globalAlpha = 1;
    // Text panel
    ctx.fillStyle = bg;
    ctx.fillRect(panelX, 0, width - panelX, height);
    // Year
    const panelCx = panelX + (width - panelX) / 2;
    ctx.fillStyle    = textSecondary;
    ctx.font         = `${3.5 * u}px ${fontFamily}`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(year), panelCx, height * 0.38);
    // Title
    const title = calendarTitle || "My Calendar";
    ctx.fillStyle    = textPrimary;
    ctx.font         = `italic ${6 * u}px ${fontFamily}`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(fitText(title, (width - panelX) * 0.86), panelCx, height * 0.52);
    // Accent rule
    const ruleW = Math.round((width - panelX) * 0.55);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(panelCx - ruleW / 2, height * 0.65, ruleW, Math.round(u), Math.round(0.5 * u));
    ctx.fill();

  } else if (variant === "full-bleed") {
    // Portrait full-bleed: photo fills card, gradient + text at bottom
    if (photo) {
      await drawPhoto(ctx, photo, 0, topOff, width, height - topOff);
    } else {
      ctx.fillStyle = "#555555";
      ctx.fillRect(0, topOff, width, height - topOff);
    }
    // Gradient overlay
    const gradH  = Math.round(0.45 * height);
    const grad   = ctx.createLinearGradient(0, height - gradH, 0, height);
    grad.addColorStop(0,   "rgba(0,0,0,0)");
    grad.addColorStop(0.6, "rgba(0,0,0,0.85)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, height - gradH, width, gradH);

    const baseY = height - 20 * u;
    // Accent rule
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(width / 2 - 15 * u, baseY, 30 * u, 1 * u, 0.5 * u);
    ctx.fill();
    // Title
    const title = calendarTitle || "My Calendar";
    ctx.fillStyle    = textPrimary;
    ctx.font         = `bold ${9 * u}px ${fontFamily}`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(fitText(title, width * 0.88), width / 2, baseY - 1 * u);
    // Year
    ctx.fillStyle    = textSecondary;
    ctx.font         = `${5 * u}px ${fontFamily}`;
    ctx.textBaseline = "bottom";
    ctx.fillText(String(year), width / 2, baseY - 10 * u);

  } else {
    // Portrait standard/dark: stripe → photo → text strip
    ctx.fillStyle = accent;
    ctx.globalAlpha = variant === "dark" ? 0.8 : 1;
    ctx.fillRect(0, topOff, width, 3 * u);
    ctx.globalAlpha = 1;

    const photoTop = topOff + 3 * u;
    const photoH   = Math.round(0.62 * height);
    if (photo) {
      await drawPhoto(ctx, photo, 0, photoTop, width, photoH);
    } else {
      ctx.fillStyle = variant === "dark" ? "#2a2a2a" : "#f5f5f4";
      ctx.fillRect(0, photoTop, width, photoH);
    }

    const stripTop = photoTop + photoH;
    ctx.fillStyle = bg;
    ctx.fillRect(0, stripTop, width, height - stripTop);

    // Year
    ctx.fillStyle    = textSecondary;
    ctx.font         = `${5 * u}px ${fontFamily}`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "top";
    ctx.fillText(String(year), width / 2, stripTop + 4 * u);

    // Title
    const title = calendarTitle || "My Calendar";
    ctx.fillStyle    = textPrimary;
    ctx.font         = `italic ${8 * u}px ${fontFamily}`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "top";
    ctx.fillText(fitText(title, width * 0.88), width / 2, stripTop + 10 * u);

    // Accent rule
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(width / 2 - 15 * u, stripTop + 20 * u, 30 * u, 1 * u, 0.5 * u);
    ctx.fill();
  }

  sharpenCanvas(ctx);
  return canvas.toDataURL("image/jpeg", 0.98);
}

// ── Main draw function ────────────────────────────────────────────────────────

async function drawMonth(
  photo: MonthPhoto | null,
  month: number,
  year: number,
  templateId: string,
  size: Size,
  formatId = "easel",
  specialDates: number[] = [],
  weekStart: 0 | 1 = 0,
  calendarTitle = "",
  accentColor?: string,
  photoBg?: string
): Promise<string> {
  const isLandscape = LANDSCAPE_TEMPLATES.has(templateId);
  const isRingBound = formatId === "ring-bound";

  // Landscape swaps width/height so the canvas is wider than tall
  const width  = isLandscape ? toPx(size.heightMm) : toPx(size.widthMm);
  const height = isLandscape ? toPx(size.widthMm)  : toPx(size.heightMm);
  const bleed  = toPx(BLEED);
  const u      = width / 100; // 1% of canvas width — matches cqw in CalendarPage

  const canvas = document.createElement("canvas");
  canvas.width  = width  + bleed * 2;
  canvas.height = height + bleed * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Cover the full canvas (bleed included) so JPEG bleed strip is never black.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(bleed, bleed);

  const monthNum  = String(month + 1).padStart(2, "0");
  const monthName = months[month];

  // ── CLASSIC (landscape split) ───────────────────────────────────────────────
  if (["classic", "minimalist", "simple-year"].includes(templateId)) {
    const accent     = "#7C5C3A";
    const accentDark = "#4A3220";
    const bg         = "#fdf8f3";
    const border     = "#C8A882";

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    if (isRingBound) {
      ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#D6D3D1", "#A8A29E", 0.8 * u);
    }

    const topOff  = isRingBound ? 9 * u : 0;
    const panelW  = 47 * u;
    const inset   = 4 * u;
    const photoX  = inset;
    const photoY  = inset + topOff;
    const photoW  = panelW - inset * 2;
    const photoH  = height - topOff - inset * 2;

    // Offset accent block
    ctx.fillStyle  = accent;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(photoX + photoW * 0.8, photoY + photoH * 0.25, photoW * 0.8, photoH * 0.75);
    ctx.globalAlpha = 1;

    // Photo
    await drawPhoto(ctx, photo, photoX, photoY, photoW, photoH);

    // Month badge
    const badgeR = 6.5 * u;
    const badgeX = photoX + photoW - badgeR - inset;
    const badgeY = photoY + photoH - 10 * u;
    ctx.fillStyle = accentDark;
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle    = "#ffffff";
    ctx.font         = `bold ${5 * u}px Arial, sans-serif`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(monthNum, badgeX, badgeY);

    // Calendar panel
    const calX    = panelW + inset;
    const calEnd  = width - inset;
    const calW    = calEnd - calX;
    const calTop  = topOff + inset;

    ctx.textAlign    = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle    = accentDark;
    ctx.font         = `italic ${5.5 * u}px Georgia, serif`;
    ctx.fillText(monthName, calX, calTop);

    ctx.textAlign = "right";
    ctx.fillStyle = accent;
    ctx.font      = `${3 * u}px Georgia, serif`;
    ctx.fillText(String(year), calEnd, calTop + 1.5 * u);

    ctx.strokeStyle = border;
    ctx.lineWidth   = 0.5 * u;
    ctx.beginPath();
    ctx.moveTo(calX, calTop + 11 * u);
    ctx.lineTo(calEnd, calTop + 11 * u);
    ctx.stroke();

    const gridTop = calTop + 13 * u;
    const cellW   = calW / 7;
    const cellH   = 5.5 * u;
    drawCalGrid(ctx, month, year, specialDates, calX, gridTop, cellW, cellH, accent, "#2D1E0F", 2.8 * u, weekStart);

    // Notes box
    const notesTop = gridTop + 7.5 * cellH + 2 * u;
    const notesH   = Math.max(height - notesTop - inset, 10 * u);
    ctx.strokeStyle = border;
    ctx.lineWidth   = 0.5 * u;
    ctx.strokeRect(calX, notesTop, calW, notesH);
    ctx.fillStyle    = accent;
    ctx.font         = `${2.5 * u}px Arial, sans-serif`;
    ctx.textAlign    = "left";
    ctx.textBaseline = "top";
    ctx.fillText("Note:", calX + 1.5 * u, notesTop + 1.5 * u);
  }

  // ── EDITORIAL (landscape, dark side panel) ──────────────────────────────────
  else if (["editorial", "modern"].includes(templateId)) {
    const panelBg = "#1C1917";
    const gold    = "#D4A853";
    const topOff  = isRingBound ? 9 * u : 0;

    ctx.fillStyle = "#2C2C2C";
    ctx.fillRect(0, 0, width, height);

    if (isRingBound) {
      ctx.fillStyle = panelBg;
      ctx.fillRect(0, 0, width, topOff);
      ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#374151", "#6B7280", 0.8 * u);
    }

    const photoW = 62 * u;
    await drawPhoto(ctx, photo, 0, topOff, photoW, height - topOff);

    ctx.fillStyle = panelBg;
    ctx.fillRect(photoW, topOff, width - photoW, height - topOff);

    const px = photoW + 3 * u;
    const py = topOff + 4 * u;

    ctx.fillStyle    = gold;
    ctx.font         = `bold ${2.5 * u}px Arial, sans-serif`;
    ctx.textAlign    = "left";
    ctx.textBaseline = "top";
    ctx.letterSpacing = `${0.3 * u}px`;
    ctx.fillText(String(year), px, py);
    ctx.letterSpacing = "0px";

    ctx.fillStyle = "#ffffff";
    ctx.font      = `bold ${6 * u}px Georgia, serif`;
    ctx.fillText(monthName, px, py + 4 * u);

    ctx.strokeStyle = gold;
    ctx.lineWidth   = 0.5 * u;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(px, py + 11.5 * u);
    ctx.lineTo(width - 3 * u, py + 11.5 * u);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const calW    = width - photoW - 6 * u;
    const cellW   = calW / 7;
    const cellH   = 5 * u;
    const gridTop = py + 13.5 * u;
    if (calendarTitle) {
      ctx.fillStyle    = gold;
      ctx.font         = `italic ${2.8 * u}px Georgia, serif`;
      ctx.textAlign    = "left";
      ctx.textBaseline = "top";
      ctx.fillText(calendarTitle, px, gridTop + 7.5 * cellH + 2 * u);
    }
    drawCalGrid(ctx, month, year, specialDates, px, gridTop, cellW, cellH, gold, "#E7E5E4", 2.5 * u, weekStart);
  }

  // ── CAL-MINIMAL (landscape, clean white) ───────────────────────────────────
  else if (templateId === "cal-minimal") {
    const topOff = isRingBound ? 9 * u : 0;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    if (isRingBound) {
      ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#D6D3D1", "#A8A29E", 0.8 * u);
    }

    const photoW = 44 * u;
    await drawPhoto(ctx, photo, 0, topOff, photoW, height - topOff);

    ctx.fillStyle = "#E5E7EB";
    ctx.fillRect(photoW, topOff, 0.5 * u, height - topOff);

    const calX   = photoW + 0.5 * u + 4 * u;
    const calEnd = width - 4 * u;
    const calW   = calEnd - calX;
    const calTop = topOff + 4 * u;

    ctx.fillStyle    = "#78716C";
    ctx.font         = `300 ${3 * u}px Arial, sans-serif`;
    ctx.textAlign    = "left";
    ctx.textBaseline = "top";
    ctx.letterSpacing = `${0.4 * u}px`;
    ctx.fillText(monthName.toUpperCase(), calX, calTop);
    ctx.letterSpacing = "0px";

    ctx.fillStyle = "#A8A29E";
    ctx.font      = `${2.5 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), calX, calTop + 4 * u);

    ctx.fillStyle = "#E5E7EB";
    ctx.fillRect(calX, calTop + 8 * u, calW, 0.5 * u);

    const cellW   = calW / 7;
    const cellH   = 5 * u;
    const gridTop = calTop + 10 * u;
    drawCalGrid(ctx, month, year, specialDates, calX, gridTop, cellW, cellH, "#78716C", "#44403C", 2.5 * u, weekStart);

    const notesY = gridTop + 7.5 * cellH + 2 * u;
    ctx.fillStyle    = "#A8A29E";
    ctx.font         = `${2.2 * u}px Arial, sans-serif`;
    ctx.textAlign    = "left";
    ctx.textBaseline = "top";
    ctx.fillText(calendarTitle || "Note:", calX, notesY);
    ctx.fillStyle = "#E5E7EB";
    ctx.fillRect(calX, notesY + 3.5 * u, calW, 0.5 * u);
    ctx.fillRect(calX, notesY + 10 * u, calW, 0.5 * u);
  }

  // ── BOTANICAL (portrait, emerald, arched photo top) ─────────────────────────
  else if (templateId === "botanical") {
    const green    = "#1A6B2E";
    const greenMid = "#4B9C5F";

    ctx.fillStyle = "#F0F7F0";
    ctx.fillRect(0, 0, width, height);

    if (isRingBound) {
      ringHoles(ctx, width, 5.5 * u, 2.5 * u, "#DCF0E0", greenMid, 0.8 * u);
    }

    const topOff = isRingBound ? 11 * u : 3 * u;
    const photoX = 6 * u;
    const photoW = width - 12 * u;
    const photoH = 50 * u;
    const photoY = topOff;
    // Arched top: top-left and top-right radii = photoW/2 (half-circle)
    await drawPhoto(ctx, photo, photoX, photoY, photoW, photoH, [photoW / 2, photoW / 2, 0, 0]);

    const calY = photoY + photoH + 3 * u;

    ctx.fillStyle    = green;
    ctx.font         = `italic ${6 * u}px Georgia, serif`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, width / 2, calY + 1 * u);

    ctx.fillStyle = greenMid;
    ctx.font      = `${3 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), width / 2, calY + 8.5 * u);

    ctx.strokeStyle = greenMid;
    ctx.lineWidth   = 0.5 * u;
    ctx.beginPath();
    ctx.moveTo(6 * u, calY + 13 * u);
    ctx.lineTo(width - 6 * u, calY + 13 * u);
    ctx.stroke();

    const cellW   = (width - 12 * u) / 7;
    const cellH   = 6 * u;
    const gridTop = calY + 15 * u;
    if (calendarTitle) {
      ctx.fillStyle    = greenMid;
      ctx.font         = `italic ${2.8 * u}px Georgia, serif`;
      ctx.textAlign    = "center";
      ctx.textBaseline = "top";
      ctx.fillText(calendarTitle, width / 2, gridTop + 7.5 * cellH + 2 * u);
    }
    drawCalGrid(ctx, month, year, specialDates, 6 * u, gridTop, cellW, cellH, green, "#292524", 3.5 * u, weekStart);
  }

  // ── MINI-MEMORY (portrait) ────────────────────────────────────────────────────
  else if (templateId === "mini-memory" || templateId === "mini-memory-dark" || templateId === "mini-memory-ocean" || templateId === "mini-memory-number") {
    const accent = accentColor ?? (templateId === "mini-memory-dark" ? "#C1440E" : templateId === "mini-memory-ocean" ? "#1D4ED8" : "#C1440E");
    const bgColor = templateId === "mini-memory-dark" ? "#1A1A1A" : templateId === "mini-memory-ocean" ? "#EFF6FF" : "#FDFAF5";
    const textColor = templateId === "mini-memory-dark" ? "#FFFFFF" : "#44403C";
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F5F5F0", "#D1A090", 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = 82 * u;
    if (photoBg) { ctx.fillStyle = photoBg; ctx.fillRect(0, topOff, width, photoH); }
    await drawPhoto(ctx, photo, 0, topOff, width, photoH);
    // Ribbon
    ctx.fillStyle = accent;
    ctx.fillRect(0, topOff + photoH - 12 * u, width, 12 * u);
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${6.5 * u}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(monthName, width / 2, topOff + photoH - 6 * u);
    // Calendar
    const calTop = topOff + photoH + 3 * u;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = accent;
    ctx.font = `italic ${2.5 * u}px Arial, sans-serif`;
    ctx.fillText(calendarTitle || "Memories", 4 * u, calTop);
    ctx.textAlign = "right";
    ctx.fillStyle = "#A8A29E";
    ctx.fillText(String(year), width - 4 * u, calTop);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(4 * u, calTop + 4 * u, width - 8 * u, 0.5 * u);
    ctx.globalAlpha = 1;
    const cellW = (width - 8 * u) / 7;
    drawCalGrid(ctx, month, year, specialDates, 4 * u, calTop + 6 * u, cellW, 5 * u, accent, textColor, 3.5 * u, weekStart);
  }

  // ── MINI-FILM (portrait) ──────────────────────────────────────────────────────
  else if (templateId === "mini-film" || templateId === "mini-film-silver" || templateId === "mini-film-forest") {
    const amber = accentColor ?? (templateId === "mini-film-silver" ? "#C0C0C0" : templateId === "mini-film-forest" ? "#4ADE80" : "#D4A017");
    const filmBg = templateId === "mini-film-silver" ? "#1A1A2E" : templateId === "mini-film-forest" ? "#0F1E16" : "#111111";
    const stripW = 11 * u;
    ctx.fillStyle = filmBg;
    ctx.fillRect(0, 0, width, height);
    // Side strips
    ctx.fillStyle = templateId === "mini-film-silver" ? "#252540" : templateId === "mini-film-forest" ? "#162A1E" : "#1A1A1A";
    ctx.fillRect(0, 0, stripW, height);
    ctx.fillRect(width - stripW, 0, stripW, height);
    // Sprocket holes
    ctx.fillStyle = templateId === "mini-film-silver" ? "#10102A" : templateId === "mini-film-forest" ? "#0A150E" : "#0A0A0A";
    for (let yPos = 6 * u; yPos < height - 4 * u; yPos += 14 * u) {
      for (const sx of [stripW / 2, width - stripW / 2]) {
        ctx.beginPath();
        ctx.arc(sx, yPos, 2.5 * u, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#374151", "#6B7280", 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = isRingBound ? 76 * u : 84 * u;
    if (photoBg) { ctx.fillStyle = photoBg; ctx.fillRect(stripW, topOff, width - stripW * 2, photoH); }
    await drawPhoto(ctx, photo, stripW, topOff, width - stripW * 2, photoH);
    // Amber calendar
    const calTop = topOff + photoH + 2 * u;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = amber;
    ctx.font = `bold ${5 * u}px monospace`;
    ctx.fillText(monthName.toUpperCase(), stripW + 3 * u, calTop);
    ctx.font = `${2.5 * u}px monospace`;
    ctx.fillStyle = "#8B6914";
    ctx.fillText(String(year), stripW + 3 * u, calTop + 6 * u);
    ctx.fillStyle = amber;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(stripW + 3 * u, calTop + 9.5 * u, width - stripW * 2 - 6 * u, 0.5 * u);
    ctx.globalAlpha = 1;
    const cellW = (width - stripW * 2 - 6 * u) / 7;
    drawCalGrid(ctx, month, year, specialDates, stripW + 3 * u, calTop + 11 * u, cellW, 4.5 * u, amber, "#D6D3D1", 3.3 * u, weekStart);
  }

  // ── MINI-STAMP (landscape) ────────────────────────────────────────────────────
  else if (templateId === "mini-stamp" || templateId === "mini-stamp-burgundy" || templateId === "mini-stamp-forest") {
    const navy    = templateId === "mini-stamp-burgundy" ? "#6B1A2A" : templateId === "mini-stamp-forest" ? "#1A4A2E" : "#1E3A5F";
    const navyMid = templateId === "mini-stamp-burgundy" ? "#9B3A4E" : templateId === "mini-stamp-forest" ? "#2D7A4A" : "#2D5986";
    const stampBg = templateId === "mini-stamp-burgundy" ? "#FFF5F5" : templateId === "mini-stamp-forest" ? "#F0F7F0" : "#FFF8EE";
    ctx.fillStyle = stampBg;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 3.5 * u, 2 * u, "#F5F0E8", "#A0B0C8", 0.8 * u);
    const topOff = isRingBound ? 7 * u : 0;
    const photoW = width * 0.50;
    const margin = 2.5 * u;
    await drawPhoto(ctx, photo, margin, topOff + margin, photoW - margin * 2, height - topOff - margin * 2, [4, 4, 4, 4]);
    // Dashed divider
    ctx.strokeStyle = navyMid;
    ctx.lineWidth = 0.5 * u;
    ctx.setLineDash([2 * u, 2 * u]);
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(photoW + 0.25 * u, topOff + 4 * u);
    ctx.lineTo(photoW + 0.25 * u, height - 4 * u);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    // Right panel
    const rx = photoW + 1.5 * u;
    const ry = topOff + 2.5 * u;
    // Stamp box top-right
    const stampW = 13 * u;
    const stampH = 16 * u;
    const stampX = width - 2 * u - stampW;
    ctx.strokeStyle = navy;
    ctx.lineWidth = 0.6 * u;
    ctx.setLineDash([1.5 * u, 1.5 * u]);
    ctx.strokeRect(stampX, ry, stampW, stampH);
    ctx.setLineDash([]);
    ctx.fillStyle = navy;
    ctx.font = `bold ${6 * u}px Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(monthNum, stampX + stampW / 2, ry + stampH / 2);
    // Month name
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `bold ${3.5 * u}px Arial, sans-serif`;
    ctx.fillStyle = navy;
    ctx.letterSpacing = `${0.15 * u}px`;
    ctx.fillText(monthName.slice(0, 3).toUpperCase(), rx, ry + 1 * u);
    ctx.letterSpacing = "0px";
    ctx.font = `${2.3 * u}px Arial, sans-serif`;
    ctx.fillStyle = navyMid;
    ctx.fillText(String(year), rx, ry + 5.5 * u);
    if (calendarTitle) {
      ctx.font = `italic ${2 * u}px Georgia, serif`;
      ctx.fillText(calendarTitle, rx, ry + 8 * u);
    }
    const cellW = (width - photoW - 1.5 * u - 2.5 * u) / 7;
    drawCalGrid(ctx, month, year, specialDates, rx, ry + 10 * u, cellW, 4 * u, navy, "#292524", 2.3 * u, weekStart);
  }

  // ── MINI-ARCH (portrait) ──────────────────────────────────────────────────────
  else if (templateId === "mini-arch" || templateId === "mini-arch-rose" || templateId === "mini-arch-navy") {
    const violet    = accentColor ?? (templateId === "mini-arch-rose" ? "#BE185D" : templateId === "mini-arch-navy" ? "#1E3A8A" : "#6B21A8");
    const violetMid = templateId === "mini-arch-rose" ? "#F472B6" : templateId === "mini-arch-navy" ? "#3B82F6" : "#9333EA";
    const archBg    = templateId === "mini-arch-rose" ? "#FFF5F7" : templateId === "mini-arch-navy" ? "#F0F4FF" : "#ffffff";
    ctx.fillStyle = archBg;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F3E8FF", violetMid, 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = isRingBound ? 72 * u : 78 * u;
    const archR = width / 2;
    // Arch photo clip
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, topOff + photoH);
    ctx.lineTo(0, topOff + archR);
    ctx.arc(width / 2, topOff + archR, archR, Math.PI, 0, false);
    ctx.lineTo(width, topOff + photoH);
    ctx.closePath();
    ctx.clip();
    if (photoBg) { ctx.fillStyle = photoBg; ctx.fillRect(0, topOff, width, photoH); }
    await drawPhoto(ctx, photo, 0, topOff, width, photoH);
    ctx.restore();
    // Calendar
    const calTop = topOff + photoH + 3 * u;
    ctx.fillStyle = violetMid;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(width / 2 - 15 * u, calTop, 30 * u, 0.5 * u);
    ctx.globalAlpha = 1;
    ctx.fillStyle = violet;
    ctx.font = `bold ${7 * u}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, width / 2, calTop + 2 * u);
    ctx.fillStyle = violetMid;
    ctx.font = `${2.5 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), width / 2, calTop + 10 * u);
    if (calendarTitle) {
      ctx.font = `italic ${2.3 * u}px Arial, sans-serif`;
      ctx.fillText(calendarTitle, width / 2, calTop + 13.5 * u);
    }
    const cellW = (width - 10 * u) / 7;
    drawCalGrid(ctx, month, year, specialDates, 5 * u, calTop + 16 * u, cellW, 4.5 * u, violet, "#292524", 3.0 * u, weekStart);
  }

  // ── MINI-POLAR (portrait) ─────────────────────────────────────────────────────
  else if (templateId === "mini-polar" || templateId === "mini-polar-sage" || templateId === "mini-polar-rose") {
    const ink = "#292524";
    const frameBg = accentColor ?? (templateId === "mini-polar-sage" ? "#EDF3ED" : templateId === "mini-polar-rose" ? "#FEF0F3" : "#FAFAF8");
    ctx.fillStyle = frameBg;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F0EDE8", "#A8A29E", 0.8 * u);
    const marginX = 8 * u;
    const photoW = width - marginX * 2;
    const photoH = 78 * u;
    const photoY = 8 * u;
    if (photoBg) { ctx.fillStyle = photoBg; ctx.fillRect(marginX, photoY, photoW, photoH); }
    await drawPhoto(ctx, photo, marginX, photoY, photoW, photoH);
    const calTop = photoY + photoH + 2.5 * u;
    ctx.fillStyle = ink;
    ctx.font = `italic ${5 * u}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, width / 2, calTop);
    ctx.fillStyle = "#78716C";
    ctx.font = `${2.3 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), width / 2, calTop + 6.5 * u);
    ctx.fillStyle = "#E5E5E5";
    ctx.fillRect(marginX, calTop + 10 * u, photoW, 0.4 * u);
    if (calendarTitle) {
      ctx.fillStyle = "#A8A29E";
      ctx.font = `italic ${2.2 * u}px Arial, sans-serif`;
      ctx.fillText(calendarTitle, width / 2, calTop + 11.5 * u);
    }
    const cellW = photoW / 7;
    drawCalGrid(ctx, month, year, specialDates, marginX, calTop + (calendarTitle ? 15 : 12) * u, cellW, 4.5 * u, "#78716C", ink, 3.2 * u, weekStart);
  }

  // ── MINI-NEON (landscape) ─────────────────────────────────────────────────────
  else if (templateId === "mini-neon" || templateId === "mini-neon-coral" || templateId === "mini-neon-purple") {
    const teal   = templateId === "mini-neon-coral" ? "#FF6B6B" : templateId === "mini-neon-purple" ? "#A855F7" : "#2DD4BF";
    const neonBg = templateId === "mini-neon-coral" ? "#1A0A0A" : templateId === "mini-neon-purple" ? "#120A1E" : "#0D1B2A";
    ctx.fillStyle = neonBg;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 3.5 * u, 2 * u, "#374151", "#6B7280", 0.8 * u);
    const topOff = isRingBound ? 7 * u : 0;
    const photoX = width * 0.48;
    const photoW = width * 0.52;
    const margin = 3 * u;
    await drawPhoto(ctx, photo, photoX, topOff + margin, photoW - margin, height - topOff - margin * 2);
    // Teal border on photo
    ctx.strokeStyle = `${teal}50`;
    ctx.lineWidth = u;
    ctx.strokeRect(photoX, topOff + margin, photoW - margin, height - topOff - margin * 2);
    // Ghost month number
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${45 * u}px Arial, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(monthNum, -5 * u, height / 2);
    ctx.restore();
    // Content
    const lx = 3 * u;
    const ly = topOff + 4 * u;
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${7.5 * u}px Arial, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, lx, ly);
    ctx.fillStyle = teal;
    ctx.font = `${2.5 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), lx, ly + 9 * u);
    if (calendarTitle) {
      ctx.font = `${2 * u}px Arial, sans-serif`;
      ctx.fillText(calendarTitle, lx, ly + 12 * u);
    }
    ctx.globalAlpha = 0.5;
    ctx.fillRect(lx, ly + 13 * u, 40 * u, 0.4 * u);
    ctx.globalAlpha = 1;
    const cellW = (photoX - lx - 2 * u) / 7;
    drawCalGrid(ctx, month, year, specialDates, lx, ly + 15 * u, cellW, 4 * u, teal, "#CBD5E1", 2.3 * u, weekStart);
  }

  // ── MINI-FLORAL (portrait) ────────────────────────────────────────────────────
  else if (templateId === "mini-floral" || templateId === "mini-floral-rose" || templateId === "mini-floral-polar") {
    const green    = accentColor ?? (templateId === "mini-floral-rose" ? "#BE185D" : "#2D6A4F");
    const greenMid = templateId === "mini-floral-rose" ? "#F472B6" : "#52B788";
    const floralBg = templateId === "mini-floral-polar" ? "#F8F3EE" : "#FAFFF9";
    ctx.fillStyle  = floralBg;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F0F5F2", greenMid, 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;

    // Helper: draw a simple wildflower cluster at a corner
    // Uses `c` (non-null alias for ctx) so TS doesn't lose narrowing inside the closure.
    const c = ctx;
    function floralCorner(ox: number, oy: number, flipX: boolean, flipY: boolean) {
      c.save();
      c.translate(ox, oy);
      if (flipX) c.scale(-1, 1);
      if (flipY) c.scale(1, -1);
      const s = u;
      c.strokeStyle = green; c.lineWidth = 0.8 * s; c.lineCap = "round";
      // Stem 1
      c.beginPath(); c.moveTo(3 * s, 22 * s); c.lineTo(8 * s, 8 * s); c.stroke();
      // Red poppy petals
      c.fillStyle = "#E63946";
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        c.beginPath(); c.arc(8 * s + Math.cos(ang) * 3.5 * s, 7 * s + Math.sin(ang) * 3.5 * s, 2.5 * s, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = "#9C1515"; c.beginPath(); c.arc(8 * s, 7 * s, 2 * s, 0, Math.PI * 2); c.fill();
      // Leaf
      c.fillStyle = "#52B788";
      c.save(); c.translate(5 * s, 15 * s); c.rotate(-0.6);
      c.beginPath(); c.ellipse(0, 0, 3 * s, 1.5 * s, 0, 0, Math.PI * 2); c.fill();
      c.restore();
      // Stem 2
      c.beginPath(); c.moveTo(10 * s, 22 * s); c.lineTo(15 * s, 5 * s); c.stroke();
      // Purple lavender
      c.fillStyle = "#9B59B6";
      c.beginPath(); c.ellipse(15 * s, 3 * s, 2 * s, 4 * s, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(13 * s, 5 * s, 1.5 * s, 3 * s, -0.4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(17 * s, 5 * s, 1.5 * s, 3 * s, 0.4, 0, Math.PI * 2); c.fill();
      // Stem 3
      c.beginPath(); c.moveTo(16 * s, 22 * s); c.lineTo(20 * s, 9 * s); c.stroke();
      // Daisy
      c.fillStyle = "#FFF9E6";
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2;
        c.beginPath(); c.arc(20 * s + Math.cos(ang) * 3 * s, 8 * s + Math.sin(ang) * 3 * s, 2 * s, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = "#F4D03F"; c.beginPath(); c.arc(20 * s, 8 * s, 2.5 * s, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    floralCorner(0, topOff, false, false);
    floralCorner(width, topOff, true, false);
    floralCorner(0, height, false, true);
    floralCorner(width, height, true, true);

    // Photo
    const marginX = 10 * u;
    const photoW  = width - marginX * 2;
    const photoH  = isRingBound ? 50 * u : 54 * u;
    const photoY  = topOff + (isRingBound ? 5 * u : 10 * u);
    ctx.strokeStyle = "#D1D5DB";
    ctx.lineWidth   = 0.5 * u;
    ctx.strokeRect(marginX, photoY, photoW, photoH);
    if (photoBg) { ctx.fillStyle = photoBg; ctx.fillRect(marginX, photoY, photoW, photoH); }
    await drawPhoto(ctx, photo, marginX, photoY, photoW, photoH);

    // Floral divider
    const divY = photoY + photoH + 4 * u;
    ctx.fillStyle    = greenMid;
    ctx.globalAlpha  = 0.4;
    ctx.fillRect(marginX, divY, (photoW - 10 * u) / 2, 0.5 * u);
    ctx.fillRect(marginX + (photoW + 10 * u) / 2, divY, (photoW - 10 * u) / 2, 0.5 * u);
    ctx.globalAlpha  = 1;
    ctx.fillStyle    = greenMid;
    ctx.font         = `${5 * u}px serif`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("❀", width / 2, divY + 0.5 * u);

    // Month name & year
    const calTop = divY + 7 * u;
    ctx.fillStyle    = green;
    ctx.font         = `italic ${7 * u}px Georgia, serif`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, width / 2, calTop);

    ctx.fillStyle = greenMid;
    ctx.font      = `${2.5 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), width / 2, calTop + 8.5 * u);

    if (calendarTitle) {
      ctx.fillStyle = green;
      ctx.font      = `italic ${2.3 * u}px Arial, sans-serif`;
      ctx.fillText(calendarTitle, width / 2, calTop + 12 * u);
    }

    const cellW   = (width - 16 * u) / 7;
    const gridTop = calTop + (calendarTitle ? 15.5 : 12.5) * u;
    // Clip grid drawing to the safe zone above the bottom floral corners (22u tall).
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height - 22 * u);
    ctx.clip();
    drawCalGrid(ctx, month, year, specialDates, 8 * u, gridTop, cellW, 5 * u, green, "#292524", 3 * u, weekStart);
    ctx.restore();
  }

  // ── MINI-MUSIC (portrait) ─────────────────────────────────────────────────────
  else if (templateId === "mini-music" || templateId === "mini-music-mosaic") {
    const isVinyl = templateId === "mini-music";
    const accent  = "#FF4D6D";

    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, width, height);

    if (isRingBound) {
      ctx.fillStyle = "#1A1A1A";
      ctx.fillRect(0, 0, width, 9 * u);
      ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#2A2A2A", "#555555", 0.8 * u);
    }
    const topOff = isRingBound ? 9 * u : 0;

    // Names header — parse "Name1 ♥ Name2" and style heart in accent color
    const namesText = calendarTitle || "Your Names";
    const nameParts = calendarTitle
      ? calendarTitle.split(/\s*[♥❤♡&]\s*/).map((s) => s.trim()).filter(Boolean)
      : [];
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.font         = `italic ${5.5 * u}px Georgia, serif`;
    const headerY    = topOff + 8 * u;
    if (nameParts.length >= 2) {
      const heartStr = " ♥ ";
      const heartW   = ctx.measureText(heartStr).width;
      const p1W      = ctx.measureText(nameParts[0]).width;
      const p2W      = ctx.measureText(nameParts[1]).width;
      const totalW   = p1W + heartW + p2W;
      let   x        = width / 2 - totalW / 2;
      ctx.textAlign    = "left";
      ctx.fillStyle    = "#FFFFFF";
      ctx.fillText(nameParts[0], x, headerY); x += p1W;
      ctx.fillStyle    = accent;
      ctx.fillText(heartStr, x, headerY); x += heartW;
      ctx.fillStyle    = "#FFFFFF";
      ctx.fillText(nameParts[1], x, headerY);
      ctx.textAlign    = "center";
    } else {
      ctx.fillStyle = calendarTitle ? "#FFFFFF" : "#555555";
      ctx.fillText(namesText, width / 2, headerY);
    }

    // Main content area
    const contentY = topOff + 18 * u;
    const ctrlH    = 22 * u;
    const contentH = height - contentY - ctrlH;
    const leftW    = width * 0.50;

    if (isVinyl) {
      // Vinyl record
      const r  = Math.min(leftW * 0.44, contentH * 0.44);
      const cx = leftW / 2;
      const cy = contentY + contentH / 2;

      ctx.fillStyle = "#1E1E1E";
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = "#333333";
      ctx.lineWidth   = 0.5 * u;
      for (const gr of [0.90, 0.78]) {
        ctx.beginPath(); ctx.arc(cx, cy, r * gr, 0, Math.PI * 2); ctx.stroke();
      }

      // Photo circle at 65% of record radius — large and clearly visible
      const pr = r * 0.65;
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.clip();
      await drawPhoto(ctx, photo, cx - pr, cy - pr, pr * 2, pr * 2);
      ctx.restore();
      ctx.strokeStyle = "#555555"; ctx.lineWidth = 0.5 * u;
      ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.stroke();

      // Needle
      const nx1 = cx + r * 0.85, ny1 = cy - r * 0.75;
      const nx2 = cx + r * 0.28, ny2 = cy - r * 0.08;
      ctx.strokeStyle = "#BBBBBB"; ctx.lineWidth = 0.8 * u;
      ctx.beginPath(); ctx.moveTo(nx1, ny1); ctx.lineTo(nx2, ny2); ctx.stroke();
      ctx.fillStyle   = "#BBBBBB";
      ctx.beginPath(); ctx.arc(nx2, ny2, 0.8 * u, 0, Math.PI * 2); ctx.fill();

    } else {
      // Mosaic 3×3
      const gridSz  = Math.min(leftW - 4 * u, contentH - 4 * u);
      const cellSz  = (gridSz - 4 * u) / 3;
      const gridX   = (leftW - gridSz) / 2;
      const gridY   = contentY + (contentH - gridSz) / 2;

      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          if ((row === 0 || row === 2) && (col === 0 || col === 2)) continue; // skip corners for cross pattern
          const cx = gridX + col * (cellSz + 2 * u);
          const cy = gridY + row * (cellSz + 2 * u);
          ctx.save();
          ctx.beginPath(); ctx.roundRect(cx, cy, cellSz, cellSz, 2); ctx.clip();
          await drawPhoto(ctx, photo, cx, cy, cellSz, cellSz);
          ctx.restore();
        }
      }
    }

    // Calendar (right half)
    const rx = leftW + 2 * u;
    const rw = width - rx - 2 * u;
    const ry = contentY;

    ctx.fillStyle    = "#FFFFFF";
    ctx.font         = `${4.5 * u}px Georgia, serif`;
    ctx.textAlign    = "left";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, rx, ry);

    ctx.fillStyle = "#888888";
    ctx.font      = `${2.5 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), rx, ry + 5.5 * u);

    ctx.fillStyle   = accent;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(rx, ry + 9 * u, rw, 0.5 * u);
    ctx.globalAlpha = 1;

    const cellW = rw / 7;
    drawCalGrid(ctx, month, year, specialDates, rx, ry + 11 * u, cellW, 4.5 * u, accent, "#CCCCCC", 2.5 * u, weekStart);

    // Music controls bar
    const ctrlY = height - ctrlH;
    ctx.fillStyle = "#1A1A1A";
    ctx.fillRect(0, ctrlY, width, ctrlH);

    // Progress bar
    ctx.fillStyle = "#2A2A2A";
    ctx.beginPath(); ctx.roundRect(6 * u, ctrlY + 4 * u, width - 12 * u, 1 * u, 0.5 * u); ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.roundRect(6 * u, ctrlY + 4 * u, (width - 12 * u) * 0.05, 1 * u, 0.5 * u); ctx.fill();

    ctx.fillStyle = "#666666"; ctx.font = `${2 * u}px Arial, sans-serif`;
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("0:01", 6 * u, ctrlY + 4.5 * u);
    ctx.textAlign = "right";
    ctx.fillText("-3:52", width - 6 * u, ctrlY + 4.5 * u);

    // Control icons
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    const ctrlCY = ctrlY + 15 * u;
    ctx.fillStyle = "#666666"; ctx.font = `${3 * u}px Arial, sans-serif`;
    ctx.fillText("⇄", width * 0.1, ctrlCY);
    ctx.fillStyle = "#AAAAAA"; ctx.font = `${3.5 * u}px Arial, sans-serif`;
    ctx.fillText("⏮", width * 0.3, ctrlCY);

    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(width / 2, ctrlCY, 4.5 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.font = `${3.5 * u}px Arial, sans-serif`;
    ctx.fillText("▶", width / 2 + 0.5 * u, ctrlCY);

    ctx.fillStyle = "#AAAAAA"; ctx.font = `${3.5 * u}px Arial, sans-serif`;
    ctx.fillText("⏭", width * 0.7, ctrlCY);
    ctx.fillStyle = "#666666"; ctx.font = `${3 * u}px Arial, sans-serif`;
    ctx.fillText("↻", width * 0.9, ctrlCY);
  }

  // ── STD-STORY (portrait) ──────────────────────────────────────────────────────
  else if (templateId === "std-story" || templateId === "std-story-sage" || templateId === "std-story-navy") {
    const rose = accentColor ?? (templateId === "std-story-sage" ? "#2D5A3A" : templateId === "std-story-navy" ? "#1E3A8A" : "#9B2335");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F5F5F5", "#C0A0A8", 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = 80 * u;
    if (photoBg) { ctx.fillStyle = photoBg; ctx.fillRect(0, topOff, width, photoH); }
    await drawPhoto(ctx, photo, 0, topOff, width, photoH);
    // Rose accent rule
    ctx.fillStyle = rose;
    ctx.fillRect(0, topOff + photoH, width, 1.5 * u);
    // Calendar section
    const calTop = topOff + photoH + 1.5 * u + 3.5 * u;
    ctx.font = `italic ${8 * u}px Georgia, serif`;
    ctx.fillStyle = rose;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, 5 * u, calTop);
    ctx.fillStyle = "#A8A29E";
    ctx.font = `${3 * u}px Arial, sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText(String(year), width - 5 * u, calTop + 1.5 * u);
    ctx.fillStyle = "#E5E5E5";
    ctx.fillRect(5 * u, calTop + 10 * u, width - 10 * u, 0.4 * u);
    if (calendarTitle) {
      ctx.fillStyle = "#78716C";
      ctx.font = `italic ${2.5 * u}px Arial, sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText(calendarTitle, 5 * u, calTop + 12 * u);
    }
    const cellW = (width - 10 * u) / 7;
    const gridTop = calTop + (calendarTitle ? 16 : 12.5) * u;
    drawCalGrid(ctx, month, year, specialDates, 5 * u, gridTop, cellW, 5.5 * u, rose, "#292524", 3.5 * u, weekStart);
  }

  // ── STD-LUXE (portrait) ───────────────────────────────────────────────────────
  else if (templateId === "std-luxe" || templateId === "std-luxe-silver" || templateId === "std-luxe-copper") {
    const gold      = accentColor ?? (templateId === "std-luxe-silver" ? "#C0C0C0" : templateId === "std-luxe-copper" ? "#B87333" : "#8B6914");
    const goldLight = photoBg ?? (templateId === "std-luxe-silver" ? "#E0E0E0" : templateId === "std-luxe-copper" ? "#F0D0B8" : "#F5E6C0");
    const luxeBg    = templateId === "std-luxe-silver" ? "#1A1A2E" : templateId === "std-luxe-copper" ? "#FDF6F0" : "#FEFDF9";
    ctx.fillStyle = luxeBg;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, goldLight, gold, 0.8 * u);
    const topOff = isRingBound ? 9 * u : 5 * u;
    const marginX = 6 * u;
    const photoW = width - marginX * 2;
    const photoH = 78 * u;
    const photoY = topOff;
    // Gold frame then photo
    ctx.fillStyle = goldLight;
    ctx.fillRect(marginX, photoY, photoW, photoH);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.6 * u;
    ctx.strokeRect(marginX, photoY, photoW, photoH);
    await drawPhoto(ctx, photo, marginX + 0.3 * u, photoY + 0.3 * u, photoW - 0.6 * u, photoH - 0.6 * u);
    // Corner marks
    const mk = 5 * u;
    const off = 2 * u;
    ctx.lineWidth = 1.5 * u;
    for (const [cx, cy, dx, dy] of [
      [marginX - off, photoY - off, 1, 1],
      [marginX + photoW + off, photoY - off, -1, 1],
      [marginX - off, photoY + photoH + off, 1, -1],
      [marginX + photoW + off, photoY + photoH + off, -1, -1],
    ] as [number, number, number, number][]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + mk * dy); ctx.lineTo(cx, cy); ctx.lineTo(cx + mk * dx, cy);
      ctx.stroke();
    }
    // Calendar
    const calTop = photoY + photoH + 5 * u;
    ctx.fillStyle = gold;
    ctx.font = `${5.5 * u}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.letterSpacing = `${0.18 * u}px`;
    ctx.fillText(monthName.toUpperCase(), width / 2, calTop);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = "#A8A29E";
    ctx.font = `${2.5 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), width / 2, calTop + 7 * u);
    // Ornamental divider
    ctx.fillStyle = gold;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(width / 2 - 12 * u, calTop + 10.5 * u, 10 * u, 0.4 * u);
    ctx.fillRect(width / 2 + 2 * u, calTop + 10.5 * u, 10 * u, 0.4 * u);
    ctx.globalAlpha = 1;
    ctx.fillStyle = gold;
    ctx.font = `${2.5 * u}px serif`;
    ctx.fillText("✦", width / 2, calTop + 10 * u);
    if (calendarTitle) {
      ctx.fillStyle = "#78716C";
      ctx.font = `italic ${2.5 * u}px Arial, sans-serif`;
      ctx.fillText(calendarTitle, width / 2, calTop + 13 * u);
    }
    const cellW = (width - 10 * u) / 7;
    const gridTop = calTop + (calendarTitle ? 17 : 14) * u;
    drawCalGrid(ctx, month, year, specialDates, 5 * u, gridTop, cellW, 5 * u, gold, "#44403C", 3.5 * u, weekStart);
  }

  // ── STD-JOURNAL (landscape) ───────────────────────────────────────────────────
  else if (templateId === "std-journal" || templateId === "std-journal-linen" || templateId === "std-journal-sage") {
    const ink    = accentColor ?? (templateId === "std-journal-linen" ? "#5C4A32" : templateId === "std-journal-sage" ? "#2D5A3A" : "#1A237E");
    const inkMid = templateId === "std-journal-linen" ? "#8B7355" : templateId === "std-journal-sage" ? "#5A8A6A" : "#3949AB";
    const lineC  = templateId === "std-journal-linen" ? "#D4C8B0" : templateId === "std-journal-sage" ? "#C4D8C4" : "#E8DCC8";
    const jrBg   = templateId === "std-journal-linen" ? "#F5EFE0" : templateId === "std-journal-sage" ? "#EEF4EE" : "#FEF6E8";
    ctx.fillStyle = jrBg;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 3.5 * u, 2 * u, "#FEF6E8", ink, 0.8 * u);
    const topOff = isRingBound ? 7 * u : 0;
    const photoW = width * 0.52;
    const margin = 3 * u;
    if (photoBg) { ctx.fillStyle = photoBg; ctx.fillRect(margin, topOff + margin, photoW - margin * 2, height - topOff - margin * 2); }
    await drawPhoto(ctx, photo, margin, topOff + margin, photoW - margin * 2, height - topOff - margin * 2);
    // Shadow on right edge of photo
    const grad = ctx.createLinearGradient(photoW - 4 * u, 0, photoW, 0);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(1, "rgba(0,0,0,0.07)");
    ctx.fillStyle = grad;
    ctx.fillRect(photoW - 4 * u, topOff + margin, 4 * u, height - topOff - margin * 2);
    // Thin divider
    ctx.fillStyle = lineC;
    ctx.fillRect(photoW, margin, 0.5 * u, height - margin * 2);
    // Ruled paper lines on right panel
    ctx.strokeStyle = lineC;
    ctx.lineWidth = 0.3 * u;
    for (let ly = topOff + 5 * u; ly < height; ly += 7 * u) {
      ctx.beginPath();
      ctx.moveTo(photoW + 1 * u, ly);
      ctx.lineTo(width - 2 * u, ly);
      ctx.stroke();
    }
    // Calendar content
    const rx = photoW + 3 * u;
    const ry = topOff + 3 * u;
    ctx.fillStyle = ink;
    ctx.font = `bold ${4 * u}px Arial, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.letterSpacing = `${0.2 * u}px`;
    ctx.fillText(monthName.toUpperCase(), rx, ry);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = inkMid;
    ctx.font = `${2.5 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), rx, ry + 5 * u);
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(rx, ry + 8.5 * u, width - photoW - 5 * u, 0.5 * u);
    ctx.globalAlpha = 1;
    if (calendarTitle) {
      ctx.fillStyle = inkMid;
      ctx.font = `italic ${2.3 * u}px Georgia, serif`;
      ctx.fillText(calendarTitle, rx, ry + 10 * u);
    }
    const cellW = (width - photoW - 5 * u) / 7;
    drawCalGrid(ctx, month, year, specialDates, rx, ry + (calendarTitle ? 13.5 : 10.5) * u, cellW, 4 * u, ink, "#292524", 2.5 * u, weekStart);
  }

  // ── STD-COVER (landscape) ─────────────────────────────────────────────────────
  else if (templateId === "std-cover" || templateId === "std-cover-navy" || templateId === "std-cover-forest") {
    const coverAccent = accentColor ?? (templateId === "std-cover-navy" ? "#60A5FA" : templateId === "std-cover-forest" ? "#4ADE80" : "#F0C040");
    if (photoBg) { ctx.fillStyle = photoBg; ctx.fillRect(0, 0, width, height); }
    await drawPhoto(ctx, photo, 0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 3.5 * u, 2 * u, "rgba(55,65,81,0.9)", "#6B7280", 0.8 * u);
    // Dark gradient overlay at bottom 58%
    const gradH = height * 0.58;
    const overlayGrad = ctx.createLinearGradient(0, height - gradH, 0, height);
    overlayGrad.addColorStop(0, "rgba(0,0,0,0)");
    overlayGrad.addColorStop(0.55, "rgba(0,0,0,0.85)");
    ctx.fillStyle = overlayGrad;
    ctx.fillRect(0, height - gradH, width, gradH);
    // Rule
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.fillRect(4 * u, height - 36 * u, width - 8 * u, 0.4 * u);
    // Month name
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${7 * u}px Georgia, serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, 4 * u, height - 34 * u);
    ctx.fillStyle = coverAccent;
    ctx.font = `italic ${2.5 * u}px Arial, sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText(String(year), width - 4 * u, height - 34 * u + 1 * u);
    if (calendarTitle) {
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.font = `italic ${2.3 * u}px Arial, sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText(calendarTitle, 4 * u, height - 34 * u + 9 * u);
    }
    const cellW = (width - 8 * u) / 7;
    const gridTop = height - 34 * u + (calendarTitle ? 13 : 10) * u;
    drawCalGrid(ctx, month, year, specialDates, 4 * u, gridTop, cellW, 3.8 * u, coverAccent, "rgba(255,255,255,0.9)", 2.3 * u, weekStart);
  }

  // ── STD-STACK (portrait) ──────────────────────────────────────────────────────
  else if (templateId === "std-stack" || templateId === "std-stack-sage" || templateId === "std-stack-blush") {
    const slate      = accentColor ?? (templateId === "std-stack-sage" ? "#2D4A3E" : templateId === "std-stack-blush" ? "#7D3D5A" : "#3B4C5C");
    const slateLight = templateId === "std-stack-sage" ? "#7EAA92" : templateId === "std-stack-blush" ? "#C49AAE" : "#94A3B8";
    const stackBg    = templateId === "std-stack-sage" ? "#F0F4EF" : templateId === "std-stack-blush" ? "#F8F0F3" : "#F2F0EB";
    ctx.fillStyle = stackBg;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F2F0EB", slate, 0.8 * u);
    const topOff = isRingBound ? 9 * u : 5 * u;
    const photoW = 86 * u;
    const photoH = 86 * u;
    const photoX = (width - photoW) / 2;
    const photoY = topOff + 2 * u;
    // Drop shadow
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.18)";
    ctx.shadowBlur = 5 * u;
    ctx.shadowOffsetX = 1.5 * u;
    ctx.shadowOffsetY = 1.5 * u;
    ctx.fillStyle = photoBg ?? "#ffffff";
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.restore();
    await drawPhoto(ctx, photo, photoX, photoY, photoW, photoH);
    // Calendar
    const calTop = photoY + photoH + 2 * u;
    ctx.fillStyle = slate;
    ctx.font = `bold ${9 * u}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, width / 2, calTop);
    ctx.fillStyle = slateLight;
    ctx.font = `${2.5 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), width / 2, calTop + 10.5 * u);
    ctx.fillStyle = slate;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(5 * u, calTop + 14 * u, width - 10 * u, 0.4 * u);
    ctx.globalAlpha = 1;
    if (calendarTitle) {
      ctx.fillStyle = slateLight;
      ctx.font = `italic ${2.5 * u}px Arial, sans-serif`;
      ctx.fillText(calendarTitle, width / 2, calTop + 15.5 * u);
    }
    const cellW = (width - 10 * u) / 7;
    const gridTop = calTop + (calendarTitle ? 20 : 16) * u;
    drawCalGrid(ctx, month, year, specialDates, 5 * u, gridTop, cellW, 5.5 * u, slate, "#292524", 3.5 * u, weekStart);
  }

  // ── STD-TYPE (portrait) ───────────────────────────────────────────────────────
  else if (templateId === "std-type" || templateId === "std-type-forest" || templateId === "std-type-rose") {
    const ink    = accentColor ?? (templateId === "std-type-forest" ? "#1A3A28" : templateId === "std-type-rose" ? "#6B2D3E" : "#111111");
    const inkMid = templateId === "std-type-forest" ? "#5A8C6E" : templateId === "std-type-rose" ? "#B07080" : "#6B7280";
    const typeBg = templateId === "std-type-forest" ? "#F0F7F2" : templateId === "std-type-rose" ? "#FBF5F7" : "#F9F9F7";
    ctx.fillStyle = typeBg;
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F0F0EE", "#888", 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = 65 * u;
    if (photoBg) { ctx.fillStyle = photoBg; ctx.fillRect(0, topOff, width, photoH); }
    await drawPhoto(ctx, photo, 0, topOff, width, photoH);
    // Ghost month number watermark
    ctx.save();
    ctx.globalAlpha = 0.04;
    ctx.fillStyle = ink;
    ctx.font = `900 ${80 * u}px Arial, sans-serif`;
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText(monthNum, width + 3 * u, topOff + 20 * u);
    ctx.restore();
    // Bold rule
    ctx.fillStyle = ink;
    ctx.fillRect(0, topOff + photoH, width, 2.5 * u);
    // Calendar
    const calTop = topOff + photoH + 2.5 * u + 4 * u;
    ctx.fillStyle = ink;
    ctx.font = `900 ${6.5 * u}px Arial, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.letterSpacing = `${0.08 * u}px`;
    ctx.fillText(monthName.toUpperCase(), 5 * u, calTop);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = inkMid;
    ctx.font = `${2.5 * u}px monospace`;
    ctx.textAlign = "right";
    ctx.fillText(String(year), width - 5 * u, calTop + 1.5 * u);
    if (calendarTitle) {
      ctx.fillStyle = inkMid;
      ctx.font = `italic ${2.5 * u}px Arial, sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText(calendarTitle, 5 * u, calTop + 9 * u);
    }
    const cellW = (width - 10 * u) / 7;
    const gridTop = calTop + (calendarTitle ? 13 : 10) * u;
    drawCalGrid(ctx, month, year, specialDates, 5 * u, gridTop, cellW, 5.5 * u, ink, "#292524", 3.5 * u, weekStart);
  }

  // ── PASTEL / VINTAGE (portrait, rounded photo) ───────────────────────────────
  else {
    const isVintage    = templateId === "vintage";
    const accent       = isVintage ? "#92400E" : "#DB2777";
    const accentSoft   = isVintage ? "#D97706" : "#F472B6";
    const bg           = isVintage ? "#FFFBEB" : "#FFF0F7";
    const defaultPhotoBg = isVintage ? "#FDE68A" : "#FCE7F3";
    const resolvedPhotoBg = photoBg ?? defaultPhotoBg;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    if (isRingBound) {
      ringHoles(ctx, width, 5.5 * u, 2.5 * u, resolvedPhotoBg, accentSoft, 0.8 * u);
    }

    const topOff  = isRingBound ? 11 * u : 3 * u;
    const photoX  = 5 * u;
    const photoW  = width - 10 * u;
    const photoH  = 52 * u;
    const photoY  = topOff;
    const cornerR = 6 * u;

    if (photoBg) { ctx.fillStyle = resolvedPhotoBg; ctx.fillRect(photoX, photoY, photoW, photoH); }
    await drawPhoto(ctx, photo, photoX, photoY, photoW, photoH, [cornerR, cornerR, cornerR, cornerR]);

    const calY = photoY + photoH + 3 * u;

    ctx.fillStyle    = accent;
    ctx.font         = `bold ${7 * u}px Georgia, serif`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "top";
    ctx.fillText(monthName, width / 2, calY);

    ctx.fillStyle = accentSoft;
    ctx.font      = `${3 * u}px Arial, sans-serif`;
    ctx.fillText(String(year), width / 2, calY + 9 * u);

    const cellW   = (width - 12 * u) / 7;
    const cellH   = 6 * u;
    const gridTop = calY + 14 * u;
    if (calendarTitle) {
      ctx.fillStyle    = accentSoft;
      ctx.font         = `italic ${2.8 * u}px Georgia, serif`;
      ctx.textAlign    = "center";
      ctx.textBaseline = "top";
      ctx.fillText(calendarTitle, width / 2, gridTop + 7.5 * cellH + 2 * u);
    }
    drawCalGrid(ctx, month, year, specialDates, 6 * u, gridTop, cellW, cellH, accent, "#292524", 3.5 * u, weekStart);
  }

  sharpenCanvas(ctx);
  return canvas.toDataURL("image/jpeg", 0.98);
}

// ── A4 annual calendar renderer ───────────────────────────────────────────────
// Layout matches CalendarA4Page.tsx: photo area → title area → 4-col × 3-row month grid.
// a4-polaroid-grid has its own self-contained layout (integrated photo+calendar cells).

type A4Theme = {
  bg: string; accent: string; text: string; textSub: string;
  cellBg: string; cellBorder: string; bandText: string;
};

function getA4Theme(templateId: string, accentOverride?: string): A4Theme {
  const a = (def: string) => accentOverride ?? def;
  switch (templateId) {
    case "a4-minimalist-dark":
      return { bg:"#111111", accent:a("#E5E5E5"), text:"#CCCCCC", textSub:"#AAAAAA", cellBg:"#1A1A1A", cellBorder:"#333333", bandText:"#111111" };
    case "a4-modern":
      return { bg:"#111111", accent:a("#D4A017"), text:"#D1D5DB", textSub:"#9CA3AF", cellBg:"#1A1A1A", cellBorder:"#2A2A2A", bandText:"#111111" };
    case "a4-floral":
      return { bg:"#FAFFF9", accent:a("#2D6A4F"), text:"#1A3A10", textSub:"#52B788", cellBg:"#F0FDF4", cellBorder:"#D1FAE5", bandText:"#FFFFFF" };
    case "a4-floral-rose":
      return { bg:"#FFF5F7", accent:a("#9B2335"), text:"#7F1D3E", textSub:"#E25C6A", cellBg:"#FDF2F8", cellBorder:"#FCE7F3", bandText:"#FFFFFF" };
    case "a4-elegant":
      return { bg:"#FEFDF9", accent:a("#8B6914"), text:"#44380A", textSub:"#A8A29E", cellBg:"#FFFBEB", cellBorder:"#FEF3C7", bandText:"#FFFFFF" };
    case "a4-elegant-silver":
      return { bg:"#FAFAFA", accent:a("#71717A"), text:"#374151", textSub:"#A8A29E", cellBg:"#F4F4F5", cellBorder:"#E5E7EB", bandText:"#FFFFFF" };
    case "a4-family":
      return { bg:"#FFFFFF", accent:a("#1A1A1A"), text:"#1A1A1A", textSub:"#6B7280", cellBg:"#FFFFFF", cellBorder:"#E5E7EB", bandText:"#FFFFFF" };
    case "a4-family-dark":
      return { bg:"#1A1A1A", accent:a("#E5E5E5"), text:"#CCCCCC", textSub:"#888888", cellBg:"#262626", cellBorder:"#2A2A2A", bandText:"#1A1A1A" };
    case "a4-creative":
      return { bg:"#0F0F0F", accent:a("#E05A4E"), text:"#FFFFFF", textSub:"#888888", cellBg:"#1A1A1A", cellBorder:"#2A2A2A", bandText:"#FFFFFF" };
    case "a4-creative-light":
      return { bg:"#F8F7F5", accent:a("#E05A4E"), text:"#1A1A1A", textSub:"#6B7280", cellBg:"#FFFFFF", cellBorder:"#E5E7EB", bandText:"#FFFFFF" };
    case "a4-collage":
      return { bg:"#FFFFFF", accent:a("#1A1A1A"), text:"#1A1A1A", textSub:"#6B7280", cellBg:"#FFFFFF", cellBorder:"#E5E7EB", bandText:"#FFFFFF" };
    case "a4-polaroid-grid":
      return { bg:"#FAFAF8", accent:a("#78716C"), text:"#292524", textSub:"#78716C", cellBg:"#FFFFFF", cellBorder:"#E5E7EB", bandText:"#FFFFFF" };
    default: // a4-minimalist
      return { bg:"#FFFFFF", accent:a("#1A1A1A"), text:"#374151", textSub:"#6B7280", cellBg:"#FFFFFF", cellBorder:"#E5E7EB", bandText:"#FFFFFF" };
  }
}

function drawFloralCorner(
  ctx: CanvasRenderingContext2D,
  ox: number, oy: number, sx: number, sy: number, s: number,
) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(sx, sy);
  ctx.lineCap = "round";

  const pi2 = Math.PI * 2;
  // Stem 1
  ctx.strokeStyle = "#2D6A4F"; ctx.lineWidth = s * 1.6;
  ctx.beginPath(); ctx.moveTo(s*6, s*65); ctx.lineTo(s*14, s*22); ctx.stroke();
  // Red poppy
  ctx.fillStyle = "#E63946"; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.arc(s*12, s*17, s*8, 0, pi2); ctx.fill();
  ctx.fillStyle = "#9C1515"; ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(s*12, s*17, s*3.5, 0, pi2); ctx.fill();
  // Leaf on stem 1
  ctx.fillStyle = "#52B788"; ctx.globalAlpha = 0.8;
  ctx.save(); ctx.translate(s*10, s*40); ctx.rotate(-40 * Math.PI / 180);
  ctx.beginPath(); ctx.ellipse(0, 0, s*6, s*2.5, 0, 0, pi2); ctx.fill(); ctx.restore();
  ctx.globalAlpha = 1;
  // Stem 2
  ctx.strokeStyle = "#2D6A4F"; ctx.lineWidth = s * 1.6;
  ctx.beginPath(); ctx.moveTo(s*22, s*65); ctx.lineTo(s*32, s*18); ctx.stroke();
  // Purple petals
  ctx.fillStyle = "#9B59B6"; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.ellipse(s*32, s*11, s*3, s*6, 0, 0, pi2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s*29, s*14, s*2.5, s*5, 0.5, 0, pi2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s*35, s*14, s*2.5, s*5, -0.5, 0, pi2); ctx.fill();
  ctx.globalAlpha = 1;
  // Stem 3
  ctx.strokeStyle = "#2D6A4F"; ctx.lineWidth = s * 1.6;
  ctx.beginPath(); ctx.moveTo(s*40, s*65); ctx.lineTo(s*50, s*28); ctx.stroke();
  // Daisy petals
  ctx.fillStyle = "#FFF9E6";
  for (let a = 0; a < pi2; a += pi2 / 5) {
    ctx.beginPath(); ctx.arc(s*50 + Math.cos(a)*s*7, s*23 + Math.sin(a)*s*7, s*3, 0, pi2); ctx.fill();
  }
  ctx.fillStyle = "#F4D03F";
  ctx.beginPath(); ctx.arc(s*50, s*23, s*3.5, 0, pi2); ctx.fill();
  // Pink bud
  ctx.fillStyle = "#F28B82"; ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.arc(s*20, s*52, s*4, 0, pi2); ctx.fill();
  ctx.fillStyle = "#C0392B"; ctx.globalAlpha = 0.7;
  ctx.beginPath(); ctx.arc(s*20, s*52, s*2, 0, pi2); ctx.fill();
  ctx.globalAlpha = 1;

  ctx.restore();
}

async function drawA4Page(
  templateId: string,
  photos: Array<MonthPhoto | null>,
  monthsMap: Array<{ month: number; year: number }>,
  specialDates: Record<number, number[]> = {},
  weekStart: 0 | 1 = 0,
  calendarTitle = "",
  accentColor?: string,
  photoBg?: string
): Promise<string> {
  const W     = toPx(210);
  const H     = toPx(297);
  const bleed = toPx(BLEED);

  const canvas = document.createElement("canvas");
  canvas.width  = W + bleed * 2;
  canvas.height = H + bleed * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(bleed, bleed);

  const theme = getA4Theme(templateId, accentColor);
  const headerYear = monthsMap[0]?.year ?? new Date().getFullYear();
  const headerText = calendarTitle ? `${headerYear}  ·  ${calendarTitle}` : String(headerYear);
  const ph = (i: number) => photos[i] ?? null;

  // Page background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // ── PHOTO AREA (template-specific) ─────────────────────────────────────────
  // Top clearance for hole punch (≈4.5cqw ≈ 9.5mm): keeps content away from the top
  // punch zone. Applied to all templates where the photo would otherwise start at y=0.
  const holeTop = Math.round(W * 0.045);
  let photoEndY = 0; // bottom of the photo area

  if (templateId === "a4-collage") {
    // 7 photos: 1 large left column + 2×3 grid on right, photo area = 42% of page
    photoEndY = Math.round(H * 0.42);
    const gap  = Math.round(W * 0.012);
    const largW = Math.round(W * 0.48);
    const smCols = 2;
    const smRows = 3;
    const smW = Math.round((W - largW - gap * (smCols + 1)) / smCols);
    const smH = Math.round((photoEndY - holeTop - gap * (smRows + 1)) / smRows);

    // Large hero photo (slot 0) — starts at holeTop for hole-punch clearance
    if (ph(0)) {
      await drawPhoto(ctx, ph(0), 0, holeTop, largW, photoEndY - holeTop);
    } else {
      ctx.fillStyle = photoBg ?? "#D1D5DB";
      ctx.fillRect(0, holeTop, largW, photoEndY - holeTop);
    }
    // 6 small photos (slots 1–6)
    for (let si = 0; si < 6; si++) {
      const col = si % smCols;
      const row = Math.floor(si / smCols);
      const sx = largW + gap * (col + 1) + col * smW;
      const sy = holeTop + gap * (row + 1) + row * smH;
      if (ph(si + 1)) {
        await drawPhoto(ctx, ph(si + 1), sx, sy, smW, smH);
      } else {
        ctx.fillStyle = photoBg ?? "#D1D5DB";
        ctx.fillRect(sx, sy, smW, smH);
      }
    }

  } else if (templateId === "a4-polaroid-grid") {
    // 4×3 grid of integrated polaroid cards — matches CalendarA4Page layout.
    // Each card: white bg + photo area + month name + date grid. No separate grid section.
    const pCols = 4;
    const pRows = 3;
    const margin = Math.round(W * 0.02);   // 2cqw
    const gapX   = Math.round(W * 0.015);  // 1.5cqw
    const gapY   = Math.round(W * 0.015);

    let titleH = 0;
    if (calendarTitle) {
      titleH = Math.round(W * 0.055);
      ctx.fillStyle    = theme.text;
      ctx.font         = `italic ${Math.round(W * 0.03)}px Georgia, serif`;
      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${calendarTitle} · ${headerYear}`, W / 2, holeTop + margin + titleH / 2);
    }

    const gridTop  = holeTop + margin + titleH;        // shift down for hole-punch clearance
    const availH   = H - gridTop - margin - Math.round(W * 0.04); // 4cqw bottom margin
    const cellW    = Math.round((W - 2 * margin - gapX * (pCols - 1)) / pCols);
    const cellH    = Math.round((availH - gapY * (pRows - 1)) / pRows);
    const pad      = Math.round(cellW * 0.05);
    const photoH   = Math.round(cellH * 0.46); // photo occupies top ~46% of card

    for (let pi = 0; pi < 12; pi++) {
      const col = pi % pCols;
      const row = Math.floor(pi / pCols);
      const cx  = margin + col * (cellW + gapX);
      const cy  = gridTop + row * (cellH + gapY);

      // White card + subtle shadow
      ctx.fillStyle   = "#FFFFFF";
      ctx.shadowColor = "rgba(0,0,0,0.12)";
      ctx.shadowBlur  = Math.round(W * 0.008);
      ctx.fillRect(cx, cy, cellW, cellH);
      ctx.shadowBlur  = 0;

      // Photo
      const imgX = cx + pad;
      const imgY = cy + pad;
      const imgW = cellW - 2 * pad;
      const imgH = photoH - pad;
      if (ph(pi)) {
        await drawPhoto(ctx, ph(pi), imgX, imgY, imgW, imgH);
      } else {
        ctx.fillStyle = photoBg ?? `hsl(${pi * 25},25%,80%)`;
        ctx.fillRect(imgX, imgY, imgW, imgH);
      }

      // Month name
      const { month: pm, year: py } = monthsMap[pi] ?? { month: pi, year: headerYear };
      const labelY = cy + photoH + Math.round(cellH * 0.025);
      ctx.fillStyle    = "#292524";
      ctx.font         = `600 ${Math.round(cellH * 0.08)}px Arial, sans-serif`;
      ctx.textAlign    = "center";
      ctx.textBaseline = "top";
      ctx.fillText(months[pm].slice(0, 3).toUpperCase(), cx + cellW / 2, labelY);

      // Mini calendar grid
      const calTop = labelY + Math.round(cellH * 0.095);
      const calH   = cy + cellH - calTop - pad;
      const calColW = cellW / 7;
      const calRowH = calH / 7.5;
      drawCalGrid(
        ctx, pm, py,
        (specialDates ?? {})[pi] ?? [],
        cx, calTop, calColW, calRowH,
        theme.accent, "#292524",
        Math.round(calRowH * 0.6), weekStart,
      );
    }

    sharpenCanvas(ctx);
    return canvas.toDataURL("image/jpeg", 0.98); // early return — no separate title/grid

  } else if (templateId === "a4-floral" || templateId === "a4-floral-rose") {
    // Circle: 40cqw diameter (r = 20% of W = 42mm), top padding 10cqw
    const r  = Math.round(W * 0.20);
    const cx = W / 2;
    const cy = Math.round(W * 0.10) + r;

    // 3 horizontal rules flanking the circle (matching React layout)
    ctx.strokeStyle = theme.textSub;
    ctx.lineWidth   = Math.round(W * 0.0015);
    ctx.globalAlpha = 0.5;
    for (const ly of [cy - r * 0.4, cy, cy + r * 0.4]) {
      ctx.beginPath(); ctx.moveTo(Math.round(W * 0.03), ly); ctx.lineTo(cx - r - Math.round(W * 0.04), ly); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + r + Math.round(W * 0.04), ly); ctx.lineTo(Math.round(W * 0.97), ly); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Circular clip + photo
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if (ph(0)) {
      await drawPhoto(ctx, ph(0), cx - r, cy - r, r * 2, r * 2);
    } else {
      ctx.fillStyle = photoBg ?? "#E5E7EB";
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    ctx.restore();

    // Circle border
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth   = Math.round(W * 0.005);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

    // ── Decorative title below circle (matches React: horizontal rule + ❀ + italic year) ──
    const divY      = cy + r + Math.round(H * 0.018);
    const ruleGap   = Math.round(W * 0.08);
    // Rule lines
    ctx.strokeStyle = theme.textSub; ctx.lineWidth = Math.round(H * 0.001); ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.moveTo(Math.round(W * 0.08), divY); ctx.lineTo(cx - ruleGap, divY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + ruleGap, divY); ctx.lineTo(Math.round(W * 0.92), divY); ctx.stroke();
    ctx.globalAlpha = 1;
    // ❀ symbol
    ctx.fillStyle = theme.textSub; ctx.font = `${Math.round(W * 0.03)}px Arial, sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("❀", cx, divY);
    // Year / title
    const yrFontSize = Math.round(W * 0.05);
    const yrY        = divY + Math.round(H * 0.024);
    ctx.fillStyle = theme.accent; ctx.font = `italic ${yrFontSize}px Georgia, serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.fillText(calendarTitle || String(headerYear), cx, yrY);
    if (calendarTitle) {
      ctx.fillStyle = theme.textSub; ctx.font = `${Math.round(W * 0.02)}px Arial, sans-serif`;
      ctx.fillText(String(headerYear), cx, yrY + yrFontSize + Math.round(H * 0.004));
    }
    photoEndY = yrY + yrFontSize + (calendarTitle ? Math.round(W * 0.03) : 0) + Math.round(H * 0.014);

  } else if (templateId === "a4-elegant" || templateId === "a4-elegant-silver") {
    // Framed photo with double border, top 28% of page
    photoEndY = Math.round(H * 0.28);
    const marginX  = Math.round(W * 0.08);
    const marginY  = holeTop; // matches browser "margin: 5cqw 8cqw 0" (was H*0.02 ≈ 2cqw)
    const frameW   = W - marginX * 2;
    const frameH   = photoEndY - marginY * 2;
    const outerPad = Math.round(W * 0.014);

    // Outer decorative frame
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth   = Math.round(W * 0.0035);
    ctx.strokeRect(marginX - outerPad, marginY - Math.round(H * 0.007),
                   frameW + outerPad * 2, frameH + Math.round(H * 0.014));
    ctx.globalAlpha = 0.35;
    ctx.strokeRect(marginX - outerPad * 0.45, marginY - Math.round(H * 0.003),
                   frameW + outerPad * 0.9, frameH + Math.round(H * 0.006));
    ctx.globalAlpha = 1;

    if (ph(0)) {
      await drawPhoto(ctx, ph(0), marginX, marginY, frameW, frameH);
    } else {
      ctx.fillStyle = photoBg ?? "#D1D5DB";
      ctx.fillRect(marginX, marginY, frameW, frameH);
    }

  } else if (templateId === "a4-family" || templateId === "a4-family-dark") {
    // React layout: family name header → photo → divider → month grid (no title band after)
    const mx       = Math.round(W * 0.06);
    const headerH  = Math.round(H * 0.14); // 5cqw top + 7cqw title + 2.5cqw year ≈ 14.5cqw
    const famName  = (calendarTitle || "The Family").toUpperCase();
    const photoH   = Math.round(H * 0.226); // 32cqw = 32% × 210 = 67.2mm → /297 = 0.226

    // Family name
    ctx.fillStyle    = theme.text;
    ctx.font         = `bold ${Math.round(headerH * 0.42)}px Georgia, serif`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(famName, W / 2, Math.round(headerH * 0.42));

    // Year below
    ctx.fillStyle = theme.textSub;
    ctx.font      = `${Math.round(headerH * 0.19)}px Arial, sans-serif`;
    ctx.fillText(String(headerYear), W / 2, Math.round(headerH * 0.76));

    // Photo
    if (ph(0)) {
      await drawPhoto(ctx, ph(0), mx, headerH, W - 2 * mx, photoH);
    } else {
      ctx.fillStyle = photoBg ?? "#E5E7EB";
      ctx.fillRect(mx, headerH, W - 2 * mx, photoH);
    }

    // Thin divider line after photo (0.4cqw)
    const divH = Math.round(H * 0.0014);
    ctx.fillStyle = templateId === "a4-family-dark" ? "#2A2A2A" : "#E5E7EB";
    ctx.fillRect(mx, headerH + photoH + Math.round(H * 0.007), W - 2 * mx, divH);

    photoEndY = headerH + photoH + Math.round(H * 0.007) + divH;

  } else if (templateId === "a4-modern") {
    // Full-width photo with gradient overlay + text at bottom, top 30% of page
    photoEndY = Math.round(H * 0.30);

    if (ph(0)) {
      await drawPhoto(ctx, ph(0), 0, holeTop, W, photoEndY - holeTop);
    } else {
      ctx.fillStyle = photoBg ?? "#D1D5DB";
      ctx.fillRect(0, holeTop, W, photoEndY - holeTop);
    }

    // Gradient overlay
    const gradH = Math.round(photoEndY * 0.5);
    const grad  = ctx.createLinearGradient(0, photoEndY - gradH, 0, photoEndY);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.65)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, photoEndY - gradH, W, gradH);

    // Year + title overlay on photo
    ctx.fillStyle    = "#FFFFFF";
    ctx.font         = `bold ${Math.round(photoEndY * 0.1)}px Georgia, serif`;
    ctx.textAlign    = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(headerText, Math.round(W * 0.04), photoEndY - Math.round(photoEndY * 0.07));

  } else if (templateId === "a4-creative" || templateId === "a4-creative-light") {
    // Full-width photo strip (36cqw = 36%×210mm = 75.6mm) + diagonal accent below
    const stripH = Math.round(H * 0.254); // 75.6mm as fraction of 297mm height
    photoEndY    = Math.round(H * 0.33);  // includes strip + diagonal accent area

    if (ph(0)) {
      await drawPhoto(ctx, ph(0), 0, holeTop, W, stripH - holeTop);
    } else {
      ctx.fillStyle = photoBg ?? "#D1D5DB";
      ctx.fillRect(0, holeTop, W, stripH - holeTop);
    }

    // Diagonal accent fill below strip
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.moveTo(0, stripH);
    ctx.lineTo(W * 0.42, stripH);
    ctx.lineTo(W * 0.56, photoEndY);
    ctx.lineTo(0, photoEndY);
    ctx.closePath();
    ctx.fill();

    // Lighter accent parallelogram
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(W * 0.4, stripH);
    ctx.lineTo(W * 0.54, stripH);
    ctx.lineTo(W * 0.68, photoEndY);
    ctx.lineTo(W * 0.54, photoEndY);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

  } else {
    // Default: a4-minimalist / a4-minimalist-dark — full-width banner
    photoEndY = Math.round(H * 0.27);

    if (ph(0)) {
      await drawPhoto(ctx, ph(0), 0, holeTop, W, photoEndY - holeTop);
    } else {
      ctx.fillStyle = photoBg ?? "#D1D5DB";
      ctx.fillRect(0, holeTop, W, photoEndY - holeTop);
    }
  }

  // ── TITLE / YEAR BAND (below photo area; skipped for a4-modern and a4-family which handle their own titles) ──
  const noTitleBand = templateId === "a4-modern"
    || templateId === "a4-family" || templateId === "a4-family-dark"
    || templateId === "a4-floral" || templateId === "a4-floral-rose";
  const titleBandH  = Math.round(H * 0.045);
  if (!noTitleBand) {
    // Italic text + thin divider (matches React's styled text approach for all templates)
    const titleFontSize  = Math.round(titleBandH * 0.56);
    const titleText      = calendarTitle || String(headerYear);
    const secondaryText  = calendarTitle ? String(headerYear) : "";
    const lpad           = Math.round(W * 0.055);
    const textY          = photoEndY + Math.round(H * 0.007);

    ctx.fillStyle    = theme.accent;
    ctx.font         = `italic ${titleFontSize}px Georgia, serif`;
    ctx.textAlign    = "left";
    ctx.textBaseline = "top";
    ctx.fillText(titleText, lpad, textY);

    if (secondaryText) {
      const secFontSize = Math.round(titleFontSize * 0.52);
      const mainW       = ctx.measureText(titleText).width;
      ctx.fillStyle     = theme.text;
      ctx.font          = `${secFontSize}px Arial, sans-serif`;
      ctx.fillText(secondaryText, lpad + mainW + Math.round(W * 0.018), textY + (titleFontSize - secFontSize));
    }

    // Thin accent divider
    const divY = textY + titleFontSize + Math.round(H * 0.004);
    ctx.strokeStyle  = theme.accent;
    ctx.globalAlpha  = 0.3;
    ctx.lineWidth    = Math.round(H * 0.0013);
    ctx.beginPath();
    ctx.moveTo(lpad, divY);
    ctx.lineTo(W - lpad, divY);
    ctx.stroke();
    ctx.globalAlpha  = 1;
  }
  const gridStartY = photoEndY + (noTitleBand ? 0 : titleBandH) + Math.round(H * 0.006);

  // ── 4-COL × 3-ROW DATE-ONLY MONTH GRID (matches CalendarA4Page.tsx MonthGrid) ──
  const isCreative = templateId === "a4-creative" || templateId === "a4-creative-light";
  const cols  = 4;
  const rows  = 3;
  const mgnX  = Math.round(W * 0.018);
  const mgnY  = Math.round(H * 0.006);
  const gapX  = Math.round(W * 0.012);
  const gapY  = Math.round(H * 0.007);
  // Reserve bottom clearance matching browser bottom padding:
  // a4-floral needs 18cqw for the corner art zone; all others need a minimum 4cqw margin.
  const bottomClearance = (templateId === "a4-floral" || templateId === "a4-floral-rose")
    ? Math.round(W * 0.18)
    : Math.round(W * 0.04);
  const availH = H - gridStartY - mgnY - bottomClearance;
  const cellW = Math.round((W - mgnX * 2 - gapX * (cols - 1)) / cols);
  const cellH = Math.round((availH - gapY * (rows - 1)) / rows);

  for (let i = 0; i < 12; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const { month, year } = monthsMap[i] ?? { month: i, year: headerYear };
    const cx = mgnX + col * (cellW + gapX);
    const cy = gridStartY + mgnY + row * (cellH + gapY);

    // Cell background: only creative variants have an explicit cell bg in React
    if (isCreative) {
      ctx.fillStyle = theme.cellBg;
      ctx.fillRect(cx, cy, cellW, cellH);
    }

    let calTop: number;
    let calH: number;

    if (isCreative) {
      // Filled colored band + white bold text (matches React creative variant)
      const bandH = Math.round(cellH * 0.19);
      ctx.fillStyle    = theme.accent;
      ctx.fillRect(cx, cy, cellW, bandH);
      ctx.fillStyle    = "#FFFFFF";
      ctx.font         = `bold ${Math.round(bandH * 0.52)}px Arial, sans-serif`;
      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(months[month].slice(0, 3).toUpperCase(), cx + cellW / 2, cy + bandH / 2);
      calTop = cy + bandH;
      calH   = cellH - bandH;
    } else {
      // Plain colored text (matches React MiniMonth for all other templates)
      const monthFontSize = Math.round(cellH * 0.095);
      const monthNameH    = Math.round(cellH * 0.17);
      ctx.fillStyle    = theme.accent;
      ctx.font         = `600 ${monthFontSize}px Arial, sans-serif`;
      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(months[month].slice(0, 3).toUpperCase(), cx + cellW / 2, cy + monthNameH / 2);
      calTop = cy + monthNameH;
      calH   = cellH - monthNameH;
    }

    // Date grid
    const colW = cellW / 7;
    const rowH = calH / 7.5;
    drawCalGrid(
      ctx, month, year,
      specialDates[i] ?? [],
      cx, calTop, colW, rowH,
      theme.accent, theme.text, Math.round(rowH * 0.6), weekStart
    );
  }

  // ── Floral corner decorations (drawn last so they overlay the grid near corners) ──
  if (templateId === "a4-floral" || templateId === "a4-floral-rose") {
    const size  = Math.round(W * 0.18); // 18cqw = 37.8mm
    const s     = size / 70;            // scale: 1 SVG unit → canvas pixels
    drawFloralCorner(ctx, 0, 0,  1,  1, s); // top-left
    drawFloralCorner(ctx, W, 0, -1,  1, s); // top-right (mirror X)
    drawFloralCorner(ctx, 0, H,  1, -1, s); // bottom-left (mirror Y)
    drawFloralCorner(ctx, W, H, -1, -1, s); // bottom-right (mirror X+Y)
  }

  sharpenCanvas(ctx);
  return canvas.toDataURL("image/jpeg", 0.98);
}

// ── Export ────────────────────────────────────────────────────────────────────

export async function exportCalendarPdf(settings: CalPdfSettings): Promise<void>;
/** @deprecated Pass a CalPdfSettings object instead. */
export async function exportCalendarPdf(
  photos: MonthPhoto[],
  templateId: string,
  size: Size,
  year?: number,
  formatId?: string,
  specialDates?: Record<number, number[]>
): Promise<void>;
export async function exportCalendarPdf(
  photosOrSettings: MonthPhoto[] | CalPdfSettings,
  templateId?: string,
  size?: Size,
  year = 2027,
  formatId = "easel",
  specialDates: Record<number, number[]> = {}
): Promise<void> {
  let photos: Array<MonthPhoto | null>;
  let tmpl: string;
  let sz: Size;
  let monthsMap: Array<{ month: number; year: number }>;
  let fmtId: string;
  let specDates: Record<number, number[]>;
  let weekStart: 0 | 1;
  let calendarTitle: string;
  let coverPhoto: MonthPhoto | null | undefined;
  let coverYear: number;
  let accentColorOpt: string | undefined;
  let photoBgOpt: string | undefined;

  if (Array.isArray(photosOrSettings)) {
    photos        = photosOrSettings;
    tmpl          = templateId!;
    sz            = size!;
    fmtId         = formatId;
    specDates     = specialDates;
    accentColorOpt = undefined;
    photoBgOpt     = undefined;
    weekStart     = 0;
    calendarTitle = "";
    monthsMap     = photos.map((_, i) => ({ month: i, year }));
    coverPhoto    = undefined;
    coverYear     = year;
  } else {
    const s       = photosOrSettings;
    photos        = s.photos;
    tmpl          = s.templateId;
    sz            = s.size;
    fmtId         = s.formatId ?? "easel";
    specDates     = s.specialDates ?? {};
    weekStart     = s.weekStart ?? 0;
    calendarTitle = s.calendarTitle ?? "";
    monthsMap     = s.monthsMap;
    coverPhoto     = s.coverPhoto ?? null;
    coverYear      = s.coverYear ?? (s.monthsMap[0]?.year ?? year);
    accentColorOpt = s.accentColor;
    photoBgOpt     = s.photoBg;
  }

  // A4: single-page annual calendar — all 12 months on one page
  if (tmpl.startsWith("a4-")) {
    const a4Dims: [number, number] = [sz.widthMm + BLEED * 2, sz.heightMm + BLEED * 2];
    const pdf = new jsPDF({ unit: "mm", format: a4Dims, orientation: "portrait" });
    const data = await drawA4Page(tmpl, photos, monthsMap, specDates, weekStart, calendarTitle, accentColorOpt, photoBgOpt);
    pdf.addImage(data, "JPEG", 0, 0, a4Dims[0], a4Dims[1]);
    const firstYear = monthsMap[0]?.year ?? year;
    pdf.save(`calendar-a4-${firstYear}-${tmpl}.pdf`);
    return;
  }

  const isLandscape = LANDSCAPE_TEMPLATES.has(tmpl);
  const page: [number, number] = isLandscape
    ? [sz.heightMm + BLEED * 2, sz.widthMm  + BLEED * 2]
    : [sz.widthMm  + BLEED * 2, sz.heightMm + BLEED * 2];
  const coverPage: [number, number] = isLandscape
    ? [sz.heightMm + BLEED * 2, sz.widthMm  + BLEED * 2]
    : [sz.widthMm  + BLEED * 2, sz.heightMm + BLEED * 2];
  const orientation = isLandscape ? "landscape" : "portrait";

  const pdf = new jsPDF({ unit: "mm", format: coverPage, orientation });

  // Cover page — orientation matches monthly pages
  if (coverPhoto !== undefined) {
    const coverData = await drawCover(coverPhoto, calendarTitle, coverYear, sz, fmtId, templateId);
    pdf.addImage(coverData, "JPEG", 0, 0, coverPage[0], coverPage[1]);
  }

  for (const [slot, photo] of photos.entries()) {
    const { month, year: pageYear } = monthsMap[slot] ?? { month: slot, year };
    const isFirstPage = slot === 0 && coverPhoto === undefined;
    if (!isFirstPage) pdf.addPage(page, orientation);
    const data = await drawMonth(
      photo, month, pageYear, tmpl, sz, fmtId,
      specDates[slot] ?? [], weekStart, calendarTitle, accentColorOpt, photoBgOpt
    );
    pdf.addImage(data, "JPEG", 0, 0, page[0], page[1]);
  }

  const firstYear = monthsMap[0]?.year ?? year;
  pdf.save(`calendar-${firstYear}-${sz.id}-${tmpl}.pdf`);
}

/** Same as exportCalendarPdf but returns a Blob instead of triggering a download. */
export async function exportCalendarPdfBlob(
  settings: CalPdfSettings,
  onProgress?: (done: number, total: number) => void
): Promise<Blob> {
  const {
    photos, templateId: tmpl, size: sz,
    monthsMap, formatId: fmtId = "easel",
    specialDates: specDates = {}, weekStart = 0, calendarTitle = "",
    coverPhoto, coverYear = monthsMap[0]?.year ?? 2027,
    accentColor: accentColorOpt, photoBg: photoBgOpt,
  } = settings;

  // A4: single-page annual calendar
  if (tmpl.startsWith("a4-")) {
    const a4Dims: [number, number] = [sz.widthMm + BLEED * 2, sz.heightMm + BLEED * 2];
    const pdf = new jsPDF({ unit: "mm", format: a4Dims, orientation: "portrait" });
    const data = await drawA4Page(tmpl, photos, monthsMap, specDates, weekStart, calendarTitle, accentColorOpt, photoBgOpt);
    pdf.addImage(data, "JPEG", 0, 0, a4Dims[0], a4Dims[1]);
    onProgress?.(1, 1);
    return pdf.output("blob");
  }

  const isLandscape = LANDSCAPE_TEMPLATES.has(tmpl);
  const page: [number, number] = isLandscape
    ? [sz.heightMm + BLEED * 2, sz.widthMm  + BLEED * 2]
    : [sz.widthMm  + BLEED * 2, sz.heightMm + BLEED * 2];
  const orientation = isLandscape ? "landscape" : "portrait";

  const pdf = new jsPDF({ unit: "mm", format: page, orientation });
  const totalPages = photos.length + (coverPhoto ? 1 : 0);
  let done = 0;

  if (coverPhoto) {
    const coverData = await drawCover(coverPhoto, calendarTitle, coverYear, sz, fmtId, tmpl);
    pdf.addImage(coverData, "JPEG", 0, 0, page[0], page[1]);
    onProgress?.(++done, totalPages);
  }

  for (const [slot, photo] of photos.entries()) {
    const { month, year: pageYear } = monthsMap[slot] ?? { month: slot, year: coverYear };
    const isFirstPage = slot === 0 && !coverPhoto;
    if (!isFirstPage) pdf.addPage(page, orientation);
    const data = await drawMonth(
      photo, month, pageYear, tmpl, sz, fmtId,
      specDates[slot] ?? [], weekStart, calendarTitle, accentColorOpt, photoBgOpt
    );
    pdf.addImage(data, "JPEG", 0, 0, page[0], page[1]);
    onProgress?.(++done, totalPages);
  }

  return pdf.output("blob");
}
