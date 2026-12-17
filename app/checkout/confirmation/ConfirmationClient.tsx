"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";

function ConfirmationContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId") ?? "LK-UNKNOWN";
  const email = params.get("email") ?? "";

  return (
    <div className="mx-auto w-full max-w-lg px-6 py-16 text-center">
      {/* Success icon */}
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-10 w-10 text-emerald-600"
        >
          <path
            fillRule="evenodd"
            d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
            clipRule="evenodd"
          />
        </svg>
      </div>

      <h1 className="mt-6 font-serif text-3xl text-stone-800">Order confirmed!</h1>
      <p className="mt-3 text-stone-600">
        Thank you for your order. We can&apos;t wait to bring your memories to life.
      </p>

      {/* Order number */}
      <div className="mt-6 rounded-2xl border border-stone-200 bg-white px-6 py-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
          Order number
        </p>
        <p className="mt-1 font-serif text-2xl font-semibold text-stone-800">{orderId}</p>
        {email && (
          <p className="mt-2 text-sm text-stone-500">
            A confirmation has been noted for <strong>{email}</strong>.
          </p>
        )}
      </div>

      {/* Next steps */}
      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-6 py-4 text-left">
        <p className="font-semibold text-amber-900">Next step — send us your files</p>
        <ol className="mt-3 space-y-2 text-sm text-amber-800">
          <li className="flex gap-2">
            <span className="flex-shrink-0 font-bold">1.</span>
            Go back to the product page and click <strong>Download print-ready PDF</strong> for each item you ordered.
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 font-bold">2.</span>
            Email the PDF files to{" "}
            <strong>orders@littlekeepsakes.ca</strong> with your order number{" "}
            <strong>{orderId}</strong> in the subject line.
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 font-bold">3.</span>
            We will begin printing within 1–2 business days of receiving your files and ship to you via your chosen method.
          </li>
        </ol>
        <p className="mt-3 text-xs text-amber-700">
          Automatic file upload is coming soon — you will no longer need to email files.
        </p>
      </div>

      {/* What we print / quality note */}
      <div className="mt-4 rounded-2xl border border-stone-100 bg-stone-50 px-6 py-4 text-left text-sm text-stone-600">
        <p className="font-medium text-stone-800">Your prints are made with care</p>
        <ul className="mt-2 space-y-1 text-xs">
          <li>✦ Printed at 300 DPI on premium photo paper</li>
          <li>✦ 3 mm bleed for professional edge-to-edge colour</li>
          <li>✦ Shipped carefully to anywhere in Canada</li>
        </ul>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/shop"
          className="rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition-colors hover:border-stone-300 hover:text-stone-900"
        >
          Continue shopping
        </Link>
        <Link
          href="/shop"
          className="rounded-full bg-rose-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-600"
        >
          Create another order
        </Link>
      </div>
    </div>
  );
}

export default function ConfirmationClient() {
  return (
    <div className="flex min-h-screen flex-col bg-[#faf7f2] text-stone-800">
      <Header />
      <main className="flex flex-1 items-start justify-center">
        <Suspense
          fallback={
            <div className="py-20 text-stone-400 text-sm">Loading confirmation…</div>
          }
        >
          <ConfirmationContent />
        </Suspense>
      </main>
    </div>
  );
}
