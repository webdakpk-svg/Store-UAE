import Link from "next/link";
import HeroSlider, { type Slide } from "@/components/HeroSlider";
import ProductCard from "@/components/ProductCard";

import { getPublishedProducts } from "@/lib/store";
import { getSetting } from "@/lib/settings";

const DEFAULT_SLIDES: Slide[] = [
  { imageUrl: "/products/placeholder.svg", title: "New season arrivals", subtitle: "Fresh essentials, delivered fast.", buttonText: "Shop new", link: "/search?q=" },
  { imageUrl: "/products/placeholder.svg", title: "Home, refined", subtitle: "Thoughtful pieces for every room.", buttonText: "Shop home", link: "/category/home" },
  { imageUrl: "/products/placeholder.svg", title: "Free returns", subtitle: "Shop with confidence.", buttonText: "Learn more", link: "/" },
  { imageUrl: "/products/placeholder.svg", title: "Member picks", subtitle: "Top-rated by our customers.", buttonText: "Explore", link: "/" },
];

const DEFAULT_INFO = [
  { icon: "⚡", title: "Fast Checkout", text: "Pay in a few taps." },
  { icon: "🚚", title: "Fast Delivery", text: "Quick, tracked shipping." },
  { icon: "🔒", title: "Secure Payments", text: "Encrypted, verified checkout." },
  { icon: "💬", title: "Customer Support", text: "We're here when you need us." },
];

export default async function HomePage() {
  const [slides, info, products] = await Promise.all([
    getSetting<Slide[]>("hero", DEFAULT_SLIDES),
    getSetting<typeof DEFAULT_INFO>("infoBoxes", DEFAULT_INFO),
    getPublishedProducts(12),
  ]);


  return (
    <>
      <HeroSlider slides={slides.slice(0, 4)} />

      <section className="mx-auto mt-6 grid max-w-7xl grid-cols-2 gap-3 px-4 lg:grid-cols-4">
        {info.map((b) => (
          <div key={b.title} className="card flex items-start gap-3 p-4">
            <span className="text-2xl" aria-hidden>{b.icon}</span>
            <div>
              <p className="font-semibold">{b.title}</p>
              <p className="text-sm text-gray-500">{b.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold">New Products</h2>
          <Link href="/search" className="text-sm font-medium text-navy hover:text-gold">View all</Link>
        </div>
        {products.length === 0 ? (
          <p className="text-gray-500">No products yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
