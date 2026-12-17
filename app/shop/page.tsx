import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";

export default function ShopPage() {
  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-800">
      <Header />
      <main>
        {/* Page header */}
        <div className="border-b border-stone-100 bg-white px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-400">
              Little Keepsakes
            </span>
            <h1 className="mt-3 font-serif text-5xl text-stone-800">
              Shop keepsakes
            </h1>
            <p className="mt-3 max-w-md text-lg text-stone-500">
              Choose a product, pick a design, add your photos — and we do the
              rest.
            </p>
          </div>
        </div>

        {/* Products */}
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="grid gap-8 md:grid-cols-2">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
