"use client";

import { useState } from "react";

type Section = "pricing" | "shipping" | "payment";

function SectionTab({
  id,
  label,
  active,
  onClick,
}: {
  id: Section;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-stone-800 text-white"
          : "text-stone-600 hover:bg-stone-100"
      }`}
    >
      {label}
    </button>
  );
}

function EnvNote({ varName }: { varName: string }) {
  return (
    <span className="ml-1 rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs text-stone-500">
      {varName}
    </span>
  );
}

function PricingSection() {
  const [polaroidPrice, setPolaroidPrice] = useState("0.75");
  const [calendarPrice, setCalendarPrice] = useState("1.50");
  const [ringBoundSurcharge, setRingBoundSurcharge] = useState("1.50");

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-amber-100 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        <strong>Phase 4 — static prices:</strong> These values are displayed for reference. To make them configurable, store them in your database (Phase 5) or environment variables and update{" "}
        <code className="rounded bg-amber-100 px-1 font-mono text-xs">data/products.ts</code>.
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5 space-y-4">
        <h3 className="font-medium text-stone-800">Product pricing (CAD)</h3>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            Polaroid photo cut — price per print
          </label>
          <div className="flex items-center gap-2">
            <span className="text-stone-500">CAD $</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={polaroidPrice}
              onChange={(e) => setPolaroidPrice(e.target.value)}
              className="w-28 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500"
            />
          </div>
          <p className="mt-1 text-xs text-stone-400">
            Update <code className="font-mono">data/products.ts</code> → polaroid-cuts.pricePerUnit
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            Photo calendar — price per month page
          </label>
          <div className="flex items-center gap-2">
            <span className="text-stone-500">CAD $</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={calendarPrice}
              onChange={(e) => setCalendarPrice(e.target.value)}
              className="w-28 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500"
            />
          </div>
          <p className="mt-1 text-xs text-stone-400">
            Update <code className="font-mono">data/products.ts</code> → mini-calendar.pricePerUnit
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            Ring-bound surcharge (applied to all ring-bound formats)
          </label>
          <div className="flex items-center gap-2">
            <span className="text-stone-500">CAD $</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={ringBoundSurcharge}
              onChange={(e) => setRingBoundSurcharge(e.target.value)}
              className="w-28 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500"
            />
          </div>
          <p className="mt-1 text-xs text-stone-400">
            Update <code className="font-mono">components/OrderSummary.tsx</code> → ringBoundSurcharge
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5 space-y-3">
        <h3 className="font-medium text-stone-800">Print quality thresholds</h3>
        <p className="text-sm text-stone-500">
          Configured in <code className="font-mono text-xs">lib/printConfig.ts</code>:
        </p>
        <div className="rounded-xl bg-stone-50 p-4 font-mono text-xs text-stone-700 space-y-1">
          <p>targetPpi: 300 — Excellent quality</p>
          <p>minAcceptablePpi: 240 — Acceptable (Good)</p>
          <p>rejectBelowPpi: 200 — Rejected (blocked from checkout)</p>
        </div>
        <p className="text-xs text-stone-400">
          Edit printConfig.ts directly to adjust. Test with your Canon printer after any change.
        </p>
      </div>
    </div>
  );
}

function ShippingSection() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5 space-y-4">
        <h3 className="font-medium text-stone-800">Shipping methods (Canada only)</h3>
        <p className="text-sm text-stone-500">
          Shipping methods are configured in{" "}
          <code className="font-mono text-xs">app/checkout/page.tsx</code> → SHIPPING_METHODS.
          Phase 5 will move these to the database for live admin configuration.
        </p>

        <div className="divide-y divide-stone-100">
          {[
            {
              label: "Canada Post Regular Parcel",
              time: "5–8 business days",
              price: "CAD $7.99",
              free: "Free on orders CAD $50+",
            },
            {
              label: "Canada Post Xpresspost",
              time: "2–3 business days",
              price: "CAD $14.99",
            },
          ].map((m) => (
            <div key={m.label} className="py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-stone-800 text-sm">{m.label}</p>
                  <p className="text-xs text-stone-500">{m.time}</p>
                  {m.free && <p className="text-xs text-emerald-600">{m.free}</p>}
                </div>
                <span className="font-medium text-stone-800 text-sm">{m.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5">
        <h3 className="mb-3 font-medium text-stone-800">Business address</h3>
        <p className="text-sm text-stone-500 mb-3">
          Used for return address on packages. Set in environment variables:
        </p>
        <div className="space-y-2 text-sm">
          {["BUSINESS_NAME", "BUSINESS_ADDRESS_LINE1", "BUSINESS_CITY", "BUSINESS_PROVINCE", "BUSINESS_POSTAL_CODE"].map((v) => (
            <div key={v} className="flex items-center gap-2 text-stone-500">
              <EnvNote varName={v} />
              <span>→ set in .env.local</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PaymentSection() {
  const stripeConfigured = !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  return (
    <div className="space-y-6">
      {/* Stripe configuration */}
      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5 space-y-4">
        <h3 className="font-medium text-stone-800">Stripe configuration</h3>
        <p className="text-sm text-stone-500">
          Stripe processes card payments. Add these to{" "}
          <code className="font-mono text-xs">.env.local</code>:
        </p>

        <div className="space-y-3">
          {[
            { label: "Publishable key (client-safe)", varName: "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY", hint: "Starts with pk_live_ or pk_test_" },
            { label: "Secret key (server only)", varName: "STRIPE_SECRET_KEY", hint: "Starts with sk_live_ or sk_test_. Never expose to browser." },
            { label: "Webhook signing secret", varName: "STRIPE_WEBHOOK_SECRET", hint: "Starts with whsec_. From your Stripe Dashboard → Webhooks." },
          ].map(({ label, varName, hint }) => (
            <div key={varName} className="rounded-xl bg-stone-50 p-4">
              <p className="text-sm font-medium text-stone-700">{label}</p>
              <code className="mt-1 block font-mono text-xs text-stone-500">{varName}=your_key_here</code>
              <p className="mt-1 text-xs text-stone-400">{hint}</p>
            </div>
          ))}
        </div>

        <div className={`rounded-xl border px-4 py-3 text-sm ${stripeConfigured ? "border-emerald-100 bg-emerald-50 text-emerald-800" : "border-amber-100 bg-amber-50 text-amber-800"}`}>
          {stripeConfigured ? (
            <>✓ Stripe publishable key detected. Add STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to enable live payments.</>
          ) : (
            <>Not yet configured. After adding keys, Stripe Elements will replace the placeholder payment form. The API route at <code className="font-mono text-xs">app/api/checkout/route.ts</code> is Stripe-ready.</>
          )}
        </div>
      </div>

      {/* Payout / bank details */}
      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5 space-y-4">
        <h3 className="font-medium text-stone-800">Payout bank account</h3>
        <p className="text-sm text-stone-500">
          Stripe transfers earnings to your registered bank account. Configure this in your{" "}
          <a
            href="https://dashboard.stripe.com/settings/payouts"
            target="_blank"
            rel="noopener noreferrer"
            className="text-rose-500 hover:underline"
          >
            Stripe Dashboard → Payouts
          </a>
          . Do not enter bank details here — Stripe handles them securely.
        </p>

        <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <strong>Security note:</strong> Bank details are managed exclusively through Stripe&apos;s encrypted onboarding. This admin portal never stores or displays raw banking information.
        </div>

        <div className="space-y-3 text-sm text-stone-600">
          <p className="font-medium text-stone-700">Canadian bank account requirements for Stripe:</p>
          <ul className="space-y-1 ml-4 list-disc text-stone-500">
            <li>Institution number (3 digits)</li>
            <li>Transit (branch) number (5 digits)</li>
            <li>Account number (7–12 digits)</li>
            <li>Legal business name matching your Stripe account</li>
          </ul>
          <p className="text-xs text-stone-400">
            Stripe requires a completed Stripe Connect onboarding before payouts begin. Visit your Stripe Dashboard to complete this.
          </p>
        </div>
      </div>

      {/* Admin account */}
      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5 space-y-3">
        <h3 className="font-medium text-stone-800">Admin account</h3>
        <p className="text-sm text-stone-500">
          Set these in <code className="font-mono text-xs">.env.local</code>:
        </p>
        <div className="space-y-2">
          {[
            { varName: "ADMIN_PASSWORD", hint: "Password for admin portal login" },
            { varName: "ADMIN_SECRET", hint: "Random secret for session token signing (any string)" },
          ].map(({ varName, hint }) => (
            <div key={varName} className="flex items-start gap-3">
              <EnvNote varName={varName} />
              <span className="text-xs text-stone-400">{hint}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-stone-400">
          Phase 5 will add multi-user admin accounts with role-based permissions via Neon.
        </p>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [section, setSection] = useState<Section>("pricing");

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-2xl text-stone-800">Settings</h1>
        <p className="mt-1 text-sm text-stone-500">
          Configure pricing, shipping, and payment.
        </p>
      </div>

      <div className="mb-6 flex gap-2">
        <SectionTab id="pricing" label="Pricing" active={section === "pricing"} onClick={() => setSection("pricing")} />
        <SectionTab id="shipping" label="Shipping" active={section === "shipping"} onClick={() => setSection("shipping")} />
        <SectionTab id="payment" label="Payment" active={section === "payment"} onClick={() => setSection("payment")} />
      </div>

      {section === "pricing" && <PricingSection />}
      {section === "shipping" && <ShippingSection />}
      {section === "payment" && <PaymentSection />}
    </div>
  );
}
