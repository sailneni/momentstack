"use client";

import { useState } from "react";
import CalendarEditor from "@/components/CalendarEditor";
import PhotoUpload from "@/components/PhotoUpload";
import { usePreview } from "@/components/PreviewContext";
import type { Size } from "@/data/sizes";
import { templates } from "@/data/templates";

export default function TemplateSelector({
  slug,
  formatId,
  size,
  maxPhotos = 12,
}: {
  slug: string;
  formatId: string;
  size: Size;
  maxPhotos?: number;
}) {
  const [templateId, setTemplateId] = useState("");
  const preview = usePreview();

  const options = templates.filter(
    (t) =>
      t.productSlug === slug &&
      t.formatIds.includes(formatId) &&
      t.sizeIds.includes(size.id)
  );

  const selected = options.find((t) => t.id === templateId);

  return (
    <div className="mt-8">
      <h2 className="font-serif text-xl text-stone-800">Choose a design</h2>
      <p className="mt-1 text-sm text-stone-500">
        {options.length} design{options.length !== 1 ? "s" : ""} available for
        this combination.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {options.map((template) => {
          const isSelected = template.id === templateId;
          return (
            <button
              key={template.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => { setTemplateId(template.id); preview?.update({ frameStyle: template.frameStyle, photos: [] }); }}
              className={`flex flex-col overflow-hidden rounded-xl border text-left text-sm transition-all ${
                isSelected
                  ? "border-rose-400 shadow-sm ring-1 ring-rose-200"
                  : "border-stone-200 bg-white hover:border-stone-300"
              }`}
            >
              {/* Preview swatch */}
              <span
                className={`block w-full ${template.previewBg}`}
                style={{ aspectRatio: `${size.widthMm} / ${size.heightMm}` }}
              >
                <span
                  className={`block m-[10%] h-[55%] ${template.previewAccent}`}
                />
              </span>

              <span className="p-2.5">
                <span className="block font-medium text-stone-800">
                  {template.name}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-stone-500">
                  {template.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {options.length === 0 && (
        <p className="mt-4 text-sm text-stone-500">
          No designs found for this combination. Try a different format or size.
        </p>
      )}

      {selected && (
        <div className="mt-8 border-t border-stone-100 pt-8">
          {slug === "mini-calendar" ? (
            <CalendarEditor
              size={size}
              templateId={selected.frameStyle}
              formatId={formatId}
            />
          ) : (
            <PhotoUpload
              max={maxPhotos}
              size={size}
              templateId={selected.frameStyle}
              formatId={formatId}
            />
          )}
        </div>
      )}
    </div>
  );
}
