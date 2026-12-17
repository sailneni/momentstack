import { useId } from "react";
import type { ReactNode } from "react";
import type { Design } from "@/components/DesignControls";
import type { Size } from "@/data/sizes";

const paddings: Record<string, string> = {
  polaroid:       "6cqw 6cqw 3cqw",
  film:           "0",
  minimal:        "3cqw 3cqw 1cqw",
  retro:          "5cqw 5cqw 2cqw",
  scrapbook:      "10cqw 8cqw 3cqw",
  pastel:         "5cqw 5cqw 2cqw",
  cute:           "7cqw 7cqw 3cqw",
  travel:         "4cqw 4cqw 2cqw",
  "bow-heart":    "6cqw 6cqw 3cqw",
  "heart-simple": "6cqw 6cqw 3cqw",
  "color-frame":  "8cqw 8cqw 4cqw",
};

function captionClass(style: string): string {
  if (style === "modern")     return "font-sans font-medium tracking-wider";
  if (style === "script")     return "font-dancing italic";
  if (style === "minimal")    return "font-sans font-light uppercase tracking-[0.18em] text-[4.5cqw]";
  if (style === "typewriter") return "font-mono tracking-tight";
  if (style === "bold")       return "font-sans font-bold tracking-tight";
  return "font-serif italic";
}

function captionSizePx(size: string | undefined): string {
  if (size === "small") return "4cqw";
  if (size === "large") return "8cqw";
  return "6cqw"; // medium (default)
}

function HeartIcon({ size, color }: { size: string; color: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: size, height: size, display: "block" }}
      aria-hidden="true"
    >
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function FilmStrip() {
  return (
    <div className="flex shrink-0 justify-around bg-stone-900 py-[3cqw]">
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} className="h-[5cqw] w-[7cqw] rounded-[1cqw] bg-stone-100" />
      ))}
    </div>
  );
}

function TravelStamp({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-[3cqw] border-[2cqw] border-dashed border-stone-300">
      {children}
    </div>
  );
}

function BowDecoration() {
  const uid = useId().replace(/:/g, "");
  const pid = `bg-${uid}`;
  return (
    <svg
      viewBox="0 0 120 100"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "38cqw",
        height: "30cqw",
        zIndex: 10,
        overflow: "visible",
      }}
      aria-hidden="true"
    >
      <defs>
        <pattern id={pid} x="0" y="0" width="9" height="9" patternUnits="userSpaceOnUse">
          <rect width="9" height="9" fill="#c0392b" />
          <rect width="4.5" height="4.5" fill="rgba(255,255,255,0.52)" />
          <rect x="4.5" y="4.5" width="4.5" height="4.5" fill="rgba(255,255,255,0.52)" />
        </pattern>
        {/* Shadow for depth */}
        <filter id={`${pid}-sh`}>
          <feDropShadow dx="1" dy="1" stdDeviation="2" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Left ribbon loop — organic teardrop curling out from center */}
      <path
        d="M60 46 C50 32, 22 10, 12 26 C2 42, 30 58, 60 46 Z"
        fill={`url(#${pid})`}
        filter={`url(#${pid}-sh)`}
      />
      {/* Crease / fold line on left loop */}
      <path
        d="M60 46 C46 38, 28 28, 18 30"
        stroke="rgba(0,0,0,0.12)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Right ribbon loop */}
      <path
        d="M60 46 C70 32, 98 10, 108 26 C118 42, 90 58, 60 46 Z"
        fill={`url(#${pid})`}
        filter={`url(#${pid}-sh)`}
      />
      {/* Crease / fold line on right loop */}
      <path
        d="M60 46 C74 38, 92 28, 102 30"
        stroke="rgba(0,0,0,0.12)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Left tail — curves down-left */}
      <path
        d="M56 50 Q42 72 30 95"
        stroke={`url(#${pid})`}
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      {/* Right tail — curves down-right */}
      <path
        d="M64 50 Q78 72 90 95"
        stroke={`url(#${pid})`}
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />

      {/* Center knot */}
      <ellipse cx="60" cy="47" rx="10" ry="12" fill="#8b0000" />
      {/* Knot highlight */}
      <ellipse cx="57" cy="43" rx="3.5" ry="4" fill="rgba(255,255,255,0.18)" />
    </svg>
  );
}

export default function PrintFrame({
  templateId,
  size,
  design,
  formatId = "individual",
  children,
}: {
  templateId: string;
  size: Size;
  design: Design;
  formatId?: string;
  children: ReactNode;
}) {
  const padding = paddings[templateId] ?? paddings.polaroid;
  const isFilm = templateId === "film";
  const isTravel = templateId === "travel";
  const isScrapbook = templateId === "scrapbook";
  const isCute = templateId === "cute";
  const isBowHeart = templateId === "bow-heart";
  const isHeartSimple = templateId === "heart-simple";
  const isRingBound = formatId === "ring-bound";

  // Templates with fixed aesthetics keep their own photo class;
  // others respect the user's photoCorners choice.
  const fixedPhotoClass: Partial<Record<string, string>> = {
    scrapbook: "-rotate-2 shadow-md",
  };
  const photoClass =
    fixedPhotoClass[templateId] ??
    (design.photoCorners === "rounded" ? "rounded-[8cqw]" : "");

  const bgColor = design.background;

  const capClass = captionClass(design.captionStyle ?? "classic");
  const capColor = design.captionColor ?? "#1c1917";
  const capSizePx = captionSizePx(design.captionSize);

  return (
    <div
      className="relative w-full overflow-hidden border border-stone-200"
      style={{
        aspectRatio: `${size.widthMm} / ${size.heightMm}`,
        backgroundColor: bgColor,
        containerType: "inline-size",
      }}
    >
      <div className="flex h-full flex-col">
        {isFilm && <FilmStrip />}

        {isRingBound && (
          <div className="flex h-[10cqw] shrink-0 items-center justify-center">
            <span className="h-[6cqw] w-[6cqw] rounded-full border-[1.5cqw] border-stone-400 bg-stone-100" />
          </div>
        )}

        <div
          className={`flex min-h-0 flex-1 flex-col ${isTravel ? "relative" : ""}`}
          style={{ padding }}
        >
          {/* Caption at top */}
          {!isTravel && design.captionPosition === "top" && (
            <span
              className={`block h-[16cqw] shrink-0 overflow-hidden whitespace-nowrap text-center leading-[16cqw] ${capClass}`}
              style={{ fontSize: capSizePx, color: capColor }}
            >
              {design.caption}
            </span>
          )}

          {isTravel ? (
            <TravelStamp>
              <div className={`relative min-h-0 flex-1 h-full overflow-hidden bg-stone-200 ${photoClass}`}
                style={{ imageRendering: "auto", WebkitBackfaceVisibility: "hidden", backfaceVisibility: "hidden" }}>
                {children}
              </div>
            </TravelStamp>
          ) : (
            <div className={`relative min-h-0 flex-1 overflow-hidden bg-stone-200 ${photoClass}`}
              style={{ imageRendering: "auto", WebkitBackfaceVisibility: "hidden", backfaceVisibility: "hidden" }}>
              {children}
            </div>
          )}

          {/* Caption at bottom (default) */}
          {!isTravel && design.captionPosition !== "top" && (
            <span
              className={`block h-[16cqw] shrink-0 overflow-hidden whitespace-nowrap text-center leading-[16cqw] ${capClass}`}
              style={{ fontSize: capSizePx, color: capColor }}
            >
              {design.caption}
            </span>
          )}
        </div>

        {isFilm && <FilmStrip />}
      </div>

      {/* Decorative overlays */}
      {isScrapbook && (
        <span className="absolute left-1/2 top-[4cqw] h-[10cqw] w-[36cqw] -translate-x-1/2 rotate-3 bg-amber-300/70" />
      )}
      {isCute && (
        <>
          <span className="absolute" style={{ top: "2cqw", left: "2cqw" }}>
            <HeartIcon size="10cqw" color="#f87171" />
          </span>
          <span className="absolute" style={{ bottom: "2cqw", right: "3cqw" }}>
            <HeartIcon size="8cqw" color="#f87171" />
          </span>
        </>
      )}
      {isTravel && (
        <span className="absolute right-[3cqw] top-[3cqw] text-[7cqw] text-teal-500">✈</span>
      )}
      {isBowHeart && (
        <>
          <BowDecoration />
          <span className="absolute" style={{ bottom: "2cqw", right: "3cqw" }}>
            <HeartIcon size="13cqw" color="#c0392b" />
          </span>
        </>
      )}
      {isHeartSimple && (
        <span className="absolute" style={{ bottom: "3cqw", right: "4cqw" }}>
          <HeartIcon size="8cqw" color="#7a1515" />
        </span>
      )}
    </div>
  );
}
