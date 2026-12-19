"use client";

import { useCallback, useState, useRef, type DragEvent, type ChangeEvent } from "react";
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

/* ── tiny circular thumbnail ─────────────────────────────────────── */

function TinyThumb({
  photo,
  index,
  active,
  quality,
  onSelect,
  onMoveLeft,
  onMoveRight,
  canMoveLeft,
  canMoveRight,
}: {
  photo: Photo;
  index: number;
  active: boolean;
  quality: PhotoQuality | null;
  onSelect: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  canMoveLeft: boolean;
  canMoveRight: boolean;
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

  const blocking = quality ? isBlocking(quality.status) : false;

  return (
    <div className="group relative">
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        title={`Photo ${index}${photo.design.caption ? ` — ${photo.design.caption}` : ""}`}
        className={`relative h-11 w-11 overflow-hidden rounded-full border-2 transition-all duration-200 ${
          active
            ? "scale-110 border-rose-400 ring-2 ring-rose-200 ring-offset-1 shadow-md"
            : blocking
            ? "border-rose-300 opacity-80 hover:opacity-100"
            : "border-stone-200 opacity-60 hover:opacity-90 hover:border-stone-300"
        }`}
      >
        <img ref={attach} alt={`Photo ${index}`} className="h-full w-full object-cover" />
        <span className="absolute bottom-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-stone-800/65 text-[8px] font-bold text-white">
          {index}
        </span>
        {blocking && (
          <span className="absolute left-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[7px] font-bold text-white" title="Resolution too low for printing">
            !
          </span>
        )}
        {quality && quality.status === "acceptable" && (
          <span className="absolute left-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[7px] font-bold text-white" title="Acceptable quality">
            ~
          </span>
        )}
      </button>
      {/* Reorder arrows */}
      <div className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          disabled={!canMoveLeft}
          onClick={onMoveLeft}
          title="Move left"
          className="flex h-4 w-4 items-center justify-center rounded bg-stone-200 text-[9px] text-stone-600 transition-colors hover:bg-rose-200 disabled:opacity-30"
        >
          ◀
        </button>
        <button
          type="button"
          disabled={!canMoveRight}
          onClick={onMoveRight}
          title="Move right"
          className="flex h-4 w-4 items-center justify-center rounded bg-stone-200 text-[9px] text-stone-600 transition-colors hover:bg-rose-200 disabled:opacity-30"
        >
          ▶
        </button>
      </div>
    </div>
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
  const [photos, setPhotos]       = useState<Photo[]>([]);
  const [activeId, setActiveId]   = useState("");
  const [message, setMessage]     = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [qualities, setQualities] = useState<Record<string, PhotoQuality>>({});
  const [creating, setCreating]   = useState(false);
  const [pdfError, setPdfError]   = useState("");
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const preview = usePreview();
  const active  = photos.find((p) => p.id === activeId);

  function syncPreview(next: Photo[]) {
    preview?.update({ photos: next });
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

    // Load natural dimensions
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
    setPhotos(next);
    syncPreview(next);
    if (added.length > 0) setActiveId(added[added.length - 1].id);

    // Compute PPI for each new photo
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
    const next = photos.map((p) => (p.id === activeId ? { ...p, ...changes } : p));
    setPhotos(next);
    syncPreview(next);

    // Re-compute PPI when crop changes
    if (changes.crop) {
      const updated = next.find((p) => p.id === activeId);
      if (updated) {
        computeQuality(updated, changes.crop).then((q) =>
          setQualities((prev) => ({ ...prev, [activeId]: q }))
        );
      }
    }
  }

  function removeActive() {
    const next = photos.filter((p) => p.id !== activeId);
    setPhotos(next);
    syncPreview(next);
    setQualities((q) => { const n = { ...q }; delete n[activeId]; return n; });
    setActiveId(next[0]?.id ?? "");
  }

  function movePhoto(id: string, dir: -1 | 1) {
    const idx = photos.findIndex((p) => p.id === id);
    const target = idx + dir;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    [next[idx], next[target]] = [next[target], next[idx]];
    setPhotos(next);
    syncPreview(next);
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

  const activeIndex   = photos.findIndex((p) => p.id === activeId);
  const hasBlocking   = photos.some((p) => isBlocking(qualities[p.id]?.status ?? "excellent"));
  const qualityReady  = Object.keys(qualities).length > 0;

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
        <h2 className="font-serif text-xl text-stone-800">Add your photos</h2>
        <span className={`text-xs ${photos.length >= max ? "font-semibold text-rose-500" : "text-stone-400"}`}>
          {photos.length} / {max}
        </span>
      </div>

      {/* Upload zone */}
      <div className="mt-3">
        {photos.length === 0 ? (
          <UploadZone compact={false} isDragOver={isDragOver} onFiles={processFiles} />
        ) : (
          <div className={`rounded-xl p-2 transition-colors ${isDragOver ? "bg-rose-50 ring-2 ring-rose-300" : ""}`}>
            <div className="flex flex-wrap items-start gap-3 pb-6">
              {photos.map((photo, i) => (
                <TinyThumb
                  key={photo.id}
                  photo={photo}
                  index={i + 1}
                  active={photo.id === activeId}
                  quality={qualities[photo.id] ?? null}
                  onSelect={() => setActiveId(photo.id)}
                  onMoveLeft={() => movePhoto(photo.id, -1)}
                  onMoveRight={() => movePhoto(photo.id, 1)}
                  canMoveLeft={i > 0}
                  canMoveRight={i < photos.length - 1}
                />
              ))}
              {photos.length < max && (
                <div className="pt-0.5">
                  <UploadZone compact isDragOver={false} onFiles={processFiles} />
                </div>
              )}
            </div>
            {isDragOver && (
              <p className="mt-1 text-center text-xs text-rose-500">Drop photos to add them</p>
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

      {/* Per-photo quality panel */}
      {qualityReady && photos.length > 0 && (
        <div className="mt-4 space-y-2">
          {photos.map((photo, i) => (
            <QualityRow
              key={photo.id}
              photo={photo}
              index={i + 1}
              quality={qualities[photo.id] ?? null}
              size={size}
            />
          ))}
        </div>
      )}

      {/* Photo editor — opens on select */}
      {active && (
        <div className="mt-5 border-t border-stone-100 pt-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-serif text-lg text-stone-800">
              Adjust photo {activeIndex + 1}
            </h3>
            <button
              type="button"
              onClick={removeActive}
              className="text-xs text-stone-400 transition-colors hover:text-rose-500"
            >
              Remove
            </button>
          </div>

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
