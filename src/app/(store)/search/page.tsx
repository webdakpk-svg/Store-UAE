import ProductCard from "@/components/ProductCard";
import { db } from "@/lib/db";
import { productInclude, serializeProduct } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q ?? "").trim().slice(0, 100);
  const rows = q
    ? await db.product.findMany({
        where: { published: true, OR: [{ name: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }] },
        include: productInclude,
        take: 48,
      })
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">{q ? `Results for “${q}”` : "Search"}</h1>
      {q && rows.length === 0 && <p className="text-gray-500">No products matched your search.</p>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {rows.map((r) => <ProductCard key={r.id} product={serializeProduct(r)} />)}
      </div>
    </div>
  );
}
