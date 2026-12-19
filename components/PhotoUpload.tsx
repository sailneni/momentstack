"use client";

import { useState, useRef, type DragEvent, type ChangeEvent } from "react";
import DesignControls, { defaultDesign, type Design, type FrameVariant } from "@/components/DesignControls";
import PhotoEditor, { defaultCrop, type Crop } from "@/components/PhotoEditor";
import { usePreview } from "@/components/PreviewContext";
import { calcPpi, getNaturalDimensions } from "@/lib/ppiCalc";
import { getQualityStatus, isBlocking, type QualityStatus } from "@/lib/printConfig";
import type { Size } from "@/data/sizes";

type Photo = {
  id: string;
  file: File;
  crop: Crop;
  design: Design;
  naturalW: number;
  naturalH: number;
};

type PhotoQuality = {
  status: QualityStatus;
  ppi: number;
};

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

/* ── quality badge ───────────────────────────────────────────────── */

const qualityMeta: Record<QualityStatus, { label: string; bg: string; text: string; dot: string }> = {
  excellent:    { label: "Excellent",    bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400" },
  acceptable:   { label: "Good",         bg: "bg-sky-50",     text: "text-sky-700",     dot: "bg-sky-400" },
  insufficient: { label: "Low quality",  bg: "bg-amber-50",   text: "text-amber-700",   dot: "bg-amber-400" },
  rejected:     { label: "Too low",      bg: "bg-rose-50",    text: "text-rose-700",    dot: "bg-rose-400" },
};

function QualityBadge({ status, ppi }: { status: QualityStatus; ppi: number }) {
  const m = qualityMeta[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${m.bg} ${m.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label} · {ppi} PPI
    </span>
  );
}

/* ── quality detail row ──────────────────────────────────────────── */

function QualityRow({ photo, index, quality }: {
  photo: Photo;
  index: number;
  quality: PhotoQuality | null;
  size: Size;
}) {
  if (!quality) return null;
  const { status, ppi } = quality;
  const blocking = isBlocking(status);

  const customerMessage = (() => {
    if (status === "excellent")
      return `Your photo is ${photo.naturalW} × ${photo.naturalH} px — excellent quality for this print size.`;
    if (status === "acceptable")
      return `Your photo is ${photo.naturalW} × ${photo.naturalH} px — good quality. It will print well.`;
    if (status === "insufficient")
      return `This photo (${photo.naturalW} × ${photo.naturalH} px) may appear slightly soft when printed at this size. For best results, use a higher-resolution image.`;
    return `This photo (${photo.naturalW} × ${photo.naturalH} px) is too low-resolution for this print size and cannot be used. Please replace it or choose a smaller print size.`;
  })();

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-3 text-xs ${
      blocking ? "border-rose-200 bg-rose-50" : "border-stone-100 bg-stone-50"
    }`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-stone-700">Photo {index}</span>
          <QualityBadge status={status} ppi={ppi} />
        </div>
        <p className={`mt-1 leading-relaxed ${blocking ? "text-rose-600" : "text-stone-500"}`}>
          {customerMessage}
        </p>
      </div>
    </div>
  );
}

/* ── upload zone — full or compact ──────────────────────────────── */

function UploadZone({
  compact,
  isDragOver,
  onFiles,
}: {
  compact: boolean;
  isDragOver: boolean;
  onFiles: (files: File[]) => void;
}) {
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files) onFiles(Array.from(e.target.files));
    e.target.value = "";
  }

  if (compact) {
    return (
      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-600 transition-colors hover:border-rose-300 hover:text-rose-500">
        + Add more
        <input type="file" accept={allowedTypes.join(",")} multiple onChange={handleChange} className="sr-only" />
      </label>
    );
  }

  return (
    <label
      className={`mt-3 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
        isDragOver
          ? "border-rose-400 bg-rose-50"
          : "border-stone-300 bg-white hover:border-rose-400 hover:bg-rose-50/40"
      }`}
    >
      <span className="text-3xl opacity-40">{isDragOver ? "📂" : "📷"}</span>
      <span className="font-medium text-stone-700">
        {isDragOver ? "Drop photos here" : "Drag & drop photos here"}
      </span>
      <span className="text-sm text-stone-400">or click to browse  •  JPG, PNG, WebP</span>
      <input type="file" accept={allowedTypes.join(",")} multiple onChange={handleChange} className="sr-only" />
    </label>
  );
}

/* ── main component ──────────────────────────────────────────────── */

export default function PhotoUpload({
  max,
  size,
  templateId,
  formatId = "individual",
  frameVariants,
  activeFrameVariant,
  onFrameVariantChange,
}: {
  max: number;
  size: Size;
  templateId: string;
  formatId?: string;
  frameVariants?: FrameVariant[];
  activeFrameVariant?: string;
  onFrameVariantChange?: (frameStyle: string) => void;
}) {
  const [photos, setPhotos]         = useState<Photo[]>([]);
  const [message, setMessage]       = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [qualities, setQualities]   = useState<Record<string, PhotoQuality>>({});
  const [creating, setCreating]     = useState(false);
  const [pdfError, setPdfError]     = useState("");
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const preview = usePreview();

  // Active photo driven by the shared context index (synced with the left preview)
  const contextIdx = preview?.activePhotoIdx ?? 0;
  const activeIdx  = photos.length > 0 ? Math.min(contextIdx, photos.length - 1) : 0;
  const active     = photos[activeIdx] ?? null;

  function syncPreview(next: Photo[], newActiveIdx?: number) {
    preview?.update({
      photos: next,
      ...(newActiveIdx !== undefined ? { activePhotoIdx: newActiveIdx } : {}),
    });
  }

  async function computeQuality(photo: Photo, thisCrop: Crop): Promise<PhotoQuality> {
    const ppiResult = calcPpi(photo.naturalW, photo.naturalH, thisCrop, size, templateId);
    return { ppi: ppiResult.ppi, status: getQualityStatus(ppiResult.ppi) };
  }

  async function processFiles(files: File[]) {
    const valid = files.filter((f) => allowedTypes.includes(f.type));
    const dups  = valid.filter((f) =>
      photos.some((p) => p.file.name === f.name && p.file.size === f.size)
    );
    const fresh = valid.filter(
      (f) => !photos.some((p) => p.file.name === f.name && p.file.size === f.size)
    );
    const space = Math.max(max - photos.length, 0);
    const toAdd = fresh.slice(0, space);

    const dims = await Promise.all(toAdd.map((f) => getNaturalDimensions(f)));

    const added: Photo[] = toAdd.map((file, i) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      crop: defaultCrop,
      design: defaultDesign,
      naturalW: dims[i].w,
      naturalH: dims[i].h,
    }));

    const next = [...photos, ...added];
    const newActiveIdx = added.length > 0 ? next.length - 1 : activeIdx;
    setPhotos(next);
    syncPreview(next, newActiveIdx);

    const newQualities: Record<string, PhotoQuality> = {};
    await Promise.all(
      added.map(async (p) => {
        newQualities[p.id] = await computeQuality(p, p.crop);
      })
    );
    setQualities((q) => ({ ...q, ...newQualities }));

    const msgs: string[] = [];
    if (dups.length > 0) msgs.push(`${dups.length} duplicate${dups.length > 1 ? "s" : ""} skipped.`);
    if (files.length > valid.length) msgs.push("Some files skipped — use JPG, PNG or WebP.");
    if (fresh.length > space && space < fresh.length)
      msgs.push(`Only ${space} more photo${space !== 1 ? "s" : ""} fit in this pack.`);
    setMessage(msgs.join(" "));
  }

  function updateActive(changes: Partial<Pick<Photo, "crop" | "design">>) {
    const next = photos.map((p, i) => (i === activeIdx ? { ...p, ...changes } : p));
    setPhotos(next);
    syncPreview(next);

    if (changes.crop && active) {
      const updated = { ...active, ...changes };
      computeQuality(updated, changes.crop).then((q) =>
        setQualities((prev) => ({ ...prev, [updated.id]: q }))
      );
    }
  }

  function removeActive() {
    const next = photos.filter((_, i) => i !== activeIdx);
    setPhotos(next);
    const newActiveIdx = Math.min(activeIdx, Math.max(0, next.length - 1));
    syncPreview(next, newActiveIdx);
    if (active) setQualities((q) => { const n = { ...q }; delete n[active.id]; return n; });
  }

  function navigate(dir: -1 | 1) {
    const next = Math.max(0, Math.min(photos.length - 1, activeIdx + dir));
    preview?.update({ activePhotoIdx: next });
  }

  /* ── drag-and-drop handlers ────────────────────────────────────── */

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(true);
  }
  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    if (!dropZoneRef.current?.contains(e.relatedTarget as Node)) setIsDragOver(false);
  }
  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
    processFiles(Array.from(e.dataTransfer.files));
  }

  async function downloadPdf() {
    setCreating(true);
    setPdfError("");
    try {
      const { exportRetroPdf } = await import("@/lib/printPdf");
      await exportRetroPdf(photos, templateId, size);
    } catch (err) {
      console.error(err);
      setPdfError("Could not create the PDF. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  const hasBlocking  = photos.some((p) => isBlocking(qualities[p.id]?.status ?? "excellent"));
  const qualityReady = Object.keys(qualities).length > 0;
  const activeQuality = active ? (qualities[active.id] ?? null) : null;

  return (
    <div
      ref={dropZoneRef}
      onDragOver={handleDragOver}
      onDragEnter={() => setIsDragOver(true)}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="mt-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl text-stone-800">Your prints</h2>
        <span className={`text-xs ${photos.length >= max ? "font-semibold text-rose-500" : "text-stone-400"}`}>
          {photos.length} / {max}
        </span>
      </div>

      {/* Upload zone — full when empty, compact bar when photos added */}
      <div className={`mt-3 transition-colors ${isDragOver && photos.length > 0 ? "rounded-xl bg-rose-50 ring-2 ring-rose-300 p-2" : ""}`}>
        {photos.length === 0 ? (
          <UploadZone compact={false} isDragOver={isDragOver} onFiles={processFiles} />
        ) : (
          <div className="flex items-center gap-3">
            {photos.length < max && (
              <UploadZone compact isDragOver={false} onFiles={processFiles} />
            )}
            {isDragOver && (
              <p className="text-xs text-rose-500">Drop to add more photos</p>
            )}
          </div>
        )}
      </div>

      {/* Validation messages */}
      {message && (
        <p role="alert" className="mt-2 text-xs text-amber-600">{message}</p>
      )}
      {photos.length > max && (
        <p role="alert" className="mt-2 text-xs text-rose-600">
          Please remove {photos.length - max} photo(s) to fit your pack.
        </p>
      )}

      {/* Photo editor — always open when photos present */}
      {active && (
        <div className="mt-5 border-t border-stone-100 pt-5">
          {/* Editor header with navigation */}
          <div className="mb-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={activeIdx === 0}
              title="Previous photo"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-500 transition-colors hover:border-rose-300 hover:text-rose-500 disabled:opacity-30"
            >
              ‹
            </button>
            <h3 className="flex-1 font-serif text-lg text-stone-800">
              Adjust photo {activeIdx + 1}
              {photos.length > 1 && (
                <span className="ml-1 font-sans text-sm font-normal text-stone-400">
                  of {photos.length}
                </span>
              )}
            </h3>
            <button
              type="button"
              onClick={() => navigate(1)}
              disabled={activeIdx === photos.length - 1}
              title="Next photo"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-500 transition-colors hover:border-rose-300 hover:text-rose-500 disabled:opacity-30"
            >
              ›
            </button>
            <button
              type="button"
              onClick={removeActive}
              className="ml-2 text-xs text-stone-400 transition-colors hover:text-rose-500"
            >
              Remove
            </button>
          </div>

          {/* Quality badge for active photo */}
          {activeQuality && (
            <div className="mb-3">
              <QualityRow
                photo={active}
                index={activeIdx + 1}
                quality={activeQuality}
                size={size}
              />
            </div>
          )}

          <PhotoEditor
            key={active.id}
            file={active.file}
            size={size}
            templateId={templateId}
            formatId={formatId}
            crop={active.crop}
            design={active.design}
            onChange={(crop) => updateActive({ crop })}
          />

          <DesignControls
            design={active.design}
            onChange={(design) => updateActive({ design })}
            frameVariants={frameVariants}
            activeFrameVariant={activeFrameVariant}
            onFrameVariantChange={onFrameVariantChange}
          />
        </div>
      )}

      {/* Blocking quality summary */}
      {qualityReady && hasBlocking && photos.length > 1 && (
        <div className="mt-4 space-y-2">
          {photos.map((photo, i) => {
            const q = qualities[photo.id] ?? null;
            if (!q || !isBlocking(q.status)) return null;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => preview?.update({ activePhotoIdx: i })}
                className="w-full text-left"
              >
                <QualityRow photo={photo} index={i + 1} quality={q} size={size} />
              </button>
            );
          })}
        </div>
      )}

      {/* Download */}
      {photos.length > 0 && (
        <div className="mt-6 rounded-2xl bg-stone-50 p-5">
          <h3 className="font-serif text-base text-stone-800">Ready to print?</h3>
          <p className="mt-1 text-xs text-stone-500">
            {photos.length} photo{photos.length !== 1 ? "s" : ""} · {size.label} format
            {hasBlocking ? " · ⛔ Resolve photo quality issues first" : " · 300 DPI print-ready"}
          </p>

          {hasBlocking && (
            <p role="alert" className="mt-2 rounded-lg bg-rose-100 px-3 py-2 text-xs text-rose-700">
              One or more photos are too low-resolution for this print size. Please replace them or adjust the zoom before downloading.
            </p>
          )}

          <button
            type="button"
            onClick={downloadPdf}
            disabled={creating || photos.length > max || hasBlocking}
            className="mt-3 w-full rounded-full bg-stone-800 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {creating ? "Creating PDF…" : "Download print-ready PDF"}
          </button>
          {pdfError && (
            <p role="alert" className="mt-2 text-sm text-rose-600">{pdfError}</p>
          )}
        </div>
      )}
    </div>
  );
}
