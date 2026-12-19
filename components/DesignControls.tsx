"use client";

import { useState } from "react";

export type CaptionStyle = "classic" | "modern" | "script" | "minimal" | "typewriter" | "bold";
export type PhotoCorners = "square" | "rounded";
export type CaptionPosition = "bottom" | "top";
export type CaptionSize = "small" | "medium" | "large";

export type Design = {
  caption: string;
  background: string;
  captionStyle: CaptionStyle;
  photoCorners: PhotoCorners;
  captionPosition: CaptionPosition;
  captionColor: string;
  captionColorAuto: boolean;   // true = auto-derive from background
  captionSize: CaptionSize;
};

export const defaultDesign: Design = {
  caption: "",
  background: "#ffffff",
  captionStyle: "classic",
  photoCorners: "square",
  captionPosition: "bottom",
  captionColor: "#1c1917",
  captionColorAuto: true,
  captionSize: "medium",
};

/* ── auto colour logic ───────────────────────────────────────────── */

/** Parse a hex colour to [r, g, b] in 0–255. */
function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace("#", "");
  const n = parseInt(c.length === 3
    ? c.split("").map((x) => x + x).join("")
    : c, 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

/** WCAG relative luminance of a hex colour. */
function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two hex colours. */
export function contrastRatio(fg: string, bg: string): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker  = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Pick a readable caption colour for a given background. */
export function autoCaption(bg: string): string {
  // Prefer near-black; fall back to near-white if background is dark
  return luminance(bg) > 0.179 ? "#1c1917" : "#fafaf9";
}

/* ── presets ─────────────────────────────────────────────────────── */

const bgColors = [
  { name: "White",  value: "#ffffff" },
  { name: "Cream",  value: "#faf3e0" },
  { name: "Blush",  value: "#fde4e6" },
  { name: "Sage",   value: "#dfe8dc" },
  { name: "Sky",    value: "#deedf7" },
  { name: "Lilac",  value: "#ede9f8" },
];

const captionColorPresets = [
  { name: "Near-black",  value: "#1c1917" },
  { name: "White",       value: "#fafaf9" },
  { name: "Dark brown",  value: "#44312a" },
  { name: "Cream",       value: "#fdf8ee" },
  { name: "Blush pink",  value: "#db6e82" },
  { name: "Lavender",    value: "#7c65a4" },
  { name: "Dark grey",   value: "#44403c" },
];

const captionOptions: { id: CaptionStyle; label: string; preview: string }[] = [
  { id: "classic",    label: "Classic",     preview: "font-serif italic" },
  { id: "modern",     label: "Modern",      preview: "font-sans font-medium tracking-wider" },
  { id: "script",     label: "Handwriting", preview: "font-dancing italic" },
  { id: "minimal",    label: "Minimal",     preview: "font-sans uppercase tracking-[0.18em] font-light text-xs" },
  { id: "typewriter", label: "Typewriter",  preview: "font-mono text-sm" },
  { id: "bold",       label: "Bold",        preview: "font-sans font-bold tracking-tight" },
];

const captionSizes: { id: CaptionSize; label: string }[] = [
  { id: "small",  label: "S" },
  { id: "medium", label: "M" },
  { id: "large",  label: "L" },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-stone-400">
      {children}
    </p>
  );
}

export type FrameVariant = { label: string; frameStyle: string };

export default function DesignControls({
  design,
  onChange,
  frameVariants,
  activeFrameVariant,
  onFrameVariantChange,
}: {
  design: Design;
  onChange: (design: Design) => void;
  frameVariants?: FrameVariant[];
  activeFrameVariant?: string;
  onFrameVariantChange?: (frameStyle: string) => void;
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  /* When background changes, also update auto caption colour */
  function changeBackground(bg: string) {
    const captionColor = design.captionColorAuto ? autoCaption(bg) : design.captionColor;
    onChange({ ...design, background: bg, captionColor });
  }

  /* Manual caption colour — exits auto mode */
  function changeCaptionColor(color: string) {
    onChange({ ...design, captionColor: color, captionColorAuto: false });
  }

  /* Reset to auto */
  function resetCaptionColor() {
    onChange({
      ...design,
      captionColorAuto: true,
      captionColor: autoCaption(design.background),
    });
  }

  const contrast = contrastRatio(design.captionColor, design.background);
  const lowContrast = contrast < 3; // WCAG AA for large text ≥ 3:1

  return (
    <div className="mx-auto mt-4 max-w-xs space-y-5">

      {/* ── Caption text ───────────────────────────────────────────── */}
      <div>
        <SectionLabel>Caption</SectionLabel>
        <input
          type="text"
          value={design.caption}
          maxLength={32}
          placeholder="e.g. Summer 2026"
          onChange={(e) => onChange({ ...design, caption: e.target.value })}
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-300 focus:border-rose-400 focus:outline-none"
        />
      </div>

      {/* ── Caption style ──────────────────────────────────────────── */}
      {design.caption && (
        <div>
          <SectionLabel>Caption style</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {captionOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                title={opt.label}
                aria-pressed={design.captionStyle === opt.id}
                onClick={() => onChange({ ...design, captionStyle: opt.id })}
                className={`flex flex-col items-center gap-1 rounded-xl border py-2 px-1 transition-colors ${
                  design.captionStyle === opt.id
                    ? "border-rose-400 bg-rose-50 ring-1 ring-rose-300"
                    : "border-stone-200 bg-white hover:border-stone-300"
                }`}
              >
                <span className={`text-base text-stone-800 leading-none ${opt.preview}`}>Aa</span>
                <span className="text-[9px] text-stone-500 leading-none">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Caption size ───────────────────────────────────────────── */}
      {design.caption && (
        <div>
          <SectionLabel>Caption size</SectionLabel>
          <div className="flex gap-2">
            {captionSizes.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={design.captionSize === s.id}
                onClick={() => onChange({ ...design, captionSize: s.id })}
                className={`flex flex-1 items-center justify-center rounded-xl border py-2 font-semibold transition-colors ${
                  design.captionSize === s.id
                    ? "border-rose-400 bg-rose-50 ring-1 ring-rose-300 text-rose-600"
                    : "border-stone-200 bg-white text-stone-500 hover:border-stone-300"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Caption position ───────────────────────────────────────── */}
      {design.caption && (
        <div>
          <SectionLabel>Caption position</SectionLabel>
          <div className="flex gap-2">
            {(["bottom", "top"] as CaptionPosition[]).map((pos) => (
              <button
                key={pos}
                type="button"
                aria-pressed={design.captionPosition === pos}
                onClick={() => onChange({ ...design, captionPosition: pos })}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-sm transition-colors ${
                  design.captionPosition === pos
                    ? "border-rose-400 bg-rose-50 ring-1 ring-rose-300 text-stone-800"
                    : "border-stone-200 bg-white text-stone-500 hover:border-stone-300"
                }`}
              >
                <span>{pos === "top" ? "↑" : "↓"}</span>
                <span className="capitalize">{pos}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Frame colour ───────────────────────────────────────────── */}
      <div>
        <SectionLabel>Frame colour</SectionLabel>
        <div className="flex flex-wrap items-center gap-2">
          {bgColors.map((color) => (
            <button
              key={color.value}
              type="button"
              title={color.name}
              aria-label={color.name}
              aria-pressed={design.background === color.value}
              onClick={() => changeBackground(color.value)}
              className={`h-9 w-9 rounded-full border border-stone-200 transition-shadow ${
                design.background === color.value ? "ring-2 ring-rose-400 ring-offset-2" : ""
              }`}
              style={{ backgroundColor: color.value }}
            />
          ))}
          <label title="Pick any colour" aria-label="Pick any colour" className="relative h-9 w-9 cursor-pointer overflow-hidden rounded-full border border-stone-200">
            <span className="pointer-events-none absolute inset-0 rounded-full"
              style={{ background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" }} />
            <input
              type="color"
              value={design.background}
              onChange={(e) => changeBackground(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
        </div>
      </div>

      {/* ── Frame style variants (e.g. Red Bow / Pink Gingham) ──────── */}
      {frameVariants && frameVariants.length > 1 && onFrameVariantChange && (
        <div>
          <SectionLabel>Frame style</SectionLabel>
          <div className="flex gap-2">
            {frameVariants.map((v) => {
              const active = activeFrameVariant === v.frameStyle;
              return (
                <button
                  key={v.frameStyle}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFrameVariantChange(v.frameStyle)}
                  className={`flex flex-1 items-center justify-center rounded-xl border py-2 text-sm transition-colors ${
                    active
                      ? "border-rose-400 bg-rose-50 ring-1 ring-rose-300 text-rose-700 font-medium"
                      : "border-stone-200 bg-white text-stone-500 hover:border-stone-300"
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Caption colour ─────────────────────────────────────────── */}
      {design.caption && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <SectionLabel>Caption colour</SectionLabel>
            {!design.captionColorAuto ? (
              <button
                type="button"
                onClick={resetCaptionColor}
                className="text-[10px] text-stone-400 underline hover:text-rose-400 transition-colors"
              >
                Auto
              </button>
            ) : (
              <span className="text-[10px] text-stone-400">Auto</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {captionColorPresets.map((p) => (
              <button
                key={p.value}
                type="button"
                title={p.name}
                aria-label={p.name}
                aria-pressed={design.captionColor === p.value && !design.captionColorAuto}
                onClick={() => changeCaptionColor(p.value)}
                className={`h-8 w-8 rounded-full border transition-shadow ${
                  design.captionColor === p.value && !design.captionColorAuto
                    ? "ring-2 ring-rose-400 ring-offset-2"
                    : "border-stone-200"
                }`}
                style={{ backgroundColor: p.value }}
              />
            ))}
            <label title="Pick caption colour" aria-label="Pick caption colour" className="relative h-8 w-8 cursor-pointer overflow-hidden rounded-full border border-stone-200">
              <span className="pointer-events-none absolute inset-0 rounded-full"
                style={{ background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" }} />
              <input
                type="color"
                value={design.captionColor}
                onChange={(e) => changeCaptionColor(e.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </label>
          </div>

          {/* Contrast preview + warning */}
          <div className="mt-2 flex items-center gap-2">
            <span
              className="rounded px-2 py-0.5 text-xs font-medium"
              style={{ background: design.background, color: design.captionColor, border: "1px solid rgba(0,0,0,0.08)" }}
            >
              Sample caption
            </span>
            {lowContrast && !design.captionColorAuto && (
              <span className="text-[10px] text-amber-600">
                Low contrast ({contrast.toFixed(1)}:1) — may be hard to read
              </span>
            )}
          </div>
        </div>
      )}

      {/* ── Advanced (collapsible) ──────────────────────────────────── */}
      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-widest text-stone-400 hover:text-rose-400 transition-colors"
        >
          <span>More styling</span>
          <span>{showAdvanced ? "▲" : "▼"}</span>
        </button>

        {showAdvanced && (
          <div className="mt-3 space-y-4 rounded-xl border border-stone-100 bg-stone-50 p-3">

            {/* Photo corners */}
            <div>
              <SectionLabel>Photo corners</SectionLabel>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-pressed={design.photoCorners === "square"}
                  onClick={() => onChange({ ...design, photoCorners: "square" })}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition-colors ${
                    design.photoCorners === "square"
                      ? "border-rose-400 bg-rose-50 ring-1 ring-rose-300 text-stone-800"
                      : "border-stone-200 bg-white text-stone-500 hover:border-stone-300"
                  }`}
                >
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <rect x="1" y="1" width="12" height="12" rx="0" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  Square
                </button>
                <button
                  type="button"
                  aria-pressed={design.photoCorners === "rounded"}
                  onClick={() => onChange({ ...design, photoCorners: "rounded" })}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition-colors ${
                    design.photoCorners === "rounded"
                      ? "border-rose-400 bg-rose-50 ring-1 ring-rose-300 text-stone-800"
                      : "border-stone-200 bg-white text-stone-500 hover:border-stone-300"
                  }`}
                >
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <rect x="1" y="1" width="12" height="12" rx="4" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  Rounded
                </button>
              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
