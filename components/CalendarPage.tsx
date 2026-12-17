import type { ReactNode } from "react";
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
          className="flex flex-col items-center text-center leading-tight"
          style={{ color: textColor }}
        >
          {day != null && (
            <>
              <span>{day}</span>
              {specialDates.includes(day) && (
                <span style={{ fontSize: "0.65em", lineHeight: 1, color: "#f43f5e" }}>♥</span>
              )}
            </>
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
  children?: ReactNode;
}) {
  const firstDay  = firstDayOffset(year, month, weekStart);
  const dayCount  = new Date(year, month + 1, 0).getDate();
  const monthNum  = String(month + 1).padStart(2, "0");
  const monthName = months[month];
  const isRingBound  = formatId === "ring-bound";
  const isLandscape  = LANDSCAPE_TEMPLATES.has(templateId);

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
          <div className="absolute inset-x-0 top-0 z-20 flex h-[9cqw] items-center justify-around px-[25cqw]">
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-400 bg-stone-100" />
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-400 bg-stone-100" />
          </div>
        )}

        <div className="flex h-full" style={{ paddingTop: isRingBound ? "9cqw" : 0 }}>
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
            <div className="flex-1 overflow-hidden">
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
            className="absolute inset-x-0 top-0 z-20 flex h-[9cqw] items-center justify-around px-[25cqw]"
            style={{ backgroundColor: panelBg }}
          >
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-500 bg-stone-700" />
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-500 bg-stone-700" />
          </div>
        )}

        <div className="flex h-full" style={{ paddingTop: isRingBound ? "9cqw" : 0 }}>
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
          <div className="absolute inset-x-0 top-0 z-20 flex h-[9cqw] items-center justify-around bg-white px-[25cqw]">
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" />
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" />
          </div>
        )}

        <div className="flex h-full" style={{ paddingTop: isRingBound ? "9cqw" : 0 }}>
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
            style={{ height: "11cqw", padding: "0 20cqw" }}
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

  // ── MINI-MEMORY  ─────────────────────────────────────────────────────────────
  // Portrait. Full-bleed photo, terracotta ribbon with month name overlaid at
  // bottom, clean cream calendar section below.
  if (templateId === "mini-memory") {
    const accent = "#C1440E";
    const bg     = "#FDFAF5";
    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around" style={{ height: "9cqw", padding: "0 20cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        ) : null}
        {/* Full-bleed photo with ribbon overlay */}
        <div className="relative shrink-0 overflow-hidden" style={{ height: "82cqw" }}>
          {children ?? <div className="absolute inset-0 bg-stone-200" />}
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
  // inset photo, amber/gold calendar below.
  if (templateId === "mini-film") {
    const amber    = "#D4A017";
    const amberDim = "#8B6914";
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
          <div className="relative z-20 shrink-0 flex items-center justify-around" style={{ height: "9cqw", padding: "0 20cqw", backgroundColor: "#1A1A1A" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        )}
        <div className="relative shrink-0 overflow-hidden" style={{ height: "90cqw", margin: "0 11cqw" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: "#2A2A2A" }} />}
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
  // box + compact navy calendar right.
  if (templateId === "mini-stamp") {
    const navy    = "#1E3A5F";
    const navyMid = "#2D5986";
    const bg      = "#FFF8EE";
    return (
      <div className="relative overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around" style={{ height: "7cqw", padding: "0 25cqw", backgroundColor: `${bg}EE` }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
        <div className="absolute inset-0 flex" style={{ paddingTop: isRingBound ? "7cqw" : 0 }}>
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
            <div className="flex-1 overflow-hidden">
              <CalGrid cells={cells} specialDates={specialDates} accentColor={navy} textColor="#292524" fontSize="2.3cqw" weekStart={weekStart} />
            </div>
            {calendarTitle && <p style={{ color: navyMid, fontSize: "2cqw", fontStyle: "italic", marginTop: "1cqw" }}>{calendarTitle}</p>}
          </div>
        </div>
      </div>
    );
  }

  // ── MINI-ARCH  ───────────────────────────────────────────────────────────────
  // Portrait. Full-width photo with a perfect arch (half-circle) top, deep violet
  // accent, clean calendar section below.
  if (templateId === "mini-arch") {
    const violet    = "#6B21A8";
    const violetMid = "#9333EA";
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around bg-white" style={{ height: "9cqw", padding: "0 20cqw" }}>
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: violetMid, backgroundColor: "#F3E8FF" }} />
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: violetMid, backgroundColor: "#F3E8FF" }} />
          </div>
        ) : null}
        {/* Arch photo */}
        <div className="relative shrink-0 overflow-hidden" style={{ height: "88cqw", borderRadius: "50cqw 50cqw 0 0", backgroundColor: "#EDE9FE" }}>
          {children ?? <div className="h-full w-full" style={{ backgroundColor: "#EDE9FE" }} />}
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

  // ── MINI-POLAR  ──────────────────────────────────────────────────────────────
  // Portrait. The whole card is a polaroid: thick white borders, photo in the
  // frame, month + compact calendar in the distinctive white strip below.
  if (templateId === "mini-polar") {
    const ink = "#292524";
    return (
      <div className="relative flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: "#FAFAF8", containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around" style={{ height: "9cqw", padding: "0 25cqw" }}>
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" />
            <span className="h-[5cqw] w-[5cqw] rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" />
          </div>
        )}
        {/* Top white border */}
        <div style={{ height: "8cqw", flexShrink: 0 }} />
        {/* Photo in polaroid frame */}
        <div className="relative shrink-0 overflow-hidden" style={{ margin: "0 8cqw", height: "78cqw", backgroundColor: "#E8E5E0" }}>
          {children ?? <div className="h-full w-full bg-stone-200" />}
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
  // Landscape. Night-edition: dark navy, giant ghost month number as background
  // texture left, photo right with teal accent glow.
  if (templateId === "mini-neon") {
    const teal    = "#2DD4BF";
    const navy    = "#0D1B2A";
    return (
      <div className="relative overflow-hidden border border-stone-200 flex"
        style={{ aspectRatio, backgroundColor: navy, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around px-[25cqw]" style={{ height: "7cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-600 bg-stone-700" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
        {/* Left content panel */}
        <div className="relative flex flex-col justify-center shrink-0 overflow-hidden"
          style={{ width: "48%", padding: "4cqw 3cqw", paddingTop: isRingBound ? "10cqw" : "4cqw" }}>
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
  // Portrait. Full-bleed editorial: photo top, bold rose accent rule, clean
  // calendar section with large italic month name.
  if (templateId === "std-story") {
    const rose = "#9B2335";
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200 bg-white"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="shrink-0 flex items-center justify-around bg-white" style={{ height: "9cqw", padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-300 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        )}
        {/* Full-bleed photo */}
        <div className="relative shrink-0 overflow-hidden" style={{ height: "80cqw" }}>
          {children ?? <div className="h-full w-full bg-stone-200" />}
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
  // Portrait. Luxury keepsake: inset photo in a thin gold frame with decorative
  // L-corner marks, spaced small-caps month name, ornamental divider.
  if (templateId === "std-luxe") {
    const gold      = "#8B6914";
    const goldLight = "#F5E6C0";
    const bg        = "#FEFDF9";
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around" style={{ height: "9cqw", padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: gold, backgroundColor: goldLight }} />
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: gold, backgroundColor: goldLight }} />
          </div>
        ) : (
          <div style={{ height: "5cqw", flexShrink: 0 }} />
        )}
        {/* Framed photo with corner marks */}
        <div className="shrink-0 relative" style={{ margin: "0 6cqw", height: "78cqw" }}>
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
  if (templateId === "std-journal") {
    const ink     = "#1A237E";
    const inkMid  = "#3949AB";
    const paper   = "#FEF6E8";
    const lineC   = "#E8DCC8";
    return (
      <div className="relative overflow-hidden border border-stone-200 flex"
        style={{ aspectRatio, backgroundColor: paper, containerType: "inline-size" }}>
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around" style={{ height: "7cqw", padding: "0 25cqw", backgroundColor: `${paper}EE` }}>
            <span className="rounded-full border-[1.5cqw]" style={{ width: "4cqw", height: "4cqw", borderColor: ink, backgroundColor: paper }} />
            <span className="rounded-full border-[1.5cqw]" style={{ width: "4cqw", height: "4cqw", borderColor: ink, backgroundColor: paper }} />
          </div>
        )}
        {/* Photo left 52% */}
        <div className="relative shrink-0 overflow-hidden"
          style={{ width: "52%", margin: `${isRingBound ? "7cqw" : "3cqw"} 0 3cqw 3cqw` }}>
          {children ?? <div className="h-full w-full bg-stone-200" />}
          <div className="absolute inset-y-0 right-0 pointer-events-none"
            style={{ width: "4cqw", background: "linear-gradient(to right, transparent, rgba(0,0,0,0.07))" }} />
        </div>
        {/* Thin divider */}
        <div className="shrink-0 self-stretch" style={{ width: "0.5cqw", backgroundColor: lineC, margin: "3cqw 0" }} />
        {/* Journal right panel */}
        <div className="flex flex-1 flex-col relative" style={{ padding: "3cqw", paddingTop: isRingBound ? "8cqw" : "3cqw" }}>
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
  if (templateId === "std-cover") {
    return (
      <div className="relative overflow-hidden border border-stone-200"
        style={{ aspectRatio, containerType: "inline-size" }}>
        {/* Full-bleed photo */}
        <div className="absolute inset-0">
          {children ?? <div className="h-full w-full bg-stone-400" />}
        </div>
        {/* Dark gradient overlay — bottom 58% */}
        <div className="absolute inset-x-0 bottom-0 pointer-events-none"
          style={{ height: "58cqw", background: "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 55%)" }} />
        {/* Calendar content */}
        <div className="absolute inset-x-0 bottom-0" style={{ padding: "2cqw 4cqw" }}>
          <div style={{ height: "0.4cqw", backgroundColor: "rgba(255,255,255,0.3)", marginBottom: "1.5cqw" }} />
          <div className="flex items-baseline justify-between" style={{ marginBottom: "1cqw" }}>
            <span className="font-serif font-bold text-white" style={{ fontSize: "7cqw" }}>{monthName}</span>
            <span style={{ color: "#F0C040", fontSize: "2.5cqw", fontStyle: "italic" }}>{year}</span>
          </div>
          {calendarTitle && <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "2.3cqw", fontStyle: "italic", marginBottom: "0.8cqw" }}>{calendarTitle}</p>}
          <CalGrid cells={cells} specialDates={specialDates} accentColor="#F0C040" textColor="rgba(255,255,255,0.9)" fontSize="2.3cqw" weekStart={weekStart} />
        </div>
        {/* Ring-bound overlay at top */}
        {isRingBound && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-around" style={{ height: "7cqw", padding: "0 25cqw", backgroundColor: "rgba(0,0,0,0.5)" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-400 bg-stone-700" style={{ width: "4cqw", height: "4cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-400 bg-stone-700" style={{ width: "4cqw", height: "4cqw" }} />
          </div>
        )}
      </div>
    );
  }

  // ── STD-STACK  ───────────────────────────────────────────────────────────────
  // Portrait. Photo placed on textured paper with a subtle drop shadow — creates
  // a "stacked keepsake prints" aesthetic. Bold month name below.
  if (templateId === "std-stack") {
    const slate     = "#3B4C5C";
    const slateLight = "#94A3B8";
    const bg        = "#F2F0EB";
    return (
      <div className="flex flex-col overflow-hidden border border-stone-200"
        style={{ aspectRatio, backgroundColor: bg, containerType: "inline-size" }}>
        {isRingBound ? (
          <div className="shrink-0 flex items-center justify-around" style={{ height: "9cqw", padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: slate, backgroundColor: bg }} />
            <span className="rounded-full border-[1.5cqw]" style={{ width: "5cqw", height: "5cqw", borderColor: slate, backgroundColor: bg }} />
          </div>
        ) : (
          <div style={{ height: "5cqw", flexShrink: 0 }} />
        )}
        {/* Photo with drop shadow and slight tilt */}
        <div className="shrink-0 flex items-start justify-center" style={{ height: "90cqw", paddingTop: "2cqw" }}>
          <div className="relative overflow-hidden" style={{
            width: "86cqw", height: "86cqw",
            transform: "rotate(-1deg)",
            boxShadow: "0 1.5cqw 5cqw rgba(0,0,0,0.18)",
            borderRadius: "0.8cqw",
          }}>
            {children ?? <div className="h-full w-full bg-stone-300" />}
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
  if (templateId === "std-type") {
    const ink    = "#111111";
    const inkMid = "#6B7280";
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
          <div className="shrink-0 relative z-10 flex items-center justify-around bg-white" style={{ height: "9cqw", padding: "0 25cqw" }}>
            <span className="rounded-full border-[1.5cqw] border-stone-400 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
            <span className="rounded-full border-[1.5cqw] border-stone-400 bg-stone-100" style={{ width: "5cqw", height: "5cqw" }} />
          </div>
        )}
        {/* Photo */}
        <div className="relative shrink-0 overflow-hidden z-10" style={{ height: "65cqw" }}>
          {children ?? <div className="h-full w-full bg-stone-200" />}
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
          style={{ height: "11cqw", padding: "0 20cqw" }}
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
