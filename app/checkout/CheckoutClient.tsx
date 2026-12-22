"use client";

import { useState, useEffect, useCallback, useRef, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { useCart, type CartItem } from "@/contexts/CartContext";

/* ── Canadian tax rates ──────────────────────────────────────────────────── */
const TAX_RATES: Record<string, { label: string; rate: number }> = {
  AB: { label: "GST 5%",           rate: 0.05 },
  BC: { label: "GST+PST 12%",      rate: 0.12 },
  MB: { label: "GST+PST 12%",      rate: 0.12 },
  NB: { label: "HST 15%",          rate: 0.15 },
  NL: { label: "HST 15%",          rate: 0.15 },
  NS: { label: "HST 15%",          rate: 0.15 },
  NT: { label: "GST 5%",           rate: 0.05 },
  NU: { label: "GST 5%",           rate: 0.05 },
  ON: { label: "HST 13%",          rate: 0.13 },
  PE: { label: "HST 15%",          rate: 0.15 },
  QC: { label: "GST+QST 14.975%",  rate: 0.14975 },
  SK: { label: "GST+PST 11%",      rate: 0.11 },
  YT: { label: "GST 5%",           rate: 0.05 },
};
const PROVINCES = [
  { code: "AB", name: "Alberta" },
  { code: "BC", name: "British Columbia" },
  { code: "MB", name: "Manitoba" },
  { code: "NB", name: "New Brunswick" },
  { code: "NL", name: "Newfoundland and Labrador" },
  { code: "NS", name: "Nova Scotia" },
  { code: "NT", name: "Northwest Territories" },
  { code: "NU", name: "Nunavut" },
  { code: "ON", name: "Ontario" },
  { code: "PE", name: "Prince Edward Island" },
  { code: "QC", name: "Quebec" },
  { code: "SK", name: "Saskatchewan" },
  { code: "YT", name: "Yukon" },
];

type Step = "review" | "info" | "shipping" | "payment";
const STEPS: { id: Step; label: string }[] = [
  { id: "review",   label: "Review" },
  { id: "info",     label: "Your info" },
  { id: "shipping", label: "Shipping" },
  { id: "payment",  label: "Payment" },
];

type RateStatus = "idle" | "loading" | "loaded" | "error";

function StepBar({ current }: { current: Step }) {
  const idx = STEPS.findIndex((s) => s.id === current);
  return (
    <div className="mb-8 flex items-center gap-0">
      {STEPS.map((s, i) => {
        const done = i < idx;
        const active = i === idx;
        return (
          <div key={s.id} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${done ? "bg-rose-500 text-white" : active ? "bg-rose-400 text-white ring-4 ring-rose-100" : "bg-stone-200 text-stone-400"}`}>
                {done ? "✓" : i + 1}
              </span>
              <span className={`text-[10px] font-medium whitespace-nowrap ${active ? "text-rose-500" : done ? "text-stone-500" : "text-stone-300"}`}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mt-[-10px] transition-colors ${i < idx ? "bg-rose-400" : "bg-stone-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function CartItemCard({ item, onRemove }: { item: CartItem; onRemove: () => void }) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-stone-100 bg-stone-50 p-4">
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-500 text-xl">
        {item.productSlug === "polaroid-cuts" ? "🖼" : "📅"}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-stone-800">{item.productName}</p>
        <p className="mt-0.5 text-sm text-stone-500">{item.formatLabel} · {item.sizeLabel}</p>
        <p className="text-sm text-stone-500">Design: {item.templateName}</p>
        <p className="text-sm text-stone-500">
          {item.quantity} {item.productSlug === "mini-calendar" ? "months" : "prints"}
          {item.calendarYear ? ` · ${item.calendarYear}` : ""}
          {item.calendarTitle ? ` · "${item.calendarTitle}"` : ""}
        </p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <span className="font-semibold text-stone-800">CAD ${item.total.toFixed(2)}</span>
        <button type="button" onClick={onRemove} className="text-xs text-stone-400 transition-colors hover:text-rose-500">Remove</button>
      </div>
    </div>
  );
}

function Field({ label, id, required, children, error }: { label: string; id: string; required?: boolean; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-stone-700">
        {label}{required && <span className="ml-1 text-rose-400">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

function TextInput({ id, value, onChange, placeholder, type = "text", autoComplete, hasError }: { id: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; autoComplete?: string; hasError?: boolean }) {
  return (
    <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete}
      className={`w-full rounded-xl border px-4 py-2.5 text-sm text-stone-800 outline-none transition-colors focus:border-rose-400 focus:ring-2 focus:ring-rose-100 ${hasError ? "border-rose-400 bg-rose-50" : "border-stone-200 bg-white"}`} />
  );
}

function SelectInput({ id, value, onChange, hasError, children }: { id: string; value: string; onChange: (v: string) => void; hasError?: boolean; children: React.ReactNode }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-xl border px-4 py-2.5 text-sm text-stone-800 outline-none transition-colors focus:border-rose-400 focus:ring-2 focus:ring-rose-100 ${hasError ? "border-rose-400 bg-rose-50" : "border-stone-200 bg-white"}`}>
      {children}
    </select>
  );
}

/* ── Review step ─────────────────────────────────────────────────────────── */
function ReviewStep({ items, subtotal, isLoggedIn, onRemove, onContinue }: { items: CartItem[]; subtotal: number; isLoggedIn: boolean | null; onRemove: (id: string) => void; onContinue: () => void }) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-100 bg-stone-50 py-16 text-center">
        <p className="text-4xl">🛒</p>
        <p className="mt-3 font-serif text-xl text-stone-700">Your cart is empty</p>
        <Link href="/shop" className="mt-5 inline-block rounded-full bg-stone-800 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-500 transition-colors">Back to shop</Link>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-xl text-stone-800">Your order</h2>
      <div className="space-y-3">{items.map((item) => <CartItemCard key={item.id} item={item} onRemove={() => onRemove(item.id)} />)}</div>
      <div className="flex items-center justify-between pt-2 font-semibold text-stone-800">
        <span>Subtotal</span><span>CAD ${subtotal.toFixed(2)}</span>
      </div>
      <p className="text-xs text-stone-400">Shipping and taxes calculated at next step.</p>
      {isLoggedIn === false ? (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 px-5 py-5 text-center">
          <p className="font-serif text-lg text-stone-800">Sign in to continue</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link href="/login?redirect=/checkout" className="rounded-full bg-stone-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500">Sign in</Link>
            <Link href="/register?redirect=/checkout" className="rounded-full border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-rose-300 hover:text-rose-500">Create account</Link>
          </div>
        </div>
      ) : (
        <button type="button" onClick={onContinue} disabled={isLoggedIn === null} className="mt-2 w-full rounded-full bg-stone-800 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-50">
          {isLoggedIn === null ? "Loading…" : "Continue to your info →"}
        </button>
      )}
    </div>
  );
}

/* ── Info step ───────────────────────────────────────────────────────────── */
type CustomerInfo = { firstName: string; lastName: string; email: string; phone: string };
function InfoStep({ info, onChange, onBack, onContinue }: { info: CustomerInfo; onChange: (p: Partial<CustomerInfo>) => void; onBack: () => void; onContinue: () => void }) {
  const [errors, setErrors] = useState<Partial<CustomerInfo>>({});
  function validate() {
    const e: Partial<CustomerInfo> = {};
    if (!info.firstName.trim()) e.firstName = "Required";
    if (!info.lastName.trim()) e.lastName = "Required";
    if (!info.email.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(info.email)) e.email = "Valid email required";
    if (!info.phone.trim() || info.phone.replace(/\D/g, "").length < 10) e.phone = "Valid phone required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (validate()) onContinue(); }} className="space-y-4" noValidate>
      <h2 className="font-serif text-xl text-stone-800">Your information</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" id="firstName" required error={errors.firstName}><TextInput id="firstName" value={info.firstName} onChange={(v) => onChange({ firstName: v })} autoComplete="given-name" hasError={!!errors.firstName} /></Field>
        <Field label="Last name" id="lastName" required error={errors.lastName}><TextInput id="lastName" value={info.lastName} onChange={(v) => onChange({ lastName: v })} autoComplete="family-name" hasError={!!errors.lastName} /></Field>
      </div>
      <Field label="Email address" id="email" required error={errors.email}><TextInput id="email" type="email" value={info.email} onChange={(v) => onChange({ email: v })} placeholder="you@example.com" autoComplete="email" hasError={!!errors.email} /></Field>
      <Field label="Phone number" id="phone" required error={errors.phone}><TextInput id="phone" type="tel" value={info.phone} onChange={(v) => onChange({ phone: v })} placeholder="(416) 555-0100" autoComplete="tel" hasError={!!errors.phone} /></Field>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onBack} className="flex-1 rounded-full border border-stone-200 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300">← Back</button>
        <button type="submit" className="flex-[2] rounded-full bg-stone-800 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500">Continue to shipping →</button>
      </div>
    </form>
  );
}

/* ── Shipping step ───────────────────────────────────────────────────────── */
type ShippingAddress = { line1: string; line2: string; city: string; province: string; postalCode: string };
type PackageDetails = { weight_g: number; length_cm: number; width_cm: number; height_cm: number; type: string };

type ShippingInfo = {
  address: ShippingAddress;
  cost: number | null;
  rateStatus: RateStatus;
  rateError: string;
  packageDetails: PackageDetails | null;
  estimatedDelivery: string | null;
  postageType: string | null;
};

function isAddressReadyForRate(addr: ShippingAddress): boolean {
  const pc = addr.postalCode.replace(/\s/g, "").toUpperCase();
  return !!(addr.city.trim() && addr.province && /^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(pc));
}

function ShippingStep({
  shipping,
  items,
  subtotal,
  onChange,
  onBack,
  onContinue,
}: {
  shipping: ShippingInfo;
  items: CartItem[];
  subtotal: number;
  onChange: (patch: Partial<ShippingInfo>) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingAddress, string>>>({});
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep onChange in a ref so fetchRate never depends on it directly.
  // Without this, onChange (an inline arrow in the parent) gets a new reference
  // on every render, causing fetchRate → useEffect → debounce to loop forever.
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; });

  const taxRate    = TAX_RATES[shipping.address.province];
  const shippingCost = shipping.cost ?? 0;
  const taxAmount  = taxRate ? (subtotal + shippingCost) * taxRate.rate : 0;

  function setAddr(patch: Partial<ShippingAddress>) {
    onChange({ address: { ...shipping.address, ...patch } });
  }

  // Stable fetch function — only recreates when cart contents or subtotal change
  const fetchRate = useCallback(
    (addr: ShippingAddress) => {
      if (!isAddressReadyForRate(addr)) {
        onChangeRef.current({ cost: null, rateStatus: "idle", rateError: "", packageDetails: null, estimatedDelivery: null, postageType: null });
        return;
      }
      onChangeRef.current({ rateStatus: "loading", rateError: "" });
      fetch("/api/shipping/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: {
            address: addr.line1,
            city: addr.city,
            province: addr.province,
            postalCode: addr.postalCode,
          },
          items: items.map((i) => ({
            productSlug: i.productSlug,
            formatId: i.formatId,
            sizeId: i.sizeId,
            quantity: i.quantity,
          })),
          subtotal,
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.error) {
            onChangeRef.current({ cost: null, rateStatus: "error", rateError: data.error, packageDetails: null, estimatedDelivery: null, postageType: null });
          } else {
            onChangeRef.current({
              cost: data.cost,
              rateStatus: "loaded",
              rateError: "",
              packageDetails: data.package ?? null,
              estimatedDelivery: data.estimated_delivery ?? null,
              postageType: data.postage_type ?? null,
            });
          }
        })
        .catch(() => {
          onChangeRef.current({
            cost: null,
            rateStatus: "error",
            rateError: "Could not retrieve shipping costs. Please try again.",
            packageDetails: null,
            estimatedDelivery: null,
            postageType: null,
          });
        });
    },
    [items, subtotal] // onChange intentionally omitted — accessed via ref
  );

  // Only re-runs when the address fields that affect pricing change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const addr = shipping.address;
    debounceRef.current = setTimeout(() => fetchRate(addr), 700);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [
    shipping.address.city,
    shipping.address.province,
    shipping.address.postalCode,
    fetchRate,
  ]);

  function validate() {
    const a = shipping.address;
    const e: Partial<Record<keyof ShippingAddress, string>> = {};
    if (!a.line1.trim()) e.line1 = "Required";
    if (!a.city.trim()) e.city = "Required";
    if (!a.province) e.province = "Required";
    const pc = a.postalCode.replace(/\s/g, "").toUpperCase();
    if (!pc || !/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(pc)) e.postalCode = "Valid postal code required (e.g. M5V 3A8)";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    if (shipping.cost === null || shipping.rateStatus !== "loaded") return;
    onContinue();
  }

  const addressReady = isAddressReadyForRate(shipping.address);
  const canContinue  = shipping.rateStatus === "loaded" && shipping.cost !== null;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <h2 className="font-serif text-xl text-stone-800">Shipping</h2>

      {/* Address fields */}
      <div className="space-y-3">
        <Field label="Street address" id="line1" required error={errors.line1}>
          <TextInput id="line1" value={shipping.address.line1} onChange={(v) => setAddr({ line1: v })} placeholder="123 Maple Street" autoComplete="address-line1" hasError={!!errors.line1} />
        </Field>
        <Field label="Apt, suite, unit (optional)" id="line2">
          <TextInput id="line2" value={shipping.address.line2} onChange={(v) => setAddr({ line2: v })} placeholder="Apt 4B" autoComplete="address-line2" />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="City" id="city" required error={errors.city}>
            <TextInput id="city" value={shipping.address.city} onChange={(v) => setAddr({ city: v })} autoComplete="address-level2" hasError={!!errors.city} />
          </Field>
          <Field label="Province" id="province" required error={errors.province}>
            <SelectInput id="province" value={shipping.address.province} onChange={(v) => setAddr({ province: v })} hasError={!!errors.province}>
              <option value="">Select province…</option>
              {PROVINCES.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
            </SelectInput>
          </Field>
        </div>
        <Field label="Postal code" id="postalCode" required error={errors.postalCode}>
          <TextInput id="postalCode" value={shipping.address.postalCode} onChange={(v) => setAddr({ postalCode: v.toUpperCase() })} placeholder="M5V 3A8" autoComplete="postal-code" hasError={!!errors.postalCode} />
        </Field>
      </div>

      {/* Live shipping cost display */}
      <div className="rounded-xl border border-stone-100 bg-stone-50 px-4 py-3 text-sm">
        {!addressReady && (
          <p className="text-stone-400">Enter your city, province and postal code to see shipping cost.</p>
        )}
        {addressReady && shipping.rateStatus === "loading" && (
          <div className="flex items-center gap-2 text-stone-500">
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-stone-300 border-t-stone-600" />
            Calculating shipping…
          </div>
        )}
        {addressReady && shipping.rateStatus === "loaded" && shipping.cost !== null && (
          <div className="space-y-1">
            <div className="flex items-center justify-between font-medium text-stone-800">
              <span>Shipping</span>
              <span>CAD ${shipping.cost.toFixed(2)}</span>
            </div>
            {shipping.estimatedDelivery && (
              <p className="text-xs text-stone-500">Estimated delivery: {shipping.estimatedDelivery}</p>
            )}
          </div>
        )}
        {addressReady && shipping.rateStatus === "error" && (
          <p className="text-rose-600">{shipping.rateError}</p>
        )}
      </div>

      {/* Order summary */}
      {shipping.address.province && canContinue && (
        <div className="rounded-xl bg-stone-50 px-4 py-3 text-sm space-y-1">
          <div className="flex justify-between text-stone-600"><span>Subtotal</span><span>CAD ${subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between text-stone-600"><span>Shipping</span><span>CAD ${shippingCost.toFixed(2)}</span></div>
          {taxRate && <div className="flex justify-between text-stone-600"><span>{taxRate.label}</span><span>CAD ${taxAmount.toFixed(2)}</span></div>}
          <div className="flex justify-between border-t border-stone-200 pt-1 font-semibold text-stone-800">
            <span>Total</span><span>CAD ${(subtotal + shippingCost + taxAmount).toFixed(2)}</span>
          </div>
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onBack} className="flex-1 rounded-full border border-stone-200 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300">← Back</button>
        <button
          type="submit"
          disabled={!canContinue}
          className="flex-[2] rounded-full bg-stone-800 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
        >
          {shipping.rateStatus === "loading" ? "Calculating…" : "Continue to payment →"}
        </button>
      </div>
    </form>
  );
}

/* ── Interac payment step ────────────────────────────────────────────────── */
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); }}
      className="ml-2 rounded-lg bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-500 transition-colors hover:bg-stone-200 hover:text-stone-800"
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function InteracPaymentStep({
  total,
  orderId,
  submitting,
  submitError,
  onBack,
  onPaymentSent,
}: {
  total: number;
  orderId: string | null;
  submitting: boolean;
  submitError: string;
  onBack: () => void;
  onPaymentSent: () => void;
}) {
  const interacEmail  = process.env.NEXT_PUBLIC_INTERAC_EMAIL  ?? "info.momentstack@gmail.com";
  const recipientName = process.env.NEXT_PUBLIC_BUSINESS_NAME  ?? "Moment Stack";

  if (!orderId) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-stone-800" />
        <p className="text-sm text-stone-500">Creating your order…</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-xl text-stone-800">Pay by Interac e-Transfer</h2>

      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-stone-400">Amount to send</p>
        <p className="mt-1 font-serif text-4xl font-semibold text-stone-800">CAD ${total.toFixed(2)}</p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-6 py-5 space-y-4">
        <p className="font-semibold text-amber-900">Interac e-Transfer details</p>
        <div className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-3 border border-amber-100">
            <span className="text-stone-500">Send to (email)</span>
            <span className="font-mono font-medium text-stone-800">{interacEmail}<CopyButton text={interacEmail} /></span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-3 border border-amber-100">
            <span className="text-stone-500">Recipient name</span>
            <span className="font-medium text-stone-800">{recipientName}</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-3 border border-amber-100">
            <span className="text-stone-500">Message / memo</span>
            <span className="font-mono font-medium text-stone-800">{orderId}<CopyButton text={orderId} /></span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-100 bg-stone-50 px-6 py-5">
        <p className="font-medium text-stone-800 text-sm mb-3">How to send</p>
        <ol className="space-y-2 text-sm text-stone-600">
          <li className="flex gap-2"><span className="flex-shrink-0 font-bold text-rose-400">1.</span>Open your banking app or online banking.</li>
          <li className="flex gap-2"><span className="flex-shrink-0 font-bold text-rose-400">2.</span>Select <strong>Send Interac e-Transfer</strong>.</li>
          <li className="flex gap-2"><span className="flex-shrink-0 font-bold text-rose-400">3.</span>Send <strong>CAD ${total.toFixed(2)}</strong> to <strong>{interacEmail}</strong>.</li>
          <li className="flex gap-2"><span className="flex-shrink-0 font-bold text-rose-400">4.</span>Include your order ID <strong>{orderId}</strong> in the message field.</li>
          <li className="flex gap-2"><span className="flex-shrink-0 font-bold text-rose-400">5.</span>Return here and click the button below.</li>
        </ol>
        <p className="mt-3 text-xs text-stone-400">Autodeposit is enabled — no security question needed.</p>
      </div>

      {submitError && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{submitError}</p>
      )}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onBack} disabled={submitting} className="flex-1 rounded-full border border-stone-200 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300 disabled:opacity-50">← Back</button>
        <button type="button" onClick={onPaymentSent} disabled={submitting} className="flex-[2] rounded-full bg-emerald-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60">
          {submitting ? "Recording…" : "I've sent the payment →"}
        </button>
      </div>
      <p className="text-center text-xs text-stone-400">
        Clicking this does not mark your order as paid. We will verify the transfer and confirm your order manually.
      </p>
    </div>
  );
}

/* ── Sidebar ─────────────────────────────────────────────────────────────── */
function OrderSidebarSummary({
  items,
  subtotal,
  shippingCost,
  taxAmount,
  taxLabel,
}: {
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  taxAmount: number;
  taxLabel: string;
}) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">Order summary</p>
      <div className="mt-3 space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-2 text-sm">
            <span className="text-stone-700 leading-snug">{item.productName}<span className="text-stone-400"> × {item.quantity}</span></span>
            <span className="font-medium text-stone-800 whitespace-nowrap">${item.total.toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-1 border-t border-stone-100 pt-3 text-sm">
        <div className="flex justify-between text-stone-500"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
        <div className="flex justify-between text-stone-500">
          <span>Shipping</span>
          <span>{shippingCost > 0 ? `$${shippingCost.toFixed(2)}` : "—"}</span>
        </div>
        {taxAmount > 0 && <div className="flex justify-between text-stone-500"><span>{taxLabel}</span><span>${taxAmount.toFixed(2)}</span></div>}
        <div className="flex justify-between border-t border-stone-100 pt-2 font-semibold text-stone-800">
          <span>Total (CAD)</span>
          <span>${(subtotal + shippingCost + taxAmount).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

/* ── Main checkout ───────────────────────────────────────────────────────── */
export default function CheckoutClient() {
  const router = useRouter();
  const { items, removeItem, clearCart } = useCart();

  const [step, setStep] = useState<Step>("review");
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => setIsLoggedIn(!!data.user))
      .catch(() => setIsLoggedIn(false));
  }, []);

  const [info, setInfo] = useState<CustomerInfo>({ firstName: "", lastName: "", email: "", phone: "" });
  const [shipping, setShipping] = useState<ShippingInfo>({
    address: { line1: "", line2: "", city: "", province: "", postalCode: "" },
    cost: null,
    rateStatus: "idle",
    rateError: "",
    packageDetails: null,
    estimatedDelivery: null,
    postageType: null,
  });

  // Interac payment state
  const [orderId, setOrderId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Pricing
  const subtotal     = items.reduce((s, i) => s + i.total, 0);
  const shippingCost = shipping.cost ?? 0;
  const taxRate      = TAX_RATES[shipping.address.province];
  const taxAmount    = taxRate ? (subtotal + shippingCost) * taxRate.rate : 0;
  const total        = subtotal + shippingCost + taxAmount;

  const createOrder = useCallback(async () => {
    if (orderId) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: `${info.firstName} ${info.lastName}`, email: info.email, phone: info.phone },
          shipping: {
            address:            shipping.address,
            method:             "Standard shipping",
            cost:               shippingCost,
            package:            shipping.packageDetails,
            estimated_delivery: shipping.estimatedDelivery,
            postage_type:       shipping.postageType,
          },
          items,
          subtotal,
          shippingCost,
          tax: taxAmount,
          total,
          currency: "CAD",
          r2Files: items.flatMap((item) =>
            (item.r2Keys ?? []).map((key) => ({
              key,
              filename: key.split("/").pop() ?? "file",
              url: `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? ""}/${key}`,
            }))
          ),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Order could not be placed. Please try again.");
      }
      const { orderId: id } = await res.json();
      setOrderId(id);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }, [orderId, info, shipping, shippingCost, items, subtotal, taxAmount, total]);

  function goToPayment() {
    setStep("payment");
    createOrder();
  }

  async function handlePaymentSent() {
    if (!orderId) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "payment_sent" }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Could not record payment. Please try again.");
      }
      clearCart();
      router.push(`/checkout/confirmation?orderId=${orderId}&email=${encodeURIComponent(info.email)}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#faf7f2] text-stone-800">
      <Header />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-screen-lg px-4 py-8 sm:px-6 sm:py-10">
          <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm text-stone-500 transition-colors hover:text-rose-500">← Continue shopping</Link>
          <h1 className="mt-4 font-serif text-2xl text-stone-800 sm:text-3xl">Checkout</h1>

          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1">
              <StepBar current={step} />

              {step === "review" && (
                <ReviewStep items={items} subtotal={subtotal} isLoggedIn={isLoggedIn} onRemove={removeItem} onContinue={() => setStep("info")} />
              )}
              {step === "info" && (
                <InfoStep info={info} onChange={(p) => setInfo((s) => ({ ...s, ...p }))} onBack={() => setStep("review")} onContinue={() => setStep("shipping")} />
              )}
              {step === "shipping" && (
                <ShippingStep
                  shipping={shipping}
                  items={items}
                  subtotal={subtotal}
                  onChange={(p) => setShipping((s) => ({ ...s, ...p }))}
                  onBack={() => setStep("info")}
                  onContinue={goToPayment}
                />
              )}
              {step === "payment" && (
                <InteracPaymentStep total={total} orderId={orderId} submitting={submitting} submitError={submitError} onBack={() => setStep("shipping")} onPaymentSent={handlePaymentSent} />
              )}
            </div>

            {step !== "review" && items.length > 0 && (
              <div className="w-full lg:w-80 lg:flex-shrink-0">
                <div className="lg:sticky lg:top-24">
                  <OrderSidebarSummary
                    items={items}
                    subtotal={subtotal}
                    shippingCost={shippingCost}
                    taxAmount={taxAmount}
                    taxLabel={taxRate?.label ?? ""}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
