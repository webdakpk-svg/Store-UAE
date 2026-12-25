import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { db } from "@/lib/db";
import { productInclude, serializeProduct } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = await db.category.findUnique({ where: { slug: params.slug } });
  if (!category) notFound();
  const rows = await db.product.findMany({
    where: { categoryId: category.id, published: true },
    include: productInclude,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold">{category.name}</h1>
      {category.description && <p className="mb-6 text-gray-500">{category.description}</p>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {rows.map((r) => <ProductCard key={r.id} product={serializeProduct(r)} />)}
      </div>
    </div>
  );
}
