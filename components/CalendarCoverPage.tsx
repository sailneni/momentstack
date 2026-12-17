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
    case "mini-film":
      return { variant: "dark", bg: "#111111", accent: "#D4A017", textPrimary: "#FFFFFF", textSecondary: "#D4A017", fontStyle: "mono" };
    case "mini-stamp":
      return { variant: "standard", bg: "#FFF8EE", accent: "#1E3A5F", textPrimary: "#1E3A5F", textSecondary: "#2D5986", fontStyle: "sans" };
    case "mini-arch":
      return { variant: "standard", bg: "#FFFFFF", accent: "#6B21A8", textPrimary: "#6B21A8", textSecondary: "#9333EA", fontStyle: "serif" };
    case "mini-polar":
      return { variant: "standard", bg: "#FAFAF8", accent: "#78716C", textPrimary: "#292524", textSecondary: "#78716C", fontStyle: "serif" };
    case "mini-neon":
      return { variant: "dark", bg: "#0D1B2A", accent: "#2DD4BF", textPrimary: "#FFFFFF", textSecondary: "#2DD4BF", fontStyle: "sans" };
    case "std-story":
      return { variant: "standard", bg: "#FFFFFF", accent: "#9B2335", textPrimary: "#9B2335", textSecondary: "#A8A29E", fontStyle: "serif" };
    case "std-luxe":
      return { variant: "standard", bg: "#FEFDF9", accent: "#8B6914", textPrimary: "#8B6914", textSecondary: "#A8A29E", fontStyle: "serif" };
    case "std-journal":
      return { variant: "standard", bg: "#FEF6E8", accent: "#1A237E", textPrimary: "#1A237E", textSecondary: "#3949AB", fontStyle: "sans" };
    case "std-cover":
      return { variant: "full-bleed", bg: "#000000", accent: "#F0C040", textPrimary: "#FFFFFF", textSecondary: "#F0C040", fontStyle: "serif" };
    case "std-stack":
      return { variant: "standard", bg: "#F2F0EB", accent: "#3B4C5C", textPrimary: "#3B4C5C", textSecondary: "#94A3B8", fontStyle: "serif" };
    case "std-type":
      return { variant: "standard", bg: "#F9F9F7", accent: "#111111", textPrimary: "#111111", textSecondary: "#6B7280", fontStyle: "sans" };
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
              style={{ color: textPrimary, fontSize: "6.5cqw" }}>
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
            style={{ color: textPrimary, fontSize: "9cqw", fontWeight: 700 }}>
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
            style={{ color: textPrimary, fontSize: "8cqw" }}>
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
          style={{ color: textPrimary, fontSize: "8cqw" }}>
          {calendarTitle || <span style={{ color: textSecondary, opacity: 0.4 }}>Calendar title</span>}
        </p>
        <div className="mt-[3cqw] rounded-full" style={{ height: "0.8cqw", width: "30cqw", backgroundColor: accent }} />
      </div>
    </div>
  );
}
