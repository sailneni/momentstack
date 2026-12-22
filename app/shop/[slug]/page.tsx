import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import SizeSelector from "@/components/SizeSelector";
import ProductCustomizerLayout from "@/components/ProductCustomizerLayout";
import { products } from "@/data/products";

type Params = Promise<{ slug: string }>;

function ProductMockupPolaroid() {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-rose-50 to-amber-50 p-8">
      <div className="absolute left-6 top-6 -rotate-12 w-32 bg-white p-2 pb-8 shadow-lg ring-1 ring-stone-100">
        <div className="aspect-square bg-gradient-to-br from-rose-200 to-pink-200" />
        <div className="mx-auto mt-1.5 h-1.5 w-14 rounded-full bg-stone-200" />
      </div>
      <div className="relative z-10 w-36 rotate-3 bg-white p-2.5 pb-9 shadow-2xl ring-1 ring-stone-100">
        <div className="aspect-square bg-gradient-to-br from-amber-100 to-rose-100" />
        <p className="mt-2 text-center font-serif text-[9px] italic text-stone-400">
          Summer 2026
        </p>
      </div>
      <div className="absolute right-6 bottom-10 rotate-8 w-28 bg-white p-2 pb-7 shadow-md ring-1 ring-stone-100">
        <div className="aspect-square bg-gradient-to-br from-sky-100 to-teal-100" />
        <div className="mx-auto mt-1 h-1 w-10 rounded-full bg-stone-200" />
      </div>
    </div>
  );
}

function ProductMockupCalendar() {
  const days = ["S", "M", "T", "W", "T", "F", "S"];
  const cells = [...Array(3).fill(""), ...Array.from({ length: 28 }, (_, i) => i + 1)];

  return (
    <div className="flex h-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-sky-50 to-teal-50 p-8">
      <div className="w-48 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-stone-100">
        <div className="flex justify-around bg-stone-100/80 px-8 py-2">
          <div className="h-3.5 w-3.5 rounded-full border-2 border-stone-300 bg-white" />
          <div className="h-3.5 w-3.5 rounded-full border-2 border-stone-300 bg-white" />
        </div>
        <div className="h-24 bg-gradient-to-br from-sky-200 to-teal-200" />
        <div className="p-3 pb-4">
          <p className="text-center text-[9px] font-semibold uppercase tracking-widest text-stone-500">
            January 2027
          </p>
          <div className="mt-2 grid grid-cols-7 gap-y-1 text-[7px] text-stone-400">
            {days.map((d, i) => (
              <span key={i} className="text-center font-bold text-stone-500">
                {d}
              </span>
            ))}
            {cells.map((c, i) => (
              <span key={i} className="text-center">
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

async function ProductDetails({ params }: { params: Params }) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);

  if (!product) notFound();

  return (
    <ProductCustomizerLayout productSlug={product.slug} className="flex-1">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-400">
        {product.slug === "polaroid-cuts"
          ? "Polaroid photo cuts"
          : "Photo calendar"}
      </span>
      <h1 className="mt-2 font-serif text-3xl text-stone-800 sm:text-4xl">
        {product.name}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-stone-600">
        {product.description}
      </p>

      <div className="mt-5 rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-500">
        <span className="font-medium text-stone-700">Printed at 300 DPI</span>{" "}
        with a 3 mm bleed, ready for professional printing.
      </div>

      <SizeSelector slug={product.slug} />
    </ProductCustomizerLayout>
  );
}

export default function ProductPage({ params }: { params: Params }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#faf7f2] text-stone-800">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-screen-xl px-4 pt-4 sm:px-6">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm text-stone-500 transition-colors hover:text-rose-500"
          >
            ← Back to shop
          </Link>
        </div>

        <div className="flex flex-1 flex-col">
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center gap-2 text-stone-400">
                <span className="animate-spin">⟳</span> Loading product…
              </div>
            }
          >
            <ProductDetails params={params} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
