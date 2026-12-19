import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/data/products";

function PolaroidMockup() {
  return (
    <div className="relative flex h-52 w-full items-center justify-center overflow-hidden rounded-t-2xl bg-gradient-to-br from-rose-50 to-amber-50 px-6 py-4">
      {/* Back polaroid */}
      <div className="absolute left-8 top-5 -rotate-[14deg] w-28 bg-white p-2 pb-7 shadow-lg ring-1 ring-stone-100">
        <div className="relative aspect-square overflow-hidden">
          <Image src="https://picsum.photos/seed/kidsmemory/400/400" alt="Kids memory" fill className="object-cover" />
        </div>
        <div className="mx-auto mt-1.5 h-1.5 w-14 rounded-full bg-stone-200" />
      </div>
      {/* Front polaroid */}
      <div className="relative z-10 w-32 rotate-[4deg] bg-white p-2 pb-8 shadow-2xl ring-1 ring-stone-100">
        <div className="relative aspect-square overflow-hidden">
          <Image src="https://picsum.photos/seed/familyphoto/400/400" alt="Family photo" fill className="object-cover" />
        </div>
        <p className="mt-1.5 text-center font-serif text-[9px] italic text-stone-400">
          Summer 2026
        </p>
      </div>
      {/* Back-right polaroid */}
      <div className="absolute right-6 top-8 rotate-[11deg] w-24 bg-white p-1.5 pb-6 shadow-md ring-1 ring-stone-100">
        <div className="relative aspect-square overflow-hidden">
          <Image src="https://picsum.photos/seed/friendsday/400/400" alt="Friends day" fill className="object-cover" />
        </div>
        <div className="mx-auto mt-1 h-1 w-10 rounded-full bg-stone-200" />
      </div>
    </div>
  );
}

function CalendarMockup() {
  const days = ["S", "M", "T", "W", "T", "F", "S"];
  const cells = [...Array(3).fill(""), ...Array.from({ length: 28 }, (_, i) => i + 1)];

  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden rounded-t-2xl bg-gradient-to-br from-sky-50 to-teal-50">
      <div className="w-36 overflow-hidden rounded-lg bg-white shadow-2xl ring-1 ring-stone-100">
        {/* Ring holes */}
        <div className="flex justify-around bg-stone-100/80 px-5 py-1.5">
          <div className="h-3 w-3 rounded-full border-2 border-stone-300 bg-white" />
          <div className="h-3 w-3 rounded-full border-2 border-stone-300 bg-white" />
        </div>
        {/* Photo */}
        <div className="relative h-16 overflow-hidden">
          <Image src="https://picsum.photos/seed/calendarphoto/400/200" alt="Calendar photo" fill className="object-cover" />
        </div>
        {/* Month */}
        <div className="p-2.5 pb-3">
          <p className="text-center text-[8px] font-semibold uppercase tracking-widest text-stone-500">
            January 2027
          </p>
          <div className="mt-1.5 grid grid-cols-7 gap-y-0.5 text-[7px] text-stone-400">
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

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <article className="h-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-100 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:ring-rose-200">
        {product.slug === "polaroid-cuts" ? <PolaroidMockup /> : <CalendarMockup />}

        <div className="p-5">
          <h2 className="font-serif text-xl text-stone-800">{product.name}</h2>
          <p className="mt-1 text-xs font-medium text-rose-400">{product.tagline}</p>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            {product.description}
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-800 group-hover:text-rose-500 transition-colors">
            Customize yours
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
          </span>
        </div>
      </article>
    </Link>
  );
}
