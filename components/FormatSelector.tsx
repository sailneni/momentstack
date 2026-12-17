"use client";

import type { Format } from "@/data/formats";

export default function FormatSelector({
  options,
  value,
  onChange,
}: {
  options: Format[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="mt-8">
      <h2 className="font-serif text-xl text-stone-800">Choose a format</h2>
      <p className="mt-1 text-sm text-stone-500">
        How should your prints be delivered?
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {options.map((format) => {
          const selected = format.id === value;
          return (
            <button
              key={format.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(format.id)}
              className={`flex items-start gap-4 rounded-2xl border p-4 text-left transition-all ${
                selected
                  ? "border-rose-400 bg-rose-50 shadow-sm"
                  : "border-stone-200 bg-white hover:border-stone-300"
              }`}
            >
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg ${
                  selected ? "bg-rose-400 text-white" : "bg-stone-100 text-stone-500"
                }`}
              >
                {format.icon}
              </span>
              <span>
                <span className="block font-medium text-stone-800">
                  {format.label}
                </span>
                <span className="mt-0.5 block text-sm leading-relaxed text-stone-500">
                  {format.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
