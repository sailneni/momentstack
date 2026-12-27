"use client";

import { useState, useCallback, useEffect, memo } from "react";
import PrintFrame from "@/components/PrintFrame";
import CalendarPage, { months } from "@/components/CalendarPage";
import CalendarA4Page from "@/components/CalendarA4Page";
import { defaultDesign } from "@/components/DesignControls";
import { usePreview, type PreviewPhoto, type CalPreviewState } from "@/components/PreviewContext";
import type { Size } from "@/data/sizes";
import { templates } from "@/data/templates";
import type { Crop } from "@/components/PhotoEditor";

/* ── helpers ─────────────────────────────────────────────────────── */

function slotToDate(slot: number, startMonth: number, startYear: number) {
  const totalMonth = startMonth + slot;
  return { month: totalMonth % 12, year: startYear + Math.floor(totalMonth / 12) };
}

/* ── photo renderers ─────────────────────────────────────────────── */

function PhotoImg({ photo }: { photo: PreviewPhoto }) {
  const attach = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const url = URL.createObjectURL(photo.file);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [photo.file]
  );
  return (
    <img
      ref={attach}
      alt=""
      className="absolute inset-0 h-full w-full object-cover"
      style={{
        objectPosition: `${photo.crop.x}% ${photo.crop.y}%`,
        transform: `rotate(${photo.crop.rotation ?? 0}deg) scale(${photo.crop.zoom})`,
        transformOrigin: "center center",
        willChange: "transform",
        imageRendering: "auto",
      }}
    />
  );
}

function CalSlotImg({ file, crop }: { file: File; crop: Crop }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  if (!url) return null;
  return (
    <img
      src={url}
      alt=""
      className="absolute inset-0 h-full w-full object-cover"
      style={{
        objectPosition: `${crop.x}% ${crop.y}%`,
        transform: `scale(${crop.zoom})`,
        transformOrigin: `${crop.x}% ${crop.y}%`,
        willChange: "transform",
        imageRendering: "auto",
      }}
    />
  );
}

/* ── filmstrip thumbnail ─────────────────────────────────────────── */

const FilmThumb = memo(function FilmThumb({
  photo,
  index,
  active,
  onSelect,
}: {
  photo: PreviewPhoto;
  index: number;
  active: boolean;
  onSelect: (i: number) => void;
}) {
  const attach = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const url = URL.createObjectURL(photo.file);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [photo.file]
  );
  return (
    <button
      type="button"
      onClick={() => onSelect(index - 1)}
      title={photo.design.caption || `Photo ${index}`}
      className={`relative h-16 w-14 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 ${
        active
          ? "scale-105 border-rose-400 shadow-md"
          : "border-transparent opacity-60 hover:opacity-100 hover:border-stone-200"
      }`}
    >
      <img ref={attach} alt="" className="h-full w-full object-cover" />
      <span className="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded bg-black/50 text-[7px] font-bold leading-none text-white">
        {index}
      </span>
    </button>
  );
});

/* ── Polaroid main canvas ────────────────────────────────────────── */

function PolaroidCanvas({
  photo,
  frameStyle,
  size,
  formatId,
}: {
  photo: PreviewPhoto | null;
  frameStyle: string;
  size: Size;
  formatId: string;
}) {
  const isRingBound = formatId === "ring-bound";

  return (
    <div
      className="relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl"
      style={{
        background: isRingBound
          ? "linear-gradient(108deg,#ffffff 0%,#fafafa 80%,#eeeded 100%)"
          : "linear-gradient(135deg,#f4efe9 0%,#ece7e1 55%,#e7e1db 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{ boxShadow: "inset 0 0 60px rgba(0,0,0,0.04)" }}
      />
      {!isRingBound && (
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 25% 15%,rgba(255,255,255,0.3) 0%,transparent 55%)",
          }}
        />
      )}
      {isRingBound && (
        <div
          className="absolute left-4 top-4 h-6 w-6 rounded-full border-4 border-stone-300 bg-white"
          style={{ boxShadow: "inset 0 1px 3px rgba(0,0,0,0.15),0 1px 2px rgba(0,0,0,0.1)" }}
        />
      )}
      {photo ? (
        <div className="relative" style={{ width: "72%", maxWidth: 260 }}>
          <PrintFrame
            templateId={frameStyle}
            size={size}
            design={photo.design}
            formatId={formatId}
          >
            <PhotoImg photo={photo} />
          </PrintFrame>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center">
          <div
            className="h-28 w-20 overflow-hidden rounded-sm bg-white shadow-lg"
            style={{ transform: "rotate(-2deg)" }}
          >
            <div
              className="mx-[8%] mt-[8%] overflow-hidden"
              style={{
                height: "72%",
                background: "linear-gradient(135deg,#f4d4b4 0%,#e0b080 100%)",
              }}
            />
            <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-stone-100" />
          </div>
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-stone-300">
            Add photos to see preview
          </p>
        </div>
      )}
    </div>
  );
}

/* ── step 0: product showcase ────────────────────────────────────── */

function ProductShowcase({ productSlug }: { productSlug: string }) {
  const isCalendar = productSlug !== "polaroid-cuts";

  if (isCalendar) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-50 px-8">
        <div className="relative">
          <div className="w-40 overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-lg">
            <div className="bg-indigo-500 py-2 text-center text-xs font-semibold uppercase tracking-widest text-white">
              December
            </div>
            <div className="grid grid-cols-7 gap-px bg-indigo-50 p-2">
              {["S","M","T","W","T","F","S"].map((d, i) => (
                <span key={i} className="text-center text-[8px] font-semibold uppercase text-indigo-300">{d}</span>
              ))}
              {Array.from({ length: 31 }, (_, i) => (
                <span
                  key={i}
                  className={`flex h-5 w-full items-center justify-center rounded text-[8px] ${
                    i === 14 ? "bg-indigo-500 font-bold text-white" : "text-stone-400"
                  }`}
                >
                  {i + 1}
                </span>
              ))}
            </div>
          </div>
          <div
            className="absolute -right-4 -top-4 h-16 w-28 overflow-hidden rounded-xl border border-indigo-100 bg-white shadow-md"
            style={{ transform: "rotate(8deg)" }}
          >
            <div
              className="h-full w-full"
              style={{ background: "linear-gradient(135deg,#c7d2fe 0%,#a5b4fc 100%)" }}
            />
          </div>
        </div>
        <div className="text-center">
          <p className="font-serif text-2xl text-stone-800">Photo Calendar</p>
          <p className="mt-1 text-sm text-stone-400">Your memories, every month</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-rose-50 to-amber-50 px-8">
      <div className="relative h-44 w-44">
        <div
          className="absolute inset-0 overflow-hidden rounded-sm bg-white shadow-md"
          style={{ transform: "rotate(-8deg) translate(-8px,-4px)" }}
        >
          <div className="mx-[8%] mt-[8%] overflow-hidden" style={{ height: "72%" }}>
            <div className="h-full w-full"
              style={{ background: "linear-gradient(135deg,#f5d6a0 0%,#e8b870 50%,#c89050 100%)" }} />
          </div>
          <div className="mx-auto mt-1 h-2 w-16 rounded-full bg-stone-100" />
        </div>
        <div
          className="absolute inset-0 overflow-hidden rounded-sm bg-white shadow-md"
          style={{ transform: "rotate(5deg) translate(6px,2px)" }}
        >
          <div className="mx-[8%] mt-[8%] overflow-hidden" style={{ height: "72%" }}>
            <div className="h-full w-full"
              style={{ background: "linear-gradient(135deg,#b8d4f0 0%,#90b8e8 50%,#6090c0 100%)" }} />
          </div>
          <div className="mx-auto mt-1 h-2 w-16 rounded-full bg-stone-100" />
        </div>
        <div
          className="absolute inset-0 overflow-hidden rounded-sm bg-white shadow-lg"
          style={{ transform: "rotate(-1deg)" }}
        >
          <div className="mx-[8%] mt-[8%] overflow-hidden" style={{ height: "72%" }}>
            <div className="h-full w-full"
              style={{ background: "linear-gradient(135deg,#f5c6cb 0%,#e8a0a8 50%,#d0707a 100%)" }} />
          </div>
          <div className="mx-auto mt-1 h-2 w-16 rounded-full bg-stone-100" />
        </div>
      </div>
      <div className="text-center">
        <p className="font-serif text-2xl text-stone-800">Polaroid Prints</p>
        <p className="mt-1 text-sm text-stone-400">Tangible moments, beautifully printed</p>
      </div>
    </div>
  );
}

/* ── step 1: format / size showcase ─────────────────────────────── */

function FormatShowcase({ formatId }: { formatId: string }) {
  if (formatId === "ring-bound") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-stone-50 to-zinc-100 px-8">
        <div className="relative h-44 w-32">
          {[-12, -4, 4, 12].map((deg, i) => (
            <div
              key={i}
              className="absolute inset-0 overflow-hidden rounded-sm bg-white shadow"
              style={{ transform: `rotate(${deg}deg)`, transformOrigin: "top center", zIndex: i }}
            >
              <div className="mx-auto mt-[8%] h-[6%] w-[6%] rounded-full border-2 border-stone-300 bg-stone-100" />
              <div className="mx-[8%] mt-[6%] overflow-hidden" style={{ height: "60%" }}>
                <div className="h-full w-full"
                  style={{ background: `linear-gradient(135deg,hsl(${i*40+10},40%,78%) 0%,hsl(${i*40+10},35%,65%) 100%)` }} />
              </div>
              <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-stone-100" />
            </div>
          ))}
          <div className="absolute left-1/2 top-[6%] z-10 h-6 w-6 -translate-x-1/2 rounded-full border-4 border-stone-400 bg-white shadow" />
        </div>
        <div className="text-center">
          <p className="font-serif text-xl text-stone-800">Ring-bound collection</p>
          <p className="mt-1 text-sm text-stone-400">All prints bound together in a beautiful set</p>
        </div>
      </div>
    );
  }

  if (formatId === "individual") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 to-rose-50 px-8">
        <div className="relative h-44 w-44">
          {[
            { deg: -12, tx: -18, ty: 8, grad: "135deg,#f5d6a0 0%,#e8b870 100%" },
            { deg: 7, tx: 16, ty: -6, grad: "135deg,#b8d4f0 0%,#90b8e8 100%" },
            { deg: -2, tx: 0, ty: 0, grad: "135deg,#f5c6cb 0%,#e8a0a8 100%" },
          ].map((s, i) => (
            <div
              key={i}
              className="absolute left-1/2 top-1/2 w-24 overflow-hidden rounded-sm bg-white shadow-md"
              style={{ transform: `translate(calc(-50% + ${s.tx}px),calc(-50% + ${s.ty}px)) rotate(${s.deg}deg)`, zIndex: i }}
            >
              <div className="mx-[8%] mt-[8%] overflow-hidden" style={{ height: 68 }}>
                <div className="h-full w-full" style={{ background: `linear-gradient(${s.grad})` }} />
              </div>
              <div className="mx-auto my-1.5 h-1.5 w-10 rounded-full bg-stone-100" />
            </div>
          ))}
        </div>
        <div className="text-center">
          <p className="font-serif text-xl text-stone-800">Individual prints</p>
          <p className="mt-1 text-sm text-stone-400">Each photo printed separately</p>
        </div>
      </div>
    );
  }

  /* Easel / calendar format or no format chosen yet */
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 px-8">
      <div className="relative h-36 w-28">
        {[8, 4, 0].map((deg, i) => (
          <div
            key={i}
            className="absolute inset-0 overflow-hidden rounded-xl bg-white shadow"
            style={{ transform: `rotate(${deg - 4}deg)`, transformOrigin: "bottom center", zIndex: i }}
          >
            <div className="bg-indigo-400 py-2" />
            <div
              className="mx-3 mt-2"
              style={{
                height: 60,
                background: `linear-gradient(135deg,hsl(${210+i*15},50%,80%) 0%,hsl(${210+i*15},45%,65%) 100%)`,
              }}
            />
            <div className="mt-2 grid grid-cols-7 gap-px px-3">
              {Array.from({ length: 7 }, (_, j) => (
                <div key={j} className="h-2 rounded-sm bg-stone-100" />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="text-center">
        <p className="font-serif text-xl text-stone-800">Photo calendar</p>
        <p className="mt-1 text-sm text-stone-400">Choose your size on the right</p>
      </div>
    </div>
  );
}

/* ── step 2: no design selected ──────────────────────────────────── */

function DesignPlaceholder({ productSlug }: { productSlug: string }) {
  const count = templates.filter((t) => t.productSlug === productSlug).length;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-stone-50 to-indigo-50 px-8">
      <div className="relative h-32 w-32">
        {[{ deg: -9, l: 0 }, { deg: 2, l: 16 }, { deg: 11, l: 28 }].map(({ deg, l }, i) => (
          <div
            key={i}
            className="absolute overflow-hidden rounded-xl bg-white shadow-md"
            style={{ width: 72, height: 92, left: l, top: (2 - i) * 4, transform: `rotate(${deg}deg)`, zIndex: i }}
          >
            <div
              className="h-14 w-full"
              style={{ background: `linear-gradient(135deg,hsl(${215+i*25},55%,78%) 0%,hsl(${215+i*25},50%,62%) 100%)` }}
            />
            <div className="grid grid-cols-7 gap-px px-1.5 pt-1.5">
              {Array.from({ length: 14 }, (_, j) => (
                <div key={j} className="h-1.5 rounded-sm bg-stone-100" />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="text-center">
        <p className="font-serif text-xl text-stone-800">Choose your design</p>
        <p className="mt-1 text-sm text-stone-400">
          {count > 0 ? `${count} templates` : "Templates"} available on the right
        </p>
      </div>
    </div>
  );
}

/* ── step 2: Polaroid design showcase ────────────────────────────── */

function PolaroidDesignShowcase({
  frameStyle,
  size,
  formatId,
  firstPhoto,
}: {
  frameStyle: string;
  size: Size;
  formatId: string;
  firstPhoto: PreviewPhoto | null;
}) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!firstPhoto?.file) { setPhotoUrl(null); return; }
    const url = URL.createObjectURL(firstPhoto.file);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [firstPhoto?.file]);

  const templateName = templates.find((t) => t.frameStyle === frameStyle)?.name ?? "Design";
  const isRingBound = formatId === "ring-bound";

  return (
    <div
      className="relative flex h-full flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl px-8"
      style={{
        background: isRingBound
          ? "linear-gradient(108deg,#f8f8f8 0%,#f0f0f0 100%)"
          : "linear-gradient(135deg,#f4efe9 0%,#ece7e1 55%,#e7e1db 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{ backgroundImage: "radial-gradient(ellipse at 30% 20%,rgba(255,255,255,0.4) 0%,transparent 60%)" }}
      />
      <div className="relative z-10" style={{ width: "60%", maxWidth: 180 }}>
        <PrintFrame
          templateId={frameStyle}
          size={size}
          design={{ ...defaultDesign, caption: "Summer 2026" }}
          formatId={formatId}
        >
          {photoUrl ? (
            <img
              src={photoUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              draggable={false}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(135deg,#e8d5be 0%,#d4b896 50%,#b89060 100%)" }}
            />
          )}
        </PrintFrame>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="rotate-[-20deg] rounded border border-rose-300/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-rose-400/60"
            style={{ background: "rgba(255,255,255,0.4)", backdropFilter: "blur(2px)" }}
          >
            Sample
          </span>
        </div>
      </div>
      <div className="relative z-10 text-center">
        <p className="font-serif text-lg text-stone-800">{templateName}</p>
        <p className="mt-0.5 text-xs text-stone-400">
          {photoUrl ? "Showing your photo" : "Upload photos in the next step"}
        </p>
      </div>
    </div>
  );
}

/* ── step 2: calendar design showcase ───────────────────────────── */

function CalendarDesignShowcase({
  frameStyle,
  size,
  formatId,
}: {
  frameStyle: string;
  size: Size;
  formatId: string;
}) {
  const isA4 = frameStyle.startsWith("a4-");
  const templateName =
    templates.find((t) => t.id === frameStyle || t.frameStyle === frameStyle)?.name ?? "Design";
  const previewMonth = new Date().getMonth();
  const previewYear = new Date().getFullYear() + 1;

  if (isA4) {
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-stone-50 to-slate-100 p-3 sm:p-4">
        <div className="mb-2 flex-shrink-0 sm:mb-3">
          <p className="font-serif text-base text-stone-800 sm:text-lg">{templateName}</p>
          <p className="text-xs text-stone-400 mt-0.5">A4 · all 12 months on one page</p>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">
          <div className="overflow-hidden rounded-lg border border-stone-200 shadow-sm">
            <CalendarA4Page templateId={frameStyle} year={previewYear} photos={[]} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl px-6"
      style={{ background: "linear-gradient(135deg,#eef2ff 0%,#e0e7ff 55%,#dbeafe 100%)" }}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{ backgroundImage: "radial-gradient(ellipse at 30% 20%,rgba(255,255,255,0.45) 0%,transparent 60%)" }}
      />
      <div className="relative z-10" style={{ width: "72%", maxWidth: 210 }}>
        <CalendarPage
          templateId={frameStyle}
          size={size}
          month={previewMonth}
          year={previewYear}
          formatId={formatId}
        >
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(135deg,#c7d2fe 0%,#a5b4fc 50%,#818cf8 100%)" }}
          />
        </CalendarPage>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="rotate-[-20deg] rounded border border-indigo-300/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-indigo-400/70"
            style={{ background: "rgba(255,255,255,0.4)", backdropFilter: "blur(2px)" }}
          >
            Sample
          </span>
        </div>
      </div>
      <div className="relative z-10 text-center">
        <p className="font-serif text-lg text-stone-800">{templateName}</p>
        <p className="mt-0.5 text-xs text-stone-500">Add your photos in the next step</p>
      </div>
    </div>
  );
}

/* ── step 3+: A4 full-page live preview ─────────────────────────── */

function A4LivePreview({
  calPreview,
  frameStyle,
}: {
  calPreview: CalPreviewState;
  frameStyle: string;
}) {
  const a4Photos = calPreview.photos.map((p) =>
    p ? { file: p.file, crop: p.crop } : null
  );
  const areaCount = frameStyle.startsWith("a4-collage")
    ? 7
    : frameStyle.startsWith("a4-polaroid-grid")
    ? 12
    : 1;
  const photoCount = a4Photos.filter(Boolean).length;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-stone-50 to-slate-100 p-3 sm:p-4">
      <div className="mb-2 flex flex-shrink-0 items-center justify-between gap-2 sm:mb-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-stone-400">
            Live preview
          </p>
          <h3 className="mt-0.5 truncate font-serif text-sm text-stone-800 sm:text-lg">
            A4 Calendar {calPreview.startYear}
          </h3>
        </div>
        <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium sm:px-3 sm:py-1 ${
          photoCount >= areaCount ? "bg-emerald-100 text-emerald-700" : "bg-stone-100 text-stone-500"
        }`}>
          {photoCount}/{areaCount} photo{areaCount !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <div className="overflow-hidden rounded-lg border border-stone-200 shadow-md">
          <CalendarA4Page
            templateId={frameStyle}
            year={calPreview.startYear}
            startMonth={calPreview.startMonth}
            weekStart={calPreview.weekStart}
            calendarTitle={calPreview.calendarTitle}
            accentColor={calPreview.accentColor}
            photos={a4Photos}
            specialDates={calPreview.specialDates}
          />
        </div>
      </div>
    </div>
  );
}

/* ── step 3+: calendar live preview ─────────────────────────────── */

function CalendarLivePreview({
  calPreview,
  frameStyle,
  size,
  formatId,
}: {
  calPreview: CalPreviewState;
  frameStyle: string;
  size: Size;
  formatId: string;
}) {
  const isA4 = frameStyle.startsWith("a4-");
  const [localSlot, setLocalSlot] = useState(calPreview.activeSlot);

  useEffect(() => {
    setLocalSlot(calPreview.activeSlot);
  }, [calPreview.activeSlot]);

  if (isA4) {
    return <A4LivePreview calPreview={calPreview} frameStyle={frameStyle} />;
  }

  const { month, year } = slotToDate(localSlot, calPreview.startMonth, calPreview.startYear);
  const slotPhoto = calPreview.photos[localSlot] ?? null;
  const readyCount = calPreview.photos.filter(Boolean).length;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 p-3 sm:p-4">
      {/* Header */}
      <div className="mb-2 flex flex-shrink-0 items-center justify-between gap-2 sm:mb-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Live preview
          </p>
          <h3 className="mt-0.5 truncate font-serif text-sm text-stone-800 sm:text-lg">
            {months[month]} {year}
          </h3>
        </div>
        <span
          className={`flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium sm:px-3 sm:py-1 ${
            readyCount === 12
              ? "bg-emerald-100 text-emerald-700"
              : "bg-indigo-100 text-indigo-600"
          }`}
        >
          {readyCount}/12 months
        </span>
      </div>

      {/* CalendarPage preview */}
      <div className="flex min-h-0 flex-1 items-start justify-center overflow-y-auto py-1">
        <div className="w-[95%] max-w-[260px] sm:max-w-[320px]">
          <CalendarPage
            templateId={frameStyle}
            size={size}
            month={month}
            year={year}
            formatId={formatId}
            weekStart={calPreview.weekStart}
            calendarTitle={calPreview.calendarTitle}
            accentColor={calPreview.accentColor}
            photoBg={calPreview.photoBg}
            specialDates={calPreview.specialDates?.[localSlot] ?? []}
          >
            {slotPhoto ? (
              <CalSlotImg file={slotPhoto.file} crop={slotPhoto.crop} />
            ) : calPreview.photoBg ? (
              <div className="absolute inset-0" style={{ backgroundColor: calPreview.photoBg }} />
            ) : (
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(135deg,#c7d2fe 0%,#a5b4fc 50%,#818cf8 100%)" }}
              />
            )}
          </CalendarPage>
        </div>
      </div>

      {/* 12-month navigator */}
      <div className="mt-2 flex-shrink-0 sm:mt-3">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-stone-400">
          All months
        </p>
        <div className="grid grid-cols-6 gap-1">
          {calPreview.photos.map((p, i) => {
            const d = slotToDate(i, calPreview.startMonth, calPreview.startYear);
            const isActive = i === localSlot;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setLocalSlot(i)}
                title={`${months[d.month]} ${d.year}`}
                className={`rounded py-1 text-[9px] font-medium transition-all ${
                  isActive
                    ? "bg-indigo-500 text-white shadow-sm"
                    : p
                    ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    : "bg-stone-100 text-stone-400 hover:bg-stone-200"
                }`}
              >
                {months[d.month].slice(0, 3)}
              </button>
            );
          })}
        </div>
        {readyCount < 12 && (
          <p className="mt-1.5 text-center text-[10px] text-stone-400">
            {12 - readyCount} month{12 - readyCount !== 1 ? "s" : ""} still need a photo
          </p>
        )}
      </div>
    </div>
  );
}

/* ── main export ─────────────────────────────────────────────────── */

export default function OutcomePreview({
  productSlug,
}: {
  productSlug: string;
}) {
  const preview = usePreview();

  const step = preview?.step ?? 0;
  const {
    photos = [],
    frameStyle = "",
    formatId = "",
    size = null,
    calPreview = null,
    activePhotoIdx = 0,
  } = preview ?? {};

  const isCalendar = productSlug !== "polaroid-cuts";
  const safeIdx = photos.length > 0 ? Math.min(activePhotoIdx, photos.length - 1) : 0;
  const selectedPhoto = photos[safeIdx] ?? null;
  const firstPhoto = photos[0] ?? null;

  const setSelectedIdx = useCallback(
    (i: number) => { preview?.update({ activePhotoIdx: i }); },
    [preview]
  );

  /* Step 0 — product showcase */
  if (step === 0) {
    return <ProductShowcase productSlug={productSlug} />;
  }

  /* Step 1 — format / size */
  if (step === 1) {
    return <FormatShowcase formatId={formatId} />;
  }

  /* Step 2 — design selection */
  if (step === 2) {
    if (!size) return <FormatShowcase formatId={formatId} />;
    if (!frameStyle) return <DesignPlaceholder productSlug={productSlug} />;
    if (isCalendar) {
      return <CalendarDesignShowcase frameStyle={frameStyle} size={size} formatId={formatId} />;
    }
    return (
      <PolaroidDesignShowcase
        frameStyle={frameStyle}
        size={size}
        formatId={formatId}
        firstPhoto={firstPhoto}
      />
    );
  }

  /* Step 3+ — missing state edge case */
  if (!size || !frameStyle) {
    return <ProductShowcase productSlug={productSlug} />;
  }

  /* Step 3+ — calendar live preview */
  if (isCalendar) {
    if (!calPreview) {
      return <CalendarDesignShowcase frameStyle={frameStyle} size={size} formatId={formatId} />;
    }
    return (
      <CalendarLivePreview
        calPreview={calPreview}
        frameStyle={frameStyle}
        size={size}
        formatId={formatId}
      />
    );
  }

  /* Step 3+ — Polaroid live preview */
  const isRingBound = formatId === "ring-bound";

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-stone-50 to-rose-50 p-3 sm:p-5">
      {/* Header */}
      <div className="mb-2 flex flex-shrink-0 items-center justify-between gap-2 sm:mb-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
            Live preview
          </p>
          <h3 className="mt-0.5 truncate font-serif text-base text-stone-800 sm:text-xl">
            {isRingBound ? "Ring-bound collection" : "Your prints"}
          </h3>
        </div>
        {photos.length > 0 && (
          <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-600 sm:px-3 sm:py-1">
              {photos.length} photo{photos.length !== 1 ? "s" : ""}
            </span>
            {photos.length > 1 && (
              <span className="hidden text-xs text-stone-400 sm:inline">
                {safeIdx + 1} / {photos.length}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Filmstrip + main canvas */}
      <div className="flex min-h-0 flex-1 gap-3">
        {photos.length > 0 && (
          <div className="flex w-14 flex-shrink-0 flex-col gap-2 overflow-y-auto pr-0.5">
            {photos.slice(0, 20).map((photo, i) => (
              <FilmThumb
                key={photo.id}
                photo={photo}
                index={i + 1}
                active={safeIdx === i}
                onSelect={setSelectedIdx}
              />
            ))}
          </div>
        )}

        <PolaroidCanvas
          photo={selectedPhoto}
          frameStyle={frameStyle}
          size={size}
          formatId={formatId}
        />
      </div>

      {/* Prev / next dots */}
      {photos.length > 1 && (
        <div className="mt-2 flex flex-shrink-0 items-center justify-center gap-3 sm:mt-4">
          <button
            type="button"
            onClick={() => setSelectedIdx(Math.max(0, safeIdx - 1))}
            disabled={safeIdx === 0}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-500 transition-colors hover:border-rose-300 hover:text-rose-500 disabled:opacity-30"
          >
            ‹
          </button>
          <div className="flex items-center gap-1.5">
            {photos.slice(0, 10).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedIdx(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === safeIdx ? "w-5 bg-rose-400" : "w-1.5 bg-stone-300 hover:bg-stone-400"
                }`}
              />
            ))}
            {photos.length > 10 && (
              <span className="ml-1 text-xs text-stone-400">+{photos.length - 10}</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSelectedIdx(Math.min(photos.length - 1, safeIdx + 1))}
            disabled={safeIdx === photos.length - 1}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-500 transition-colors hover:border-rose-300 hover:text-rose-500 disabled:opacity-30"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
