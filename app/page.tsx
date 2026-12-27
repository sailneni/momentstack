import Link from "next/link";
import Image from "next/image";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";
import { templates, type Template } from "@/data/templates";

function HowItWorksStep({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <li className="flex flex-col rounded-2xl bg-[#faf7f2] p-6 sm:p-7">
      <span className="font-serif text-4xl text-rose-300">{number}</span>
      <h3 className="mt-3 font-serif text-lg text-stone-800">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">{description}</p>
    </li>
  );
}

function FeaturePill({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-700">
      <span>{icon}</span>
      <span>{label}</span>
    </div>
  );
}

/* Slight tilts give polaroid cards a natural, hand-placed feel */
const POLAROID_TILTS = [-1.8, 0.7, -0.5, 1.5, -1.2, 0.9];

function PolaroidShowcaseCard({ t, index }: { t: Template; index: number }) {
  const tilt = POLAROID_TILTS[index] ?? 0;
  return (
    <Link href="/shop/polaroid-cuts" className="group block">
      <figure
        className="overflow-hidden rounded-sm bg-white shadow-md ring-1 ring-stone-100/80 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl"
        style={{ transform: `rotate(${tilt}deg)` }}
      >
        {/* Photo area — square, inset like a real polaroid */}
        <div
          className="mx-[9%] mt-[9%] relative overflow-hidden"
          style={{ aspectRatio: "1 / 1" }}
        >
          <Image
            src={`https://picsum.photos/seed/${t.id}/300/300`}
            alt={t.name}
            fill
            className="object-cover"
            sizes="150px"
          />
        </div>
        {/* White bottom strip with name */}
        <figcaption className="px-3 pb-3.5 pt-2.5 text-center">
          <span className="block text-[11px] font-medium tracking-wide text-stone-500 transition-colors group-hover:text-rose-400">
            {t.name}
          </span>
        </figcaption>
      </figure>
    </Link>
  );
}


function TemplateStrip() {
  const polaroids = templates.filter((t) => t.productSlug === "polaroid-cuts");

  return (
    <section className="overflow-hidden bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">

        {/* ── Section header ─────────────────────────────────── */}
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:mb-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-rose-400 mb-3">
              Our designs
            </p>
            <h2 className="font-serif text-3xl leading-snug text-stone-800 sm:text-4xl">
              Six styles, one perfect print.
            </h2>
            <p className="mt-3 max-w-sm text-stone-500 text-sm leading-relaxed">
              Each Polaroid design is crafted to look beautiful at 300 DPI.
              We also offer 21 photo calendar designs —{" "}
              <Link href="/shop/mini-calendar" className="text-rose-400 hover:underline">
                browse calendars →
              </Link>
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex flex-shrink-0 items-center gap-2 rounded-full border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-rose-300 hover:text-rose-500"
          >
            Browse all 27 designs
            <span className="text-stone-300">→</span>
          </Link>
        </div>

        {/* ── Polaroid prints ─────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5 sm:grid-cols-6">
          {polaroids.map((t, i) => (
            <PolaroidShowcaseCard key={t.id} t={t} index={i} />
          ))}
        </div>

        {/* Footer nudge */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-stone-400 sm:mt-10">
          <span>✦ 300 DPI quality</span>
          <span className="hidden h-3 w-px bg-stone-200 sm:block" />
          <span>✦ Ships across Canada</span>
          <span className="hidden h-3 w-px bg-stone-200 sm:block" />
          <span>✦ 21 calendar designs too</span>
        </div>

      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen text-stone-800">
      <Header />
      <main>
        <Hero />

        {/* Products */}
        <section id="products" className="bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:mb-10">
              <div>
                <h2 className="font-serif text-3xl text-stone-800 sm:text-4xl">
                  Our keepsakes
                </h2>
                <p className="mt-2 text-stone-500">
                  Two products, endless combinations.
                </p>
              </div>
              <Link
                href="/shop"
                className="text-sm font-medium text-stone-600 hover:text-rose-500"
              >
                View all →
              </Link>
            </div>

            <div className="grid gap-6 sm:gap-8 md:grid-cols-2">
              {products.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* Features bar */}
        <section className="border-y border-stone-100 bg-white py-5 sm:py-6">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-3 px-4 sm:px-6">
            <FeaturePill icon="🖨️" label="300 DPI professional quality" />
            <FeaturePill icon="✏️" label="Canva-style editor" />
            <FeaturePill icon="🇨🇦" label="Shipped across Canada" />
            <FeaturePill icon="🎁" label="Perfect for gifting" />
            <FeaturePill icon="📐" label="Mini, Standard & A4 sizes" />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="font-serif text-3xl text-stone-800 sm:text-4xl">How it works</h2>
            <p className="mt-2 text-stone-500">
              From your phone to your hands in just a few steps.
            </p>
            <ol className="mt-8 grid gap-4 sm:gap-5 sm:mt-10 md:grid-cols-4">
              <HowItWorksStep
                number="01"
                title="Choose a product"
                description="Pick Polaroid photo cuts or a photo calendar (Mini, Standard, or A4). Then choose your size and format."
              />
              <HowItWorksStep
                number="02"
                title="Pick a design"
                description="Browse our template gallery — filtered by your product, format and size — and pick your favourite."
              />
              <HowItWorksStep
                number="03"
                title="Add your photos"
                description="Upload your best shots. Drag, zoom and position each one exactly how you want it."
              />
              <HowItWorksStep
                number="04"
                title="We print and ship"
                description="Download a print-ready PDF or place your order and we'll print and ship it straight to you."
              />
            </ol>
          </div>
        </section>

        {/* Template strip */}
        <TemplateStrip />

        {/* CTA banner */}
        <section className="bg-stone-800 py-16 text-center text-white sm:py-20">
          <div className="mx-auto max-w-xl px-4 sm:px-6">
            <h2 className="font-serif text-3xl leading-tight sm:text-4xl">
              Ready to create something beautiful?
            </h2>
            <p className="mt-4 text-stone-400">
              Personalized Polaroid prints and photo calendars, designed by you,
              printed by us.
            </p>
            <Link
              href="/shop"
              className="mt-8 inline-block rounded-full bg-white px-8 py-3 text-sm font-medium text-stone-800 transition-colors hover:bg-rose-400 hover:text-white"
            >
              Start creating
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-[#faf7f2] px-4 py-10 text-center text-sm text-stone-500 sm:px-6">
        <p className="font-serif text-lg text-stone-700">MomentStack</p>
        <p className="mt-2">
          Personalized photo prints, made with love in Canada.
        </p>
        {/* Social links */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <a
            href="https://www.instagram.com/momentstack.ca/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="MomentStack on Instagram"
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-rose-300 hover:text-rose-500"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
            </svg>
            @momentstack.ca
          </a>
        </div>
        <p className="mt-4">© 2026 MomentStack. All rights reserved.</p>
      </footer>
    </div>
  );
}
