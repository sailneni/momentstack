import { jsPDF } from "jspdf";
import type { Design } from "@/components/DesignControls";
import type { Crop } from "@/components/PhotoEditor";
import type { Size } from "@/data/sizes";
import { sharpenCanvas } from "@/lib/canvasSharpen";

type PrintPhoto = { file: File; crop: Crop; design: Design };

const DPI = 1200;
const BLEED = 3; // mm
const toPx = (mm: number) => Math.round((mm / 25.4) * DPI);

// [top%, side%, bottom%] as percentage of print width — matches PrintFrame layout
const paddings: Record<string, number[]> = {
  polaroid:       [6,  6,  3],
  film:           [0,  0,  0],
  minimal:        [3,  3,  1],
  retro:          [5,  5,  2],
  scrapbook:      [10, 8,  3],
  pastel:         [5,  5,  2],
  cute:           [7,  7,  3],
  travel:         [4,  4,  2],
  "bow-heart":    [6,  6,  3],
  "heart-simple": [6,  6,  3],
  "color-frame":  [8,  8,  4],
};

function captionFontParts(
  templateId: string,
  captionStyle: string
): { pre: string; family: string } {
  if (captionStyle === "modern")     return { pre: "500",    family: "Arial, Helvetica, sans-serif" };
  if (captionStyle === "script")     return { pre: "italic", family: "'Brush Script MT', cursive" };
  if (captionStyle === "minimal")    return { pre: "300",    family: "Arial, Helvetica, sans-serif" };
  if (captionStyle === "typewriter") return { pre: "normal", family: "Courier New, Courier, monospace" };
  if (captionStyle === "bold")       return { pre: "700",    family: "Arial, Helvetica, sans-serif" };
  if (templateId === "film" || templateId === "travel")
    return { pre: "normal", family: "Consolas, monospace" };
  return { pre: "italic", family: "Georgia, serif" };
}

const bgColors: Record<string, string> = {
  "bow-heart": "#fdf8f0",
};

async function drawPrint(
  photo: PrintPhoto,
  templateId: string,
  size: Size
) {
  const width  = toPx(size.widthMm);
  const height = toPx(size.heightMm);
  const bleed  = toPx(BLEED);
  const u = width / 100;

  const canvas = document.createElement("canvas");
  canvas.width  = width  + bleed * 2;
  canvas.height = height + bleed * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.fillStyle = bgColors[templateId] ?? photo.design.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(bleed, bleed);

  const [top, side, bottom] = (paddings[templateId] ?? paddings.polaroid).map(
    (v) => v * u
  );
  const strip  = templateId === "film" ? 11 * u : 0;
  const extra  = templateId === "film" ? bleed : 0;
  const capAtTop = photo.design.captionPosition === "top" && templateId !== "travel";
  const x = side - extra;
  const y = strip + top + (capAtTop ? 16 * u : 0);
  const w = width  - side * 2 + extra * 2;
  const h = height - strip * 2 - top - bottom - 16 * u;

  const image = await createImageBitmap(photo.file, { colorSpaceConversion: "none" });
  const { crop } = photo;
  const photoRotation = crop.rotation ?? 0;
  const needsSwap = photoRotation === 90 || photoRotation === 270;
  // For 90°/270°, image effectively fills the transposed area
  const fillW = needsSwap ? h : w;
  const fillH = needsSwap ? w : h;
  const scale   = Math.max(fillW / image.width, fillH / image.height);
  const dw      = image.width  * scale;
  const dh      = image.height * scale;
  const originX = (fillW * crop.x) / 100;
  const originY = (fillH * crop.y) / 100;
  const left    = originX + crop.zoom * (((fillW - dw) * crop.x) / 100 - originX);
  const imgTop  = originY + crop.zoom * (((fillH - dh) * crop.y) / 100 - originY);

  ctx.save();
  if (templateId === "scrapbook") {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate((-2 * Math.PI) / 180);
    ctx.translate(-(x + w / 2), -(y + h / 2));
    ctx.shadowColor   = "rgba(0,0,0,0.25)";
    ctx.shadowBlur    = 3 * u;
    ctx.shadowOffsetY = u;
    ctx.fillStyle     = "#e7e5e4";
    ctx.fillRect(x, y, w, h);
    ctx.shadowColor   = "transparent";
  }

  const radius = photo.design.photoCorners === "rounded" ? 8 * u : 0;

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();

  // Apply user rotation around photo area centre
  if (photoRotation !== 0) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate((photoRotation * Math.PI) / 180);
    ctx.translate(-(x + w / 2), -(y + h / 2));
  }

  // Draw with potentially-swapped offsets
  const drawX = needsSwap ? x + (w - fillW) / 2 + left : x + left;
  const drawY = needsSwap ? y + (h - fillH) / 2 + imgTop : y + imgTop;
  ctx.drawImage(image, drawX, drawY, dw * crop.zoom, dh * crop.zoom);
  ctx.restore();
  image.close();

  const capStyle = photo.design.captionStyle ?? "classic";
  const { pre, family } = captionFontParts(templateId, capStyle);
  const caption = photo.design.caption;
  const isUppercase = capStyle === "minimal" || templateId === "film" || templateId === "travel";
  const capColor = photo.design.captionColor ?? "#292524";
  const capSizeU = photo.design.captionSize === "small" ? 4 : photo.design.captionSize === "large" ? 8 : 6;
  ctx.fillStyle    = capColor;
  ctx.font         = `${pre} ${capSizeU * u}px ${family}`;
  ctx.textAlign    = "center";
  ctx.textBaseline = "middle";
  if (isUppercase)
    ctx.letterSpacing = `${0.6 * u}px`;
  const captionCenterY = capAtTop
    ? strip + top + 8 * u
    : height - strip - bottom - 8 * u;
  ctx.fillText(
    isUppercase ? caption.toUpperCase() : caption,
    width / 2,
    captionCenterY
  );
  ctx.letterSpacing = "0px";

  if (templateId === "film") {
    ctx.fillStyle = "#1c1917";
    ctx.fillRect(-bleed, -bleed, canvas.width, strip + bleed);
    ctx.fillRect(-bleed, height - strip, canvas.width, strip + bleed);
    ctx.fillStyle = "#f5f5f4";
    for (const holeY of [3 * u, height - 8 * u]) {
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.roundRect(((i + 0.5) * width) / 7 - 3.5 * u, holeY, 7 * u, 5 * u, u);
        ctx.fill();
      }
    }
    // Film frame numbers rotated 90°
    ctx.fillStyle = "rgba(245,245,244,0.4)";
    ctx.font = `normal ${3 * u}px Consolas, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 6; i++) {
      const nx = ((i + 0.5) * width) / 6;
      const label = `KK ${String(i + 1).padStart(2, "0")}A`;
      for (const ny of [7 * u, height - 7 * u]) {
        ctx.save();
        ctx.translate(nx, ny);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(label, 0, 0);
        ctx.restore();
      }
    }
  }

  if (templateId === "scrapbook") {
    ctx.translate(width / 2, 9 * u);
    ctx.rotate((3 * Math.PI) / 180);
    ctx.fillStyle = "rgba(252,211,77,0.7)";
    ctx.fillRect(-18 * u, -5 * u, 36 * u, 10 * u);
  }

  if (templateId === "cute") {
    ctx.fillStyle     = "#fb7185";
    ctx.textAlign     = "left";
    ctx.textBaseline  = "top";
    ctx.font          = `${10 * u}px serif`;
    ctx.fillText("♥", 2 * u, u);
    ctx.textAlign     = "right";
    ctx.textBaseline  = "bottom";
    ctx.font          = `${8 * u}px serif`;
    ctx.fillText("♥", width - 3 * u, height - 2 * u);
  }

  if (templateId === "travel") {
    // Dashed stamp border
    ctx.strokeStyle   = "#94a3b8";
    ctx.lineWidth     = 2 * u;
    ctx.setLineDash([4 * u, 2 * u]);
    ctx.strokeRect(3 * u, 3 * u, width - 6 * u, height - 6 * u);
    ctx.setLineDash([]);
  }

  if (templateId === "bow-heart") {
    // Gingham checkerboard pattern for bow
    const patSize = Math.max(8, Math.round(4 * u));
    const patCanvas = document.createElement("canvas");
    patCanvas.width  = patSize * 2;
    patCanvas.height = patSize * 2;
    const patCtx = patCanvas.getContext("2d")!;
    patCtx.fillStyle = "#c0392b";
    patCtx.fillRect(0, 0, patSize * 2, patSize * 2);
    patCtx.fillStyle = "rgba(255,255,255,0.65)";
    patCtx.fillRect(0, 0, patSize, patSize);
    patCtx.fillRect(patSize, patSize, patSize, patSize);
    const pattern = ctx.createPattern(patCanvas, "repeat")!;

    ctx.save();
    ctx.fillStyle = pattern;

    // Left wing
    ctx.save();
    ctx.translate(5 * u, 7 * u);
    ctx.rotate(-0.38);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7 * u, 4.5 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Right wing
    ctx.save();
    ctx.translate(20 * u, 7 * u);
    ctx.rotate(0.38);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7 * u, 4.5 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Left tail
    ctx.save();
    ctx.translate(10 * u, 13 * u);
    ctx.rotate(-0.2);
    ctx.fillRect(-2.5 * u, 0, 5 * u, 9 * u);
    ctx.restore();

    // Right tail
    ctx.save();
    ctx.translate(16 * u, 13 * u);
    ctx.rotate(0.2);
    ctx.fillRect(-2.5 * u, 0, 5 * u, 9 * u);
    ctx.restore();

    ctx.restore();

    // Center knot
    ctx.fillStyle = "#a01515";
    ctx.beginPath();
    ctx.ellipse(12.5 * u, 8 * u, 2.5 * u, 3 * u, 0, 0, Math.PI * 2);
    ctx.fill();

    // Painted heart bottom-right
    ctx.fillStyle   = "#c0392b";
    ctx.font        = `${13 * u}px serif`;
    ctx.textAlign   = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("♥", width - 3 * u, height - 2 * u);
  }

  if (templateId === "heart-simple") {
    ctx.fillStyle    = "#7a1515";
    ctx.font         = `${8 * u}px serif`;
    ctx.textAlign    = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("♥", width - 4 * u, height - 3 * u);
  }

  sharpenCanvas(ctx);
  return canvas.toDataURL("image/jpeg", 0.98);
}

/** Render photos in batches of 5, calling onProgress after each batch. */
async function renderBatched(
  photos: PrintPhoto[],
  templateId: string,
  size: Size,
  onProgress?: (done: number, total: number) => void
): Promise<string[]> {
  const BATCH = 5;
  const results: string[] = [];
  for (let i = 0; i < photos.length; i += BATCH) {
    const batch = photos.slice(i, i + BATCH);
    const data  = await Promise.all(batch.map((p) => drawPrint(p, templateId, size)));
    results.push(...data);
    onProgress?.(results.length, photos.length);
  }
  return results;
}

export async function exportRetroPdf(
  photos: PrintPhoto[],
  templateId: string,
  size: Size
) {
  const page  = [size.widthMm + BLEED * 2, size.heightMm + BLEED * 2];
  const pdf   = new jsPDF({ unit: "mm", format: page, orientation: "portrait" });
  const pages = await renderBatched(photos, templateId, size);
  for (const [index, data] of pages.entries()) {
    if (index > 0) pdf.addPage(page, "portrait");
    pdf.addImage(data, "JPEG", 0, 0, page[0], page[1]);
  }
  pdf.save(`polaroid-prints-${size.id}-${templateId}.pdf`);
}

export async function exportRetroPdfBlob(
  photos: PrintPhoto[],
  templateId: string,
  size: Size,
  onProgress?: (done: number, total: number) => void
): Promise<Blob> {
  const page  = [size.widthMm + BLEED * 2, size.heightMm + BLEED * 2];
  const pdf   = new jsPDF({ unit: "mm", format: page, orientation: "portrait" });
  const pages = await renderBatched(photos, templateId, size, onProgress);
  for (const [index, data] of pages.entries()) {
    if (index > 0) pdf.addPage(page, "portrait");
    pdf.addImage(data, "JPEG", 0, 0, page[0], page[1]);
  }
  return pdf.output("blob");
}
