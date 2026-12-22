"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";

function ConfirmationContent() {
  const params  = useSearchParams();
  const orderId = params.get("orderId") ?? "LK-UNKNOWN";
  const email   = params.get("email")   ?? "";

  const interacEmail = process.env.NEXT_PUBLIC_INTERAC_EMAIL ?? "info.momentstack@gmail.com";
  const businessName = process.env.NEXT_PUBLIC_BUSINESS_NAME ?? "Moment Stack";
  const instagram    = process.env.NEXT_PUBLIC_INSTAGRAM      ?? "@momentstack";

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-10 text-center sm:px-6 sm:py-16">
      {/* Success icon */}
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10 text-emerald-600">
          <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clipRule="evenodd" />
        </svg>
      </div>

      <h1 className="mt-6 font-serif text-2xl text-stone-800 sm:text-3xl">Order received!</h1>
      <p className="mt-3 text-stone-600">
        Your order has been created. Complete your Interac e-Transfer and we&apos;ll verify and confirm it.
      </p>

      {/* Order number */}
      <div className="mt-6 rounded-2xl border border-stone-200 bg-white px-6 py-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">Order number</p>
        <p className="mt-1 font-serif text-2xl font-semibold text-stone-800">{orderId}</p>
        {email && <p className="mt-2 text-sm text-stone-500">Confirmation sent to <strong>{email}</strong>.</p>}
      </div>

      {/* Payment status */}
      <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-6 py-4 text-left">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" />
          <p className="font-semibold text-amber-900 text-sm">Payment verification pending</p>
        </div>
        <p className="mt-2 text-sm text-amber-800">
          We received your order. If you haven&apos;t sent the payment yet, please send:
        </p>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-2.5 border border-amber-100">
            <span className="text-stone-500">Send to</span>
            <span className="break-all font-mono font-medium text-stone-800">{interacEmail}</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-2.5 border border-amber-100">
            <span className="text-stone-500">Recipient</span>
            <span className="font-medium text-stone-800">{businessName}</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-2.5 border border-amber-100">
            <span className="text-stone-500">Message</span>
            <span className="break-all font-mono font-medium text-stone-800">{orderId}</span>
          </div>
        </div>
        <p className="mt-3 text-xs text-amber-700">
          We will verify your payment and confirm your order within 1–2 business days.
        </p>
      </div>

      {/* Important: send payment screenshot */}
      <div className="mt-4 rounded-2xl border-2 border-rose-300 bg-rose-50 px-6 py-4 text-left">
        <div className="flex items-center gap-2">
          <span className="text-lg">📸</span>
          <p className="text-sm font-bold text-rose-800 uppercase tracking-wide">Important — Action required</p>
        </div>
        <p className="mt-2 text-sm text-rose-700">
          After sending your Interac e-Transfer, please send us a <strong>screenshot of your payment confirmation</strong> so we can verify it quickly.
        </p>
        <div className="mt-3 space-y-2 text-sm">
          <a
            href={`https://instagram.com/${instagram.replace("@", "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-rose-200 bg-white px-4 py-2.5 transition-colors hover:border-rose-300"
          >
            <span className="text-xl">📷</span>
            <span>
              <span className="block font-semibold text-stone-800">Instagram DM</span>
              <span className="text-xs text-stone-500">{instagram}</span>
            </span>
          </a>
          <a
            href={`mailto:${interacEmail}?subject=Payment screenshot — Order ${orderId}`}
            className="flex items-center gap-3 rounded-xl border border-rose-200 bg-white px-4 py-2.5 transition-colors hover:border-rose-300"
          >
            <span className="text-xl">✉️</span>
            <span>
              <span className="block font-semibold text-stone-800">Email</span>
              <span className="text-xs text-stone-500">{interacEmail}</span>
            </span>
          </a>
        </div>
        <p className="mt-3 text-xs text-rose-600">
          Include your order number <strong>{orderId}</strong> in your message. We&apos;ll confirm and start printing once payment is verified.
        </p>
      </div>

      {/* Print quality note */}
      <div className="mt-4 rounded-2xl border border-stone-100 bg-stone-50 px-6 py-4 text-left text-sm text-stone-600">
        <p className="font-medium text-stone-800">Your prints are made with care</p>
        <ul className="mt-2 space-y-1 text-xs">
          <li>✦ Printed at 300 DPI on premium photo paper</li>
          <li>✦ 3 mm bleed for professional edge-to-edge colour</li>
          <li>✦ Shipped carefully to anywhere in Canada</li>
        </ul>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href={`/orders/${orderId}`} className="rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition-colors hover:border-stone-300 hover:text-stone-900">Track your order</Link>
        <Link href="/shop" className="rounded-full bg-rose-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-600">Continue shopping</Link>
      </div>
    </div>
  );
}

export default function ConfirmationClient() {
  return (
    <div className="flex min-h-screen flex-col bg-[#faf7f2] text-stone-800">
      <Header />
      <main className="flex flex-1 items-start justify-center">
        <Suspense fallback={<div className="py-20 text-stone-400 text-sm">Loading confirmation…</div>}>
          <ConfirmationContent />
        </Suspense>
      </main>
    </div>
  );
}
