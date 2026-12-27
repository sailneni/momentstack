"use client";

import { useState, useEffect, type ReactNode } from "react";
import { usePreview } from "@/components/PreviewContext";
import { formats, type Format } from "@/data/formats";
import { sizes, type Size } from "@/data/sizes";
import { templates } from "@/data/templates";
import PhotoUpload from "@/components/PhotoUpload";
import CalendarEditor from "@/components/CalendarEditor";
import OrderSummary from "@/components/OrderSummary";
import PrintFrame from "@/components/PrintFrame";
import CalendarPage from "@/components/CalendarPage";
import CalendarA4Page from "@/components/CalendarA4Page";
import { defaultDesign } from "@/components/DesignControls";

/* ── wizard step card ────────────────────────────────────────────── */

function WizardStep({
  number,
  title,
  summary,
  isOpen,
  isCompleted,
  isLocked,
  onOpen,
  children,
}: {
  number: number;
  title: string;
  summary?: string;
  isOpen: boolean;
  isCompleted: boolean;
  isLocked: boolean;
  onOpen: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
        isOpen
          ? "border-rose-200 bg-white shadow-sm"
          : isCompleted
          ? "border-stone-200 bg-white"
          : "border-stone-100 bg-stone-50/60"
      }`}
    >
      {/* Step header */}
      <button
        type="button"
        disabled={isLocked}
        onClick={onOpen}
        className="flex w-full items-center gap-3 px-5 py-4 text-left disabled:cursor-default"
      >
        {/* Number / check bubble */}
        <span
          className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
            isCompleted
              ? "bg-rose-500 text-white"
              : isOpen
              ? "bg-rose-400 text-white"
              : "bg-stone-200 text-stone-400"
          }`}
        >
          {isCompleted ? "✓" : number}
        </span>

        <div className="min-w-0 flex-1">
          <span
            className={`block font-medium ${
              isLocked ? "text-stone-400" : "text-stone-800"
            }`}
          >
            {title}
          </span>
          {isCompleted && !isOpen && summary && (
            <span className="block truncate text-sm text-stone-500">
              {summary}
            </span>
          )}
        </div>

        {isCompleted && !isOpen && (
          <span className="text-xs text-stone-400">Edit</span>
        )}
      </button>

      {/* Step content */}
      {isOpen && (
        <div className="border-t border-stone-100 px-5 pb-5 pt-4">
          {children}
        </div>
      )}
    </div>
  );
}

/* ── step content components ─────────────────────────────────────── */

function EaselIllustration() {
  return (
    <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
      <div className="flex items-end gap-6 justify-center">
        {/* Stack of 12 loose prints */}
        <div className="relative flex-shrink-0" style={{ width: 54, height: 76 }}>
          {[4, 2, 0].map((offset) => (
            <div
              key={offset}
              className="absolute rounded border border-stone-200 bg-white shadow-sm"
              style={{ left: offset, top: offset, width: 50, height: 68 }}
            >
              <div className="mx-1.5 mt-1.5 rounded-sm bg-stone-100" style={{ height: 36 }} />
              <div className="mx-1.5 mt-1 space-y-0.5">
                {[0,1,2].map(r => <div key={r} className="h-1 rounded-full bg-stone-100" />)}
              </div>
            </div>
          ))}
        </div>
        {/* Arrow */}
        <div className="flex-shrink-0 text-stone-300 text-lg pb-4">→</div>
        {/* Single card on easel */}
        <div className="relative flex-shrink-0 flex flex-col items-center">
          <div className="rounded border-2 border-stone-300 bg-white shadow-md" style={{ width: 60, height: 80 }}>
            <div className="mx-2 mt-2 rounded-sm bg-rose-100" style={{ height: 42 }} />
            <div className="mx-2 mt-1 space-y-0.5">
              {[0,1,2].map(r => <div key={r} className="h-1 rounded-full bg-stone-100" />)}
            </div>
          </div>
          {/* Easel legs */}
          <svg width="80" height="30" viewBox="0 0 80 30" className="mt-0">
            <line x1="20" y1="0" x2="10" y2="28" stroke="#a8a29e" strokeWidth="2" strokeLinecap="round"/>
            <line x1="60" y1="0" x2="70" y2="28" stroke="#a8a29e" strokeWidth="2" strokeLinecap="round"/>
            <line x1="40" y1="0" x2="40" y2="22" stroke="#c8c5c1" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="3 2"/>
            <line x1="10" y1="28" x2="70" y2="28" stroke="#a8a29e" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-stone-500">
        12 individual prints · display one per month on your own desk easel
      </p>
    </div>
  );
}

function RingBoundIllustration() {
  return (
    <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
      <div className="flex justify-center">
        <div className="relative" style={{ width: 90 }}>
          {/* Page stack (behind) */}
          <div className="absolute rounded border border-stone-200 bg-stone-50 shadow-sm" style={{ top: 20, left: 4, right: -4, height: 100 }} />
          <div className="absolute rounded border border-stone-200 bg-stone-50 shadow-sm" style={{ top: 18, left: 2, right: -2, height: 100 }} />
          {/* Front page */}
          <div className="relative rounded border border-stone-300 bg-white shadow-md" style={{ top: 16, height: 100 }}>
            <div className="mx-2 mt-2 rounded-sm bg-sky-100" style={{ height: 52 }} />
            <div className="mx-2 mt-1 space-y-0.5">
              {[0,1,2].map(r => <div key={r} className="h-1 rounded-full bg-stone-100" />)}
            </div>
          </div>
          {/* Two rings at top */}
          <div className="absolute flex justify-around" style={{ top: 8, left: 8, right: 8 }}>
            {[0,1].map(i => (
              <div key={i} className="h-6 w-6 rounded-full border-4 border-stone-400 bg-white shadow-sm" />
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-stone-500">
        12 prints on two metal rings · flip each month like a notepad
      </p>
    </div>
  );
}

function FormatContent({
  options,
  value,
  onChange,
  slug,
}: {
  options: Format[];
  value: string;
  onChange: (id: string) => void;
  slug: string;
}) {
  const isCalendar = slug === "mini-calendar";
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((f) => {
          const sel = f.id === value;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={sel}
              onClick={() => onChange(f.id)}
              className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                sel
                  ? "border-rose-400 bg-rose-50 shadow-sm"
                  : "border-stone-200 bg-white hover:border-stone-300"
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-base ${
                  sel ? "bg-rose-400 text-white" : "bg-stone-100 text-stone-500"
                }`}
              >
                {f.icon}
              </span>
              <span>
                <span className="block font-medium text-stone-800">{f.label}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-stone-500">
                  {f.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {isCalendar && value === "easel" && <EaselIllustration />}
      {isCalendar && value === "ring-bound" && <RingBoundIllustration />}
    </div>
  );
}

function SizeContent({
  options,
  value,
  onChange,
}: {
  options: Size[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((s) => {
        const sel = s.id === value;
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={sel}
            onClick={() => onChange(s.id)}
            className={`rounded-xl border px-4 py-3 text-left text-sm transition-all ${
              sel
                ? "border-rose-400 bg-rose-50 shadow-sm"
                : "border-stone-200 bg-white hover:border-stone-300"
            }`}
          >
            <span className="block font-medium text-stone-800">{s.label}</span>
            <span className="text-xs text-stone-500">{s.note}</span>
          </button>
        );
      })}
    </div>
  );
}

function QuantityContent({
  pack,
  onChange,
  onContinue,
}: {
  pack: number;
  onChange: (n: number) => void;
  onContinue: () => void;
}) {
  const clamp = (n: number) => Math.max(5, Math.min(50, n));
  return (
    <div>
      <p className="mb-3 text-sm text-stone-500">Choose 5 – 50 prints.</p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(clamp(pack - 1))}
          disabled={pack <= 5}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-lg text-stone-600 transition-colors hover:border-rose-300 hover:text-rose-500 disabled:opacity-30"
        >
          −
        </button>
        <input
          type="number"
          min={5}
          max={50}
          value={pack}
          onChange={(e) => onChange(clamp(parseInt(e.target.value, 10) || 5))}
          className="w-16 rounded-xl border border-stone-200 bg-white py-2 text-center text-lg font-medium text-stone-800 focus:border-rose-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => onChange(clamp(pack + 1))}
          disabled={pack >= 50}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-lg text-stone-600 transition-colors hover:border-rose-300 hover:text-rose-500 disabled:opacity-30"
        >
          +
        </button>
        <span className="text-sm text-stone-500">
          print{pack !== 1 ? "s" : ""}
        </span>
      </div>
      <button
        type="button"
        onClick={onContinue}
        className="mt-5 w-full rounded-full bg-stone-800 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500"
      >
        Continue →
      </button>
    </div>
  );
}

function TemplateContent({
  slug,
  formatId,
  size,
  selected,
  onSelect,
}: {
  slug: string;
  formatId: string;
  size: Size;
  selected: string;
  onSelect: (templateId: string, frameStyle: string) => void;
}) {
  const preview = usePreview();
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  useEffect(() => {
    const file = preview?.photos[0]?.file;
    if (!file) { setPhotoUrl(null); return; }
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [preview?.photos[0]?.file]);

  const isA4Size = size.id === "a4";
  const effectiveFormatId = isA4Size ? "a4" : formatId;
  const options = templates.filter(
    (t) =>
      t.productSlug === slug &&
      t.formatIds.includes(effectiveFormatId) &&
      t.sizeIds.includes(size.id)
  );

  if (options.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50 px-5 py-8 text-center">
        <p className="text-sm font-medium text-stone-500">Designs coming soon</p>
        <p className="mt-1 text-xs text-stone-400">
          We&apos;re adding templates for this size. Check back soon or try a different size.
        </p>
      </div>
    );
  }

  const isCalendar = slug === "mini-calendar";

  function renderTemplateCard(t: (typeof options)[number]) {
    const sel = t.id === selected;
    return (
      <button
        key={t.id}
        type="button"
        aria-pressed={sel}
        onClick={() => onSelect(t.id, t.frameStyle)}
        className={`flex w-40 flex-shrink-0 flex-col overflow-hidden rounded-xl border text-left text-sm transition-all sm:w-auto ${
          sel
            ? "border-rose-400 shadow-md ring-1 ring-rose-200"
            : "border-stone-200 bg-white hover:border-stone-300 hover:shadow-sm"
        }`}
      >
        {/* Real template preview */}
        <div className="relative w-full">
          {isCalendar && isA4Size ? (
            <CalendarA4Page
              templateId={t.frameStyle}
              year={new Date().getFullYear() + 1}
              startMonth={0}
              weekStart={0}
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt=""
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                  draggable={false}
                />
              ) : (
                <div
                  style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#e8d5be 0%,#d4b896 50%,#b89060 100%)" }}
                />
              )}
            </CalendarA4Page>
          ) : isCalendar ? (
            <CalendarPage
              templateId={t.id}
              size={size}
              month={new Date().getMonth()}
              year={new Date().getFullYear() + 1}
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
                  style={{
                    background:
                      "linear-gradient(135deg,#e8d5be 0%,#d4b896 50%,#b89060 100%)",
                  }}
                />
              )}
            </CalendarPage>
          ) : (
            <PrintFrame
              templateId={t.frameStyle}
              size={size}
              design={{ ...defaultDesign, caption: t.name }}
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
                  style={{
                    background:
                      "linear-gradient(135deg,#e8d5be 0%,#d4b896 50%,#b89060 100%)",
                  }}
                />
              )}
            </PrintFrame>
          )}
          {sel && (
            <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow">
              ✓
            </div>
          )}
          {!photoUrl && (
            <div className="absolute inset-0 flex items-end justify-center pb-[18%]">
              <span className="rounded-full bg-black/30 px-2 py-0.5 text-[9px] text-white backdrop-blur-sm">
                Add photos to preview
              </span>
            </div>
          )}
        </div>
        {/* Label */}
        <div className="p-2.5">
          <span className="block font-medium text-stone-800">{t.name}</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-stone-500 line-clamp-2">
            {t.description}
          </span>
        </div>
      </button>
    );
  }

  if (isCalendar) {
    const portrait = options.filter((t) => t.orientation !== "landscape");
    const landscape = options.filter((t) => t.orientation === "landscape");
    return (
      <div className="space-y-5">
        {portrait.length > 0 && (
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-stone-400">Portrait</span>
              <div className="h-px flex-1 bg-stone-100" />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
              {portrait.map(renderTemplateCard)}
            </div>
          </div>
        )}
        {landscape.length > 0 && (
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-stone-400">Landscape</span>
              <div className="h-px flex-1 bg-stone-100" />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
              {landscape.map(renderTemplateCard)}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
      {options.map(renderTemplateCard)}
    </div>
  );
}

/* ── progress breadcrumb ─────────────────────────────────────────── */

function ProgressBar({
  currentStep,
  totalSteps,
  labels,
}: {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}) {
  return (
    <div className="mb-6 select-none">
      <div className="relative flex items-center justify-between">
        {/* connecting line */}
        <div className="absolute left-0 right-0 top-3.5 h-0.5 bg-stone-200" />
        <div
          className="absolute left-0 top-3.5 h-0.5 bg-rose-400 transition-all duration-500"
          style={{ width: `${Math.max(0, (currentStep / (totalSteps - 1)) * 100)}%` }}
        />
        {labels.map((label, i) => {
          const done = i < currentStep;
          const active = i === currentStep;
          return (
            <div key={label} className="relative flex flex-col items-center gap-1.5">
              <span
                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  done
                    ? "bg-rose-500 text-white"
                    : active
                    ? "bg-rose-400 text-white ring-4 ring-rose-100"
                    : "bg-stone-200 text-stone-400"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span
                className={`text-[10px] font-medium ${
                  active ? "text-rose-500" : done ? "text-stone-500" : "text-stone-300"
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── main wizard ─────────────────────────────────────────────────── */

export default function SizeSelector({ slug }: { slug: string }) {
  const [step, setStep] = useState(0);
  const [formatId, setFormatId] = useState("");
  const [sizeId, setSizeId] = useState("");
  const [pack, setPack] = useState(10);
  const [templateId, setTemplateId] = useState("");
  const [frameStyle, setFrameStyle] = useState("");
  const [pdfCreating, setPdfCreating] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const preview = usePreview();
  const isPolaroid = slug === "polaroid-cuts";

  const photosReady = isPolaroid
    ? (preview?.photos.length ?? 0)
    : (preview?.calPreview?.photos.filter(Boolean).length ?? 0);

  const formatOptions = formats[slug] ?? [];
  const sizeOptions = sizes[slug] ?? [];

  // If only one size exists (e.g. polaroid mini), auto-select it
  const autoSize = sizeOptions.length === 1 ? sizeOptions[0] : null;
  const effectiveSizeId = sizeId || (autoSize?.id ?? "");
  const effectiveSize = sizeOptions.find((s) => s.id === effectiveSizeId) ?? null;
  const isA4 = effectiveSizeId === "a4";

  // ── Step definitions ───────────────────────────────────────────────────────
  // Polaroid:          format → quantity → template → photos
  // Calendar non-A4:  size → format → template → calendar
  // Calendar A4:       size → template → calendar  (format skipped)
  const stepKeys: string[] = isPolaroid
    ? ["format", "quantity", "template", "photos"]
    : isA4
    ? ["size", "template", "calendar"]
    : ["size", "format", "template", "calendar"];

  const stepTitles: string[] = isPolaroid
    ? ["Format", "How many?", "Design", "Photos"]
    : isA4
    ? ["Size", "Design", "Calendar"]
    : ["Size", "Format", "Design", "Calendar"];

  const breadcrumbLabels: string[] = isPolaroid
    ? ["Format", "Quantity", "Design", "Photos"]
    : isA4
    ? ["Size", "Design", "Calendar"]
    : ["Size", "Format", "Design", "Calendar"];

  function summaryFor(key: string): string {
    if (key === "format")
      return formatOptions.find((f) => f.id === formatId)?.label ?? "";
    if (key === "size")
      return sizeOptions.find((s) => s.id === effectiveSizeId)?.label ?? "";
    if (key === "quantity" || key === "how many?")
      return pack > 0 ? `${pack} prints` : "";
    if (key === "template")
      return templates.find((t) => t.id === templateId)?.name ?? "";
    return "";
  }

  // Go back to a previous step, clearing state downstream
  function goTo(idx: number) {
    setStep(idx);
    if (isPolaroid) {
      if (idx <= 0) {
        setFormatId(""); setTemplateId(""); setFrameStyle("");
        preview?.update({ photos: [], size: null, step: idx });
      } else if (idx <= 1) {
        setTemplateId(""); setFrameStyle("");
        preview?.update({ photos: [], step: idx });
      } else if (idx <= 2) {
        setTemplateId(""); setFrameStyle("");
        preview?.update({ photos: [], frameStyle: "", step: idx });
      } else {
        preview?.update({ step: idx });
      }
    } else {
      // Calendar
      if (idx <= 0) {
        // Back to Size
        setSizeId(""); setFormatId(""); setTemplateId(""); setFrameStyle("");
        preview?.update({ photos: [], size: null, step: idx });
      } else if (!isA4 && idx <= 1) {
        // Back to Format (non-A4 only)
        setFormatId(""); setTemplateId(""); setFrameStyle("");
        preview?.update({ photos: [], step: idx });
      } else if (idx <= (isA4 ? 1 : 2)) {
        // Back to Template
        setTemplateId(""); setFrameStyle("");
        preview?.update({ photos: [], frameStyle: "", calPreview: null, step: idx });
      } else {
        preview?.update({ step: idx });
      }
    }
  }

  // ── Step transition functions ───────────────────────────────────────────────

  function selectFormat(id: string) {
    setFormatId(id);
    setTemplateId(""); setFrameStyle("");
    if (isPolaroid) {
      // Polaroid: format → quantity (step 1)
      if (autoSize) {
        setSizeId(autoSize.id);
        preview?.update({ formatId: id, size: autoSize, frameStyle: "", photos: [], step: 1 });
      } else {
        preview?.update({ formatId: id, frameStyle: "", photos: [], step: 1 });
      }
      setStep(1);
    } else {
      // Calendar non-A4: format → template (step 2)
      preview?.update({ formatId: id, frameStyle: "", photos: [], step: 2 });
      setStep(2);
    }
  }

  function selectSize(id: string) {
    setSizeId(id);
    setTemplateId(""); setFrameStyle("");
    const sz = sizeOptions.find((s) => s.id === id)!;
    if (id === "a4") {
      // A4: skip format, go straight to template (step 1 in A4's 3-step flow)
      setFormatId("a4");
      preview?.update({ formatId: "a4", size: sz, frameStyle: "", photos: [], step: 1 });
    } else {
      // Non-A4: go to format step (step 1)
      setFormatId("");
      preview?.update({ formatId: "", size: sz, frameStyle: "", photos: [], step: 1 });
    }
    setStep(1);
  }

  function selectTemplate(tid: string, fs: string) {
    setTemplateId(tid);
    setFrameStyle(fs);
    const nextStep = stepKeys.length - 1; // last step (photos/calendar)
    // OutcomePreview's live-preview branch requires step >= 3; A4 calendar
    // only has 3 wizard steps (nextStep = 2), so we bump the preview step to 3.
    preview?.update({ frameStyle: fs, photos: [], calPreview: null, step: Math.max(nextStep, 3) });
    setStep(nextStep);
  }

  const maxPhotos = isPolaroid ? pack : 12;

  return (
    <div className="mt-6">
      <ProgressBar
        currentStep={step}
        totalSteps={stepKeys.length}
        labels={breadcrumbLabels}
      />

      <div className="space-y-3">
      {stepKeys.map((key, i) => {
        const isOpen = step === i;
        const isCompleted = step > i;
        const isLocked = step < i;
        const summary = summaryFor(key);

        return (
          <WizardStep
            key={key}
            number={i + 1}
            title={stepTitles[i]}
            summary={summary}
            isOpen={isOpen}
            isCompleted={isCompleted}
            isLocked={isLocked}
            onOpen={() => isCompleted && goTo(i)}
          >
            {key === "format" && (
              <FormatContent
                options={formatOptions}
                value={formatId}
                onChange={selectFormat}
                slug={slug}
              />
            )}

            {key === "size" && (
              <SizeContent
                options={sizeOptions}
                value={effectiveSizeId}
                onChange={selectSize}
              />
            )}

            {key === "quantity" && (
              <QuantityContent
                pack={pack}
                onChange={setPack}
                onContinue={() => {
                  const nextIdx = stepKeys.indexOf("template");
                  setStep(nextIdx);
                  preview?.update({ step: nextIdx });
                }}
              />
            )}

            {key === "template" && effectiveSize && (
              <TemplateContent
                slug={slug}
                formatId={isA4 ? "a4" : formatId}
                size={effectiveSize}
                selected={templateId}
                onSelect={selectTemplate}
              />
            )}

            {key === "photos" && effectiveSize && frameStyle && (
              <PhotoUpload
                max={maxPhotos}
                size={effectiveSize}
                templateId={frameStyle}
                formatId={formatId}
                frameVariants={templates.find((t) => t.id === templateId)?.subStyles}
                activeFrameVariant={frameStyle}
                onFrameVariantChange={(fs) => {
                  setFrameStyle(fs);
                  preview?.update({ frameStyle: fs });
                }}
              />
            )}

            {key === "calendar" && effectiveSize && frameStyle && (
              <CalendarEditor
                size={effectiveSize}
                templateId={frameStyle}
                formatId={formatId}
                subStyles={templates.find((t) => t.id === templateId)?.subStyles}
                accentColors={templates.find((t) => t.id === templateId)?.accentColors}
                onSubStyleChange={(fs) => {
                  setFrameStyle(fs);
                  preview?.update({ frameStyle: fs });
                }}
              />
            )}
          </WizardStep>
        );
      })}
      </div>

      {/* Order summary — visible once design is chosen (last step) */}
      {step >= stepKeys.length - 1 && effectiveSize && frameStyle && (
        <OrderSummary
          productSlug={slug}
          formatId={formatId}
          sizeId={effectiveSizeId}
          size={effectiveSize}
          templateId={templateId}
          quantity={isPolaroid ? pack : 12}
          photosReady={photosReady}
          calendarYear={preview?.calPreview?.startYear}
          calendarStartMonth={preview?.calPreview?.startMonth}
          calendarTitle={preview?.calPreview?.calendarTitle}
          weekStart={preview?.calPreview?.weekStart}
          hasCoverPhoto={preview?.calPreview?.hasCoverPhoto}
          onDownload={async () => {
            if (!effectiveSize) return;
            setPdfCreating(true);
            setPdfError("");
            try {
              if (isPolaroid) {
                if (!preview?.photos.length) return;
                const { exportRetroPdf } = await import("@/lib/printPdf");
                await exportRetroPdf(preview.photos, frameStyle, effectiveSize);
              } else {
                const cal = preview?.calPreview;
                const hasPhotos = cal?.photos.some(Boolean) || !!cal?.coverPhotoData;
                if (!cal || !hasPhotos) return;
                const { exportCalendarPdf } = await import("@/lib/calendarPdf");
                const monthsMap = Array.from({ length: 12 }, (_, i) => {
                  const totalMonth = cal.startMonth + i;
                  return { month: totalMonth % 12, year: cal.startYear + Math.floor(totalMonth / 12) };
                });
                await exportCalendarPdf({
                  photos:        cal.photos,
                  templateId:    frameStyle,
                  size:          effectiveSize,
                  monthsMap,
                  formatId,
                  specialDates:  cal.specialDates,
                  weekStart:     cal.weekStart,
                  calendarTitle: cal.calendarTitle,
                  coverPhoto:    cal.coverPhotoData ?? undefined,
                  coverYear:     cal.startYear,
                  accentColor:   cal.accentColor,
                  photoBg:       cal.photoBg,
                });
              }
            } catch (e) {
              console.error(e);
              setPdfError("Could not create the PDF. Please try again.");
            } finally {
              setPdfCreating(false);
            }
          }}
          downloading={pdfCreating}
          downloadError={pdfError}
          onUpload={async (onProgress) => {
            const sessionId = crypto.randomUUID();

            // Two-step presigned upload: get a signed R2 URL from the server,
            // then PUT the PDF directly to R2 from the browser — Vercel never
            // sees the file bytes, so the 4.5 MB function payload limit is avoided.
            async function uploadBlob(blob: Blob, filename: string): Promise<string> {
              // Step 1: get presigned URL + key from our API
              const presignRes = await fetch("/api/upload", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId, filename, contentType: "application/pdf" }),
              });
              if (!presignRes.ok) {
                const text = await presignRes.text().catch(() => "");
                let msg = "Could not prepare upload";
                try { msg = (JSON.parse(text) as { error?: string }).error ?? msg; } catch { /* non-JSON */ }
                throw new Error(msg);
              }
              const { uploadUrl, key } = await presignRes.json() as { uploadUrl: string; key: string };

              // Step 2: PUT the PDF directly to R2 (bypasses Vercel size limit)
              const uploadRes = await fetch(uploadUrl, {
                method: "PUT",
                headers: { "Content-Type": "application/pdf" },
                body: blob,
              });
              if (!uploadRes.ok) {
                throw new Error(`Upload to storage failed (${uploadRes.status})`);
              }
              return key;
            }

            if (isPolaroid) {
              if (!effectiveSize || !preview?.photos.length) return [];
              const { exportRetroPdfBlob } = await import("@/lib/printPdf");
              const blob = await exportRetroPdfBlob(preview.photos, frameStyle, effectiveSize, onProgress);
              const key = await uploadBlob(blob, `polaroid-${Date.now()}.pdf`);
              return [key];
            } else {
              // Calendar — skip upload if no photos added yet
              const cal = preview?.calPreview;
              const hasPhotos = cal?.photos.some(Boolean) || !!cal?.coverPhotoData;
              if (!effectiveSize || !cal || !hasPhotos) return [];
              const { exportCalendarPdfBlob } = await import("@/lib/calendarPdf");
              const monthsMap = Array.from({ length: 12 }, (_, i) => {
                const totalMonth = cal.startMonth + i;
                return { month: totalMonth % 12, year: cal.startYear + Math.floor(totalMonth / 12) };
              });
              const blob = await exportCalendarPdfBlob({
                photos:        cal.photos,
                templateId:    frameStyle,
                size:          effectiveSize,
                monthsMap,
                formatId,
                specialDates:  cal.specialDates,
                weekStart:     cal.weekStart,
                calendarTitle: cal.calendarTitle,
                coverPhoto:    cal.coverPhotoData ?? undefined,
                coverYear:     cal.startYear,
                accentColor:   cal.accentColor,
                photoBg:       cal.photoBg,
              }, onProgress);
              const key = await uploadBlob(blob, `calendar-${Date.now()}.pdf`);
              return [key];
            }
          }}
        />
      )}
    </div>
  );
}
