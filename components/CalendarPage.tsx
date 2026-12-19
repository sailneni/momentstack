import type { CSSProperties, ReactNode } from "react";
import type { Size } from "@/data/sizes";

export const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS_SUN = ["S", "M", "T", "W", "T", "F", "S"];
const DAYS_MON = ["M", "T", "W", "T", "F", "S", "S"];

export const LANDSCAPE_TEMPLATES = new Set([
  "classic", "minimalist", "simple-year", "editorial", "modern", "cal-minimal",
  // Mini-exclusive landscape
  "mini-stamp", "mini-neon",
  // Standard-exclusive landscape
  "std-journal", "std-cover",
  // Standard landscape substyles
  "std-journal-number", "std-journal-goals", "std-journal-notes", "std-cover-organic",
]);

/** Compute the number of leading blank cells for a calendar grid. */
export function firstDayOffset(year: number, month: number, weekStart: 0 | 1 = 0): number {
  const raw = new Date(year, month, 1).getDay(); // 0=Sun
  return weekStart === 1 ? (raw + 6) % 7 : raw;
}

function CalGrid({
  cells,
  specialDates,
  accentColor,
  textColor,
  fontSize = "3cqw",
  weekStart = 0,
}: {
  cells: (number | null)[];
  specialDates: number[];
  accentColor: string;
  textColor: string;
  fontSize?: string;
  weekStart?: 0 | 1;
}) {
  const days = weekStart === 1 ? DAYS_MON : DAYS_SUN;
  return (
    <div className="grid grid-cols-7" style={{ fontSize, rowGap: "0.4cqw" }}>
      {days.map((d, i) => (
        <span key={`h-${i}`} className="text-center font-bold" style={{ color: accentColor }}>
          {d}
        </span>
      ))}
      {cells.map((day, i) => (
        <span
          key={i}
          className="flex items-center justify-center text-center"
          style={{ color: textColor }}
        >
          {day != null && (
            specialDates.includes(day) ? (
              <span style={{ display: "inline-block", lineHeight: 1, color: "#f43f5e", transform: "scale(1.45)", transformOrigin: "center" }}>♥</span>
            ) : (
              <span style={{ lineHeight: 1 }}>{day}</span>
            )
          )}
        </span>
      ))}
    </div>
  );
}

export default function CalendarPage({
  templateId,
  size,
  month,
  year = 2027,
  formatId = "easel",
  specialDates = [],
  weekStart = 0,
  calendarTitle = "",
  accentColor,
  photoBg,
  children,
}: {
  templateId: string;
  size: Size;
  month: number;
  year?: number;
  formatId?: string;
  specialDates?: number[];
  weekStart?: 0 | 1;
  calendarTitle?: string;
  /** Override the template's primary accent/frame colour. */
  accentColor?: string;
  /** Override the photo area background colour. */
  photoBg?: string;
  children?: ReactNode;
}) {
  const firstDay  = firstDayOffset(year, month, weekStart);
  const dayCount  = new Date(year, month + 1, 0).getDate();
  const monthNum  = String(month + 1).padStart(2, "0");
  const monthName = months[month];
  const isRingBound  = formatId === "ring-bound";
  const isLandscape  = LANDSCAPE_TEMPLATES.has(templateId);

  // Physical clearance for ring binding: ~12 mm from top edge, expressed in cqw.
  // For landscape cards cqw is based on the longer dimension (swapped height).
  const physWidthMm = isLandscape ? size.heightMm : size.widthMm;
  const ringTopH    = isRingBound ? `${Math.round(1200 / physWidthMm)}cqw` : "0cqw";
  // Extra cqw above the old 9 cqw zone — used to proportionally shrink photos
  // so the calendar grid always has enough room below.
  const ringAdj     = isRingBound ? Math.round(1200 / physWidthMm) - 9 : 0;

  const cells: (number | null)[] = [
    ...Array<null>(firstDay).fill(null),
    ...Array.from({ length: dayCount }, (_, i) => i + 1),
  ];

  // Landscape templates swap width/height so the card renders wider-than-tall
  const aspectRatio = isLandscape
    ? `${size.heightMm} / ${size.widthMm}`
    : `${size.widthMm} / ${size.heightMm}`;

  // ── CLASSIC  ─────────────────────────────────────────────────────────────────
  // Landscape split: photo panel left with offset accent block + month badge,
  // calendar panel right with script heading and notes section — like the reference PDF.
  if (["classic", "minimalist", "simple-year"].includes(templateId)) {
    const accent     = "#7C5C3A";
    const accentDark = "#4A3220";
    const bg         = "#fdf8f3";
    const border     = "#C8A882";

    return (
      <div
        className="relative overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}
      >
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around px-[25cqw]" style={{ height: ringTopH }}>
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-400 bg-stone-100" />
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-400 bg-stone-100" />
          </div>
        )}

        <div className="flex h-full" style={{ paddingTop: isRingBound ? ringTopH : 0 }}>
          {/* ── Photo panel (left 47%) ── */}
          <div className="relative w-[47%] shrink-0 overflow-visible">
            {/* Offset accent block behind photo */}
            <div
              className="absolute"
              style={{
                backgroundColor: accent,
                opacity: 0.85,
                width: "80%",
                height: "75%",
                bottom: "4cqw",
                right: "-4cqw",
              }}
            />
            {/* Photo */}
            <div
              className="absolute overflow-hidden"
              style={{ inset: "4cqw", right: 0 }}
            >
              {children ?? <div className="h-full w-full bg-stone-200" />}
            </div>
            {/* Month number badge */}
            <div
              className="absolute z-10 flex items-center justify-center rounded-full font-bold text-white"
              style={{
                backgroundColor: accentDark,
                width: "13cqw",
                height: "13cqw",
                fontSize: "5cqw",
                bottom: "7cqw",
                right: "4cqw",
              }}
            >
              {monthNum}
            </div>
          </div>

          {/* ── Calendar panel (right 53%) ── */}
          <div
            className="flex flex-1 flex-col"
            style={{ padding: "4cqw 4cqw 3cqw" }}
          >
            <div className="flex items-baseline justify-between">
              <span
                className="font-serif italic"
                style={{ color: accentDark, fontSize: "5.5cqw" }}
              >
                {monthName}
              </span>
              <span className="font-serif" style={{ color: accent, fontSize: "3cqw" }}>
                {year}
              </span>
            </div>
            <div
              className="shrink-0"
              style={{ height: "0.5cqw", backgroundColor: border, margin: "1.5cqw 0" }}
            />
            <div className="flex-1">
              <CalGrid
                cells={cells}
                specialDates={specialDates}
                accentColor={accent}
                textColor="#2D1E0F"
                fontSize="2.8cqw"
                weekStart={weekStart}
              />
            </div>
            {/* Notes / title box */}
            <div
              className="shrink-0 rounded"
              style={{
                marginTop: "2cqw",
                border: `0.5cqw solid ${border}`,
                padding: "1.5cqw 2cqw",
              }}
            >
              <span style={{ color: accent, fontSize: "2.5cqw" }}>
                {calendarTitle || "Note:"}
              </span>
              <div style={{ height: "8cqw" }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── EDITORIAL  ───────────────────────────────────────────────────────────────
  // Landscape: full-bleed photo 62% left, dark charcoal panel 38% right with
  // bold oversized month name + gold accents.
  if (["editorial", "modern"].includes(templateId)) {
    const panelBg = "#1C1917";
    const gold    = "#D4A853";

    return (
      <div
        className="relative overflow-hidden border border-stone-200"
        style={{ aspectRatio, containerType: "inline-size" }}
      >
        {isRingBound && (
          <div
            className="absolute inset-x-0 top-0 z-20 flex items-center justify-around px-[25cqw]"
            style={{ backgroundColor: panelBg, height: ringTopH }}
          >
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-500 bg-stone-700" />
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-500 bg-stone-700" />
          </div>
        )}

        <div className="flex h-full" style={{ paddingTop: isRingBound ? ringTopH : 0 }}>
          {/* Photo — left 62% */}
          <div
            className="relative w-[62%] shrink-0 overflow-hidden"
            style={{ backgroundColor: "#2C2C2C" }}
          >
            {children ?? <div className="h-full w-full" style={{ backgroundColor: "#2C2C2C" }} />}
          </div>

          {/* Dark panel — right 38% */}
          <div
            className="flex flex-1 flex-col justify-between"
            style={{ backgroundColor: panelBg, padding: "4cqw 3cqw" }}
          >
            <div>
              <p
                className="font-semibold uppercase"
                style={{ color: gold, fontSize: "2.5cqw", letterSpacing: "0.3em" }}
              >
                {year}
              </p>
              <p
                className="font-serif font-bold leading-tight text-white"
                style={{ fontSize: "6cqw", marginTop: "1cqw" }}
              >
                {monthName}
              </p>
              <div
                className="w-full"
                style={{ height: "0.5cqw", backgroundColor: gold, opacity: 0.5, marginTop: "1.5cqw" }}
              />
            </div>
            <CalGrid
              cells={cells}
              specialDates={specialDates}
              accentColor={gold}
              textColor="#E7E5E4"
              fontSize="2.5cqw"
              weekStart={weekStart}
            />
          </div>
        </div>
      </div>
    );
  }

  // ── CAL-MINIMAL  ─────────────────────────────────────────────────────────────
  // Landscape: clean white. Photo left 44%, thin vertical rule, calendar right —
  // spaced uppercase month name, ruled note lines.
  if (templateId === "cal-minimal") {
    return (
      <div
        className="relative overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}
      >
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around bg-white px-[25cqw]" style={{ height: ringTopH }}>
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" />
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" />
          </div>
        )}

        <div className="flex h-full" style={{ paddingTop: isRingBound ? ringTopH : 0 }}>
          {/* Photo — left 44% */}
          <div className="relative w-[44%] shrink-0 overflow-hidden bg-stone-100">
            {children ?? <div className="h-full w-full bg-stone-100" />}
          </div>
          {/* Thin vertical rule */}
          <div className="w-[0.5cqw] shrink-0 self-stretch bg-stone-200" />
          {/* Calendar */}
          <div className="flex flex-1 flex-col" style={{ padding: "4cqw" }}>
            <p
              className="font-light uppercase"
              style={{ color: "#78716C", fontSize: "3cqw", letterSpacing: "0.4em" }}
            >
              {monthName}
            </p>
            <p style={{ color: "#A8A29E", fontSize: "2.5cqw", marginTop: "0.5cqw" }}>
              {year}
            </p>
            <div
              className="shrink-0 bg-stone-200"
              style={{ height: "0.5cqw", margin: "2cqw 0" }}
            />
            <div className="flex-1 overflow-hidden">
              <CalGrid
                cells={cells}
                specialDates={specialDates}
                accentColor="#78716C"
                textColor="#44403C"
                fontSize="2.5cqw"
                weekStart={weekStart}
              />
            </div>
            <div style={{ marginTop: "2cqw" }}>
              <p style={{ color: "#A8A29E", fontSize: "2.2cqw" }}>{calendarTitle || "Note:"}</p>
              <div className="bg-stone-200" style={{ height: "0.5cqw", marginTop: "1cqw" }} />
              <div style={{ height: "5cqw" }} />
              <div className="bg-stone-200" style={{ height: "0.5cqw" }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── BOTANICAL  ───────────────────────────────────────────────────────────────
  // Portrait: photo with arched (fully-rounded) top half, emerald ✦ decoration,
  // italic serif month name, emerald calendar grid.
  if (templateId === "botanical") {
    const green    = "#1A6B2E";
    const greenMid = "#4B9C5F";
    const bg       = "#F0F7F0";

    return (
      <div
        className="flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}
      >
        {isRingBound ? (
          <div
            className="flex shrink-0 items-center justify-around"
            style={{ height: ringTopH, padding: "0 20cqw" }}
          >
            <span
              className="rounded-full border-[1.5cqw]"
              style={{ width: "5cqw", height: "5cqw", borderColor: greenMid, backgroundColor: "#DCF0E0" }}
            />
            <span
              className="rounded-full border-[1.5cqw]"
              style={{ width: "5cqw", height: "5cqw", borderColor: greenMid, backgroundColor: "#DCF0E0" }}
            />
          </div>
        ) : (
          <div style={{ height: "3cqw", flexShrink: 0 }} />
        )}
        {/* Photo with arched top */}
        <div
          className="relative shrink-0 overflow-hidden bg-stone-200"
          style={{ margin: "0 6cqw", height: "50cqw", borderRadius: "50cqw 50cqw 0 0" }}
        >
          {children ?? <div className="h-full w-full bg-stone-200" />}
        </div>
        {/* Calendar */}
        <div className="flex flex-1 flex-col" style={{ padding: "3cqw 6cqw 2cqw" }}>
          <div className="flex items-center justify-between" style={{ marginBottom: "1.5cqw" }}>
            <span style={{ fontSize: "5cqw", color: greenMid }}>✦</span>
            <div className="text-center">
              <p className="font-serif italic" style={{ color: green, fontSize: "6cqw" }}>
                {monthName}
              </p>
              <p style={{ color: greenMid, fontSize: "3cqw" }}>{year}</p>
            </div>
            <span style={{ fontSize: "5cqw", color: greenMid }}>✦</span>
          </div>
          <div
            className="shrink-0"
            style={{ height: "0.5cqw", backgroundColor: greenMid, marginBottom: "2cqw" }}
          />
          {calendarTitle && (
            <p className="text-center" style={{ color: green, fontSize: "2.8cqw", marginBottom: "1cqw", fontStyle: "italic" }}>
              {calendarTitle}
            </p>
          )}
          <CalGrid
            cells={cells}
            specialDates={specialDates}
            accentColor={green}
            textColor="#292524"
            fontSize="3.5cqw"
            weekStart={weekStart}
          />
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // MINI-EXCLUSIVE TEMPLATES  (sizeIds: ["mini"])
  // ══════════════════════════════════════════════════════════════════════════════

  // ── MINI-MEMORY-NUMBER  ──────────────────────────────────────────────────────
  // Portrait. Photo top, then split calendar: large zero-padded month number on
  // left with divider, compact CalGrid on right — editorial / desk-calendar feel.
  if (templateId === "mini-memory-number") {
    const ink    = "#1A1A1A";
    const inkDim = "#9CA3AF";
    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around" style={{ height: ringTopH, padding: "0 20cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        ) : null}
        <div className="relative shrink-0 overflow-hidden" style={{ height: isRingBound ? `${73 - ringAdj}cqw` : "82cqw", backgroundColor: photoBg ?? "#D1D5DB" }}>
          {children ?? <div className="absolute inset-0" style={{ backgroundColor: photoBg ?? "#D1D5DB" }} />}
        </div>
        <div className="flex flex-1" style={{ padding: "1.5cqw 3cqw" }}>
          <div className="shrink-0 flex flex-col" style={{ width: "25cqw", paddingRight: "2cqw", borderRight: "0.5cqw solid #E5E7EB" }}>
            <span className="font-bold leading-none" style={{ color: ink, fontSize: "16cqw" }}>
              {String(month + 1).padStart(2, "0")}
            </span>
            <span className="font-serif" style={{ color: ink, fontSize: "4cqw", lineHeight: 1.2, marginTop: "1cqw" }}>{monthName}</span>
            <span style={{ color: inkDim, fontSize: "2.5cqw", marginTop: "0.5cqw" }}>{year}</span>
            {calendarTitle && <span style={{ color: inkDim, fontSize: "2cqw", marginTop: "0.5cqw", fontStyle: "italic" }}>{calendarTitle}</span>}
          </div>
          <div className="flex-1" style={{ paddingLeft: "2cqw", paddingTop: "0.5cqw" }}>
            <CalGrid cells={cells} specialDates={specialDates} accentColor={ink} textColor="#374151" fontSize="2.8cqw" weekStart={weekStart} />
          </div>
        </div>
      </div>
    );
  }

  // ── MINI-MEMORY  ─────────────────────────────────────────────────────────────
  // Portrait. Full-bleed photo, coloured ribbon with month name overlaid at
  // bottom, clean calendar section below.
  if (templateId === "mini-memory" || templateId === "mini-memory-dark" || templateId === "mini-memory-ocean") {
    const accent = accentColor ?? (templateId === "mini-memory-dark" ? "#1A1A1A" : templateId === "mini-memory-ocean" ? "#1D6FA4" : "#C1440E");
    const bg     = templateId === "mini-memory-dark" ? "#FAFAFA" : templateId === "mini-memory-ocean" ? "#F0F7FF" : "#FDFAF5";
    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around" style={{ height: ringTopH, padding: "0 20cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        ) : null}
        {/* Full-bleed photo with ribbon overlay */}
        <div className="relative shrink-0 overflow-hidden" style={{ height: isRingBound ? `${82 - ringAdj}cqw` : "82cqw", backgroundColor: photoBg ?? "#E7E5E3" }}>
          {children ?? null}
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center"
            style={{ height: "12cqw", backgroundColor: accent }}>
            <span className="font-serif font-semibold text-white" style={{ fontSize: "6.5cqw" }}>{monthName}</span>
          </div>
        </div>
        {/* Calendar */}
        <div className="flex flex-1 flex-col" style={{ padding: "3cqw 4cqw 2cqw" }}>
          <div className="flex items-baseline justify-between">
            <span style={{ color: accent, fontSize: "2.5cqw", fontStyle: "italic" }}>{calendarTitle || "Memories"}</span>
            <span style={{ color: "#A8A29E", fontSize: "2.5cqw" }}>{year}</span>
          </div>
          <div style={{ height: "0.5cqw", backgroundColor: accent, opacity: 0.3, margin: "1.5cqw 0" }} />
          <CalGrid cells={cells} specialDates={specialDates} accentColor={accent} textColor="#44403C" fontSize="3.5cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── MINI-FILM  ───────────────────────────────────────────────────────────────
  // Portrait. Film-negative aesthetic: dark body, side strips with sprocket holes,
  // inset photo, accent calendar below.
  if (templateId === "mini-film" || templateId === "mini-film-silver" || templateId === "mini-film-forest") {
    const amber    = accentColor ?? (templateId === "mini-film-silver" ? "#9CA3AF" : templateId === "mini-film-forest" ? "#52B788" : "#D4A017");
    const amberDim = templateId === "mini-film-silver" ? "#6B7280" : templateId === "mini-film-forest" ? "#2D6A4F" : "#8B6914";
    const sprockets = [6, 20, 34, 48, 62, 76, 90, 104, 118, 132, 146];
    const Strip = ({ side }: { side: "left" | "right" }) => (
      <div className="absolute top-0 bottom-0 z-10"
        style={{ [side]: 0, width: "11cqw", backgroundColor: "#1A1A1A" }}>
        {sprockets.map((y) => (
          <span key={y} className="absolute rounded-full"
            style={{ width: "5cqw", height: "5cqw", backgroundColor: "#0A0A0A",
              left: "50%", top: `${y}cqw`, transform: "translateX(-50%)" }} />
        ))}
      </div>
    );
    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: "#111111", containerType: "inline-size" }}>
        <Strip side="left" />
        <Strip side="right" />
        {isRingBound && (
          <div className="relative z-20 shrink-0 flex items-center justify-around" style={{ height: ringTopH, padding: "0 20cqw", backgroundColor: "#1A1A1A" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        )}
        <div className="relative shrink-0 overflow-hidden" style={{ height: isRingBound ? `${76 - ringAdj}cqw` : "84cqw", margin: "0 11cqw", backgroundColor: photoBg ?? "#2A2A2A" }}>
          {children ?? null}
        </div>
        <div className="flex flex-1 flex-col" style={{ padding: "2cqw 14cqw 2cqw" }}>
          <div className="flex items-baseline gap-[2cqw]">
            <span className="font-mono font-bold" style={{ color: amber, fontSize: "5cqw" }}>{monthName.toUpperCase()}</span>
            <span className="font-mono" style={{ color: amberDim, fontSize: "2.5cqw" }}>{year}</span>
          </div>
          <div style={{ height: "0.5cqw", backgroundColor: amber, opacity: 0.4, margin: "1.5cqw 0" }} />
          {calendarTitle && <p style={{ color: amberDim, fontSize: "2.3cqw", fontStyle: "italic", marginBottom: "1cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={amber} textColor="#D6D3D1" fontSize="3.3cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── MINI-STAMP  ──────────────────────────────────────────────────────────────
  // Landscape. Travel-postcard feel: photo left, dashed divider, perforated stamp
  // box + compact calendar right.
  if (templateId === "mini-stamp" || templateId === "mini-stamp-burgundy" || templateId === "mini-stamp-forest") {
    const navy    = templateId === "mini-stamp-burgundy" ? "#7B1C2A" : templateId === "mini-stamp-forest" ? "#1A4731" : "#1E3A5F";
    const navyMid = templateId === "mini-stamp-burgundy" ? "#A52836" : templateId === "mini-stamp-forest" ? "#2D6A4F" : "#2D5986";
    const bg      = templateId === "mini-stamp-burgundy" ? "#FFF5F5" : templateId === "mini-stamp-forest" ? "#F5FFF8" : "#FFF8EE";
    return (
      <div className="relative overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around" style={{ height: ringTopH, padding: "0 25cqw", backgroundColor: `${bg}EE` }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
        <div className="absolute inset-0 flex" style={{ paddingTop: isRingBound ? ringTopH : 0 }}>
          {/* Photo */}
          <div className="relative overflow-hidden shrink-0" style={{ width: "50%", margin: "2.5cqw 0 2.5cqw 2.5cqw", borderRadius: "1cqw" }}>
            {children ?? <div className="h-full w-full bg-stone-200" />}
          </div>
          {/* Dashed divider */}
          <div className="shrink-0 self-stretch" style={{ borderLeft: `0.5cqw dashed ${navyMid}`, margin: "4cqw 1.5cqw", opacity: 0.4 }} />
          {/* Right panel */}
          <div className="flex flex-1 flex-col relative" style={{ padding: "2.5cqw 2.5cqw 2cqw 1cqw" }}>
            {/* Stamp top-right */}
            <div className="absolute top-[2cqw] right-[2cqw] flex items-center justify-center font-bold"
              style={{ width: "13cqw", height: "16cqw", border: `0.6cqw dashed ${navy}`, color: navy, fontSize: "6cqw" }}>
              {monthNum}
            </div>
            <p className="font-bold uppercase" style={{ color: navy, fontSize: "3.5cqw", letterSpacing: "0.15em", marginTop: "1cqw" }}>
              {monthName.slice(0, 3)}
            </p>
            <p style={{ color: navyMid, fontSize: "2.3cqw", marginBottom: "2cqw" }}>{year}</p>
            <div className="flex-1">
              <CalGrid cells={cells} specialDates={specialDates} accentColor={navy} textColor="#292524" fontSize="2.3cqw" weekStart={weekStart} />
            </div>
            {calendarTitle && <p style={{ color: navyMid, fontSize: "2cqw", fontStyle: "italic", marginTop: "1cqw" }}>{calendarTitle}</p>}
          </div>
        </div>
      </div>
    );
  }

  // ── MINI-ARCH  ───────────────────────────────────────────────────────────────
  // Portrait. Full-width photo with a perfect arch (half-circle) top, accent
  // calendar section below.
  if (templateId === "mini-arch" || templateId === "mini-arch-rose" || templateId === "mini-arch-navy") {
    const violet    = accentColor ?? (templateId === "mini-arch-rose" ? "#9B2335" : templateId === "mini-arch-navy" ? "#1D4E89" : "#6B21A8");
    const violetMid = templateId === "mini-arch-rose" ? "#E25C6A" : templateId === "mini-arch-navy" ? "#3B82F6" : "#9333EA";
    const archPhotoBg = photoBg ?? (templateId === "mini-arch-rose" ? "#FDE8EC" : templateId === "mini-arch-navy" ? "#DBEAFE" : "#EDE9FE");
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around bg-white" style={{ height: ringTopH, padding: "0 20cqw" }}>
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: violetMid, backgroundColor: archPhotoBg }} />
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: violetMid, backgroundColor: archPhotoBg }} />
          </div>
        ) : null}
        {/* Arch photo */}
        <div className="relative shrink-0 overflow-hidden" style={{ height: isRingBound ? `${72 - ringAdj}cqw` : "78cqw", borderRadius: "50cqw 50cqw 0 0", backgroundColor: archPhotoBg }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: archPhotoBg }} />}
        </div>
        {/* Calendar */}
        <div className="flex flex-1 flex-col items-center" style={{ padding: "3cqw 5cqw 2cqw" }}>
          <div style={{ height: "0.5cqw", width: "30cqw", backgroundColor: violetMid, opacity: 0.4, marginBottom: "2.5cqw" }} />
          <p className="font-serif font-bold" style={{ color: violet, fontSize: "7cqw", marginBottom: "0.5cqw" }}>{monthName}</p>
          <p style={{ color: violetMid, fontSize: "2.5cqw", marginBottom: "2cqw" }}>{year}</p>
          {calendarTitle && <p style={{ color: violetMid, fontSize: "2.3cqw", fontStyle: "italic", marginBottom: "1cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={violet} textColor="#292524" fontSize="3.5cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── MINI-FLORAL-POLAR  ───────────────────────────────────────────────────────
  // Portrait. Wildfloral corners, photo in a polaroid (thick white) frame with
  // vertical month name on the left spine, compact calendar below.
  if (templateId === "mini-floral-polar") {
    const green    = "#2D6A4F";
    const greenMid = "#52B788";
    const bg       = "#FAFFF9";
    const ink      = "#292524";
    const FPCorner = ({ style }: { style: CSSProperties }) => (
      <div className="absolute z-10 pointer-events-none" style={{ width: "16cqw", height: "16cqw", ...style }}>
        <svg viewBox="0 0 70 70" style={{ width: "100%", height: "100%" }} xmlns="http://www.w3.org/2000/svg">
          <line x1="6" y1="65" x2="14" y2="22" stroke="#2D6A4F" strokeWidth="1.6" strokeLinecap="round"/>
          <circle cx="12" cy="17" r="8" fill="#E63946" opacity="0.8"/>
          <circle cx="10" cy="15" r="4.5" fill="#E63946" opacity="0.75"/>
          <circle cx="14" cy="14" r="4" fill="#E63946" opacity="0.75"/>
          <circle cx="12" cy="17" r="3.5" fill="#9C1515"/>
          <ellipse cx="10" cy="40" rx="6" ry="2.5" fill="#52B788" opacity="0.8" transform="rotate(-40 10 40)"/>
          <line x1="22" y1="65" x2="32" y2="18" stroke="#2D6A4F" strokeWidth="1.6" strokeLinecap="round"/>
          <ellipse cx="32" cy="11" rx="3" ry="6" fill="#9B59B6" opacity="0.8"/>
          <ellipse cx="29" cy="14" rx="2.5" ry="5" fill="#9B59B6" opacity="0.75"/>
          <ellipse cx="35" cy="14" rx="2.5" ry="5" fill="#9B59B6" opacity="0.75"/>
          <ellipse cx="28" cy="36" rx="6" ry="2.5" fill="#52B788" opacity="0.8" transform="rotate(20 28 36)"/>
          <line x1="40" y1="65" x2="50" y2="28" stroke="#2D6A4F" strokeWidth="1.6" strokeLinecap="round"/>
          <circle cx="50" cy="23" r="4" fill="#FFF9E6"/>
          <circle cx="50" cy="16" r="3" fill="#FFF9E6"/>
          <circle cx="50" cy="30" r="3" fill="#FFF9E6"/>
          <circle cx="43" cy="23" r="3" fill="#FFF9E6"/>
          <circle cx="57" cy="23" r="3" fill="#FFF9E6"/>
          <circle cx="50" cy="23" r="3.5" fill="#F4D03F"/>
          <circle cx="20" cy="52" r="4" fill="#F28B82" opacity="0.75"/>
          <circle cx="20" cy="52" r="2" fill="#C0392B" opacity="0.7"/>
        </svg>
      </div>
    );
    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        <FPCorner style={{ top: 0, left: 0 }} />
        <FPCorner style={{ top: 0, right: 0, transform: "scaleX(-1)" }} />
        <FPCorner style={{ bottom: 0, left: 0, transform: "scaleY(-1)" }} />
        <FPCorner style={{ bottom: 0, right: 0, transform: "scale(-1,-1)" }} />
        {isRingBound ? (
          <div className="relative z-20 shrink-0 flex items-center justify-around" style={{ height: ringTopH, padding: "0 20cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        ) : (
          <div style={{ height: "8cqw", flexShrink: 0 }} />
        )}
        {/* Photo + vertical month name */}
        <div className="shrink-0 flex items-stretch" style={{ padding: "0 5cqw 0 2cqw" }}>
          <div className="shrink-0 flex items-center justify-center" style={{ width: "7cqw" }}>
            <span className="font-serif italic" style={{
              color: green, fontSize: "4cqw", lineHeight: 1,
              writingMode: "vertical-rl", transform: "rotate(180deg)", letterSpacing: "0.1em",
            }}>{monthName}</span>
          </div>
          <div className="flex-1 bg-white" style={{ padding: "2cqw 2cqw 7cqw", boxShadow: "0 1cqw 5cqw rgba(0,0,0,0.1)" }}>
            <div className="relative overflow-hidden" style={{ height: "52cqw", backgroundColor: photoBg ?? "#E5E7EB" }}>
              {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E5E7EB" }} />}
            </div>
          </div>
        </div>
        {/* Calendar */}
        <div className="flex flex-1 flex-col items-center" style={{ padding: "1.5cqw 8cqw 2cqw" }}>
          <p style={{ color: "#A8A29E", fontSize: "2.3cqw", marginBottom: "1cqw" }}>{year}</p>
          {calendarTitle && (
            <p style={{ color: green, fontSize: "2.3cqw", fontStyle: "italic", marginBottom: "0.8cqw" }}>{calendarTitle}</p>
          )}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={green} textColor={ink} fontSize="3.5cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── MINI-FLORAL  ─────────────────────────────────────────────────────────────
  // Portrait. White/cream background, delicate wildflower SVG corner decorations,
  // photo with thin border in upper section, floral divider, calendar below.
  if (templateId === "mini-floral" || templateId === "mini-floral-rose") {
    const green    = accentColor ?? (templateId === "mini-floral-rose" ? "#9B2335" : "#2D6A4F");
    const greenMid = templateId === "mini-floral-rose" ? "#E25C6A" : "#52B788";
    const bg       = templateId === "mini-floral-rose" ? "#FFF5F7" : "#FAFFF9";

    // Reusable wildflower SVG corner (top-left orientation, flipped via transform)
    const FloralCorner = ({ style }: { style: CSSProperties }) => (
      <div className="absolute z-10 pointer-events-none" style={{ width: "22cqw", height: "22cqw", ...style }}>
        <svg viewBox="0 0 70 70" style={{ width: "100%", height: "100%" }} xmlns="http://www.w3.org/2000/svg">
          {/* Stem 1 */}
          <line x1="6" y1="65" x2="14" y2="22" stroke="#2D6A4F" strokeWidth="1.6" strokeLinecap="round"/>
          {/* Red poppy */}
          <circle cx="12" cy="17" r="8" fill="#E63946" opacity="0.8"/>
          <circle cx="10" cy="15" r="4.5" fill="#E63946" opacity="0.75"/>
          <circle cx="14" cy="14" r="4" fill="#E63946" opacity="0.75"/>
          <circle cx="12" cy="17" r="3.5" fill="#9C1515"/>
          {/* Leaf 1 */}
          <ellipse cx="10" cy="40" rx="6" ry="2.5" fill="#52B788" opacity="0.8" transform="rotate(-40 10 40)"/>
          {/* Stem 2 */}
          <line x1="22" y1="65" x2="32" y2="18" stroke="#2D6A4F" strokeWidth="1.6" strokeLinecap="round"/>
          {/* Purple lavender spike */}
          <ellipse cx="32" cy="11" rx="3" ry="6" fill="#9B59B6" opacity="0.8"/>
          <ellipse cx="29" cy="14" rx="2.5" ry="5" fill="#9B59B6" opacity="0.75"/>
          <ellipse cx="35" cy="14" rx="2.5" ry="5" fill="#9B59B6" opacity="0.75"/>
          {/* Leaf 2 */}
          <ellipse cx="28" cy="36" rx="6" ry="2.5" fill="#52B788" opacity="0.8" transform="rotate(20 28 36)"/>
          {/* Stem 3 */}
          <line x1="40" y1="65" x2="50" y2="28" stroke="#2D6A4F" strokeWidth="1.6" strokeLinecap="round"/>
          {/* White/yellow daisy */}
          <circle cx="50" cy="23" r="4" fill="#FFF9E6"/>
          <circle cx="50" cy="16" r="3" fill="#FFF9E6"/>
          <circle cx="50" cy="30" r="3" fill="#FFF9E6"/>
          <circle cx="43" cy="23" r="3" fill="#FFF9E6"/>
          <circle cx="57" cy="23" r="3" fill="#FFF9E6"/>
          <circle cx="50" cy="23" r="3.5" fill="#F4D03F"/>
          {/* Small pink accent bud */}
          <circle cx="20" cy="52" r="4" fill="#F28B82" opacity="0.75"/>
          <circle cx="20" cy="52" r="2" fill="#C0392B" opacity="0.7"/>
        </svg>
      </div>
    );

    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {/* Corner decorations */}
        <FloralCorner style={{ top: 0, left: 0 }} />
        <FloralCorner style={{ top: 0, right: 0, transform: "scaleX(-1)" }} />
        <FloralCorner style={{ bottom: 0, left: 0, transform: "scaleY(-1)" }} />
        <FloralCorner style={{ bottom: 0, right: 0, transform: "scale(-1,-1)" }} />

        {isRingBound ? (
          <div className="relative z-20 shrink-0 flex items-center justify-around" style={{ height: ringTopH, padding: "0 20cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        ) : (
          <div style={{ height: "10cqw", flexShrink: 0 }} />
        )}

        {/* Photo */}
        <div className="relative shrink-0 overflow-hidden"
          style={{ margin: "0 10cqw", height: "54cqw", border: `0.5cqw solid #D1D5DB`, backgroundColor: photoBg ?? "#E5E7EB" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E5E7EB" }} />}
        </div>

        {/* Floral divider */}
        <div className="shrink-0 flex items-center" style={{ margin: "2.5cqw 8cqw" }}>
          <div style={{ flex: 1, height: "0.4cqw", backgroundColor: greenMid, opacity: 0.4 }} />
          <span style={{ color: greenMid, fontSize: "4cqw", margin: "0 2cqw", lineHeight: 1 }}>❀</span>
          <div style={{ flex: 1, height: "0.4cqw", backgroundColor: greenMid, opacity: 0.4 }} />
        </div>

        {/* Calendar section */}
        <div className="flex flex-1 flex-col items-center" style={{ padding: "0 8cqw 2cqw" }}>
          <p className="font-serif italic text-center" style={{ color: green, fontSize: "7cqw", lineHeight: 1.1, marginBottom: "0.5cqw" }}>
            {monthName}
          </p>
          <p style={{ color: greenMid, fontSize: "2.5cqw", marginBottom: "2cqw" }}>{year}</p>
          {calendarTitle && (
            <p style={{ color: green, fontSize: "2.3cqw", fontStyle: "italic", marginBottom: "1cqw" }}>{calendarTitle}</p>
          )}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={green} textColor="#292524" fontSize="3.5cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── MINI-MUSIC  ──────────────────────────────────────────────────────────────
  // Portrait. Dark card: script names + heart at top, vinyl-record OR photo-mosaic
  // on the left, calendar grid on the right, music-player controls bar at bottom.
  if (templateId === "mini-music" || templateId === "mini-music-mosaic") {
    const isVinyl = templateId === "mini-music";
    const accent  = "#FF4D6D";
    const dark    = "#111111";

    // Parse "Name1 ♥ Name2" or "Name1 & Name2" for styled display
    const nameParts = calendarTitle
      ? calendarTitle.split(/\s*[♥❤♡&]\s*/).map((s) => s.trim()).filter(Boolean)
      : [];

    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: dark, containerType: "inline-size" }}>

        {isRingBound && (
          <div className="shrink-0 flex items-center justify-around"
            style={{ height: ringTopH, padding: "0 20cqw", backgroundColor: "#1A1A1A" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        )}

        {/* Names header — styled heart between names */}
        <div className="shrink-0 flex items-center justify-center" style={{ padding: "3cqw 4cqw 1cqw" }}>
          <p className="font-serif italic text-center" style={{ fontSize: "5.5cqw", lineHeight: 1.2 }}>
            {nameParts.length >= 2 ? (
              <>
                <span style={{ color: "white" }}>{nameParts[0]}</span>
                <span style={{ color: accent }}> ♥ </span>
                <span style={{ color: "white" }}>{nameParts[1]}</span>
              </>
            ) : (
              <span style={{ color: calendarTitle ? "white" : "#555555" }}>
                {calendarTitle || "Your Names"}
              </span>
            )}
          </p>
        </div>

        {/* Main content: photo (left) + calendar (right) */}
        <div className="flex flex-1" style={{ padding: "1cqw 2cqw 1cqw" }}>
          {/* Photo display */}
          <div className="shrink-0 flex items-center justify-center" style={{ width: "50cqw" }}>
            {isVinyl ? (
              // Vinyl record
              <div className="relative flex items-center justify-center rounded-full"
                style={{ width: "48cqw", height: "48cqw", backgroundColor: "#1E1E1E", border: "0.5cqw solid #444" }}>
                {/* Groove rings outside the photo circle */}
                {[42, 36].map(s => (
                  <div key={s} className="absolute rounded-full"
                    style={{ width: `${s}cqw`, height: `${s}cqw`, border: "0.3cqw solid #333" }} />
                ))}
                {/* Photo circle — large and prominent */}
                <div className="relative rounded-full overflow-hidden"
                  style={{ width: "32cqw", height: "32cqw", zIndex: 1, border: "0.5cqw solid #666" }}>
                  {children ?? <div className="h-full w-full" style={{ backgroundColor: "#3A3A3A" }} />}
                </div>
                {/* Needle */}
                <div className="absolute"
                  style={{
                    width: "1cqw", height: "20cqw",
                    backgroundColor: "#CCCCCC",
                    top: "3cqw", right: "2cqw",
                    transform: "rotate(28deg)",
                    transformOrigin: "top center",
                    borderRadius: "0.5cqw",
                    zIndex: 2,
                  }} />
              </div>
            ) : (
              // Photo mosaic — cross/plus pattern (skip corners for cleaner look)
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.2cqw", width: "46cqw", height: "46cqw" }}>
                {Array.from({ length: 9 }).map((_, i) => {
                  const isCorner = i === 0 || i === 2 || i === 6 || i === 8;
                  return (
                    <div key={i} className="relative overflow-hidden" style={{ borderRadius: "0.8cqw", visibility: isCorner ? "hidden" : "visible" }}>
                      {!isCorner && (children ?? <div className="h-full w-full" style={{ backgroundColor: "#2A2A2A" }} />)}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Calendar */}
          <div className="flex flex-1 flex-col" style={{ paddingLeft: "2cqw" }}>
            <p className="font-serif text-white" style={{ fontSize: "5cqw", lineHeight: 1.1, marginBottom: "0.5cqw" }}>{monthName}</p>
            <p style={{ color: "#888888", fontSize: "2.5cqw", marginBottom: "2cqw" }}>{year}</p>
            <div style={{ height: "0.4cqw", backgroundColor: accent, opacity: 0.6, marginBottom: "2cqw" }} />
            <div className="flex-1">
              <CalGrid cells={cells} specialDates={specialDates} accentColor={accent} textColor="#CCCCCC" fontSize="2.5cqw" weekStart={weekStart} />
            </div>
          </div>
        </div>

        {/* Music controls */}
        <div className="shrink-0" style={{ borderTop: "0.5cqw solid #2A2A2A", padding: "1.5cqw 4cqw 2cqw" }}>
          {/* Progress bar */}
          <div className="flex items-center gap-[1cqw]" style={{ marginBottom: "1.5cqw" }}>
            <span style={{ color: "#666", fontSize: "1.8cqw" }}>0:01</span>
            <div style={{ flex: 1, height: "0.5cqw", backgroundColor: "#2A2A2A", borderRadius: "0.5cqw" }}>
              <div style={{ width: "5%", height: "100%", backgroundColor: accent, borderRadius: "0.5cqw" }} />
            </div>
            <span style={{ color: "#666", fontSize: "1.8cqw" }}>-3:52</span>
          </div>
          {/* Buttons */}
          <div className="flex items-center justify-around">
            <span style={{ color: "#666", fontSize: "3cqw" }}>⇄</span>
            <span style={{ color: "#AAAAAA", fontSize: "3.5cqw" }}>⏮</span>
            <div className="flex items-center justify-center rounded-full"
              style={{ width: "9cqw", height: "9cqw", backgroundColor: accent }}>
              <span style={{ color: "white", fontSize: "3.5cqw", paddingLeft: "0.5cqw" }}>▶</span>
            </div>
            <span style={{ color: "#AAAAAA", fontSize: "3.5cqw" }}>⏭</span>
            <span style={{ color: "#666", fontSize: "3cqw" }}>↻</span>
          </div>
        </div>
      </div>
    );
  }

  // ── MINI-POLAR  ──────────────────────────────────────────────────────────────
  // Portrait. The whole card is a polaroid: thick white borders, photo in the
  // frame, month + compact calendar in the distinctive white strip below.
  if (templateId === "mini-polar" || templateId === "mini-polar-sage" || templateId === "mini-polar-rose") {
    const ink = "#292524";
    const frameBg = accentColor ?? (templateId === "mini-polar-sage" ? "#EDF3ED" : templateId === "mini-polar-rose" ? "#FEF0F3" : "#FAFAF8");
    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: frameBg, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around" style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" />
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" />
          </div>
        )}
        {/* Top white border — must be at least as tall as the ring zone when ring-bound */}
        <div style={{ height: isRingBound ? ringTopH : "8cqw", flexShrink: 0 }} />
        {/* Photo in polaroid frame */}
        <div className="relative shrink-0 overflow-hidden" style={{ margin: "0 8cqw", height: isRingBound ? `${78 - ringAdj}cqw` : "78cqw", backgroundColor: photoBg ?? "#E8E5E0" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E8E5E0" }} />}
        </div>
        {/* White polaroid strip */}
        <div className="flex flex-1 flex-col items-center" style={{ padding: "2.5cqw 8cqw 2cqw" }}>
          <p className="font-serif italic text-center" style={{ color: ink, fontSize: "5cqw", marginBottom: "0.5cqw" }}>{monthName}</p>
          <p style={{ color: "#78716C", fontSize: "2.3cqw", marginBottom: "1.5cqw" }}>{year}</p>
          <div style={{ height: "0.4cqw", width: "100%", backgroundColor: "#E5E5E5", marginBottom: "1.5cqw" }} />
          {calendarTitle && <p style={{ color: "#A8A29E", fontSize: "2.2cqw", fontStyle: "italic", marginBottom: "0.8cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor="#78716C" textColor={ink} fontSize="3.2cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── MINI-NEON  ───────────────────────────────────────────────────────────────
  // Landscape. Night-edition: dark background, giant ghost month number as
  // background texture left, photo right with neon accent glow.
  if (templateId === "mini-neon" || templateId === "mini-neon-coral" || templateId === "mini-neon-purple") {
    const teal    = templateId === "mini-neon-coral" ? "#FF6B6B" : templateId === "mini-neon-purple" ? "#B44FFF" : "#2DD4BF";
    const navy    = templateId === "mini-neon-coral" ? "#1A0A0A" : templateId === "mini-neon-purple" ? "#0E0A1A" : "#0D1B2A";
    return (
      <div className="relative overflow-hidden border border-stone-200 flex"
        style={{ aspectRatio, backgroundColor: navy, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around px-[25cqw]" style={{ height: ringTopH }}>
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
        {/* Left content panel */}
        <div className="relative flex flex-col justify-center shrink-0 overflow-hidden"
          style={{ width: "48%", padding: "4cqw 3cqw", paddingTop: isRingBound ? ringTopH : "4cqw" }}>
          {/* Ghost month number */}
          <div className="absolute pointer-events-none" style={{
            fontWeight: 900, fontSize: "45cqw", color: "white", opacity: 0.07,
            left: "-5cqw", top: "50%", transform: "translateY(-50%)",
            lineHeight: 1, userSelect: "none",
          }}>{monthNum}</div>
          {/* Content */}
          <p className="font-bold text-white" style={{ fontSize: "7.5cqw", lineHeight: 1.1, marginBottom: "1cqw" }}>{monthName}</p>
          <p style={{ color: teal, fontSize: "2.5cqw", marginBottom: "1.5cqw" }}>{year}</p>
          <div style={{ height: "0.4cqw", backgroundColor: teal, opacity: 0.5, marginBottom: "2cqw" }} />
          {calendarTitle && <p style={{ color: teal, fontSize: "2cqw", opacity: 0.8, marginBottom: "1cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={teal} textColor="#CBD5E1" fontSize="2.3cqw" weekStart={weekStart} />
        </div>
        {/* Photo right */}
        <div className="relative overflow-hidden" style={{ width: "52%", margin: "3cqw 3cqw 3cqw 0" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: "#1E3A5F" }} />}
          <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: `inset 0 0 0 1cqw ${teal}30` }} />
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // STANDARD-EXCLUSIVE TEMPLATES  (sizeIds: ["standard"])
  // ══════════════════════════════════════════════════════════════════════════════

  // ── STD-STORY  ───────────────────────────────────────────────────────────────
  // Portrait. Full-bleed editorial: photo top, bold accent rule, clean
  // calendar section with large italic month name.
  if (templateId === "std-story" || templateId === "std-story-sage" || templateId === "std-story-navy") {
    const rose = accentColor ?? (templateId === "std-story-sage" ? "#2D6A4F" : templateId === "std-story-navy" ? "#1D4E89" : "#9B2335");
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="shrink-0 flex items-center justify-around bg-white" style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        )}
        {/* Full-bleed photo */}
        <div className="relative shrink-0 overflow-hidden" style={{ height: isRingBound ? `${80 - ringAdj}cqw` : "80cqw", backgroundColor: photoBg ?? "#E5E7EB" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E5E7EB" }} />}
        </div>
        {/* Accent rule */}
        <div className="shrink-0" style={{ height: "1.5cqw", backgroundColor: rose }} />
        {/* Calendar */}
        <div className="flex flex-1 flex-col" style={{ padding: "3.5cqw 5cqw 2.5cqw" }}>
          <div className="flex items-baseline justify-between">
            <span className="font-serif italic" style={{ color: rose, fontSize: "8cqw" }}>{monthName}</span>
            <span style={{ color: "#A8A29E", fontSize: "3cqw" }}>{year}</span>
          </div>
          <div style={{ height: "0.4cqw", backgroundColor: "#E5E5E5", margin: "1.5cqw 0" }} />
          {calendarTitle && <p style={{ color: "#78716C", fontSize: "2.5cqw", fontStyle: "italic", marginBottom: "1cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={rose} textColor="#292524" fontSize="3.5cqw" weekStart={weekStart} />
          <div style={{ marginTop: "auto", paddingTop: "2cqw" }}>
            <div style={{ height: "0.4cqw", backgroundColor: "#E5E5E5" }} />
          </div>
        </div>
      </div>
    );
  }

  // ── STD-LUXE  ────────────────────────────────────────────────────────────────
  // Portrait. Luxury keepsake: inset photo in a thin decorative frame with
  // L-corner marks, spaced small-caps month name, ornamental divider.
  if (templateId === "std-luxe" || templateId === "std-luxe-silver" || templateId === "std-luxe-copper") {
    const gold      = accentColor ?? (templateId === "std-luxe-silver" ? "#71717A" : templateId === "std-luxe-copper" ? "#9B4E20" : "#8B6914");
    const goldLight = photoBg ?? (templateId === "std-luxe-silver" ? "#F4F4F5" : templateId === "std-luxe-copper" ? "#FDE8DC" : "#F5E6C0");
    const bg        = templateId === "std-luxe-silver" ? "#FAFAFA" : templateId === "std-luxe-copper" ? "#FFF8F5" : "#FEFDF9";
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around" style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: gold, backgroundColor: goldLight }} />
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: gold, backgroundColor: goldLight }} />
          </div>
        ) : (
          <div style={{ height: "5cqw", flexShrink: 0 }} />
        )}
        {/* Framed photo with corner marks */}
        <div className="shrink-0 relative" style={{ margin: "0 6cqw", height: isRingBound ? `${78 - ringAdj}cqw` : "78cqw" }}>
          <div className="absolute inset-0 overflow-hidden" style={{ border: `0.6cqw solid ${gold}` }}>
            {children ?? <div className="h-full w-full" style={{ backgroundColor: goldLight }} />}
          </div>
          {/* L-corner marks */}
          <div className="absolute" style={{ top: "-2cqw", left: "-2cqw", width: "5cqw", height: "5cqw", borderTop: `1.5cqw solid ${gold}`, borderLeft: `1.5cqw solid ${gold}` }} />
          <div className="absolute" style={{ top: "-2cqw", right: "-2cqw", width: "5cqw", height: "5cqw", borderTop: `1.5cqw solid ${gold}`, borderRight: `1.5cqw solid ${gold}` }} />
          <div className="absolute" style={{ bottom: "-2cqw", left: "-2cqw", width: "5cqw", height: "5cqw", borderBottom: `1.5cqw solid ${gold}`, borderLeft: `1.5cqw solid ${gold}` }} />
          <div className="absolute" style={{ bottom: "-2cqw", right: "-2cqw", width: "5cqw", height: "5cqw", borderBottom: `1.5cqw solid ${gold}`, borderRight: `1.5cqw solid ${gold}` }} />
        </div>
        {/* Calendar */}
        <div className="flex flex-1 flex-col items-center" style={{ padding: "5cqw 5cqw 2cqw" }}>
          <p className="font-serif text-center uppercase" style={{ color: gold, fontSize: "5.5cqw", letterSpacing: "0.18em" }}>{monthName}</p>
          <p style={{ color: "#A8A29E", fontSize: "2.5cqw", marginTop: "0.5cqw" }}>{year}</p>
          <div className="flex items-center gap-[2cqw]" style={{ margin: "2cqw 0" }}>
            <div style={{ height: "0.4cqw", width: "12cqw", backgroundColor: gold, opacity: 0.5 }} />
            <span style={{ color: gold, fontSize: "2.5cqw" }}>✦</span>
            <div style={{ height: "0.4cqw", width: "12cqw", backgroundColor: gold, opacity: 0.5 }} />
          </div>
          {calendarTitle && <p style={{ color: "#78716C", fontSize: "2.5cqw", fontStyle: "italic", marginBottom: "1.5cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={gold} textColor="#44403C" fontSize="3.5cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── STD-JOURNAL  ─────────────────────────────────────────────────────────────
  // Landscape. Travel-journal feel: photo left, ruled-paper background right,
  // ink-stamp month header + compact calendar.
  if (templateId === "std-journal" || templateId === "std-journal-linen" || templateId === "std-journal-sage") {
    const ink     = accentColor ?? (templateId === "std-journal-linen" ? "#374151" : templateId === "std-journal-sage" ? "#1A4731" : "#1A237E");
    const inkMid  = templateId === "std-journal-linen" ? "#6B7280" : templateId === "std-journal-sage" ? "#2D6A4F" : "#3949AB";
    const paper   = templateId === "std-journal-linen" ? "#F9F7F4" : templateId === "std-journal-sage" ? "#F5FFF8" : "#FEF6E8";
    const lineC   = templateId === "std-journal-linen" ? "#E5E0D8" : templateId === "std-journal-sage" ? "#C6E8D4" : "#E8DCC8";
    return (
      <div className="relative overflow-hidden border border-stone-200 flex"
        style={{ aspectRatio, backgroundColor: paper, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around" style={{ height: ringTopH, padding: "0 25cqw", backgroundColor: `${paper}EE` }}>
            <span className="rounded-full border-[1.5cqw]" style={{ width: "4cqw", height: "4cqw", borderColor: ink, backgroundColor: paper }} />
            <span className="rounded-full border-[1.5cqw]" style={{ width: "4cqw", height: "4cqw", borderColor: ink, backgroundColor: paper }} />
          </div>
        )}
        {/* Photo left 52% */}
        <div className="relative shrink-0 overflow-hidden"
          style={{ width: "52%", margin: `${isRingBound ? ringTopH : "3cqw"} 0 3cqw 3cqw`, backgroundColor: photoBg ?? "#E5E7EB" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E5E7EB" }} />}
          <div className="absolute inset-y-0 right-0 pointer-events-none"
            style={{ width: "4cqw", background: "linear-gradient(to right, transparent, rgba(0,0,0,0.07))" }} />
        </div>
        {/* Thin divider */}
        <div className="shrink-0 self-stretch" style={{ width: "0.5cqw", backgroundColor: lineC, margin: "3cqw 0" }} />
        {/* Journal right panel */}
        <div className="flex flex-1 flex-col relative" style={{ padding: "3cqw", paddingTop: isRingBound ? ringTopH : "3cqw" }}>
          {/* Ruled paper lines */}
          <div className="absolute inset-0 pointer-events-none" style={{
            backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent 7cqw, ${lineC} 7cqw, ${lineC} calc(7cqw + 0.3cqw))`,
            backgroundPositionY: "5cqw",
          }} />
          <div className="relative z-10">
            <p className="font-bold uppercase" style={{ color: ink, fontSize: "4cqw", letterSpacing: "0.2em" }}>{monthName}</p>
            <p style={{ color: inkMid, fontSize: "2.5cqw", letterSpacing: "0.08em", marginBottom: "2cqw" }}>{year}</p>
            <div style={{ height: "0.5cqw", backgroundColor: ink, opacity: 0.3, marginBottom: "2cqw" }} />
            {calendarTitle && <p style={{ color: inkMid, fontSize: "2.3cqw", fontStyle: "italic", marginBottom: "1cqw" }}>{calendarTitle}</p>}
            <CalGrid cells={cells} specialDates={specialDates} accentColor={ink} textColor="#292524" fontSize="2.5cqw" weekStart={weekStart} />
          </div>
        </div>
      </div>
    );
  }

  // ── STD-COVER  ───────────────────────────────────────────────────────────────
  // Landscape. Full-bleed photo, dark gradient band at bottom, white calendar
  // text — like a magazine cover or film poster.
  if (templateId === "std-cover" || templateId === "std-cover-navy" || templateId === "std-cover-forest") {
    const coverAccent = accentColor ?? (templateId === "std-cover-navy" ? "#60A5FA" : templateId === "std-cover-forest" ? "#4ADE80" : "#F0C040");
    return (
      <div className="relative overflow-hidden border border-stone-200"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {/* Full-bleed photo */}
        <div className="absolute inset-0" style={{ backgroundColor: photoBg ?? "#9CA3AF" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#9CA3AF" }} />}
        </div>
        {/* Dark gradient overlay — bottom 58% */}
        <div className="absolute inset-x-0 bottom-0 pointer-events-none"
          style={{ height: "58cqw", background: "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 55%)" }} />
        {/* Calendar content */}
        <div className="absolute inset-x-0 bottom-0" style={{ padding: "2cqw 4cqw" }}>
          <div style={{ height: "0.4cqw", backgroundColor: "rgba(255,255,255,0.3)", marginBottom: "1.5cqw" }} />
          <div className="flex items-baseline justify-between" style={{ marginBottom: "1cqw" }}>
            <span className="font-serif font-bold text-white" style={{ fontSize: "7cqw" }}>{monthName}</span>
            <span style={{ color: coverAccent, fontSize: "2.5cqw", fontStyle: "italic" }}>{year}</span>
          </div>
          {calendarTitle && <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "2.3cqw", fontStyle: "italic", marginBottom: "0.8cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={coverAccent} textColor="rgba(255,255,255,0.9)" fontSize="2.3cqw" weekStart={weekStart} />
        </div>
        {/* Ring-bound overlay at top */}
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around" style={{ height: ringTopH, padding: "0 25cqw", backgroundColor: "rgba(0,0,0,0.5)" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-400 bg-stone-700" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-400 bg-stone-700" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
      </div>
    );
  }

  // ── STD-JOURNAL-NUMBER  ──────────────────────────────────────────────────────
  // Landscape. Clean editorial: left panel with large zero-padded month number in
  // accent, bold month name, CalGrid; right: full-bleed photo.  (Image 22 ref.)
  if (templateId === "std-journal-number") {
    const accent = accentColor ?? "#8B6914";
    const ink    = "#1A1A1A";
    return (
      <div className="relative overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around bg-white"
            style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
        <div className="flex h-full" style={{ paddingTop: isRingBound ? ringTopH : 0 }}>
          {/* Left panel */}
          <div className="shrink-0 flex flex-col"
            style={{ width: "36%", padding: "4cqw 3cqw 3cqw 4cqw", borderRight: "0.5cqw solid #E5E7EB" }}>
            <p className="font-black leading-none" style={{ color: accent, fontSize: "24cqw", lineHeight: 0.85, marginBottom: "1cqw" }}>
              {monthNum}
            </p>
            <p className="font-bold uppercase" style={{ color: ink, fontSize: "3.5cqw", letterSpacing: "0.1em", marginBottom: "2cqw" }}>
              {monthName}
            </p>
            <div style={{ height: "0.5cqw", backgroundColor: accent, opacity: 0.5, marginBottom: "2cqw" }} />
            <CalGrid cells={cells} specialDates={specialDates} accentColor={accent} textColor={ink} fontSize="2.2cqw" weekStart={weekStart} />
            {calendarTitle && <p style={{ color: "#A8A29E", fontSize: "2cqw", fontStyle: "italic", marginTop: "1.5cqw" }}>{calendarTitle}</p>}
          </div>
          {/* Right: full photo */}
          <div className="relative flex-1 overflow-hidden" style={{ backgroundColor: photoBg ?? "#D1D5DB" }}>
            {children ?? <div className="h-full w-full" style={{ background: photoBg ? undefined : "linear-gradient(135deg,#e8d5be 0%,#d4b896 50%,#b89060 100%)" }} />}
          </div>
        </div>
      </div>
    );
  }

  // ── STD-JOURNAL-GOALS  ───────────────────────────────────────────────────────
  // Landscape. Photo left with bold year + month overlay at top-right; right panel
  // with compact CalGrid, ruled goal lines, and note baseline.  (Image 20 ref.)
  if (templateId === "std-journal-goals") {
    const ink = "#1A1A1A";
    return (
      <div className="relative overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: "#FDFAF5", containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around"
            style={{ height: ringTopH, padding: "0 25cqw", backgroundColor: "#FDFAF5" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
        <div className="flex h-full" style={{ paddingTop: isRingBound ? ringTopH : 0 }}>
          {/* Photo left with overlay */}
          <div className="relative shrink-0 overflow-hidden" style={{ width: "55%", backgroundColor: photoBg ?? "#E5E7EB" }}>
            {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E5E7EB" }} />}
            <div className="absolute top-0 right-0 z-10 text-right pointer-events-none" style={{ padding: "2.5cqw 3cqw" }}>
              <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "5cqw", fontWeight: 700, lineHeight: 1 }}>{year}</p>
              <p className="font-black uppercase" style={{ color: "rgba(255,255,255,0.95)", fontSize: "10cqw", lineHeight: 1 }}>{monthName}</p>
            </div>
          </div>
          {/* Goals right panel */}
          <div className="flex flex-1 flex-col" style={{ padding: "4cqw 3cqw 3cqw" }}>
            <CalGrid cells={cells} specialDates={specialDates} accentColor={ink} textColor={ink} fontSize="2.3cqw" weekStart={weekStart} />
            <div style={{ marginTop: "2cqw" }}>
              <p style={{ color: "#9CA3AF", fontSize: "2.3cqw", fontWeight: 600, letterSpacing: "0.1em", marginBottom: "1.5cqw" }}>GOALS:</p>
              {[0, 1, 2].map((i) => (
                <div key={i} className="bg-stone-200" style={{ height: "0.4cqw", marginBottom: "2.5cqw" }} />
              ))}
            </div>
            <div style={{ marginTop: "auto" }}>
              <div className="flex items-center gap-[1cqw]">
                <span style={{ color: "#9CA3AF", fontSize: "2cqw", letterSpacing: "0.08em" }}>NOTE:</span>
                <div className="flex-1 bg-stone-200" style={{ height: "0.4cqw" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── STD-JOURNAL-NOTES  ───────────────────────────────────────────────────────
  // Landscape. Photo left 52%, right panel with month name, year, CalGrid, and a
  // compact annotation grid of small cells below the calendar.  (Image 21 ref.)
  if (templateId === "std-journal-notes") {
    const ink    = "#1A1A1A";
    const accent = accentColor ?? "#C1440E";
    return (
      <div className="relative overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around bg-white"
            style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
        <div className="flex h-full" style={{ paddingTop: isRingBound ? ringTopH : 0 }}>
          {/* Photo left */}
          <div className="relative shrink-0 overflow-hidden" style={{ width: "52%", backgroundColor: photoBg ?? "#F5F5F4" }}>
            {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#F5F5F4" }} />}
            <div className="absolute inset-y-0 right-0 pointer-events-none"
              style={{ width: "3cqw", background: "linear-gradient(to right, transparent, rgba(0,0,0,0.06))" }} />
          </div>
          {/* Right panel */}
          <div className="flex flex-1 flex-col" style={{ padding: "4cqw 3cqw 3cqw" }}>
            <p className="font-bold uppercase" style={{ color: ink, fontSize: "4cqw", letterSpacing: "0.08em", lineHeight: 1 }}>{monthName}</p>
            <p style={{ color: "#A8A29E", fontSize: "2.3cqw", marginTop: "0.5cqw", marginBottom: "1.5cqw" }}>{year}</p>
            <div style={{ height: "0.5cqw", backgroundColor: accent, marginBottom: "1.5cqw" }} />
            <div className="flex-1">
              <CalGrid cells={cells} specialDates={specialDates} accentColor={accent} textColor={ink} fontSize="2.3cqw" weekStart={weekStart} />
            </div>
            {/* Annotation grid */}
            <div style={{ marginTop: "1.5cqw" }}>
              <p style={{ color: "#A8A29E", fontSize: "2cqw", marginBottom: "0.8cqw" }}>{calendarTitle || "Notes"}</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gridTemplateRows: "repeat(2, 1fr)", gap: "0.5cqw" }}>
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} style={{ height: "4cqw", border: "0.3cqw solid #E5E7EB", borderRadius: "0.2cqw" }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── STD-COVER-ORGANIC  ───────────────────────────────────────────────────────
  // Landscape. Full-bleed photo left with an organic SVG-wave white panel right;
  // script month name ghosted on photo; right: large grey number, month, CalGrid.
  // (Image 23 ref.)
  if (templateId === "std-cover-organic") {
    const ink    = "#1A1A1A";
    const inkMid = "#6B7280";
    return (
      <div className="relative overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: "white", containerType: "inline-size" }}>
        {/* Full-bleed photo background */}
        <div className="absolute inset-0" style={{ paddingTop: isRingBound ? ringTopH : 0, backgroundColor: photoBg ?? "#D1D5DB" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#D1D5DB" }} />}
        </div>
        {/* Organic white shape — right panel */}
        <svg className="absolute inset-0 z-10 pointer-events-none" viewBox="0 0 100 100"
          preserveAspectRatio="none" style={{ width: "100%", height: "100%" }}>
          <path d="M 63,0 C 59,16 66,33 61,50 C 56,67 63,83 60,100 L 100,100 L 100,0 Z" fill="white" />
        </svg>
        {/* Script month name on photo */}
        <div className="absolute z-20 pointer-events-none" style={{ left: "3cqw", top: "30cqw" }}>
          <span className="font-serif italic"
            style={{ color: "rgba(255,255,255,0.72)", fontSize: "9cqw", textShadow: "0 1px 6px rgba(0,0,0,0.25)" }}>
            {monthName.toLowerCase()}
          </span>
        </div>
        {/* Ring binding zone */}
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-around bg-white"
            style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
        {/* Calendar content on right panel */}
        <div className="absolute right-0 top-0 bottom-0 z-20 flex flex-col justify-center"
          style={{ width: "38%", paddingTop: isRingBound ? ringTopH : "4cqw", paddingRight: "3cqw", paddingBottom: "4cqw", paddingLeft: "8cqw" }}>
          <p className="font-black" style={{ color: "#EAEAEA", fontSize: "14cqw", lineHeight: 0.8, marginBottom: "1cqw" }}>
            {monthNum}
          </p>
          <p className="font-bold uppercase" style={{ color: ink, fontSize: "3.5cqw", letterSpacing: "0.1em", marginBottom: "0.5cqw" }}>
            {monthName}
          </p>
          <p style={{ color: inkMid, fontSize: "2.3cqw", marginBottom: "2cqw" }}>{year}</p>
          {calendarTitle && <p style={{ color: inkMid, fontSize: "2cqw", fontStyle: "italic", marginBottom: "1cqw" }}>{calendarTitle}</p>}
          <div style={{ height: "0.4cqw", backgroundColor: "#E5E7EB", marginBottom: "1.5cqw" }} />
          <CalGrid cells={cells} specialDates={specialDates} accentColor={accentColor ?? "#E63946"} textColor={ink} fontSize="2.2cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── STD-STACK  ───────────────────────────────────────────────────────────────
  // Portrait. Photo placed on textured paper with a subtle drop shadow — creates
  // a "stacked keepsake prints" aesthetic. Bold month name below.
  if (templateId === "std-stack" || templateId === "std-stack-sage" || templateId === "std-stack-blush") {
    const slate      = accentColor ?? (templateId === "std-stack-sage" ? "#2D4A3E" : templateId === "std-stack-blush" ? "#7D3D5A" : "#3B4C5C");
    const slateLight = templateId === "std-stack-sage" ? "#7EAA92" : templateId === "std-stack-blush" ? "#C49AAE" : "#94A3B8";
    const bg         = templateId === "std-stack-sage" ? "#F0F4EF" : templateId === "std-stack-blush" ? "#F8F0F3" : "#F2F0EB";
    // Scale the photo down for mini 3×4 so the calendar grid has adequate room.
    const isMiniSize   = size.widthMm <= 80;
    const stackPadBase = isMiniSize ? 76 : 90;
    const stackImgBase = isMiniSize ? 72 : 86;
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around" style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: slate, backgroundColor: bg }} />
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: slate, backgroundColor: bg }} />
          </div>
        ) : (
          <div style={{ height: "5cqw", flexShrink: 0 }} />
        )}
        {/* Photo with drop shadow and slight tilt */}
        <div className="shrink-0 flex items-start justify-center" style={{ height: isRingBound ? `${stackPadBase - ringAdj}cqw` : `${stackPadBase}cqw`, paddingTop: "2cqw" }}>
          <div className="relative overflow-hidden" style={{
            width: isRingBound ? `${stackImgBase - ringAdj}cqw` : `${stackImgBase}cqw`,
            height: isRingBound ? `${stackImgBase - ringAdj}cqw` : `${stackImgBase}cqw`,
            transform: "rotate(-1deg)",
            boxShadow: "0 1.5cqw 5cqw rgba(0,0,0,0.18)",
            borderRadius: "0.8cqw",
            backgroundColor: photoBg ?? "#D1D5DB",
          }}>
            {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#D1D5DB" }} />}
          </div>
        </div>
        {/* Calendar */}
        <div className="flex flex-1 flex-col" style={{ padding: "2cqw 7cqw 2cqw" }}>
          <p className="font-serif font-bold text-center" style={{ color: slate, fontSize: "9cqw", lineHeight: 1.1, marginBottom: "1cqw" }}>{monthName}</p>
          <p className="text-center" style={{ color: slateLight, fontSize: "2.5cqw", marginBottom: "1.5cqw" }}>{year}</p>
          <div style={{ height: "0.4cqw", backgroundColor: slate, opacity: 0.3, margin: "0.5cqw 0 2cqw" }} />
          {calendarTitle && <p style={{ color: slateLight, fontSize: "2.5cqw", fontStyle: "italic", textAlign: "center", marginBottom: "1cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={slate} textColor="#292524" fontSize="3.5cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── STD-TYPE  ────────────────────────────────────────────────────────────────
  // Portrait. Typographic editorial: full-width photo, bold black rule, oversized
  // ghost month number as a watermark, clean sans-serif calendar below.
  if (templateId === "std-type" || templateId === "std-type-forest" || templateId === "std-type-rose") {
    const ink    = accentColor ?? (templateId === "std-type-forest" ? "#1A3A28" : templateId === "std-type-rose" ? "#6B2D3E" : "#111111");
    const inkMid = templateId === "std-type-forest" ? "#5A8C6E" : templateId === "std-type-rose" ? "#B07080" : "#6B7280";
    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: "#F9F9F7", containerType: "inline-size" }}>
        {/* Ghost month number — spans photo and calendar */}
        <div className="absolute pointer-events-none" style={{
          right: "-3cqw", top: "18cqw",
          fontWeight: 900, fontSize: "80cqw", color: ink, opacity: 0.04,
          lineHeight: 1, userSelect: "none", zIndex: 0,
        }}>{monthNum}</div>
        {isRingBound && (
          <div className="shrink-0 relative z-10 flex items-center justify-around bg-white" style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-400 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-400 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        )}
        {/* Photo */}
        <div className="relative shrink-0 overflow-hidden z-10" style={{ height: "65cqw", backgroundColor: photoBg ?? "#E5E7EB" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E5E7EB" }} />}
        </div>
        {/* Bold rule */}
        <div className="shrink-0 z-10" style={{ height: "2.5cqw", backgroundColor: ink }} />
        {/* Calendar */}
        <div className="relative flex flex-1 flex-col z-10" style={{ padding: "4cqw 5cqw" }}>
          <div className="flex items-baseline justify-between" style={{ marginBottom: "2cqw" }}>
            <span className="font-sans font-black uppercase" style={{ color: ink, fontSize: "6.5cqw", letterSpacing: "0.08em" }}>{monthName}</span>
            <span className="font-mono" style={{ color: inkMid, fontSize: "2.5cqw" }}>{year}</span>
          </div>
          {calendarTitle && <p style={{ color: inkMid, fontSize: "2.5cqw", fontStyle: "italic", marginBottom: "1.5cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor={ink} textColor="#292524" fontSize="3.5cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── STD-STORY-SCRIPT  ────────────────────────────────────────────────────────
  // Portrait. Full-bleed photo with handwritten italic month name overlaid at the
  // bottom of the photo; clean white calendar section below.  (Image 24 ref.)
  if (templateId === "std-story-script") {
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="shrink-0 flex items-center justify-around bg-white" style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        )}
        {/* Full-bleed photo with script overlay */}
        <div className="relative shrink-0 overflow-hidden" style={{ height: isRingBound ? `${65 - ringAdj}cqw` : "65cqw", backgroundColor: photoBg ?? "#E5E7EB" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E5E7EB" }} />}
          <div className="absolute bottom-0 right-0 z-10 pointer-events-none" style={{ padding: "2cqw 4cqw 1cqw" }}>
            <span className="font-serif italic" style={{ color: "rgba(255,255,255,0.88)", fontSize: "10cqw", textShadow: "0 1px 8px rgba(0,0,0,0.35)", lineHeight: 1 }}>
              {monthName.toLowerCase()}
            </span>
          </div>
        </div>
        {/* Calendar */}
        <div className="flex flex-1 flex-col" style={{ padding: "3.5cqw 5cqw 2.5cqw" }}>
          <div className="flex items-baseline justify-between" style={{ marginBottom: "1.5cqw" }}>
            <span style={{ color: "#A8A29E", fontSize: "2.5cqw" }}>{year}</span>
            {calendarTitle && <span style={{ color: "#78716C", fontSize: "2.3cqw", fontStyle: "italic" }}>{calendarTitle}</span>}
          </div>
          <div style={{ height: "0.4cqw", backgroundColor: "#E5E5E5", marginBottom: "2cqw" }} />
          <CalGrid cells={cells} specialDates={specialDates} accentColor="#78716C" textColor="#292524" fontSize="3.5cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── STD-STORY-GOALS  ─────────────────────────────────────────────────────────
  // Portrait. Full-bleed photo, large year + MONTH overlay top-right; compact
  // CalGrid + ruled goal lines + note baseline below.  (Image 20 portrait ref.)
  if (templateId === "std-story-goals") {
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="shrink-0 flex items-center justify-around bg-white" style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        )}
        {/* Photo with year / month overlay */}
        <div className="relative shrink-0 overflow-hidden" style={{ height: isRingBound ? `${62 - ringAdj}cqw` : "62cqw", backgroundColor: photoBg ?? "#E5E7EB" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E5E7EB" }} />}
          <div className="absolute top-0 right-0 z-10 text-right pointer-events-none" style={{ padding: "2.5cqw 3cqw" }}>
            <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "4cqw", fontWeight: 700, lineHeight: 1 }}>{year}</p>
            <p className="font-black uppercase" style={{ color: "rgba(255,255,255,0.95)", fontSize: "7.5cqw", lineHeight: 1, letterSpacing: "0.04em" }}>{monthName}</p>
          </div>
        </div>
        {/* Goals panel */}
        <div className="flex flex-1 flex-col" style={{ padding: "2.5cqw 4cqw 2cqw" }}>
          <div className="flex gap-[3cqw] flex-1">
            <div className="flex-1">
              <CalGrid cells={cells} specialDates={specialDates} accentColor="#292524" textColor="#292524" fontSize="3cqw" weekStart={weekStart} />
            </div>
            <div className="shrink-0" style={{ width: "35cqw" }}>
              <p style={{ color: "#9CA3AF", fontSize: "2.4cqw", fontWeight: 600, letterSpacing: "0.1em", marginBottom: "2cqw" }}>GOALS:</p>
              {[0, 1, 2].map((i) => (
                <div key={i} className="bg-stone-200" style={{ height: "0.4cqw", marginBottom: "3cqw" }} />
              ))}
            </div>
          </div>
          <div style={{ marginTop: "1cqw" }}>
            <div className="flex items-center gap-[1.5cqw]">
              <span style={{ color: "#9CA3AF", fontSize: "2.2cqw", letterSpacing: "0.08em" }}>NOTE:</span>
              <div className="flex-1 bg-stone-200" style={{ height: "0.4cqw" }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── STD-LUXE-INSTAX  ─────────────────────────────────────────────────────────
  // Portrait. Instax/wide-format polaroid: thick white side + top borders, photo
  // centred, wide white strip below — script month, spaced year, compact calendar.
  // (Image 25 ref.)
  if (templateId === "std-luxe-instax") {
    const ink = "#292524";
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around bg-white" style={{ height: ringTopH, padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        ) : (
          <div style={{ height: "5cqw", flexShrink: 0 }} />
        )}
        {/* Photo — equal side margins, instax proportion */}
        <div className="relative shrink-0 overflow-hidden"
          style={{ margin: "0 5cqw", height: isRingBound ? `${70 - ringAdj}cqw` : "70cqw", backgroundColor: photoBg ?? "#E8E5E0" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E8E5E0" }} />}
        </div>
        {/* White instax strip */}
        <div className="flex flex-1 flex-col items-center" style={{ padding: "3cqw 7cqw 2cqw" }}>
          <p className="font-serif italic text-center" style={{ color: ink, fontSize: "6cqw", lineHeight: 1.1, marginBottom: "0.5cqw" }}>
            {monthName}
          </p>
          <p className="text-center uppercase" style={{ color: "#78716C", fontSize: "2cqw", letterSpacing: "0.22em", marginBottom: "1.5cqw" }}>
            {year}
          </p>
          <div style={{ height: "0.4cqw", width: "100%", backgroundColor: "#EBEBEB", marginBottom: "1.5cqw" }} />
          {calendarTitle && <p style={{ color: "#A8A29E", fontSize: "2.2cqw", fontStyle: "italic", marginBottom: "0.8cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor="#78716C" textColor={ink} fontSize="3.2cqw" weekStart={weekStart} />
        </div>
      </div>
    );
  }

  // ── STD-SPLIT  ───────────────────────────────────────────────────────────────
  // Portrait. Full-width photo top, bottom zone splits into CalGrid (left) and
  // annotation note boxes (right) — editorial two-zone layout that works with
  // portrait geometry. Terracotta / Ocean Blue / Forest Sage variants.
  if (templateId === "std-split" || templateId === "std-split-ocean" || templateId === "std-split-sage") {
    const accent = accentColor ?? (templateId === "std-split-ocean" ? "#1D4E89" : templateId === "std-split-sage" ? "#2D6A4F" : "#C1440E");
    const bg     = templateId === "std-split-ocean" ? "#F0F7FF" : templateId === "std-split-sage" ? "#F5FFF8" : "#FDFAF5";
    const ink    = "#1A1A1A";
    const photoH = isRingBound ? `${62 - ringAdj}cqw` : "62cqw";
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="shrink-0 flex items-center justify-around"
            style={{ height: ringTopH, padding: "0 25cqw", backgroundColor: bg }}>
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: accent, backgroundColor: bg }} />
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: accent, backgroundColor: bg }} />
          </div>
        )}
        {/* Full-width photo */}
        <div className="relative shrink-0 overflow-hidden" style={{ height: photoH, backgroundColor: photoBg ?? "#E5E7EB" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: photoBg ?? "#E5E7EB" }} />}
          {/* Accent rule at the bottom of photo */}
          <div className="absolute inset-x-0 bottom-0 pointer-events-none" style={{ height: "1.2cqw", backgroundColor: accent }} />
        </div>
        {/* Bottom zone: calendar left + notes right */}
        <div className="flex flex-1" style={{ padding: "3cqw 3cqw 2.5cqw" }}>
          {/* Calendar column */}
          <div className="flex flex-1 flex-col" style={{ paddingRight: "2.5cqw", borderRight: `0.5cqw solid ${accent}40` }}>
            <p className="font-bold uppercase" style={{ color: ink, fontSize: "4.5cqw", letterSpacing: "0.04em", lineHeight: 1 }}>{monthName}</p>
            <p style={{ color: "#A8A29E", fontSize: "2.3cqw", marginTop: "0.5cqw", marginBottom: "2cqw" }}>{year}</p>
            <div className="flex-1">
              <CalGrid cells={cells} specialDates={specialDates} accentColor={accent} textColor={ink} fontSize="3cqw" weekStart={weekStart} />
            </div>
            {calendarTitle && <p style={{ color: "#78716C", fontSize: "2cqw", fontStyle: "italic", marginTop: "1cqw" }}>{calendarTitle}</p>}
          </div>
          {/* Notes column */}
          <div className="shrink-0 flex flex-col" style={{ width: "36cqw", paddingLeft: "2.5cqw" }}>
            <p style={{ color: "#A8A29E", fontSize: "2.2cqw", fontWeight: 600, letterSpacing: "0.08em", marginBottom: "1cqw" }}>NOTES</p>
            <div style={{
              flex: 1,
              border: `0.3cqw solid ${accent}30`,
              borderRadius: "0.4cqw",
              backgroundColor: "white",
              backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent 5.5cqw, ${accent}25 5.5cqw, ${accent}25 calc(5.5cqw + 0.25cqw))`,
              backgroundPositionY: "3cqw",
            }} />
          </div>
        </div>
      </div>
    );
  }

  // ── PASTEL / VINTAGE  ────────────────────────────────────────────────────────
  // Portrait: photo with uniformly-rounded corners, bold serif month name centred,
  // rose-pink (pastel) or warm amber (vintage) colour scheme.
  const isVintage  = templateId === "vintage";
  const roseAccent = isVintage ? "#92400E" : "#DB2777";
  const roseSoft   = isVintage ? "#D97706" : "#F472B6";
  const roseBg     = isVintage ? "#FFFBEB" : "#FFF0F7";
  const rosePhotoBg = isVintage ? "#FDE68A" : "#FCE7F3";

  return (
    <div
      className="flex flex-col overflow-hidden border border-stone-200"
      style={{ aspectRatio, backgroundColor: roseBg, containerType: "inline-size" }}
    >
      {isRingBound ? (
        <div
          className="flex shrink-0 items-center justify-around"
          style={{ height: ringTopH, padding: "0 20cqw" }}
        >
          <span
            className="rounded-full border-[1.5cqw]"
            style={{ width: "5cqw", height: "5cqw", borderColor: roseSoft, backgroundColor: roseBg }}
          />
          <span
            className="rounded-full border-[1.5cqw]"
            style={{ width: "5cqw", height: "5cqw", borderColor: roseSoft, backgroundColor: roseBg }}
          />
        </div>
      ) : (
        <div style={{ height: "3cqw", flexShrink: 0 }} />
      )}
      {/* Photo with rounded corners */}
      <div
        className="relative shrink-0 overflow-hidden"
        style={{ margin: "0 5cqw", height: "52cqw", borderRadius: "6cqw", backgroundColor: rosePhotoBg }}
      >
        {children ?? <div className="h-full w-full" />}
      </div>
      {/* Calendar */}
      <div className="flex flex-1 flex-col" style={{ padding: "3cqw 6cqw 2cqw" }}>
        <p
          className="text-center font-serif font-semibold"
          style={{ color: roseAccent, fontSize: "7cqw" }}
        >
          {monthName}
        </p>
        <p
          className="text-center"
          style={{ color: roseSoft, fontSize: "3cqw", marginBottom: "2cqw" }}
        >
          {year}
        </p>
        {calendarTitle && (
          <p className="text-center" style={{ color: roseSoft, fontSize: "2.8cqw", marginBottom: "1cqw", fontStyle: "italic" }}>
            {calendarTitle}
          </p>
        )}
        <CalGrid
          cells={cells}
          specialDates={specialDates}
          accentColor={roseAccent}
          textColor="#292524"
          fontSize="3.5cqw"
          weekStart={weekStart}
        />
      </div>
    </div>
  );
}
