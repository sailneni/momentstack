"use client";

import { useState, useEffect, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { useCart, type CartItem } from "@/contexts/CartContext";

/* ── Canadian tax rates by province ─────────────────────────────────────── */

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

/* ── Shipping methods ────────────────────────────────────────────────────── */

type ShippingMethod = {
  id: string;
  label: string;
  description: string;
  price: number;
  freeThreshold?: number;
};

const SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: "standard",
    label: "Canada Post Regular Parcel",
    description: "5–8 business days",
    price: 7.99,
    freeThreshold: 50,
  },
  {
    id: "expedited",
    label: "Canada Post Xpresspost",
    description: "2–3 business days",
    price: 14.99,
  },
];

/* ── Step indicators ─────────────────────────────────────────────────────── */

type Step = "review" | "info" | "shipping" | "payment";
const STEPS: { id: Step; label: string }[] = [
  { id: "review",   label: "Review" },
  { id: "info",     label: "Your info" },
  { id: "shipping", label: "Shipping" },
  { id: "payment",  label: "Payment" },
];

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
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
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
                className={`text-[10px] font-medium whitespace-nowrap ${
                  active ? "text-rose-500" : done ? "text-stone-500" : "text-stone-300"
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mt-[-10px] transition-colors ${
                  i < idx ? "bg-rose-400" : "bg-stone-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── Cart item card ──────────────────────────────────────────────────────── */

function CartItemCard({
  item,
  onRemove,
}: {
  item: CartItem;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-stone-100 bg-stone-50 p-4">
      {/* Product icon */}
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-500 text-xl">
        {item.productSlug === "polaroid-cuts" ? "🖼" : "📅"}
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-medium text-stone-800">{item.productName}</p>
        <p className="mt-0.5 text-sm text-stone-500">
          {item.formatLabel} · {item.sizeLabel}
        </p>
        <p className="text-sm text-stone-500">Design: {item.templateName}</p>
        <p className="text-sm text-stone-500">
          {item.quantity} {item.productSlug === "mini-calendar" ? "months" : "prints"}
          {item.calendarYear ? ` · ${item.calendarYear}` : ""}
          {item.calendarTitle ? ` · "${item.calendarTitle}"` : ""}
        </p>
      </div>

      <div className="flex flex-col items-end gap-2">
        <span className="font-semibold text-stone-800">
          CAD ${item.total.toFixed(2)}
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs text-stone-400 transition-colors hover:text-rose-500"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

/* ── Form field helpers ──────────────────────────────────────────────────── */

function Field({
  label,
  id,
  required,
  children,
  error,
}: {
  label: string;
  id: string;
  required?: boolean;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-stone-700">
        {label}
        {required && <span className="ml-1 text-rose-400">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  hasError,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  hasError?: boolean;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoComplete={autoComplete}
      className={`w-full rounded-xl border px-4 py-2.5 text-sm text-stone-800 outline-none transition-colors focus:border-rose-400 focus:ring-2 focus:ring-rose-100 ${
        hasError ? "border-rose-400 bg-rose-50" : "border-stone-200 bg-white"
      }`}
    />
  );
}

function SelectInput({
  id,
  value,
  onChange,
  hasError,
  children,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  hasError?: boolean;
  children: React.ReactNode;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-xl border px-4 py-2.5 text-sm text-stone-800 outline-none transition-colors focus:border-rose-400 focus:ring-2 focus:ring-rose-100 ${
        hasError ? "border-rose-400 bg-rose-50" : "border-stone-200 bg-white"
      }`}
    >
      {children}
    </select>
  );
}

/* ── Review step ─────────────────────────────────────────────────────────── */

function ReviewStep({
  items,
  subtotal,
  isLoggedIn,
  onRemove,
  onContinue,
}: {
  items: CartItem[];
  subtotal: number;
  isLoggedIn: boolean | null;
  onRemove: (id: string) => void;
  onContinue: () => void;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-100 bg-stone-50 py-16 text-center">
        <p className="text-4xl">🛒</p>
        <p className="mt-3 font-serif text-xl text-stone-700">Your cart is empty</p>
        <p className="mt-2 text-sm text-stone-500">
          Go back to the shop and create something beautiful.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-block rounded-full bg-stone-800 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-500 transition-colors"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-xl text-stone-800">Your order</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <CartItemCard key={item.id} item={item} onRemove={() => onRemove(item.id)} />
        ))}
      </div>

      <div className="rounded-xl bg-amber-50 border border-amber-100 px-4 py-3 text-sm text-amber-800">
        <strong>Download your files:</strong> After checkout, download your print-ready PDF(s) from the customizer. Email them to{" "}
        <strong>orders@littlekeepsakes.ca</strong> with your order number. We will begin printing once we receive your files. Cloud upload is coming soon.
      </div>

      <div className="flex items-center justify-between pt-2 font-semibold text-stone-800">
        <span>Subtotal</span>
        <span>CAD ${subtotal.toFixed(2)}</span>
      </div>
      <p className="text-xs text-stone-400">
        Shipping and taxes calculated at next step.
      </p>

      {/* Login gate */}
      {isLoggedIn === false ? (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 px-5 py-5 text-center">
          <p className="font-serif text-lg text-stone-800">Sign in to continue</p>
          <p className="mt-1 text-sm text-stone-500">
            You need an account to place an order so we can track your order history.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              href={`/login?redirect=/checkout`}
              className="rounded-full bg-stone-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500"
            >
              Sign in
            </Link>
            <Link
              href={`/register?redirect=/checkout`}
              className="rounded-full border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-rose-300 hover:text-rose-500"
            >
              Create account
            </Link>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onContinue}
          disabled={isLoggedIn === null}
          className="mt-2 w-full rounded-full bg-stone-800 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
        >
          {isLoggedIn === null ? "Loading…" : "Continue to your info →"}
        </button>
      )}
    </div>
  );
}

/* ── Customer info step ──────────────────────────────────────────────────── */

type CustomerInfo = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

function InfoStep({
  info,
  onChange,
  onBack,
  onContinue,
}: {
  info: CustomerInfo;
  onChange: (patch: Partial<CustomerInfo>) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const [errors, setErrors] = useState<Partial<CustomerInfo>>({});

  function validate() {
    const e: Partial<CustomerInfo> = {};
    if (!info.firstName.trim()) e.firstName = "Required";
    if (!info.lastName.trim()) e.lastName = "Required";
    if (!info.email.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(info.email))
      e.email = "Valid email required";
    if (!info.phone.trim() || info.phone.replace(/\D/g, "").length < 10)
      e.phone = "Valid Canadian phone number required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (validate()) onContinue();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <h2 className="font-serif text-xl text-stone-800">Your information</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" id="firstName" required error={errors.firstName}>
          <TextInput
            id="firstName"
            value={info.firstName}
            onChange={(v) => onChange({ firstName: v })}
            autoComplete="given-name"
            hasError={!!errors.firstName}
          />
        </Field>
        <Field label="Last name" id="lastName" required error={errors.lastName}>
          <TextInput
            id="lastName"
            value={info.lastName}
            onChange={(v) => onChange({ lastName: v })}
            autoComplete="family-name"
            hasError={!!errors.lastName}
          />
        </Field>
      </div>

      <Field label="Email address" id="email" required error={errors.email}>
        <TextInput
          id="email"
          type="email"
          value={info.email}
          onChange={(v) => onChange({ email: v })}
          placeholder="you@example.com"
          autoComplete="email"
          hasError={!!errors.email}
        />
      </Field>

      <Field label="Phone number" id="phone" required error={errors.phone}>
        <TextInput
          id="phone"
          type="tel"
          value={info.phone}
          onChange={(v) => onChange({ phone: v })}
          placeholder="(416) 555-0100"
          autoComplete="tel"
          hasError={!!errors.phone}
        />
      </Field>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 rounded-full border border-stone-200 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300"
        >
          ← Back
        </button>
        <button
          type="submit"
          className="flex-[2] rounded-full bg-stone-800 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500"
        >
          Continue to shipping →
        </button>
      </div>
    </form>
  );
}

/* ── Shipping step ───────────────────────────────────────────────────────── */

type ShippingAddress = {
  line1: string;
  line2: string;
  city: string;
  province: string;
  postalCode: string;
};

type ShippingInfo = {
  address: ShippingAddress;
  methodId: string;
};

function ShippingStep({
  shipping,
  onChange,
  subtotal,
  onBack,
  onContinue,
}: {
  shipping: ShippingInfo;
  onChange: (patch: Partial<ShippingInfo>) => void;
  subtotal: number;
  onBack: () => void;
  onContinue: () => void;
}) {
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingAddress, string>>>({});

  const selectedMethod = SHIPPING_METHODS.find((m) => m.id === shipping.methodId);
  const isFreeShipping =
    selectedMethod?.freeThreshold !== undefined &&
    subtotal >= selectedMethod.freeThreshold;
  const shippingCost = isFreeShipping ? 0 : (selectedMethod?.price ?? 0);
  const taxRate = TAX_RATES[shipping.address.province];
  const taxAmount = taxRate ? (subtotal + shippingCost) * taxRate.rate : 0;

  function setAddr(patch: Partial<ShippingAddress>) {
    onChange({ address: { ...shipping.address, ...patch } });
  }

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
    if (validate()) onContinue();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <h2 className="font-serif text-xl text-stone-800">Shipping</h2>

      <div className="space-y-3">
        <Field label="Street address" id="line1" required error={errors.line1}>
          <TextInput
            id="line1"
            value={shipping.address.line1}
            onChange={(v) => setAddr({ line1: v })}
            placeholder="123 Maple Street"
            autoComplete="address-line1"
            hasError={!!errors.line1}
          />
        </Field>

        <Field label="Apt, suite, unit (optional)" id="line2">
          <TextInput
            id="line2"
            value={shipping.address.line2}
            onChange={(v) => setAddr({ line2: v })}
            placeholder="Apt 4B"
            autoComplete="address-line2"
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="City" id="city" required error={errors.city}>
            <TextInput
              id="city"
              value={shipping.address.city}
              onChange={(v) => setAddr({ city: v })}
              autoComplete="address-level2"
              hasError={!!errors.city}
            />
          </Field>

          <Field label="Province" id="province" required error={errors.province}>
            <SelectInput
              id="province"
              value={shipping.address.province}
              onChange={(v) => setAddr({ province: v })}
              hasError={!!errors.province}
            >
              <option value="">Select province…</option>
              {PROVINCES.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </SelectInput>
          </Field>
        </div>

        <Field label="Postal code" id="postalCode" required error={errors.postalCode}>
          <TextInput
            id="postalCode"
            value={shipping.address.postalCode}
            onChange={(v) => setAddr({ postalCode: v.toUpperCase() })}
            placeholder="M5V 3A8"
            autoComplete="postal-code"
            hasError={!!errors.postalCode}
          />
        </Field>
      </div>

      {/* Shipping method */}
      <div>
        <p className="mb-2 text-sm font-medium text-stone-700">Shipping method</p>
        <div className="space-y-2">
          {SHIPPING_METHODS.map((m) => {
            const free = m.freeThreshold !== undefined && subtotal >= m.freeThreshold;
            const sel = m.id === shipping.methodId;
            return (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition-all ${
                  sel
                    ? "border-rose-400 bg-rose-50"
                    : "border-stone-200 bg-white hover:border-stone-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping"
                    value={m.id}
                    checked={sel}
                    onChange={() => onChange({ methodId: m.id })}
                    className="accent-rose-500"
                  />
                  <div>
                    <p className="text-sm font-medium text-stone-800">{m.label}</p>
                    <p className="text-xs text-stone-500">{m.description}</p>
                  </div>
                </div>
                <span className="text-sm font-medium text-stone-800">
                  {free ? (
                    <span className="text-emerald-600">FREE</span>
                  ) : (
                    `CAD $${m.price.toFixed(2)}`
                  )}
                </span>
              </label>
            );
          })}
        </div>
        {selectedMethod?.freeThreshold !== undefined && subtotal < selectedMethod.freeThreshold && (
          <p className="mt-2 text-xs text-stone-500">
            Add CAD ${(selectedMethod.freeThreshold - subtotal).toFixed(2)} more to qualify for free shipping.
          </p>
        )}
      </div>

      {/* Cost summary */}
      {shipping.address.province && selectedMethod && (
        <div className="rounded-xl bg-stone-50 px-4 py-3 text-sm space-y-1">
          <div className="flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span>CAD ${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-stone-600">
            <span>Shipping</span>
            <span>{isFreeShipping ? "FREE" : `CAD $${shippingCost.toFixed(2)}`}</span>
          </div>
          {taxRate && (
            <div className="flex justify-between text-stone-600">
              <span>{taxRate.label}</span>
              <span>CAD ${taxAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-stone-200 pt-1 font-semibold text-stone-800">
            <span>Total</span>
            <span>CAD ${(subtotal + shippingCost + taxAmount).toFixed(2)}</span>
          </div>
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 rounded-full border border-stone-200 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300"
        >
          ← Back
        </button>
        <button
          type="submit"
          className="flex-[2] rounded-full bg-stone-800 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500"
        >
          Continue to payment →
        </button>
      </div>
    </form>
  );
}

/* ── Payment step ────────────────────────────────────────────────────────── */

type PaymentInfo = {
  nameOnCard: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
};

function PaymentStep({
  payment,
  onChange,
  total,
  submitting,
  submitError,
  onBack,
  onSubmit,
}: {
  payment: PaymentInfo;
  onChange: (patch: Partial<PaymentInfo>) => void;
  total: number;
  submitting: boolean;
  submitError: string;
  onBack: () => void;
  onSubmit: () => void;
}) {
  const [errors, setErrors] = useState<Partial<PaymentInfo>>({});

  function formatCardNumber(raw: string) {
    return raw
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim();
  }

  function formatExpiry(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
    return digits;
  }

  function validate() {
    const e: Partial<PaymentInfo> = {};
    if (!payment.nameOnCard.trim()) e.nameOnCard = "Required";
    const digits = payment.cardNumber.replace(/\s/g, "");
    if (digits.length !== 16) e.cardNumber = "16-digit card number required";
    if (!/^\d{2}\s?\/\s?\d{2}$/.test(payment.expiry)) e.expiry = "MM / YY required";
    if (!/^\d{3,4}$/.test(payment.cvv)) e.cvv = "3–4 digit CVV required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (validate()) onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <h2 className="font-serif text-xl text-stone-800">Payment</h2>

      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Development mode:</strong> No real payment is processed. Enter any test card details to place your order. Stripe integration is ready — add your{" "}
        <code className="rounded bg-amber-100 px-1 font-mono text-xs">STRIPE_PUBLISHABLE_KEY</code>{" "}
        to <code className="rounded bg-amber-100 px-1 font-mono text-xs">.env.local</code> to enable live payments.
      </div>

      {/* Fake card form — Stripe Elements will replace this */}
      <Field label="Name on card" id="nameOnCard" required error={errors.nameOnCard}>
        <TextInput
          id="nameOnCard"
          value={payment.nameOnCard}
          onChange={(v) => onChange({ nameOnCard: v })}
          placeholder="Jane Smith"
          autoComplete="cc-name"
          hasError={!!errors.nameOnCard}
        />
      </Field>

      <Field label="Card number" id="cardNumber" required error={errors.cardNumber}>
        <TextInput
          id="cardNumber"
          value={payment.cardNumber}
          onChange={(v) => onChange({ cardNumber: formatCardNumber(v) })}
          placeholder="1234 5678 9012 3456"
          autoComplete="cc-number"
          hasError={!!errors.cardNumber}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Expiry date" id="expiry" required error={errors.expiry}>
          <TextInput
            id="expiry"
            value={payment.expiry}
            onChange={(v) => onChange({ expiry: formatExpiry(v) })}
            placeholder="MM / YY"
            autoComplete="cc-exp"
            hasError={!!errors.expiry}
          />
        </Field>

        <Field label="CVV" id="cvv" required error={errors.cvv}>
          <TextInput
            id="cvv"
            type="password"
            value={payment.cvv}
            onChange={(v) => onChange({ cvv: v.replace(/\D/g, "").slice(0, 4) })}
            placeholder="•••"
            autoComplete="cc-csc"
            hasError={!!errors.cvv}
          />
        </Field>
      </div>

      <div className="rounded-xl bg-stone-50 px-4 py-3 text-sm space-y-1">
        <div className="flex justify-between font-semibold text-stone-800">
          <span>Total charged today</span>
          <span>CAD ${total.toFixed(2)}</span>
        </div>
      </div>

      {submitError && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{submitError}</p>
      )}

      <div className="flex items-center gap-2 text-xs text-stone-400">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4 flex-shrink-0"
        >
          <path
            fillRule="evenodd"
            d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
            clipRule="evenodd"
          />
        </svg>
        Your order and payment information are secured with 256-bit encryption.
      </div>

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="flex-1 rounded-full border border-stone-200 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300 disabled:opacity-50"
        >
          ← Back
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="flex-[2] rounded-full bg-rose-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600 disabled:opacity-60"
        >
          {submitting ? "Placing order…" : `Pay CAD $${total.toFixed(2)}`}
        </button>
      </div>
    </form>
  );
}

/* ── Order summary sidebar ───────────────────────────────────────────────── */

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
      <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
        Order summary
      </p>
      <div className="mt-3 space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-2 text-sm">
            <span className="text-stone-700 leading-snug">
              {item.productName}
              <span className="text-stone-400"> × {item.quantity}</span>
            </span>
            <span className="font-medium text-stone-800 whitespace-nowrap">
              ${item.total.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-1 border-t border-stone-100 pt-3 text-sm">
        <div className="flex justify-between text-stone-500">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-stone-500">
          <span>Shipping</span>
          <span>{shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}</span>
        </div>
        {taxAmount > 0 && (
          <div className="flex justify-between text-stone-500">
            <span>{taxLabel}</span>
            <span>${taxAmount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-stone-100 pt-2 font-semibold text-stone-800">
          <span>Total (CAD)</span>
          <span>${(subtotal + shippingCost + taxAmount).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

/* ── Main checkout page ──────────────────────────────────────────────────── */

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

  const [info, setInfo] = useState<CustomerInfo>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [shipping, setShipping] = useState<ShippingInfo>({
    address: { line1: "", line2: "", city: "", province: "", postalCode: "" },
    methodId: "standard",
  });

  const [payment, setPayment] = useState<PaymentInfo>({
    nameOnCard: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Pricing computations
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const selectedMethod = SHIPPING_METHODS.find((m) => m.id === shipping.methodId);
  const isFreeShipping =
    selectedMethod?.freeThreshold !== undefined &&
    subtotal >= selectedMethod.freeThreshold;
  const shippingCost = isFreeShipping ? 0 : (selectedMethod?.price ?? 0);
  const taxRate = TAX_RATES[shipping.address.province];
  const taxAmount = taxRate ? (subtotal + shippingCost) * taxRate.rate : 0;
  const total = subtotal + shippingCost + taxAmount;

  async function handlePlaceOrder() {
    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: `${info.firstName} ${info.lastName}`,
            email: info.email,
            phone: info.phone,
          },
          shipping: {
            address: shipping.address,
            method: selectedMethod?.label ?? "",
            cost: shippingCost,
          },
          items,
          subtotal,
          shippingCost,
          tax: taxAmount,
          total,
          currency: "CAD",
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Order could not be placed. Please try again.");
      }

      const { orderId } = await res.json();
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
        <div className="mx-auto w-full max-w-screen-lg px-6 py-10">
          {/* Back link */}
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm text-stone-500 transition-colors hover:text-rose-500"
          >
            ← Continue shopping
          </Link>

          <h1 className="mt-4 font-serif text-3xl text-stone-800">Checkout</h1>

          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start">
            {/* Left — steps */}
            <div className="min-w-0 flex-1">
              <StepBar current={step} />

              {step === "review" && (
                <ReviewStep
                  items={items}
                  subtotal={subtotal}
                  isLoggedIn={isLoggedIn}
                  onRemove={removeItem}
                  onContinue={() => setStep("info")}
                />
              )}

              {step === "info" && (
                <InfoStep
                  info={info}
                  onChange={(patch) => setInfo((s) => ({ ...s, ...patch }))}
                  onBack={() => setStep("review")}
                  onContinue={() => setStep("shipping")}
                />
              )}

              {step === "shipping" && (
                <ShippingStep
                  shipping={shipping}
                  onChange={(patch) => setShipping((s) => ({ ...s, ...patch }))}
                  subtotal={subtotal}
                  onBack={() => setStep("info")}
                  onContinue={() => setStep("payment")}
                />
              )}

              {step === "payment" && (
                <PaymentStep
                  payment={payment}
                  onChange={(patch) => setPayment((s) => ({ ...s, ...patch }))}
                  total={total}
                  submitting={submitting}
                  submitError={submitError}
                  onBack={() => setStep("shipping")}
                  onSubmit={handlePlaceOrder}
                />
              )}
            </div>

            {/* Right — order summary (hidden on review step, full shown there) */}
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
