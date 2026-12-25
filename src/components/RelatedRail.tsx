"use client";

import Link from "next/link";
import { useRef } from "react";
import { formatMoney } from "@/lib/money";

type Item = { slug: string; name: string; price: number; image: string | null };

export default function RelatedRail({ items }: { items: Item[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * 280, behavior: "smooth" });

  if (items.length === 0) return null;

  return (
    <div className="relative">
      <div ref={ref} className="flex snap-x gap-4 overflow-x-auto scroll-smooth pb-2">
        {items.map((p) => (
          <Link key={p.slug} href={`/product/${p.slug}`} className="card w-56 shrink-0 snap-start overflow-hidden hover:shadow-lg">
            <div className="aspect-square bg-gray-100">
              {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" loading="lazy" />}
            </div>
            <div className="p-3">
              <p className="line-clamp-2 text-sm font-medium">{p.name}</p>
              <p className="mt-1 font-bold">{formatMoney(p.price)}</p>
              <span className="btn-primary mt-3 w-full text-sm">View &amp; Buy</span>
            </div>
          </Link>
        ))}
      </div>
      <button aria-label="Scroll left" onClick={() => scroll(-1)} className="absolute -left-2 top-1/3 hidden rounded-full bg-white px-3 py-2 shadow md:block">‹</button>
      <button aria-label="Scroll right" onClick={() => scroll(1)} className="absolute -right-2 top-1/3 hidden rounded-full bg-white px-3 py-2 shadow md:block">›</button>
    </div>
  );
}
