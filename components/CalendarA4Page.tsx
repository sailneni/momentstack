"use client";

import { useState, useEffect, type CSSProperties, type ReactNode } from "react";
import { firstDayOffset } from "@/components/CalendarPage";
import type { Crop } from "@/components/PhotoEditor";

// ── Types ─────────────────────────────────────────────────────────────────────

export type A4Photo = { file: File; crop: Crop } | null;

// ── Constants ─────────────────────────────────────────────────────────────────

const MONTH_ABBR = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTH_FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const A4_RATIO = "210 / 297";

// ── Helpers ───────────────────────────────────────────────────────────────────

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function slotToDate(slot: number, startMonth: number, startYear: number) {
  const total = startMonth + slot;
  return { month: total % 12, year: startYear + Math.floor(total / 12) };
}

// ── PhotoFrame: renders a File+Crop photo with object URL lifecycle ────────────

function PhotoFrame({
  photo,
  className,
  style,
  placeholderStyle,
}: {
  photo: A4Photo;
  className?: string;
  style?: CSSProperties;
  placeholderStyle?: CSSProperties;
}) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!photo) { setUrl(null); return; }
    const u = URL.createObjectURL(photo.file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [photo?.file]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", ...style }}>
      {url ? (
        <img
          src={url}
          alt=""
          style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
            objectFit: "cover",
            objectPosition: `${photo!.crop.x}% ${photo!.crop.y}%`,
            transform: `scale(${photo!.crop.zoom})`,
            transformOrigin: `${photo!.crop.x}% ${photo!.crop.y}%`,
          }}
          draggable={false}
        />
      ) : (
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#e8d5be 0%,#d4b896 50%,#b89060 100%)", ...placeholderStyle }} />
      )}
    </div>
  );
}

// ── MiniMonth: renders one month's calendar grid for A4 layout ────────────────
// cqw units refer to the page-level container (100cqw = page width = 210mm).

function MiniMonth({
  month, year, weekStart = 0,
  headColor, numColor, accentColor, bg, specialDates,
}: {
  month: number; year: number; weekStart?: 0 | 1;
  headColor: string; numColor: string; accentColor: string; bg?: string;
  specialDates?: number[];
}) {
  const offset = firstDayOffset(year, month, weekStart);
  const days = daysInMonth(year, month);
  const cells: (number | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  const headers = weekStart === 1
    ? ["M","T","W","T","F","S","S"]
    : ["S","M","T","W","T","F","S"];

  return (
    <div style={{ background: bg }}>
      <div style={{
        color: headColor, fontSize: "2cqw", fontWeight: 600,
        textAlign: "center", marginBottom: "0.5cqw", letterSpacing: "0.05em",
      }}>
        {MONTH_ABBR[month]}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", fontSize: "1.15cqw", rowGap: "0.1cqw" }}>
        {headers.map((h, i) => (
          <span key={i} style={{ color: accentColor, textAlign: "center", fontWeight: "bold" }}>{h}</span>
        ))}
        {cells.map((day, i) => {
          const isSpecial = day !== null && specialDates?.includes(day);
          return (
            <span key={i} style={{ textAlign: "center", lineHeight: "1.5" }}>
              {day !== null && (
                isSpecial ? (
                  <span style={{ display: "inline-block", lineHeight: 1, color: "#f43f5e", transform: "scale(1.3)", transformOrigin: "center" }}>♥</span>
                ) : (
                  <span style={{ color: numColor }}>{day}</span>
                )
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ── 4×3 Month Grid: shared by most A4 templates ───────────────────────────────

function MonthGrid({
  startMonth, startYear, weekStart, headColor, numColor, accentColor,
  style, cellStyle, gap = "1.5cqw", specialDates,
}: {
  startMonth: number; startYear: number; weekStart?: 0 | 1;
  headColor: string; numColor: string; accentColor: string;
  style?: CSSProperties; cellStyle?: CSSProperties; gap?: string;
  specialDates?: Record<number, number[]>;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap, ...style }}>
      {Array.from({ length: 12 }, (_, i) => {
        const { month, year } = slotToDate(i, startMonth, startYear);
        return (
          <div key={i} style={{ padding: "1cqw", ...cellStyle }}>
            <MiniMonth
              month={month} year={year} weekStart={weekStart}
              headColor={headColor} numColor={numColor} accentColor={accentColor}
              specialDates={specialDates?.[i]}
            />
          </div>
        );
      })}
    </div>
  );
}

// ── Floral Corner SVG ─────────────────────────────────────────────────────────

function FloralCorner({ style, size = "18cqw" }: { style: CSSProperties; size?: string }) {
  return (
    <div style={{ position: "absolute", width: size, height: size, pointerEvents: "none", zIndex: 5, ...style }}>
      <svg viewBox="0 0 70 70" style={{ width: "100%", height: "100%" }} xmlns="http://www.w3.org/2000/svg">
        <line x1="6" y1="65" x2="14" y2="22" stroke="#2D6A4F" strokeWidth="1.6" strokeLinecap="round"/>
        <circle cx="12" cy="17" r="8" fill="#E63946" opacity="0.8"/>
        <circle cx="12" cy="17" r="3.5" fill="#9C1515"/>
        <ellipse cx="10" cy="40" rx="6" ry="2.5" fill="#52B788" opacity="0.8" transform="rotate(-40 10 40)"/>
        <line x1="22" y1="65" x2="32" y2="18" stroke="#2D6A4F" strokeWidth="1.6" strokeLinecap="round"/>
        <ellipse cx="32" cy="11" rx="3" ry="6" fill="#9B59B6" opacity="0.8"/>
        <ellipse cx="29" cy="14" rx="2.5" ry="5" fill="#9B59B6" opacity="0.75"/>
        <ellipse cx="35" cy="14" rx="2.5" ry="5" fill="#9B59B6" opacity="0.75"/>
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
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function CalendarA4Page({
  templateId,
  year = 2027,
  startMonth = 0,
  weekStart = 0,
  calendarTitle = "",
  accentColor,
  children,
  photos,
  specialDates,
}: {
  templateId: string;
  year?: number;
  startMonth?: number;
  weekStart?: 0 | 1;
  calendarTitle?: string;
  accentColor?: string;
  /** Featured photo for single-photo templates — passed as ReactNode (thumbnail mode). */
  children?: ReactNode;
  /** All 12 month photos (editor mode). */
  photos?: A4Photo[];
  /** Special dates per slot index (0–11). */
  specialDates?: Record<number, number[]>;
}) {
  const ph = (i: number): A4Photo => photos?.[i] ?? null;

  // ── a4-minimalist / a4-minimalist-dark ──────────────────────────────────────
  if (templateId === "a4-minimalist" || templateId === "a4-minimalist-dark") {
    const isDark = templateId === "a4-minimalist-dark";
    const bg = isDark ? "#111111" : "#FFFFFF";
    const accent = accentColor ?? (isDark ? "#E5E5E5" : "#1A1A1A");
    const headColor = isDark ? "#FFFFFF" : "#1A1A1A";
    const numColor = isDark ? "#CCCCCC" : "#374151";
    const divColor = isDark ? "#333333" : "#E5E7EB";
    const titleColor = isDark ? "#AAAAAA" : "#6B7280";

    return (
      <div style={{ aspectRatio: A4_RATIO, backgroundColor: bg, containerType: "inline-size", position: "relative", overflow: "hidden" }}>
        {/* Hole-punch clearance */}
        <div style={{ height: "5cqw" }} />
        {/* Photo area */}
        <div style={{ position: "relative", height: "33cqw", overflow: "hidden", backgroundColor: "#D1D5DB" }}>
          {children ?? (photos ? <PhotoFrame photo={ph(0)} style={{ position: "absolute", inset: 0 }} /> : null)}
        </div>

        {/* Title / year */}
        <div style={{ padding: "3cqw 6cqw 1.5cqw", display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <span style={{ color: headColor, fontSize: "5cqw", fontFamily: "Georgia, serif", fontStyle: "italic" }}>
            {calendarTitle || String(year)}
          </span>
          {calendarTitle && (
            <span style={{ color: titleColor, fontSize: "2.5cqw" }}>{year}</span>
          )}
        </div>

        {/* Divider */}
        <div style={{ height: "0.4cqw", backgroundColor: divColor, margin: "0 6cqw 2cqw" }} />

        {/* Month grid */}
        <MonthGrid
          startMonth={startMonth} startYear={year} weekStart={weekStart}
          headColor={accent} numColor={numColor} accentColor={accent}
          style={{ padding: "0 5cqw 4cqw" }} specialDates={specialDates}
        />
      </div>
    );
  }

  // ── a4-modern ───────────────────────────────────────────────────────────────
  if (templateId === "a4-modern") {
    const accent = accentColor ?? "#D4A017";
    return (
      <div style={{ aspectRatio: A4_RATIO, backgroundColor: "#111111", containerType: "inline-size", position: "relative", overflow: "hidden" }}>
        {/* Full-width photo top — 5cqw spacer leaves room for hole punch */}
        <div style={{ position: "relative", height: "35cqw", marginTop: "5cqw", overflow: "hidden", backgroundColor: "#2A2A2A" }}>
          {children ?? (photos ? <PhotoFrame photo={ph(0)} style={{ position: "absolute", inset: 0 }} /> : null)}
          {/* Gradient overlay + year */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 50%)" }} />
          <div style={{ position: "absolute", bottom: "2cqw", left: "5cqw", right: "5cqw" }}>
            <span style={{ color: accent, fontSize: "10cqw", fontWeight: 900, letterSpacing: "-0.02em", lineHeight: 1 }}>{year}</span>
          </div>
        </div>

        {/* Thin accent bar */}
        <div style={{ height: "0.6cqw", backgroundColor: accent }} />

        {/* Month grid */}
        <div style={{ padding: "2cqw 4cqw 3cqw" }}>
          {calendarTitle && (
            <p style={{ color: accent, fontSize: "2.5cqw", fontStyle: "italic", marginBottom: "1.5cqw", textAlign: "center" }}>{calendarTitle}</p>
          )}
          <MonthGrid
            startMonth={startMonth} startYear={year} weekStart={weekStart}
            headColor={accent} numColor="#D1D5DB" accentColor={accent}
            specialDates={specialDates}
          />
        </div>
      </div>
    );
  }

  // ── a4-collage ──────────────────────────────────────────────────────────────
  if (templateId === "a4-collage") {
    const accent = accentColor ?? "#1A1A1A";
    const collageBg = "#F3F4F6";
    return (
      <div style={{ aspectRatio: A4_RATIO, backgroundColor: "#FFFFFF", containerType: "inline-size", position: "relative", overflow: "hidden" }}>
        {/* Photo collage: 1 large (left) + 2×3 grid (right) — 5cqw top gap for hole punch */}
        <div style={{ display: "flex", height: "43cqw", marginTop: "5cqw", gap: "0.6cqw", padding: "0 3cqw 0.6cqw" }}>
          {/* Large photo left */}
          <div style={{ flex: "0 0 48%", position: "relative", overflow: "hidden", backgroundColor: collageBg }}>
            {children ?? (photos ? <PhotoFrame photo={ph(0)} style={{ position: "absolute", inset: 0 }} /> : <div style={{ position: "absolute", inset: 0, backgroundColor: collageBg }} />)}
          </div>
          {/* 2×3 grid right */}
          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "repeat(3, 1fr)", gap: "0.6cqw" }}>
            {[1,2,3,4,5,6].map(i => (
              <PhotoFrame key={i} photo={ph(i)} style={{ position: "relative" }} placeholderStyle={{ background: `hsl(${200 + i*20}, 20%, ${75 + i*2}%)` }} />
            ))}
          </div>
        </div>

        {/* Title + year */}
        <div style={{ padding: "1.5cqw 5cqw 1cqw", display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <span style={{ color: accent, fontSize: "4cqw", fontFamily: "Georgia, serif", fontStyle: "italic" }}>
            {calendarTitle || String(year)}
          </span>
          {calendarTitle && <span style={{ color: "#9CA3AF", fontSize: "2.2cqw" }}>{year}</span>}
        </div>
        <div style={{ height: "0.4cqw", backgroundColor: "#E5E7EB", margin: "0 5cqw 2cqw" }} />

        {/* Month grid */}
        <MonthGrid
          startMonth={startMonth} startYear={year} weekStart={weekStart}
          headColor={accent} numColor="#374151" accentColor={accent}
          style={{ padding: "0 4cqw 3cqw" }} specialDates={specialDates}
        />
      </div>
    );
  }

  // ── a4-polaroid-grid ────────────────────────────────────────────────────────
  // 4×3 grid of polaroid frames, each containing a photo + mini calendar
  if (templateId === "a4-polaroid-grid") {
    const frameBg = accentColor ?? "#FAFAF8";
    const ink = "#292524";
    const accentC = "#78716C";
    return (
      <div style={{ aspectRatio: A4_RATIO, backgroundColor: frameBg, containerType: "inline-size", position: "relative", overflow: "hidden", padding: "5cqw 2cqw 2cqw" }}>
        {calendarTitle && (
          <div style={{ textAlign: "center", color: ink, fontSize: "3cqw", fontFamily: "Georgia, serif", fontStyle: "italic", marginBottom: "1cqw" }}>
            {calendarTitle} · {year}
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1.5cqw" }}>
          {Array.from({ length: 12 }, (_, i) => {
            const { month, year: y } = slotToDate(i, startMonth, year);
            return (
              <div key={i} style={{ backgroundColor: "#FFFFFF", padding: "1.2cqw 1.2cqw 1cqw", boxShadow: "0 0.5cqw 2cqw rgba(0,0,0,0.12)" }}>
                {/* Photo */}
                <div style={{ position: "relative", height: "16cqw", overflow: "hidden", backgroundColor: "#E5E7EB" }}>
                  {i === 0 && children
                    ? <div style={{ position: "absolute", inset: 0 }}>{children}</div>
                    : <PhotoFrame photo={ph(i)} style={{ position: "absolute", inset: 0 }} placeholderStyle={{ background: `hsl(${i*25}, 25%, 80%)` }} />
                  }
                </div>
                {/* Month label + mini grid */}
                <div style={{ marginTop: "0.8cqw" }}>
                  <div style={{ color: ink, fontSize: "1.6cqw", fontWeight: 600, textAlign: "center", marginBottom: "0.3cqw" }}>
                    {MONTH_ABBR[month]}
                  </div>
                  <MiniMonth
                    month={month} year={y} weekStart={weekStart}
                    headColor={accentC} numColor={ink} accentColor={accentC}
                    specialDates={specialDates?.[i]}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── a4-floral / a4-floral-rose ──────────────────────────────────────────────
  if (templateId === "a4-floral" || templateId === "a4-floral-rose") {
    const isRose = templateId === "a4-floral-rose";
    const green = accentColor ?? (isRose ? "#9B2335" : "#2D6A4F");
    const greenMid = isRose ? "#E25C6A" : "#52B788";
    const bg = isRose ? "#FFF5F7" : "#FAFFF9";

    return (
      <div style={{ aspectRatio: A4_RATIO, backgroundColor: bg, containerType: "inline-size", position: "relative", overflow: "hidden" }}>
        <FloralCorner style={{ top: 0, left: 0 }} />
        <FloralCorner style={{ top: 0, right: 0, transform: "scaleX(-1)" }} />
        <FloralCorner style={{ bottom: 0, left: 0, transform: "scaleY(-1)" }} />
        <FloralCorner style={{ bottom: 0, right: 0, transform: "scale(-1,-1)" }} />

        {/* Round photo */}
        <div style={{ display: "flex", justifyContent: "center", padding: "10cqw 20cqw 2cqw" }}>
          <div style={{ position: "relative", width: "40cqw", height: "40cqw", borderRadius: "50%", overflow: "hidden", backgroundColor: "#E5E7EB" }}>
            {children ?? (photos ? <PhotoFrame photo={ph(0)} style={{ position: "absolute", inset: 0 }} /> : null)}
          </div>
        </div>

        {/* Title */}
        <div style={{ textAlign: "center", padding: "0 8cqw 1cqw" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "2cqw", marginBottom: "0.8cqw" }}>
            <div style={{ flex: 1, height: "0.3cqw", backgroundColor: greenMid, opacity: 0.5 }} />
            <span style={{ color: greenMid, fontSize: "3cqw" }}>❀</span>
            <div style={{ flex: 1, height: "0.3cqw", backgroundColor: greenMid, opacity: 0.5 }} />
          </div>
          <span style={{ color: green, fontSize: "5cqw", fontFamily: "Georgia, serif", fontStyle: "italic" }}>
            {calendarTitle || String(year)}
          </span>
          {calendarTitle && <span style={{ color: greenMid, fontSize: "2cqw", display: "block" }}>{year}</span>}
        </div>

        {/* Month grid */}
        <MonthGrid
          startMonth={startMonth} startYear={year} weekStart={weekStart}
          headColor={green} numColor="#374151" accentColor={green}
          style={{ padding: "1cqw 7cqw 8cqw" }} specialDates={specialDates}
        />
      </div>
    );
  }

  // ── a4-elegant / a4-elegant-silver ──────────────────────────────────────────
  if (templateId === "a4-elegant" || templateId === "a4-elegant-silver") {
    const isSilver = templateId === "a4-elegant-silver";
    const gold = accentColor ?? (isSilver ? "#71717A" : "#8B6914");
    const goldLight = isSilver ? "#F4F4F5" : "#F5E6C0";
    const bg = isSilver ? "#FAFAFA" : "#FEFDF9";

    return (
      <div style={{ aspectRatio: A4_RATIO, backgroundColor: bg, containerType: "inline-size", position: "relative", overflow: "hidden" }}>
        {/* Photo with decorative frame */}
        <div style={{ margin: "5cqw 8cqw 0", position: "relative" }}>
          {/* L-corner marks */}
          {[{ top: "-1.5cqw", left: "-1.5cqw", borderTop: `1.5cqw solid ${gold}`, borderLeft: `1.5cqw solid ${gold}` },
            { top: "-1.5cqw", right: "-1.5cqw", borderTop: `1.5cqw solid ${gold}`, borderRight: `1.5cqw solid ${gold}` },
            { bottom: "-1.5cqw", left: "-1.5cqw", borderBottom: `1.5cqw solid ${gold}`, borderLeft: `1.5cqw solid ${gold}` },
            { bottom: "-1.5cqw", right: "-1.5cqw", borderBottom: `1.5cqw solid ${gold}`, borderRight: `1.5cqw solid ${gold}` },
          ].map((s, i) => (
            <div key={i} style={{ position: "absolute", width: "4cqw", height: "4cqw", ...s }} />
          ))}
          <div style={{ position: "relative", height: "35cqw", border: `0.5cqw solid ${gold}`, overflow: "hidden", backgroundColor: goldLight }}>
            {children ?? (photos ? <PhotoFrame photo={ph(0)} style={{ position: "absolute", inset: 0 }} /> : null)}
          </div>
        </div>

        {/* Title / ornamental divider */}
        <div style={{ textAlign: "center", padding: "4cqw 6cqw 1.5cqw" }}>
          <span style={{ color: gold, fontSize: "4.5cqw", fontFamily: "Georgia, serif", letterSpacing: "0.1em" }}>
            {calendarTitle || String(year)}
          </span>
          {calendarTitle && <span style={{ color: "#A8A29E", fontSize: "2.2cqw", display: "block" }}>{year}</span>}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "2cqw", marginTop: "1.5cqw" }}>
            <div style={{ height: "0.3cqw", width: "15cqw", backgroundColor: gold, opacity: 0.5 }} />
            <span style={{ color: gold, fontSize: "2.5cqw" }}>✦</span>
            <div style={{ height: "0.3cqw", width: "15cqw", backgroundColor: gold, opacity: 0.5 }} />
          </div>
        </div>

        {/* Month grid */}
        <MonthGrid
          startMonth={startMonth} startYear={year} weekStart={weekStart}
          headColor={gold} numColor="#44403C" accentColor={gold}
          style={{ padding: "0 6cqw 4cqw" }} specialDates={specialDates}
        />
      </div>
    );
  }

  // ── a4-family / a4-family-dark ──────────────────────────────────────────────
  if (templateId === "a4-family" || templateId === "a4-family-dark") {
    const isDark = templateId === "a4-family-dark";
    const bg = isDark ? "#1A1A1A" : "#FFFFFF";
    const accent = accentColor ?? (isDark ? "#E5E5E5" : "#1A1A1A");
    const sub = isDark ? "#888888" : "#6B7280";
    const numColor = isDark ? "#CCCCCC" : "#374151";
    const divColor = isDark ? "#2A2A2A" : "#E5E7EB";

    return (
      <div style={{ aspectRatio: A4_RATIO, backgroundColor: bg, containerType: "inline-size", position: "relative", overflow: "hidden" }}>
        {/* Family name header */}
        <div style={{ padding: "5cqw 6cqw 2cqw", textAlign: "center" }}>
          <span style={{ color: accent, fontSize: "7cqw", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "Georgia, serif" }}>
            {calendarTitle || "The Family"}
          </span>
          <div style={{ color: sub, fontSize: "2.5cqw", marginTop: "0.5cqw" }}>{year}</div>
        </div>

        {/* Photo */}
        <div style={{ position: "relative", height: "32cqw", overflow: "hidden", backgroundColor: isDark ? "#2A2A2A" : "#E5E7EB", margin: "0 6cqw" }}>
          {children ?? (photos ? <PhotoFrame photo={ph(0)} style={{ position: "absolute", inset: 0 }} /> : null)}
        </div>

        {/* Divider */}
        <div style={{ height: "0.4cqw", backgroundColor: divColor, margin: "2cqw 6cqw 1.5cqw" }} />

        {/* Month grid */}
        <MonthGrid
          startMonth={startMonth} startYear={year} weekStart={weekStart}
          headColor={accent} numColor={numColor} accentColor={accent}
          style={{ padding: "0 5cqw 4cqw" }} specialDates={specialDates}
        />
      </div>
    );
  }

  // ── a4-creative / a4-creative-light ─────────────────────────────────────────
  if (templateId === "a4-creative" || templateId === "a4-creative-light") {
    const isLight = templateId === "a4-creative-light";
    const bg = isLight ? "#F8F7F5" : "#0F0F0F";
    const accent = accentColor ?? (isLight ? "#E05A4E" : "#E05A4E");
    const textPrimary = isLight ? "#1A1A1A" : "#FFFFFF";
    const textSub = isLight ? "#6B7280" : "#888888";
    const cellBg = isLight ? "#FFFFFF" : "#1A1A1A";
    const numColor = isLight ? "#374151" : "#CCCCCC";

    return (
      <div style={{ aspectRatio: A4_RATIO, backgroundColor: bg, containerType: "inline-size", position: "relative", overflow: "hidden" }}>
        {/* Photo strip — 5cqw top spacer leaves room for hole punch */}
        <div style={{ position: "relative", height: "31cqw", marginTop: "5cqw", overflow: "hidden", backgroundColor: isLight ? "#E5E7EB" : "#1A1A1A" }}>
          {children ?? (photos ? <PhotoFrame photo={ph(0)} style={{ position: "absolute", inset: 0 }} /> : null)}
          {/* Accent bar at bottom of photo */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "1.5cqw", backgroundColor: accent }} />
        </div>

        {/* Year + title */}
        <div style={{ padding: "2.5cqw 5cqw 1.5cqw", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ color: accent, fontSize: "8cqw", fontWeight: 900, letterSpacing: "-0.02em", lineHeight: 1 }}>{year}</span>
          {calendarTitle && (
            <span style={{ color: textPrimary, fontSize: "2.5cqw", fontStyle: "italic", fontFamily: "Georgia, serif" }}>{calendarTitle}</span>
          )}
        </div>

        {/* Month grid with colored month-name headers */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1cqw", padding: "0 4cqw 3cqw" }}>
          {Array.from({ length: 12 }, (_, i) => {
            const { month, year: y } = slotToDate(i, startMonth, year);
            return (
              <div key={i} style={{ backgroundColor: cellBg, borderTop: `0.5cqw solid ${accent}` }}>
                <div style={{ backgroundColor: accent, padding: "0.5cqw", textAlign: "center" }}>
                  <span style={{ color: "#FFFFFF", fontSize: "1.6cqw", fontWeight: 700, letterSpacing: "0.08em" }}>{MONTH_ABBR[month]}</span>
                </div>
                <div style={{ padding: "0.5cqw 0.8cqw 0.8cqw" }}>
                  <MiniMonth
                    month={month} year={y} weekStart={weekStart}
                    headColor={accent} numColor={numColor} accentColor={accent}
                    specialDates={specialDates?.[i]}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Fallback ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ aspectRatio: A4_RATIO, backgroundColor: "#FFFFFF", containerType: "inline-size", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ color: "#9CA3AF", fontSize: "3cqw" }}>Preview not available</span>
    </div>
  );
}
