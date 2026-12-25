"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartContext";
import { formatMoney } from "@/lib/money";

export default function CartPage() {
  const { items, subtotal, setQty, remove, ready } = useCart();
  const router = useRouter();

  if (!ready) return <p className="py-12 text-center text-gray-500">Loading cart…</p>;

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <Link href="/" className="btn-primary mt-6">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Shopping cart</h1>
      <div className="grid gap-8 lg:grid-cols-3">
        <ul className="space-y-4 lg:col-span-2">
          {items.map((i) => (
            <li key={i.key} className="card flex gap-4 p-4">
              <Link href={`/product/${i.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                {i.image && <img src={i.image} alt={i.name} className="h-full w-full object-cover" />}
              </Link>
              <div className="flex flex-1 flex-col">
                <p className="font-medium">{i.name}</p>
                {i.variantLabel && <p className="text-sm text-gray-500">{i.variantLabel}</p>}
                <p className="mt-1 font-semibold">{formatMoney(i.price)}</p>
                <div className="mt-auto flex flex-wrap items-center gap-4 pt-2">
                  <div className="flex items-center rounded-lg border">
                    <button aria-label="Decrease quantity" className="px-3 py-1" disabled={i.quantity <= 1} onClick={() => setQty(i.key, i.quantity - 1)}>−</button>
                    <span className="w-10 text-center">{i.quantity}</span>
                    <button aria-label="Increase quantity" className="px-3 py-1" disabled={i.quantity >= i.stock} onClick={() => setQty(i.key, i.quantity + 1)}>+</button>
                  </div>
                  <button className="text-sm text-red-600 hover:underline" onClick={() => remove(i.key)}>Remove</button>
                  <span className="ml-auto text-sm font-semibold">Subtotal {formatMoney(i.price * i.quantity)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="card h-fit space-y-4 p-5">
          <div className="flex justify-between text-lg font-bold">
            <span>Cart total</span>
            <span>{formatMoney(subtotal)}</span>
          </div>
          <button className="btn-primary w-full" onClick={() => router.push("/checkout")}>
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </div>
  );
}
