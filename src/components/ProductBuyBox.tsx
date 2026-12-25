"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "./CartContext";
import { formatMoney } from "@/lib/money";
import type { SerializedProduct } from "@/lib/store";
import Stars from "./Stars";

export default function ProductBuyBox({ product }: { product: SerializedProduct }) {
  const router = useRouter();
  const { add } = useCart();
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  const hasOptions = product.options.length > 0;
  const variant = hasOptions
    ? product.variants.find((v) => product.options.every((o) => selected[o.name] && v.attributes[o.name] === selected[o.name])) ?? null
    : null;

  const allChosen = product.options.every((o) => !!selected[o.name]);
  const complete = !hasOptions || (allChosen && !!variant);
  const price = variant ? variant.price : product.price;
  const stock = hasOptions ? variant?.stock ?? 0 : product.stock;
  const variantLabel = hasOptions && variant ? product.options.map((o) => selected[o.name]).join(" / ") : null;
  const image = product.images[active] ?? product.images[0] ?? null;
  const missing = product.options.filter((o) => !selected[o.name]).map((o) => o.name);

  const item = {
    productId: product.id,
    variantId: variant?.id ?? null,
    slug: product.slug,
    name: product.name,
    image,
    variantLabel,
    price,
    stock,
  };

  const canPurchase = complete && stock > 0;

  function addToCart() {
    if (!canPurchase) return;
    add(item, 1);
    setMessage("Added to your cart");
    if (window.innerWidth < 768) router.push("/cart");
  }

  function buyNow() {
    if (!canPurchase) return;
    const line = { ...item, key: `${item.productId}:${item.variantId ?? "base"}`, quantity: 1 };
    sessionStorage.setItem("khan-buy-now", JSON.stringify([line]));
    router.push("/checkout?direct=1");
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <div className="aspect-square overflow-hidden rounded-card bg-gray-100">
          {image && <img src={image} alt={product.name} className="h-full w-full object-cover" />}
        </div>
        {product.images.length > 1 && (
          <div className="mt-3 grid grid-cols-4 gap-3">
            {product.images.slice(0, 4).map((src, i) => (
              <button
                key={src + i}
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                className={`aspect-square overflow-hidden rounded-lg border-2 ${i === active ? "border-gold" : "border-transparent"}`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{product.name}</h1>
        {product.rating !== null && (
          <div className="mt-2 flex items-center gap-2 text-sm">
            <Stars rating={product.rating} />
            <span className="text-gray-500">{product.rating.toFixed(1)} · {product.reviewCount} reviews</span>
          </div>
        )}

        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-2xl font-bold">{formatMoney(price)}</span>
          {product.comparePrice && product.comparePrice > price && (
            <span className="text-gray-400 line-through">{formatMoney(product.comparePrice)}</span>
          )}
        </div>

        {product.shortDescription && <p className="mt-4 text-gray-600">{product.shortDescription}</p>}

        {hasOptions && (
          <div className="mt-6 space-y-4 border-t pt-6">
            {product.options.map((group) => (
              <div key={group.name}>
                <p className="mb-2 text-sm font-semibold">
                  {group.name}: <span className="font-normal text-gray-500">{selected[group.name] ?? "Select"}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.values.map((value) => {
                    const isSelected = selected[group.name] === value;
                    return (
                      <button
                        key={value}
                        onClick={() => {
                          setSelected((s) => ({ ...s, [group.name]: value }));
                          setMessage(null);
                        }}
                        aria-pressed={isSelected}
                        className={`min-w-[3rem] rounded-lg border px-3 py-2 text-sm transition ${
                          isSelected ? "border-navy bg-navy text-white" : "border-gray-300 hover:border-navy"
                        }`}
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 space-y-2">
          <p className="text-sm">
            {stock < 1 ? (
              <span className="text-red-600">Out of stock</span>
            ) : complete ? (
              <span className="text-green-700">In stock ({stock} available)</span>
            ) : (
              <span className="text-gray-500">Select {missing.join(" and ")} to continue</span>
            )}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button className="btn-outline" onClick={addToCart} disabled={!canPurchase}>
              Add to Cart
            </button>
            <button className="btn-primary" onClick={buyNow} disabled={!canPurchase}>
              Buy Now
            </button>
          </div>
          {message && <p role="status" className="text-sm text-green-700">{message}</p>}
        </div>
      </div>
    </div>
  );
}
