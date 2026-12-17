"use client";

import {
  useCallback, useEffect, useRef, useState,
  type ChangeEvent, type PointerEvent,
} from "react";
import CalendarPage, { months } from "@/components/CalendarPage";
import CalendarCoverPage from "@/components/CalendarCoverPage";
import { defaultCrop, type Crop } from "@/components/PhotoEditor";
import { calcCalendarPpi, getNaturalDimensions } from "@/lib/ppiCalc";
import { getQualityStatus, isBlocking, type QualityStatus } from "@/lib/printConfig";
import type { Size } from "@/data/sizes";
import { usePreview } from "@/components/PreviewContext";

// ── Types ─────────────────────────────────────────────────────────────────────

type Photo = { file: File; crop: Crop; naturalW: number; naturalH: number };
type PhotoQuality = { status: QualityStatus; ppi: number };

type CalSettings = {
  year: number;
  startMonth: number; // 0–11, which calendar month is slot 0
  weekStart: 0 | 1;
  calendarTitle: string;
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const clamp = (v: number) => Math.min(100, Math.max(0, v));

const THIS_YEAR = new Date().getFullYear();

/** Map a slot index (0–11) to { month, year } based on startMonth and startYear. */
function slotToDate(slot: number, startMonth: number, startYear: number) {
  const totalMonth = startMonth + slot;
  return {
    month: totalMonth % 12,
    year:  startYear + Math.floor(totalMonth / 12),
  };
}

function qualityLabel(status: QualityStatus) {
  switch (status) {
    case "excellent":    return "Excellent";
    case "acceptable":   return "Good";
    case "insufficient": return "Low";
    case "rejected":     return "Too low";
  }
}

function qualityDot(status: QualityStatus) {
  switch (status) {
    case "excellent":    return "bg-emerald-500";
    case "acceptable":   return "bg-amber-400";
    case "insufficient": return "bg-orange-500";
    case "rejected":     return "bg-red-600";
  }
}

// ── Sub-components ────────────────────────────────────────────────────────────

function MonthPhoto({ file, crop }: Pick<Photo, "file" | "crop">) {
  const showImage = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const url = URL.createObjectURL(file);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  return (
    <img
      ref={showImage}
      alt={file.name}
      draggable={false}
      className="h-full w-full object-cover"
      style={{
        objectPosition: `${crop.x}% ${crop.y}%`,
        transformOrigin: `${crop.x}% ${crop.y}%`,
        transform: `scale(${crop.zoom})`,
      }}
    />
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function CalendarEditor({
  size,
  templateId,
  formatId = "easel",
}: {
  size: Size;
  templateId: string;
  formatId?: string;
}) {
  const [photos, setPhotos]       = useState<(Photo | null)[]>(Array(12).fill(null));
  const [coverPhoto, setCoverPhotoState] = useState<Photo | null>(null);
  const [isCoverSlot, setIsCoverSlot]   = useState(false);
  const [qualities, setQualities] = useState<Record<number, PhotoQuality>>({});
  const [slot, setSlot]           = useState(0);
  const [specialDates, setSpecialDates] = useState<Record<number, number[]>>({});
  const [settings, setSettings]   = useState<CalSettings>({
    year: THIS_YEAR + 1,
    startMonth: 0,
    weekStart: 0,
    calendarTitle: "",
  });
  const [message, setMessage]   = useState("");
  const [creating, setCreating] = useState(false);
  const [pdfError, setPdfError] = useState("");

  const { year, startMonth, weekStart, calendarTitle } = settings;
  const { month: activeMonth, year: activeYear } = slotToDate(slot, startMonth, year);
  const photo     = photos[slot];
  const count     = photos.filter(Boolean).length;
  const dayCount  = new Date(activeYear, activeMonth + 1, 0).getDate();
  const markedDays = specialDates[slot] ?? [];

  const hasBlocking = Object.values(qualities).some((q) => isBlocking(q.status));

  // ── Sync calendar state → PreviewContext (for OutcomePreview) ─────────────

  const preview = usePreview();
  const previewRef = useRef(preview);
  previewRef.current = preview;

  useEffect(() => {
    previewRef.current?.update({
      calPreview: {
        activeSlot: slot,
        startMonth,
        startYear: year,
        weekStart,
        calendarTitle,
        photos: photos.map((p) => (p ? { file: p.file, crop: p.crop } : null)),
        hasCoverPhoto: !!coverPhoto,
      },
    });
  }, [slot, startMonth, year, weekStart, calendarTitle, photos, coverPhoto]);

  // ── Quality computation ───────────────────────────────────────────────────

  const computeQuality = useCallback(
    async (p: Photo, slotIdx: number) => {
      const result = calcCalendarPpi(p.naturalW, p.naturalH, p.crop, size, templateId);
      const ppi = result.ppi;
      setQualities((prev) => ({
        ...prev,
        [slotIdx]: { ppi, status: getQualityStatus(ppi) },
      }));
    },
    [size, templateId],
  );

  // Recompute quality whenever a photo's crop changes
  const qualityTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  function scheduleQuality(p: Photo, slotIdx: number) {
    clearTimeout(qualityTimers.current[slotIdx]);
    qualityTimers.current[slotIdx] = setTimeout(() => computeQuality(p, slotIdx), 300);
  }

  // ── Photo mutation helpers ────────────────────────────────────────────────

  async function addPhoto(file: File, slotIdx: number) {
    const { w, h } = await getNaturalDimensions(file);
    const p: Photo = { file, crop: defaultCrop, naturalW: w, naturalH: h };
    setPhotos((prev) => prev.map((item, i) => (i === slotIdx ? p : item)));
    computeQuality(p, slotIdx);
  }

  function setCurrent(value: Photo | null) {
    if (value) {
      setPhotos((prev) => prev.map((item, i) => (i === slot ? value : item)));
      scheduleQuality(value, slot);
    } else {
      setPhotos((prev) => prev.map((item, i) => (i === slot ? null : item)));
      setQualities((prev) => { const next = { ...prev }; delete next[slot]; return next; });
    }
  }

  // ── Bulk upload ───────────────────────────────────────────────────────────

  async function fillMonths(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).filter(
      (f) => allowedTypes.includes(f.type),
    );
    let fileIdx = 0;
    const next = [...photos];
    for (let i = 0; i < 12 && fileIdx < files.length; i++) {
      if (next[i]) continue;
      const file = files[fileIdx++];
      const { w, h } = await getNaturalDimensions(file);
      next[i] = { file, crop: defaultCrop, naturalW: w, naturalH: h };
    }
    const added = next.filter(Boolean).length - count;
    setPhotos(next);
    setMessage(
      added < files.length
        ? "Some files were skipped. Use up to 12 JPG, PNG or WebP photos."
        : "",
    );
    // Compute quality for all newly added
    for (let i = 0; i < 12; i++) {
      const p = next[i];
      if (p && !photos[i]) computeQuality(p, i);
    }
    event.target.value = "";
  }

  // ── Single-slot replace ───────────────────────────────────────────────────

  async function replacePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file && allowedTypes.includes(file.type)) await addPhoto(file, slot);
    event.target.value = "";
  }

  // ── Cover photo helpers ───────────────────────────────────────────────────

  async function addCoverPhoto(file: File) {
    const { w, h } = await getNaturalDimensions(file);
    setCoverPhotoState({ file, crop: defaultCrop, naturalW: w, naturalH: h });
  }

  async function replaceCoverPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file && allowedTypes.includes(file.type)) await addCoverPhoto(file);
    event.target.value = "";
  }

  function setCoverCrop(updater: (prev: Photo) => Photo) {
    setCoverPhotoState((prev) => prev ? updater(prev) : prev);
  }

  // ── Drag/pan photo ───────────────────────────────────────────────────────

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!photo || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    setCurrent({
      ...photo,
      crop: {
        ...photo.crop,
        x: clamp(photo.crop.x - (event.movementX / box.width) * 100),
        y: clamp(photo.crop.y - (event.movementY / box.height) * 100),
      },
    });
  }

  function dragCover(event: PointerEvent<HTMLDivElement>) {
    if (!coverPhoto || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    setCoverCrop((prev) => ({
      ...prev,
      crop: {
        ...prev.crop,
        x: clamp(prev.crop.x - (event.movementX / box.width) * 100),
        y: clamp(prev.crop.y - (event.movementY / box.height) * 100),
      },
    }));
  }

  // ── Special dates ─────────────────────────────────────────────────────────

  function toggleSpecialDate(day: number) {
    setSpecialDates((prev) => {
      const current = prev[slot] ?? [];
      return {
        ...prev,
        [slot]: current.includes(day)
          ? current.filter((d) => d !== day)
          : [...current, day].sort((a, b) => a - b),
      };
    });
  }

  // ── PDF export ────────────────────────────────────────────────────────────

  async function downloadPdf() {
    if (count < 1 || hasBlocking) return;
    setCreating(true);
    setPdfError("");
    try {
      const { exportCalendarPdf } = await import("@/lib/calendarPdf");
      const monthsMap = Array.from({ length: 12 }, (_, i) =>
        slotToDate(i, startMonth, year),
      );
      await exportCalendarPdf({
        photos:      photos.map((p) => p ? { file: p.file, crop: p.crop } : null),
        coverPhoto:  coverPhoto ? { file: coverPhoto.file, crop: coverPhoto.crop } : undefined,
        coverYear:   year,
        templateId,
        size,
        monthsMap,
        formatId,
        specialDates,
        weekStart,
        calendarTitle,
      });
    } catch (err) {
      console.error(err);
      setPdfError("Could not create the PDF. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  // ── Shared style ──────────────────────────────────────────────────────────

  const uploadStyle =
    "block cursor-pointer rounded-xl border-2 border-dashed border-stone-300 bg-white p-4 text-center text-sm text-stone-600 transition-colors hover:border-rose-400 focus-within:border-rose-400";

  const sliders = [
    { key: "zoom", label: "Zoom",         min: 1,   max: 3,   step: 0.05 },
    { key: "x",    label: "Left / right", min: 0,   max: 100, step: 1 },
    { key: "y",    label: "Up / down",    min: 0,   max: 100, step: 1 },
  ] as const;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="mt-8 space-y-6">
      <div>
        <h2 className="font-serif text-xl text-stone-800">Build your calendar</h2>
        <p className="mt-1 text-sm text-stone-500">
          {count} of 12 months have photos
          {count < 12 && (
            <span className="ml-1 text-stone-400">· months without photos use a plain background</span>
          )}
        </p>
      </div>

      {/* ── Calendar settings ── */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
        <p className="text-sm font-medium text-stone-800">Calendar settings</p>

        <div className="grid grid-cols-2 gap-4">
          {/* Year */}
          <label className="block text-sm text-stone-600">
            Year
            <select
              value={year}
              onChange={(e) =>
                setSettings((s) => ({ ...s, year: Number(e.target.value) }))
              }
              className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800"
            >
              {[THIS_YEAR, THIS_YEAR + 1, THIS_YEAR + 2].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </label>

          {/* Starting month */}
          <label className="block text-sm text-stone-600">
            Starts in
            <select
              value={startMonth}
              onChange={(e) =>
                setSettings((s) => ({ ...s, startMonth: Number(e.target.value) }))
              }
              className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800"
            >
              {months.map((name, i) => (
                <option key={name} value={i}>{name}</option>
              ))}
            </select>
          </label>
        </div>

        {/* Week start */}
        <div>
          <p className="text-sm text-stone-600 mb-1">Week starts on</p>
          <div className="flex gap-2">
            {(["Sunday", "Monday"] as const).map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => setSettings((s) => ({ ...s, weekStart: i as 0 | 1 }))}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-all ${
                  weekStart === i
                    ? "border-rose-400 bg-rose-50 font-medium text-rose-700"
                    : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Calendar title */}
        <label className="block text-sm text-stone-600">
          Calendar title <span className="text-stone-400">(optional)</span>
          <input
            type="text"
            value={calendarTitle}
            onChange={(e) =>
              setSettings((s) => ({ ...s, calendarTitle: e.target.value }))
            }
            placeholder="e.g. The Smith Family 2027"
            maxLength={60}
            className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 placeholder:text-stone-300"
          />
        </label>
      </div>

      {/* ── Bulk upload ── */}
      <label className={uploadStyle}>
        Fill all empty months at once
        <input
          type="file"
          multiple
          accept={allowedTypes.join(",")}
          onChange={fillMonths}
          className="sr-only"
        />
      </label>
      {message && (
        <p role="alert" className="text-sm text-rose-600">{message}</p>
      )}

      {/* ── Month navigator ── */}
      <div className="space-y-2">
        {/* Cover slot button */}
        <button
          type="button"
          aria-pressed={isCoverSlot}
          onClick={() => setIsCoverSlot(true)}
          className={`w-full rounded-lg border p-2 text-left text-xs transition-all ${
            isCoverSlot
              ? "border-rose-400 bg-rose-50"
              : "border-stone-200 bg-white hover:border-stone-300"
          }`}
        >
          <span className="block font-medium text-stone-800">Cover page</span>
          <span className="block text-stone-500">
            {coverPhoto ? (
              <span className="text-emerald-600">✓ Ready</span>
            ) : (
              <span className="text-stone-400">Optional · family photo + name</span>
            )}
          </span>
        </button>

        {/* 12-month grid */}
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 12 }, (_, i) => {
            const { month: m, year: y } = slotToDate(i, startMonth, year);
            const hasPhoto = Boolean(photos[i]);
            const q = qualities[i];
            const blocking = q && isBlocking(q.status);
            return (
              <button
                key={i}
                type="button"
                aria-pressed={!isCoverSlot && i === slot}
                onClick={() => { setSlot(i); setIsCoverSlot(false); }}
                className={`relative rounded-lg border p-2 text-left text-xs transition-all ${
                  !isCoverSlot && i === slot
                    ? "border-rose-400 bg-rose-50"
                    : "border-stone-200 bg-white hover:border-stone-300"
                }`}
              >
                <span className="block font-medium text-stone-800">
                  {months[m].slice(0, 3)} {y !== year ? y : ""}
                </span>
                <span className="block text-stone-500">
                  {hasPhoto ? (
                    blocking ? (
                      <span className="text-red-500">⚠ Low quality</span>
                    ) : (
                      <span className="text-emerald-600">✓ Ready</span>
                    )
                  ) : (
                    "No photo"
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Active slot editor ── */}
      <div className="mx-auto max-w-sm space-y-4">
        <p className="text-sm font-medium text-stone-700">
          Editing: {isCoverSlot ? "Cover page" : `${months[activeMonth]} ${activeYear}`}
        </p>

        {isCoverSlot ? (
          /* ── Cover page editor ── */
          <>
            <CalendarCoverPage size={size} calendarTitle={calendarTitle} year={year} templateId={templateId} formatId={formatId}>
              {coverPhoto && (
                <div
                  onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                  onPointerMove={dragCover}
                  className="absolute inset-0 cursor-move touch-none select-none overflow-hidden"
                >
                  <MonthPhoto file={coverPhoto.file} crop={coverPhoto.crop} />
                </div>
              )}
            </CalendarCoverPage>

            <label className={uploadStyle}>
              {coverPhoto ? "Replace" : "Add"} cover photo
              <input
                type="file"
                accept={allowedTypes.join(",")}
                onChange={replaceCoverPhoto}
                className="sr-only"
              />
            </label>

            {coverPhoto && (
              <>
                {sliders.map((slider) => (
                  <label key={slider.key} className="block text-sm text-stone-600">
                    {slider.label}
                    <input
                      type="range"
                      min={slider.min}
                      max={slider.max}
                      step={slider.step}
                      value={coverPhoto.crop[slider.key]}
                      onChange={(e) =>
                        setCoverCrop((prev) => ({
                          ...prev,
                          crop: { ...prev.crop, [slider.key]: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-rose-400"
                    />
                  </label>
                ))}
                <button
                  type="button"
                  onClick={() => setCoverPhotoState(null)}
                  className="text-sm text-stone-500 hover:text-rose-500"
                >
                  Remove cover photo
                </button>
              </>
            )}

            <p className="text-xs text-stone-400 text-center">
              The cover will be the first page of your PDF. Family name and year print on the cover automatically from your calendar title.
            </p>
          </>
        ) : (
          /* ── Monthly slot editor ── */
          <>
            <CalendarPage
              templateId={templateId}
              size={size}
              month={activeMonth}
              year={activeYear}
              formatId={formatId}
              specialDates={markedDays}
              weekStart={weekStart}
              calendarTitle={calendarTitle}
            >
              {photo && (
                <div
                  onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                  onPointerMove={drag}
                  className="absolute inset-0 cursor-move touch-none select-none overflow-hidden"
                >
                  <MonthPhoto file={photo.file} crop={photo.crop} />
                </div>
              )}
            </CalendarPage>

            {/* Quality badge */}
            {photo && qualities[slot] && (
              <div
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  isBlocking(qualities[slot].status)
                    ? "bg-red-50 text-red-700"
                    : "bg-stone-50 text-stone-600"
                }`}
              >
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-full flex-shrink-0 ${qualityDot(qualities[slot].status)}`}
                />
                <span>
                  <span className="font-medium">{qualityLabel(qualities[slot].status)}</span>
                  {" "}quality · {qualities[slot].ppi} PPI
                  {isBlocking(qualities[slot].status) && (
                    <span className="block text-xs mt-0.5">
                      Photo resolution is too low for a sharp print. Please use a higher-resolution image.
                    </span>
                  )}
                </span>
              </div>
            )}

            <label className={uploadStyle}>
              {photo ? "Replace" : "Add"} {months[activeMonth]} photo
              <input
                type="file"
                accept={allowedTypes.join(",")}
                onChange={replacePhoto}
                className="sr-only"
              />
            </label>

            {/* Crop sliders */}
            {photo && (
              <>
                {sliders.map((slider) => (
                  <label key={slider.key} className="block text-sm text-stone-600">
                    {slider.label}
                    <input
                      type="range"
                      min={slider.min}
                      max={slider.max}
                      step={slider.step}
                      value={photo.crop[slider.key]}
                      onChange={(e) =>
                        setCurrent({
                          ...photo,
                          crop: { ...photo.crop, [slider.key]: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-rose-400"
                    />
                  </label>
                ))}
                <button
                  type="button"
                  onClick={() => setCurrent(null)}
                  className="text-sm text-stone-500 hover:text-rose-500"
                >
                  Remove photo
                </button>
              </>
            )}

            {/* Special dates */}
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-sm font-medium text-stone-800">Mark special dates</p>
              <p className="mt-0.5 mb-3 text-xs text-stone-500">
                Tap a date to mark it with ♥ — birthdays, anniversaries, milestones
              </p>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: dayCount }, (_, i) => i + 1).map((day) => {
                  const isSpecial = markedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleSpecialDate(day)}
                      className={`aspect-square rounded text-xs font-medium transition-all ${
                        isSpecial
                          ? "bg-rose-500 text-white shadow-sm"
                          : "bg-stone-100 text-stone-700 hover:bg-rose-50 hover:text-rose-500"
                      }`}
                    >
                      {isSpecial ? "♥" : day}
                    </button>
                  );
                })}
              </div>
              {markedDays.length > 0 && (
                <p className="mt-2 text-xs text-stone-500">
                  {markedDays.length} date{markedDays.length > 1 ? "s" : ""} marked for{" "}
                  {months[activeMonth]}
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* ── Blocking quality warning ── */}
      {hasBlocking && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          One or more photos have insufficient resolution for a quality print. Please
          replace them before downloading.
        </p>
      )}

      {/* ── Download ── */}
      <button
        type="button"
        onClick={downloadPdf}
        disabled={creating || count < 1 || hasBlocking}
        className="w-full rounded-full bg-stone-800 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
      >
        {creating
          ? "Creating PDF…"
          : count < 12
          ? `Download PDF (${count}/12 months have photos)`
          : "Download calendar PDF"}
      </button>
      {count < 1 && (
        <p className="text-center text-xs text-stone-500">
          Add at least one photo to download
        </p>
      )}
      {pdfError && (
        <p role="alert" className="text-sm text-rose-600">{pdfError}</p>
      )}
    </div>
  );
}
