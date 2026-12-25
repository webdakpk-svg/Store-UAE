"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart, lineKey } from "./CartContext";
import { formatMoney } from "@/lib/money";
import type { SerializedProduct } from "@/lib/store";

// Homepage card: no badges or ratings. "Cart" and "Buy Now" sit side by side.
// Products with options open their product page first, so the customer picks the options.
export default function ProductCard({ product }: { product: SerializedProduct }) {
  const router = useRouter();
  const { add } = useCart();
  const needsOptions = product.options.length > 0;
  const outOfStock = !needsOptions && product.stock < 1;
  const image = product.images[0] ?? null;
  const hasDiscount = product.comparePrice !== null && product.comparePrice > product.price;

  const baseItem = {
    productId: product.id,
    variantId: null,
    slug: product.slug,
    name: product.name,
    image,
    variantLabel: null,
    price: product.price,
    stock: product.stock,
  };

  function handleCart() {
    if (needsOptions) {
      router.push(`/product/${product.slug}`);
      return;
    }
    add(baseItem, 1);
    if (window.innerWidth < 768) router.push("/cart");
  }

  function handleBuyNow() {
    if (needsOptions) {
      router.push(`/product/${product.slug}`);
      return;
    }
    sessionStorage.setItem(
      "khan-buy-now",
      JSON.stringify([{ ...baseItem, key: lineKey(product.id, null), quantity: 1 }])
    );
    router.push("/checkout?direct=1");
  }

  return (
    <article className="card flex flex-col overflow-hidden transition hover:shadow-lg">
      <Link href={`/product/${product.slug}`} className="block aspect-square bg-gray-100">
        {image && <img src={image} alt={product.name} className="h-full w-full object-cover" loading="lazy" />}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link href={`/product/${product.slug}`} className="line-clamp-2 text-sm font-medium hover:text-gold">
          {product.name}
        </Link>
        <div className="flex flex-wrap items-baseline gap-1">
          <span className="font-bold">{formatMoney(product.price)}</span>
          {hasDiscount && <span className="text-xs text-gray-400 line-through">{formatMoney(product.comparePrice!)}</span>}
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
          <button className="btn-outline !px-2 !py-2 text-sm" onClick={handleCart} disabled={outOfStock}>
            {outOfStock ? "Out of stock" : "Cart"}
          </button>
          <button className="btn-primary !px-2 !py-2 text-sm" onClick={handleBuyNow} disabled={outOfStock}>
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
