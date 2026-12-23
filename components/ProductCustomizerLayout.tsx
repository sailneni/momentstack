"use client";

import type { ReactNode } from "react";
import { PreviewProvider } from "@/components/PreviewContext";
import OutcomePreview from "@/components/OutcomePreview";

export default function ProductCustomizerLayout({
  productSlug,
  children,
  className,
}: {
  productSlug: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <PreviewProvider>
      {/*
        On desktop: two equal columns, left is sticky and viewport-tall,
        right scrolls independently. On mobile: stacked vertically.
      */}
      <div
        className={`mx-auto w-full max-w-screen-xl px-4 sm:px-6 ${className ?? ""}`}
      >
        <div className="flex flex-col gap-6 py-4 md:flex-row md:items-start md:gap-10 md:py-6">
          {/* Left: live preview — compact on mobile, sticky+tall on desktop */}
          <div className="w-full md:sticky md:top-6 md:w-[46%] md:flex-shrink-0">
            <div className="customizer-preview-height flex flex-col overflow-hidden">
              <OutcomePreview productSlug={productSlug} />
            </div>
          </div>

          {/* Right: config wizard — natural height, scrolls with page */}
          <div className="min-w-0 flex-1 pb-20">
            {children}
          </div>
        </div>
      </div>
    </PreviewProvider>
  );
}
