import { jsPDF } from "jspdf";
import { months, LANDSCAPE_TEMPLATES } from "@/components/CalendarPage";
import type { Crop } from "@/components/PhotoEditor";
import type { Size } from "@/data/sizes";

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
};

const DPI   = 300;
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
  const image   = await createImageBitmap(photo.file);
  const { crop } = photo;
  const scale   = Math.max(w / image.width, h / image.height);
  const dw      = image.width  * scale;
  const dh      = image.height * scale;
  const originX = (w * crop.x) / 100;
  const originY = (h * crop.y) / 100;
  const left    = originX + crop.zoom * (((w - dw) * crop.x) / 100 - originX);
  const top     = originY + crop.zoom * (((h - dh) * crop.y) / 100 - originY);

  ctx.save();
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

    ctx.fillStyle = textColor;
    ctx.fillText(String(day), cx, cy);

    if (specialDates.includes(day)) {
      ctx.fillStyle = "#f43f5e";
      ctx.font = `${fontSize * 0.6}px Arial, sans-serif`;
      ctx.fillText("♥", cx, cy + fontSize * 0.65);
      ctx.fillStyle = textColor;
      ctx.font = `${fontSize}px Arial, sans-serif`;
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
    case "mini-film":
      return { variant: "dark",       bg: "#111111", accent: "#D4A017", textPrimary: "#FFFFFF", textSecondary: "#D4A017", fontFamily: mono  };
    case "mini-stamp":
      return { variant: "standard",   bg: "#FFF8EE", accent: "#1E3A5F", textPrimary: "#1E3A5F", textSecondary: "#2D5986", fontFamily: sans  };
    case "mini-arch":
      return { variant: "standard",   bg: "#FFFFFF", accent: "#6B21A8", textPrimary: "#6B21A8", textSecondary: "#9333EA", fontFamily: serif };
    case "mini-polar":
      return { variant: "standard",   bg: "#FAFAF8", accent: "#78716C", textPrimary: "#292524", textSecondary: "#78716C", fontFamily: serif };
    case "mini-neon":
      return { variant: "dark",       bg: "#0D1B2A", accent: "#2DD4BF", textPrimary: "#FFFFFF", textSecondary: "#2DD4BF", fontFamily: sans  };
    case "std-story":
      return { variant: "standard",   bg: "#FFFFFF", accent: "#9B2335", textPrimary: "#9B2335", textSecondary: "#A8A29E", fontFamily: serif };
    case "std-luxe":
      return { variant: "standard",   bg: "#FEFDF9", accent: "#8B6914", textPrimary: "#8B6914", textSecondary: "#A8A29E", fontFamily: serif };
    case "std-journal":
      return { variant: "standard",   bg: "#FEF6E8", accent: "#1A237E", textPrimary: "#1A237E", textSecondary: "#3949AB", fontFamily: sans  };
    case "std-cover":
      return { variant: "full-bleed", bg: "#000000", accent: "#F0C040", textPrimary: "#FFFFFF", textSecondary: "#F0C040", fontFamily: serif };
    case "std-stack":
      return { variant: "standard",   bg: "#F2F0EB", accent: "#3B4C5C", textPrimary: "#3B4C5C", textSecondary: "#94A3B8", fontFamily: serif };
    case "std-type":
      return { variant: "standard",   bg: "#F9F9F7", accent: "#111111", textPrimary: "#111111", textSecondary: "#6B7280", fontFamily: sans  };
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
  const c = ctx; // non-null alias for use inside closures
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

  return canvas.toDataURL("image/jpeg", 0.92);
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
  calendarTitle = ""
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
  else if (templateId === "mini-memory") {
    const accent = "#C1440E";
    ctx.fillStyle = "#FDFAF5";
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F5F5F0", "#D1A090", 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = 82 * u;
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
    drawCalGrid(ctx, month, year, specialDates, 4 * u, calTop + 6 * u, cellW, 5 * u, accent, "#44403C", 3.5 * u, weekStart);
  }

  // ── MINI-FILM (portrait) ──────────────────────────────────────────────────────
  else if (templateId === "mini-film") {
    const amber = "#D4A017";
    const stripW = 11 * u;
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, width, height);
    // Side strips
    ctx.fillStyle = "#1A1A1A";
    ctx.fillRect(0, 0, stripW, height);
    ctx.fillRect(width - stripW, 0, stripW, height);
    // Sprocket holes
    ctx.fillStyle = "#0A0A0A";
    for (let yPos = 6 * u; yPos < height - 4 * u; yPos += 14 * u) {
      for (const sx of [stripW / 2, width - stripW / 2]) {
        ctx.beginPath();
        ctx.arc(sx, yPos, 2.5 * u, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#374151", "#6B7280", 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = 90 * u;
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
    drawCalGrid(ctx, month, year, specialDates, stripW + 3 * u, calTop + 11 * u, cellW, 5.5 * u, amber, "#D6D3D1", 3.3 * u, weekStart);
  }

  // ── MINI-STAMP (landscape) ────────────────────────────────────────────────────
  else if (templateId === "mini-stamp") {
    const navy = "#1E3A5F";
    const navyMid = "#2D5986";
    ctx.fillStyle = "#FFF8EE";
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
  else if (templateId === "mini-arch") {
    const violet = "#6B21A8";
    const violetMid = "#9333EA";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F3E8FF", violetMid, 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = 88 * u;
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
    drawCalGrid(ctx, month, year, specialDates, 5 * u, calTop + 16 * u, cellW, 5.5 * u, violet, "#292524", 3.5 * u, weekStart);
  }

  // ── MINI-POLAR (portrait) ─────────────────────────────────────────────────────
  else if (templateId === "mini-polar") {
    const ink = "#292524";
    ctx.fillStyle = "#FAFAF8";
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F0EDE8", "#A8A29E", 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const marginX = 8 * u;
    const photoW = width - marginX * 2;
    const photoH = 78 * u;
    const photoY = topOff + 8 * u;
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
    drawCalGrid(ctx, month, year, specialDates, marginX, calTop + (calendarTitle ? 15 : 12) * u, cellW, 5 * u, "#78716C", ink, 3.2 * u, weekStart);
  }

  // ── MINI-NEON (landscape) ─────────────────────────────────────────────────────
  else if (templateId === "mini-neon") {
    const teal = "#2DD4BF";
    ctx.fillStyle = "#0D1B2A";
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

  // ── STD-STORY (portrait) ──────────────────────────────────────────────────────
  else if (templateId === "std-story") {
    const rose = "#9B2335";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F5F5F5", "#C0A0A8", 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = 80 * u;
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
  else if (templateId === "std-luxe") {
    const gold = "#8B6914";
    const goldLight = "#F5E6C0";
    ctx.fillStyle = "#FEFDF9";
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, goldLight, gold, 0.8 * u);
    const topOff = isRingBound ? 9 * u : 5 * u;
    const marginX = 6 * u;
    const photoW = width - marginX * 2;
    const photoH = 78 * u;
    const photoY = topOff;
    // Gold frame then photo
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
  else if (templateId === "std-journal") {
    const ink = "#1A237E";
    const inkMid = "#3949AB";
    const lineC = "#E8DCC8";
    ctx.fillStyle = "#FEF6E8";
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 3.5 * u, 2 * u, "#FEF6E8", ink, 0.8 * u);
    const topOff = isRingBound ? 7 * u : 0;
    const photoW = width * 0.52;
    const margin = 3 * u;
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
  else if (templateId === "std-cover") {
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
    ctx.fillStyle = "#F0C040";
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
    drawCalGrid(ctx, month, year, specialDates, 4 * u, gridTop, cellW, 3.8 * u, "#F0C040", "rgba(255,255,255,0.9)", 2.3 * u, weekStart);
  }

  // ── STD-STACK (portrait) ──────────────────────────────────────────────────────
  else if (templateId === "std-stack") {
    const slate = "#3B4C5C";
    const slateLight = "#94A3B8";
    ctx.fillStyle = "#F2F0EB";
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
    ctx.fillStyle = "#ffffff";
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
  else if (templateId === "std-type") {
    const ink = "#111111";
    ctx.fillStyle = "#F9F9F7";
    ctx.fillRect(0, 0, width, height);
    if (isRingBound) ringHoles(ctx, width, 4.5 * u, 2.5 * u, "#F0F0EE", "#888", 0.8 * u);
    const topOff = isRingBound ? 9 * u : 0;
    const photoH = 65 * u;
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
    ctx.fillStyle = "#6B7280";
    ctx.font = `${2.5 * u}px monospace`;
    ctx.textAlign = "right";
    ctx.fillText(String(year), width - 5 * u, calTop + 1.5 * u);
    if (calendarTitle) {
      ctx.fillStyle = "#6B7280";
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
    const isVintage  = templateId === "vintage";
    const accent     = isVintage ? "#92400E" : "#DB2777";
    const accentSoft = isVintage ? "#D97706" : "#F472B6";
    const bg         = isVintage ? "#FFFBEB" : "#FFF0F7";
    const photoBg    = isVintage ? "#FDE68A" : "#FCE7F3";

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    if (isRingBound) {
      ringHoles(ctx, width, 5.5 * u, 2.5 * u, photoBg, accentSoft, 0.8 * u);
    }

    const topOff  = isRingBound ? 11 * u : 3 * u;
    const photoX  = 5 * u;
    const photoW  = width - 10 * u;
    const photoH  = 52 * u;
    const photoY  = topOff;
    const cornerR = 6 * u;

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

  return canvas.toDataURL("image/jpeg", 0.92);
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

  if (Array.isArray(photosOrSettings)) {
    photos        = photosOrSettings;
    tmpl          = templateId!;
    sz            = size!;
    fmtId         = formatId;
    specDates     = specialDates;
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
    coverPhoto    = s.coverPhoto ?? null;
    coverYear     = s.coverYear ?? (s.monthsMap[0]?.year ?? year);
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
      specDates[slot] ?? [], weekStart, calendarTitle
    );
    pdf.addImage(data, "JPEG", 0, 0, page[0], page[1]);
  }

  const firstYear = monthsMap[0]?.year ?? year;
  pdf.save(`calendar-${firstYear}-${sz.id}-${tmpl}.pdf`);
}
