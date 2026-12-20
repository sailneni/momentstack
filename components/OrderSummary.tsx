"use client";

import { useState } from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { formats } from "@/data/formats";
import { templates } from "@/data/templates";
import { useCart } from "@/contexts/CartContext";
import type { Size } from "@/data/sizes";

type Props = {
  productSlug: string;
  formatId: string;
  sizeId: string;
  size: Size;
  templateId: string;
  quantity: number;
  photosReady: number;
  onDownload: () => void;
  downloading: boolean;
  downloadError: string;
  /** If provided, called before addItem() to upload files and return R2 keys. */
  onUpload?: () => Promise<string[]>;
  // Calendar extras passed through for cart metadata
  calendarYear?: number;
  calendarStartMonth?: number;
  calendarTitle?: string;
  weekStart?: 0 | 1;
  specialDatesCount?: number;
  hasCoverPhoto?: boolean;
};

function LineItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="text-stone-500">{label}</span>
      <span className="text-right font-medium text-stone-800">{value}</span>
    </div>
  );
}

export default function OrderSummary({
  productSlug,
  formatId,
  sizeId,
  size,
  templateId,
  quantity,
  photosReady,
  onDownload,
  downloading,
  downloadError,
  onUpload,
  calendarYear,
  calendarStartMonth,
  calendarTitle,
  weekStart,
  specialDatesCount,
  hasCoverPhoto = false,
}: Props) {
  const product = products.find((p) => p.slug === productSlug);
  const format = formats[productSlug]?.find((f) => f.id === formatId);
  const template = templates.find((t) => t.id === templateId);
  const cart = useCart();

  const [addedToCart, setAddedToCart] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  if (!product || !format) return null;

  // Templates with significantly higher ink consumption (dark/full-bleed designs)
  const DARK_INK_SURCHARGE: Record<string, number> = {
    "mini-film": 3,    // Film Diary — full dark body
    "mini-music": 3,   // Music Moment — full dark body
    "std-story": 3,    // Full Story — full-bleed photo
    "std-cover": 3,    // Cover Shot — dark gradient overlay
    "a4-modern": 4,    // Modern Aesthetic — dark photo overlay
    "a4-collage": 4,   // Photo Collage — 7-photo full-bleed
    "a4-creative": 6,  // Colorful/Creative — dark slate background
  };

  const totalUnits = productSlug === "mini-calendar" ? product.minUnits : quantity;
  const unitLabel = productSlug === "mini-calendar" ? "months" : "prints";
  // Use flat size-based price when available, otherwise fall back to per-unit calculation
  const subtotal = product.sizePrices?.[sizeId] ?? totalUnits * product.pricePerUnit;
  // Ring-bound: $5.00 for calendars (2 rings + assembly), $3.00 for polaroid (1 ring + punch)
  const ringBoundSurcharge = formatId === "ring-bound"
    ? (productSlug === "mini-calendar" ? 5.00 : 3.00)
    : 0;
  // Cover photo price per size (or pricePerUnit as fallback)
  const coverSurcharge = hasCoverPhoto
    ? (product.sizeCoverPrices?.[sizeId] ?? product.pricePerUnit)
    : 0;
  // Dark/high-ink template surcharge
  const darkInkSurcharge = DARK_INK_SURCHARGE[templateId] ?? 0;
  const total = subtotal + ringBoundSurcharge + coverSurcharge + darkInkSurcharge;

  const isReady = photosReady >= totalUnits || productSlug === "mini-calendar";
  const missing = Math.max(0, totalUnits - photosReady);

  async function handleAddToCart() {
    setUploadError("");
    let r2Keys: string[] | undefined;
    if (onUpload) {
      setUploading(true);
      try {
        r2Keys = await onUpload();
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : "Upload failed. Please try again.");
        setUploading(false);
        return;
      }
      setUploading(false);
    }
    cart.addItem({
      productSlug,
      productName: product!.name,
      formatId,
      formatLabel: format!.label,
      sizeId,
      sizeLabel: `${size.label} (${size.widthMm}×${size.heightMm} mm)`,
      templateId,
      templateName: template?.name ?? templateId,
      quantity: totalUnits,
      pricePerUnit: product!.pricePerUnit,
      subtotal,
      surcharge: ringBoundSurcharge + coverSurcharge + darkInkSurcharge,
      total,
      currency: product!.currency,
      photosCount: photosReady,
      r2Keys,
      calendarYear,
      calendarStartMonth,
      calendarTitle,
      weekStart,
      specialDatesCount,
      hasCoverPhoto: hasCoverPhoto || undefined,
    });
    setAddedToCart(true);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 3000);
  }

  const alreadyInCart = addedToCart;

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-stone-50 to-rose-50 px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
          Order summary
        </p>
        <h3 className="mt-0.5 font-serif text-lg text-stone-800">{product.name}</h3>
      </div>

      {/* Line items */}
      <div className="divide-y divide-stone-100 px-5">
        <LineItem label="Format" value={format.label} />
        <LineItem label="Size" value={`${size.label} (${size.widthMm} × ${size.heightMm} mm)`} />
        <LineItem label="Design" value={template?.name ?? "—"} />
        <LineItem label="Quantity" value={`${totalUnits} ${unitLabel}`} />
        {ringBoundSurcharge > 0 && (
          <LineItem
            label="Ring-bound"
            value={`${product.currency} $${ringBoundSurcharge.toFixed(2)}`}
          />
        )}
        {coverSurcharge > 0 && (
          <LineItem
            label="Cover page"
            value={`${product.currency} $${coverSurcharge.toFixed(2)}`}
          />
        )}
        <div className="flex items-center justify-between gap-4 py-3">
          <span className="font-semibold text-stone-700">Estimated total</span>
          <div className="text-right">
            <span className="font-bold text-stone-800">
              {product.currency} ${total.toFixed(2)}
            </span>
            <p className="mt-0.5 text-xs text-stone-400">
              {totalUnits} {unitLabel}
              {ringBoundSurcharge > 0 ? " + ring" : ""}
              {coverSurcharge > 0 ? " + cover" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Upload status */}
      <div className="border-t border-stone-100 px-5 py-4">
        {isReady ? (
          <div className="flex items-center gap-2 text-sm text-emerald-600">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold">
              ✓
            </span>
            {photosReady} photo{photosReady !== 1 ? "s" : ""} uploaded — ready to order
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-amber-600">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-xs font-bold">
              !
            </span>
            {missing} more photo{missing !== 1 ? "s" : ""} needed
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="border-t border-stone-100 px-5 pb-5 pt-4 space-y-3">
        {/* Primary: Add to Cart / View Cart */}
        {alreadyInCart ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-white">
                ✓
              </span>
              Added to cart
            </div>
            <Link
              href="/checkout"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-rose-500 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-600"
            >
              Proceed to checkout →
            </Link>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!isReady || uploading}
              className="w-full rounded-full bg-stone-800 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
            >
              {uploading ? "Preparing your files…" : justAdded ? "Added! ✓" : "Add to cart"}
            </button>
            {uploadError && <p className="text-center text-xs text-rose-600">{uploadError}</p>}
          </>
        )}

        {/* Secondary: Download PDF */}
        <button
          type="button"
          onClick={onDownload}
          disabled={downloading || !isReady}
          className="w-full rounded-full border border-stone-200 bg-white py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300 hover:text-stone-800 disabled:opacity-40"
        >
          {downloading ? "Creating PDF…" : "Download print-ready PDF"}
        </button>

        {downloadError && (
          <p className="text-center text-xs text-rose-600">{downloadError}</p>
        )}
        <p className="text-center text-xs text-stone-400">
          300 DPI · 3 mm bleed · PDF — also accepted by any professional print shop
        </p>
      </div>
    </div>
  );
}
