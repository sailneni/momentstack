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
        right scrolls independently. On mobile: stacked.
      */}
      <div
        className={`mx-auto w-full max-w-screen-xl px-6 ${className ?? ""}`}
      >
        <div className="flex flex-col gap-8 py-6 md:flex-row md:items-start md:gap-10">
          {/* Left: live preview — sticky, fills remaining viewport */}
          <div className="w-full md:sticky md:top-6 md:w-[46%] md:flex-shrink-0">
            <div
              className="flex flex-col"
              style={{ height: "max(480px, calc(100vh - 7rem))" }}
            >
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
