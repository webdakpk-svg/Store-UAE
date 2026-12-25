"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartContext";

export default function Header({
  storeName,
  categories,
}: {
  storeName: string;
  categories: { slug: string; name: string }[];
}) {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-navy text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <button
          className="rounded-md p-2 md:hidden"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className="block h-0.5 w-5 bg-white" />
          <span className="mt-1 block h-0.5 w-5 bg-white" />
          <span className="mt-1 block h-0.5 w-5 bg-white" />
        </button>

        <Link href="/" className="shrink-0 text-lg font-bold tracking-tight">
          {storeName}
        </Link>

        <form action="/search" className="hidden flex-1 md:flex">
          <input
            name="q"
            placeholder="Search products"
            className="w-full rounded-l-lg px-4 py-2 text-navy outline-none focus:ring-2 focus:ring-gold"
          />
          <button className="rounded-r-lg bg-gold px-4 font-semibold text-navy" type="submit">
            Search
          </button>
        </form>

        <Link href="/cart" className="ml-auto flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-navy-700" aria-label={`Cart, ${count} items`}>
          <span className="text-xl">🛒</span>
          <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-navy">{count}</span>
        </Link>
      </div>

      <form action="/search" className="px-4 pb-3 md:hidden">
        <input
          name="q"
          placeholder="Search products"
          className="w-full rounded-lg px-4 py-2 text-navy outline-none focus:ring-2 focus:ring-gold"
        />
      </form>

      <nav className="hidden border-t border-navy-700 md:block">
        <ul className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 py-2 text-sm">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}`} className="whitespace-nowrap hover:text-gold">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {menuOpen && (
        <nav className="border-t border-navy-700 md:hidden">
          <ul className="flex flex-col px-4 py-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="block py-3" onClick={() => setMenuOpen(false)}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
