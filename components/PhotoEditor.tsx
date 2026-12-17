"use client";

import { useCallback, type PointerEvent } from "react";
import { defaultDesign, type Design } from "@/components/DesignControls";
import PrintFrame from "@/components/PrintFrame";
import type { Size } from "@/data/sizes";

export type Crop = { x: number; y: number; zoom: number; rotation: number };

export const defaultCrop: Crop = { x: 50, y: 50, zoom: 1, rotation: 0 };

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));

export default function PhotoEditor({
  file,
  size,
  crop,
  onChange,
  design = defaultDesign,
  templateId = "polaroid",
  formatId = "individual",
}: {
  file: File;
  size: Size;
  crop: Crop;
  onChange: (crop: Crop) => void;
  design?: Design;
  templateId?: string;
  formatId?: string;
}) {
  const showImage = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const url = URL.createObjectURL(file);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file]
  );

  /* ── drag (rotation-aware movement vector) ──────────────────────── */
  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const r = crop.rotation;
    const rad = (-r * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const rawDx = event.movementX / box.width;
    const rawDy = event.movementY / box.height;
    const dx = rawDx * cos - rawDy * sin;
    const dy = rawDx * sin + rawDy * cos;
    onChange({
      ...crop,
      x: clamp(crop.x - dx * 100),
      y: clamp(crop.y - dy * 100),
    });
  }

  /* ── rotate (auto-zoom to cover frame after 90°/270° swap) ───────── */
  function rotate(dir: 1 | -1) {
    const r = (((crop.rotation) + dir * 90) % 360 + 360) % 360;
    const needsSwap = r === 90 || r === 270;
    const frameRatio = size.widthMm / size.heightMm; // e.g. 54/86 ≈ 0.63 (portrait)
    const minCover = needsSwap && frameRatio !== 1
      ? Math.max(frameRatio, 1 / frameRatio) // the larger ratio fills after swap
      : 1;
    onChange({ ...crop, rotation: r, zoom: clamp(Math.max(crop.zoom, minCover), 1, 3) });
  }

  const pct = Math.round(((crop.zoom - 1) / 2) * 100);

  return (
    <div className="mx-auto max-w-xs rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-100">
      {/* Drag-to-reposition preview */}
      <PrintFrame templateId={templateId} size={size} design={design} formatId={formatId}>
        <div
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={drag}
          className="absolute inset-0 cursor-move touch-none select-none overflow-hidden"
        >
          <img
            ref={showImage}
            alt={file.name}
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              objectPosition: `${crop.x}% ${crop.y}%`,
              transform: `rotate(${crop.rotation}deg) scale(${crop.zoom})`,
              transformOrigin: "center center",
            }}
          />
        </div>
      </PrintFrame>

      <p className="mt-1 text-center text-xs text-stone-400">
        Drag photo to reposition
      </p>

      {/* Rotate buttons */}
      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm text-stone-600">Rotate</span>
        <div className="flex gap-2">
          <button
            type="button"
            title="Rotate 90° left"
            onClick={() => rotate(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-500 transition-colors hover:border-rose-300 hover:text-rose-500"
          >
            ↺
          </button>
          <button
            type="button"
            title="Rotate 90° right"
            onClick={() => rotate(1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-500 transition-colors hover:border-rose-300 hover:text-rose-500"
          >
            ↻
          </button>
          {crop.rotation !== 0 && (
            <span className="flex items-center rounded-lg bg-stone-100 px-2 text-xs text-stone-500">
              {crop.rotation}°
            </span>
          )}
        </div>
      </div>

      {/* Zoom slider */}
      <label className="mt-3 block text-sm text-stone-600">
        <div className="flex items-center justify-between">
          <span>Zoom</span>
          <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-500">
            {crop.zoom.toFixed(1)}× {pct > 0 ? `(+${pct}%)` : ""}
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={crop.zoom}
          onChange={(e) => onChange({ ...crop, zoom: Number(e.target.value) })}
          className="mt-1 w-full accent-rose-400"
        />
      </label>

      {/* Position sliders */}
      <label className="mt-3 block text-sm text-stone-600">
        Left / right
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={crop.x}
          onChange={(e) => onChange({ ...crop, x: Number(e.target.value) })}
          className="mt-1 w-full accent-rose-400"
        />
      </label>
      <label className="mt-3 block text-sm text-stone-600">
        Up / down
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={crop.y}
          onChange={(e) => onChange({ ...crop, y: Number(e.target.value) })}
          className="mt-1 w-full accent-rose-400"
        />
      </label>

      <button
        type="button"
        onClick={() => onChange(defaultCrop)}
        className="mt-3 w-full rounded-lg border border-stone-200 py-1.5 text-sm text-stone-500 transition-colors hover:border-rose-300 hover:text-rose-500"
      >
        Reset position
      </button>
    </div>
  );
}
