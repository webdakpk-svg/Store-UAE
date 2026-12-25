import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductBuyBox from "@/components/ProductBuyBox";
import RelatedRail from "@/components/RelatedRail";
import { db } from "@/lib/db";
import { productInclude, serializeProduct } from "@/lib/store";

type Props = { params: { slug: string } };

async function loadProduct(slug: string) {
  const row = await db.product.findFirst({ where: { slug, published: true }, include: productInclude });
  return row ? serializeProduct(row) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await loadProduct(params.slug);
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.shortDescription ?? undefined };
}

export default async function ProductPage({ params }: Props) {
  const product = await loadProduct(params.slug);
  if (!product) notFound();

  const related = product.categoryId
    ? await db.product.findMany({
        where: { categoryId: product.categoryId, published: true, NOT: { id: product.id } },
        take: 6,
        include: productInclude,
      })
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <ProductBuyBox product={product} />

      {product.description && (
        <section className="mt-10 border-t pt-8">
          <h2 className="mb-3 text-xl font-bold">Product details</h2>
          <div className="max-w-3xl whitespace-pre-line leading-relaxed text-gray-700">{product.description}</div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-12 border-t pt-8">
          <h2 className="mb-4 text-xl font-bold">Related products</h2>
          <RelatedRail
            items={related.map((r) => ({
              slug: r.slug,
              name: r.name,
              price: r.price,
              image: r.images[0] ?? null,
            }))}
          />
        </section>
      )}
    </div>
  );
}
