import Link from "next/link";
import Image from "next/image";

function PolaroidCollage() {
  return (
    <div className="relative h-72 w-full select-none overflow-hidden sm:h-96" aria-hidden="true">
      {/* Back-left card */}
      <div className="absolute left-4 top-6 -rotate-12 w-32 bg-white p-2.5 pb-9 shadow-xl ring-1 ring-stone-100 sm:w-40">
        <div className="relative aspect-square overflow-hidden">
          <Image src="https://picsum.photos/seed/bestfriends/400/400" alt="Best friends" fill className="object-cover" />
        </div>
        <p className="mt-2 text-center font-serif text-[9px] italic text-stone-400">
          Best friends
        </p>
      </div>

      {/* Back-right card */}
      <div className="absolute right-10 top-10 rotate-8 w-28 bg-white p-2 pb-8 shadow-lg ring-1 ring-stone-100 sm:w-36">
        <div className="relative aspect-square overflow-hidden">
          <Image src="https://picsum.photos/seed/summertrip/400/400" alt="Summer trip" fill className="object-cover" />
        </div>
        <p className="mt-2 text-center font-serif text-[9px] italic text-stone-400">
          Summer trip
        </p>
      </div>

      {/* Middle card */}
      <div className="absolute left-20 top-16 -rotate-3 w-36 bg-white p-3 pb-10 shadow-2xl ring-1 ring-stone-100 sm:left-24 sm:top-20 sm:w-44">
        <div className="relative aspect-square overflow-hidden">
          <Image src="https://picsum.photos/seed/goldenhour/400/400" alt="Golden hour" fill className="object-cover" />
        </div>
        <p className="mt-2 text-center font-serif text-[10px] italic text-stone-500">
          Golden hour
        </p>
      </div>

      {/* Front-right card */}
      <div className="absolute bottom-6 right-4 rotate-6 w-28 bg-white p-2 pb-8 shadow-xl ring-1 ring-stone-100 sm:w-36">
        <div className="relative aspect-square overflow-hidden">
          <Image src="https://picsum.photos/seed/greenvibes/400/400" alt="Green vibes" fill className="object-cover" />
        </div>
        <p className="mt-2 text-center font-serif text-[9px] italic text-stone-400">
          Green vibes
        </p>
      </div>

      {/* Front-left card */}
      <div className="absolute bottom-10 left-8 rotate-3 w-24 bg-white p-2 pb-8 shadow-lg ring-1 ring-stone-100 sm:w-32">
        <div className="relative aspect-square overflow-hidden">
          <Image src="https://picsum.photos/seed/purplehaze/400/400" alt="Purple haze" fill className="object-cover" />
        </div>
        <p className="mt-1.5 text-center font-serif text-[9px] italic text-stone-400">
          Purple haze
        </p>
      </div>

      {/* Floating badge */}
      <div className="absolute right-0 top-0 rounded-full bg-rose-400 px-3 py-1 text-[10px] font-medium text-white shadow-sm">
        300 DPI
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="bg-[#faf7f2]">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-16 md:grid-cols-2 md:gap-12 md:py-24">
        {/* Text */}
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-400">
            Made with love · Canada
          </span>

          <h1 className="mt-4 font-serif text-4xl leading-[1.1] text-stone-800 sm:text-5xl md:text-6xl">
            Your favourite moments,{" "}
            <em className="not-italic text-rose-400">beautifully</em> printed.
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-stone-600 sm:mt-6 sm:text-lg">
            Turn your photos into Polaroid-style prints and personalized mini
            calendars — with a Canva-style editor, real 300&thinsp;DPI quality
            and delivery across Canada.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8 sm:gap-4">
            <Link
              href="/shop/polaroid-cuts"
              className="rounded-full bg-stone-800 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 sm:px-7"
            >
              Shop Polaroid Prints
            </Link>
            <Link
              href="/shop/mini-calendar"
              className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition-colors hover:border-rose-400 hover:text-rose-500 sm:px-7"
            >
              Make a Calendar
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-500">
            <span>✓ Shipped across Canada</span>
            <span>✓ 300 DPI quality prints</span>
            <span>✓ Easy online editor</span>
          </div>
        </div>

        {/* Visual */}
        <div className="flex justify-center">
          <PolaroidCollage />
        </div>
      </div>
    </section>
  );
}
