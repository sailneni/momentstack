import type { ReactNode } from "react";
import type { Size } from "@/data/sizes";
import { LANDSCAPE_TEMPLATES } from "@/components/CalendarPage";

type CoverVariant = "standard" | "dark" | "full-bleed";

type CoverTheme = {
  variant: CoverVariant;
  bg: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  fontStyle: "serif" | "mono" | "sans";
};

function getCoverTheme(templateId: string): CoverTheme {
  switch (templateId) {
    case "classic":
    case "minimalist":
    case "simple-year":
      return { variant: "standard", bg: "#fdf8f3", accent: "#7C5C3A", textPrimary: "#4A3220", textSecondary: "#7C5C3A", fontStyle: "serif" };
    case "editorial":
    case "modern":
      return { variant: "dark", bg: "#1C1917", accent: "#D4A853", textPrimary: "#FFFFFF", textSecondary: "#D4A853", fontStyle: "serif" };
    case "cal-minimal":
      return { variant: "standard", bg: "#FFFFFF", accent: "#78716C", textPrimary: "#44403C", textSecondary: "#A8A29E", fontStyle: "sans" };
    case "botanical":
      return { variant: "standard", bg: "#F0F7F0", accent: "#1A6B2E", textPrimary: "#1A6B2E", textSecondary: "#4B9C5F", fontStyle: "serif" };
    case "mini-memory":
      return { variant: "standard", bg: "#FDFAF5", accent: "#C1440E", textPrimary: "#C1440E", textSecondary: "#A8A29E", fontStyle: "serif" };
    case "mini-memory-dark":
      return { variant: "dark", bg: "#1A1A1A", accent: "#C1440E", textPrimary: "#FFFFFF", textSecondary: "#C1440E", fontStyle: "serif" };
    case "mini-memory-ocean":
      return { variant: "standard", bg: "#EFF6FF", accent: "#1D4ED8", textPrimary: "#1D4ED8", textSecondary: "#60A5FA", fontStyle: "serif" };
    case "mini-memory-number":
      return { variant: "standard", bg: "#FDFAF5", accent: "#111111", textPrimary: "#111111", textSecondary: "#78716C", fontStyle: "serif" };
    case "mini-film":
      return { variant: "dark", bg: "#111111", accent: "#D4A017", textPrimary: "#FFFFFF", textSecondary: "#D4A017", fontStyle: "mono" };
    case "mini-film-silver":
      return { variant: "dark", bg: "#1A1A2E", accent: "#C0C0C0", textPrimary: "#FFFFFF", textSecondary: "#C0C0C0", fontStyle: "mono" };
    case "mini-film-forest":
      return { variant: "dark", bg: "#0F1E16", accent: "#4ADE80", textPrimary: "#FFFFFF", textSecondary: "#4ADE80", fontStyle: "mono" };
    case "mini-stamp":
      return { variant: "standard", bg: "#FFF8EE", accent: "#1E3A5F", textPrimary: "#1E3A5F", textSecondary: "#2D5986", fontStyle: "sans" };
    case "mini-stamp-burgundy":
      return { variant: "standard", bg: "#FFF5F5", accent: "#6B1A2A", textPrimary: "#6B1A2A", textSecondary: "#9B3A4E", fontStyle: "sans" };
    case "mini-stamp-forest":
      return { variant: "standard", bg: "#F0F7F0", accent: "#1A4A2E", textPrimary: "#1A4A2E", textSecondary: "#2D7A4A", fontStyle: "sans" };
    case "mini-arch":
      return { variant: "standard", bg: "#FFFFFF", accent: "#6B21A8", textPrimary: "#6B21A8", textSecondary: "#9333EA", fontStyle: "serif" };
    case "mini-arch-rose":
      return { variant: "standard", bg: "#FFF5F7", accent: "#BE185D", textPrimary: "#BE185D", textSecondary: "#F472B6", fontStyle: "serif" };
    case "mini-arch-navy":
      return { variant: "standard", bg: "#F0F4FF", accent: "#1E3A8A", textPrimary: "#1E3A8A", textSecondary: "#3B82F6", fontStyle: "serif" };
    case "mini-polar":
      return { variant: "standard", bg: "#FAFAF8", accent: "#78716C", textPrimary: "#292524", textSecondary: "#78716C", fontStyle: "serif" };
    case "mini-polar-sage":
      return { variant: "standard", bg: "#EDF3ED", accent: "#78716C", textPrimary: "#292524", textSecondary: "#78716C", fontStyle: "serif" };
    case "mini-polar-rose":
      return { variant: "standard", bg: "#FEF0F3", accent: "#78716C", textPrimary: "#292524", textSecondary: "#78716C", fontStyle: "serif" };
    case "mini-floral":
    case "mini-floral-rose":
      return { variant: "standard", bg: "#F5FBF0", accent: templateId === "mini-floral-rose" ? "#BE185D" : "#2D5A1B", textPrimary: templateId === "mini-floral-rose" ? "#BE185D" : "#2D5A1B", textSecondary: templateId === "mini-floral-rose" ? "#F472B6" : "#5A9A3B", fontStyle: "serif" };
    case "mini-floral-polar":
      return { variant: "standard", bg: "#F8F3EE", accent: "#2D5A1B", textPrimary: "#292524", textSecondary: "#78716C", fontStyle: "serif" };
    case "mini-neon":
      return { variant: "dark", bg: "#0D1B2A", accent: "#2DD4BF", textPrimary: "#FFFFFF", textSecondary: "#2DD4BF", fontStyle: "sans" };
    case "mini-neon-coral":
      return { variant: "dark", bg: "#1A0A0A", accent: "#FF6B6B", textPrimary: "#FFFFFF", textSecondary: "#FF6B6B", fontStyle: "sans" };
    case "mini-neon-purple":
      return { variant: "dark", bg: "#120A1E", accent: "#A855F7", textPrimary: "#FFFFFF", textSecondary: "#A855F7", fontStyle: "sans" };
    case "mini-music-mosaic":
      return { variant: "dark", bg: "#0A0A0A", accent: "#F43F5E", textPrimary: "#FFFFFF", textSecondary: "#F43F5E", fontStyle: "sans" };
    case "std-story":
      return { variant: "standard", bg: "#FFFFFF", accent: "#9B2335", textPrimary: "#9B2335", textSecondary: "#A8A29E", fontStyle: "serif" };
    case "std-story-sage":
      return { variant: "standard", bg: "#F0F7F0", accent: "#2D5A3A", textPrimary: "#2D5A3A", textSecondary: "#6BA07E", fontStyle: "serif" };
    case "std-story-navy":
      return { variant: "standard", bg: "#F0F4FF", accent: "#1E3A8A", textPrimary: "#1E3A8A", textSecondary: "#60A5FA", fontStyle: "serif" };
    case "std-luxe":
      return { variant: "standard", bg: "#FEFDF9", accent: "#8B6914", textPrimary: "#8B6914", textSecondary: "#A8A29E", fontStyle: "serif" };
    case "std-luxe-silver":
      return { variant: "dark", bg: "#1A1A2E", accent: "#C0C0C0", textPrimary: "#FFFFFF", textSecondary: "#C0C0C0", fontStyle: "serif" };
    case "std-luxe-copper":
      return { variant: "standard", bg: "#FDF6F0", accent: "#B87333", textPrimary: "#7C4A1E", textSecondary: "#D4885A", fontStyle: "serif" };
    case "std-journal":
      return { variant: "standard", bg: "#FEF6E8", accent: "#1A237E", textPrimary: "#1A237E", textSecondary: "#3949AB", fontStyle: "sans" };
    case "std-journal-linen":
      return { variant: "standard", bg: "#F5EFE0", accent: "#5C4A32", textPrimary: "#3A2E1E", textSecondary: "#8B7355", fontStyle: "sans" };
    case "std-journal-sage":
      return { variant: "standard", bg: "#EEF4EE", accent: "#2D5A3A", textPrimary: "#1A3A24", textSecondary: "#5A8A6A", fontStyle: "sans" };
    case "std-cover":
      return { variant: "full-bleed", bg: "#000000", accent: "#F0C040", textPrimary: "#FFFFFF", textSecondary: "#F0C040", fontStyle: "serif" };
    case "std-cover-navy":
      return { variant: "full-bleed", bg: "#000000", accent: "#60A5FA", textPrimary: "#FFFFFF", textSecondary: "#60A5FA", fontStyle: "serif" };
    case "std-cover-forest":
      return { variant: "full-bleed", bg: "#000000", accent: "#4ADE80", textPrimary: "#FFFFFF", textSecondary: "#4ADE80", fontStyle: "serif" };
    case "std-stack":
      return { variant: "standard", bg: "#F2F0EB", accent: "#3B4C5C", textPrimary: "#3B4C5C", textSecondary: "#94A3B8", fontStyle: "serif" };
    case "std-stack-sage":
      return { variant: "standard", bg: "#F0F4EF", accent: "#2D4A3E", textPrimary: "#2D4A3E", textSecondary: "#7EAA92", fontStyle: "serif" };
    case "std-stack-blush":
      return { variant: "standard", bg: "#F8F0F3", accent: "#7D3D5A", textPrimary: "#7D3D5A", textSecondary: "#C49AAE", fontStyle: "serif" };
    case "std-type":
      return { variant: "standard", bg: "#F9F9F7", accent: "#111111", textPrimary: "#111111", textSecondary: "#6B7280", fontStyle: "sans" };
    case "std-type-forest":
      return { variant: "standard", bg: "#F0F7F2", accent: "#1A3A28", textPrimary: "#1A3A28", textSecondary: "#5A8C6E", fontStyle: "sans" };
    case "std-type-rose":
      return { variant: "standard", bg: "#FBF5F7", accent: "#6B2D3E", textPrimary: "#6B2D3E", textSecondary: "#B07080", fontStyle: "sans" };
    // ── New portrait substyles ──────────────────────────────────────────────
    case "std-story-script":
      return { variant: "standard", bg: "#FFFFFF", accent: "#78716C", textPrimary: "#292524", textSecondary: "#A8A29E", fontStyle: "serif" };
    case "std-story-goals":
      return { variant: "standard", bg: "#FDFAF5", accent: "#1A1A1A", textPrimary: "#1A1A1A", textSecondary: "#6B7280", fontStyle: "sans" };
    case "std-luxe-instax":
      return { variant: "standard", bg: "#FFFFFF", accent: "#78716C", textPrimary: "#292524", textSecondary: "#A8A29E", fontStyle: "serif" };
    case "std-split":
      return { variant: "standard", bg: "#FDFAF5", accent: "#C1440E", textPrimary: "#1A1A1A", textSecondary: "#A8A29E", fontStyle: "sans" };
    case "std-split-ocean":
      return { variant: "standard", bg: "#F0F7FF", accent: "#1D4E89", textPrimary: "#1A1A1A", textSecondary: "#6BA0D0", fontStyle: "sans" };
    case "std-split-sage":
      return { variant: "standard", bg: "#F5FFF8", accent: "#2D6A4F", textPrimary: "#1A1A1A", textSecondary: "#6BA07E", fontStyle: "sans" };
    // ── New landscape substyles ─────────────────────────────────────────────
    case "std-journal-number":
      return { variant: "standard", bg: "#FFFFFF", accent: "#8B6914", textPrimary: "#1A1A1A", textSecondary: "#8B6914", fontStyle: "sans" };
    case "std-journal-goals":
      return { variant: "standard", bg: "#FDFAF5", accent: "#1A1A1A", textPrimary: "#1A1A1A", textSecondary: "#6B7280", fontStyle: "sans" };
    case "std-journal-notes":
      return { variant: "standard", bg: "#FFFFFF", accent: "#C1440E", textPrimary: "#1A1A1A", textSecondary: "#A8A29E", fontStyle: "sans" };
    case "std-cover-organic":
      return { variant: "full-bleed", bg: "#000000", accent: "#E63946", textPrimary: "#FFFFFF", textSecondary: "#E63946", fontStyle: "serif" };
    case "vintage":
      return { variant: "standard", bg: "#FFFBEB", accent: "#92400E", textPrimary: "#92400E", textSecondary: "#D97706", fontStyle: "serif" };
    default: // pastel and fallback
      return { variant: "standard", bg: "#FFF0F7", accent: "#DB2777", textPrimary: "#DB2777", textSecondary: "#F472B6", fontStyle: "serif" };
  }
}

export default function CalendarCoverPage({
  size,
  calendarTitle,
  year,
  templateId = "pastel",
  formatId = "easel",
  children,
}: {
  size: Size;
  calendarTitle: string;
  year: number;
  templateId?: string;
  formatId?: string;
  children?: ReactNode;
}) {
  const { variant, bg, accent, textPrimary, textSecondary, fontStyle } = getCoverTheme(templateId);
  const isLandscape = LANDSCAPE_TEMPLATES.has(templateId);
  const isRingBound = formatId === "ring-bound";

  const fontClass =
    fontStyle === "mono" ? "font-mono" :
    fontStyle === "sans" ? "font-sans" :
    "font-serif";

  // Landscape swaps width/height so the cover matches monthly pages
  const aspectRatio = isLandscape
    ? `${size.heightMm} / ${size.widthMm}`
    : `${size.widthMm} / ${size.heightMm}`;

  const holeBg = variant === "dark" ? "#2a2a2a" : bg;

  // Ring holes — landscape puts them at top of the wider card
  const ringHoles = isRingBound ? (
    <div
      className="absolute inset-x-0 top-0 z-20 flex items-center justify-around"
      style={{ height: "9cqw", padding: "0 25cqw" }}
    >
      <span className="rounded-full border-[1.5cqw]"
        style={{ width: "5cqw", height: "5cqw", borderColor: accent, backgroundColor: holeBg }} />
      <span className="rounded-full border-[1.5cqw]"
        style={{ width: "5cqw", height: "5cqw", borderColor: accent, backgroundColor: holeBg }} />
    </div>
  ) : null;

  const topPad = isRingBound ? "9cqw" : "0px";
  const ringStyle = isRingBound ? { paddingTop: topPad } : {};

  const placeholder = (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ backgroundColor: variant === "dark" ? "#2a2a2a" : "#f1f0ee" }}
    >
      <span style={{ fontSize: "12cqw" }}>📷</span>
    </div>
  );

  const wrapClass = `relative w-full overflow-hidden rounded-lg shadow-sm ${variant === "dark" ? "ring-1 ring-stone-800" : "ring-1 ring-stone-200"}`;

  // ── LANDSCAPE layouts ─────────────────────────────────────────────────────
  if (isLandscape) {
    if (variant === "full-bleed") {
      return (
        <div className={wrapClass} style={{ containerType: "inline-size", aspectRatio, backgroundColor: bg }}>
          {ringHoles}
          <div className="absolute inset-0" style={ringStyle}>
            {children ?? placeholder}
          </div>
          {/* Gradient overlay at bottom */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-end pointer-events-none"
            style={{ height: "50cqw", background: "linear-gradient(to bottom,rgba(0,0,0,0) 0%,rgba(0,0,0,0.85) 60%)", padding: "2cqw 4cqw" }}>
            <p className={`${fontClass} leading-none`} style={{ color: textSecondary, fontSize: "3.5cqw" }}>{year}</p>
            <p className={`mt-[1.5cqw] w-full truncate ${fontClass} font-bold leading-tight`}
              style={{ color: textPrimary, fontSize: "5.5cqw" }}>
              {calendarTitle || <span style={{ opacity: 0.4 }}>Calendar title</span>}
            </p>
            <div className="mt-[2cqw] rounded-full" style={{ height: "0.6cqw", width: "20cqw", backgroundColor: accent }} />
          </div>
        </div>
      );
    }

    // Standard + dark landscape: photo left ~60%, text panel right ~40%
    const photoBg  = variant === "dark" ? "#2a2a2a" : "#f1f0ee";
    const panelBg  = bg;
    return (
      <div className={wrapClass} style={{ containerType: "inline-size", aspectRatio, backgroundColor: panelBg }}>
        {ringHoles}
        <div className="absolute inset-0 flex" style={ringStyle}>
          {/* Photo — left 60% */}
          <div className="relative shrink-0 overflow-hidden" style={{ width: "60%", backgroundColor: photoBg }}>
            {children ?? placeholder}
          </div>
          {/* Thin accent line between photo and panel */}
          <div className="shrink-0 self-stretch" style={{ width: "1.5cqw", backgroundColor: accent, opacity: 0.7 }} />
          {/* Text panel — right */}
          <div className="flex flex-1 flex-col items-start justify-center" style={{ padding: "4cqw 4cqw" }}>
            <p className={`${fontClass} leading-none`} style={{ color: textSecondary, fontSize: "3.5cqw" }}>
              {year}
            </p>
            <p className={`mt-[2cqw] w-full truncate ${fontClass} leading-tight`}
              style={{ color: textPrimary, fontSize: "6cqw", fontStyle: "italic" }}>
              {calendarTitle || <span style={{ opacity: 0.3 }}>Calendar title</span>}
            </p>
            <div className="mt-[3cqw] rounded-full" style={{ height: "0.8cqw", width: "60%", backgroundColor: accent }} />
          </div>
        </div>
      </div>
    );
  }

  // ── PORTRAIT layouts ──────────────────────────────────────────────────────

  if (variant === "full-bleed") {
    return (
      <div className={wrapClass} style={{ containerType: "inline-size", aspectRatio, backgroundColor: bg }}>
        {ringHoles}
        <div className="absolute inset-0" style={{ paddingTop: topPad }}>
          {children ?? placeholder}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-end pointer-events-none"
          style={{ height: "45cqw", background: "linear-gradient(to bottom,rgba(0,0,0,0) 0%,rgba(0,0,0,0.85) 60%)", padding: "3cqw 4cqw" }}>
          <p className={`${fontClass} leading-none`} style={{ color: textSecondary, fontSize: "5cqw" }}>{year}</p>
          <p className={`mt-[2cqw] w-full truncate text-center ${fontClass} leading-tight`}
            style={{ color: textPrimary, fontSize: "7cqw", fontWeight: 700 }}>
            {calendarTitle || <span style={{ opacity: 0.4 }}>Calendar title</span>}
          </p>
          <div className="mt-[3cqw] rounded-full" style={{ height: "0.8cqw", width: "30cqw", backgroundColor: accent }} />
        </div>
      </div>
    );
  }

  if (variant === "dark") {
    return (
      <div className={wrapClass} style={{ containerType: "inline-size", aspectRatio, backgroundColor: bg }}>
        {ringHoles}
        <div className="absolute inset-x-0" style={{ top: topPad, height: "3cqw", backgroundColor: accent, opacity: 0.8 }} />
        <div className="absolute inset-x-0 overflow-hidden" style={{ top: `calc(${topPad} + 3cqw)`, height: "60cqw" }}>
          {children ?? placeholder}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center"
          style={{ top: `calc(${topPad} + 63cqw)`, padding: "3cqw 4cqw", backgroundColor: bg }}>
          <p className={`${fontClass} leading-none`} style={{ color: textSecondary, fontSize: "5cqw" }}>{year}</p>
          <p className={`mt-[2cqw] w-full truncate text-center ${fontClass} leading-tight`}
            style={{ color: textPrimary, fontSize: "6.5cqw" }}>
            {calendarTitle || <span style={{ opacity: 0.3 }}>Calendar title</span>}
          </p>
          <div className="mt-[3cqw] rounded-full" style={{ height: "0.8cqw", width: "30cqw", backgroundColor: accent, opacity: 0.7 }} />
        </div>
      </div>
    );
  }

  // Standard portrait (default)
  return (
    <div className={wrapClass} style={{ containerType: "inline-size", aspectRatio, backgroundColor: bg }}>
      {ringHoles}
      <div className="absolute inset-x-0" style={{ top: topPad, height: "3cqw", backgroundColor: accent }} />
      <div className="absolute inset-x-0 overflow-hidden" style={{ top: `calc(${topPad} + 3cqw)`, height: "62cqw" }}>
        {children ?? placeholder}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center"
        style={{ top: `calc(${topPad} + 65cqw)`, padding: "3cqw 4cqw", backgroundColor: bg }}>
        <p className={`${fontClass} leading-none`} style={{ color: textSecondary, fontSize: "5cqw" }}>{year}</p>
        <p className={`mt-[2cqw] w-full truncate text-center ${fontClass} leading-tight`}
          style={{ color: textPrimary, fontSize: "6.5cqw" }}>
          {calendarTitle || <span style={{ color: textSecondary, opacity: 0.4 }}>Calendar title</span>}
        </p>
        <div className="mt-[3cqw] rounded-full" style={{ height: "0.8cqw", width: "30cqw", backgroundColor: accent }} />
      </div>
    </div>
  );
}
