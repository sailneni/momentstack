/**
 * Applies a 3×3 unsharp-mask convolution to every pixel of the canvas.
 * This compensates for the slight softening that inkjet printers introduce.
 *
 * amount: 0.3 = subtle, 0.5 = moderate (good for photo prints), 0.7 = strong
 */
export function sharpenCanvas(ctx: CanvasRenderingContext2D, amount = 0.5): void {
  const { width, height } = ctx.canvas;
  const imageData = ctx.getImageData(0, 0, width, height);
  const src = imageData.data;
  const dst = new Uint8ClampedArray(src.length);
  const w = width;
  const a = amount;
  const center = 1 + 4 * a;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * w + x) * 4;

      // Border pixels: copy unchanged (no neighbours on all sides)
      if (x === 0 || x === w - 1 || y === 0 || y === height - 1) {
        dst[i] = src[i]; dst[i + 1] = src[i + 1];
        dst[i + 2] = src[i + 2]; dst[i + 3] = src[i + 3];
        continue;
      }

      const t = ((y - 1) * w + x) * 4;
      const b = ((y + 1) * w + x) * 4;
      const l = (y * w + x - 1) * 4;
      const r = (y * w + x + 1) * 4;

      // Apply to R, G, B — leave alpha unchanged
      for (let c = 0; c < 3; c++) {
        dst[i + c] = Math.min(255, Math.max(0,
          center * src[i + c] - a * (src[t + c] + src[b + c] + src[l + c] + src[r + c])
        ));
      }
      dst[i + 3] = src[i + 3];
    }
  }

  imageData.data.set(dst);
  ctx.putImageData(imageData, 0, 0);
}
