import type { Prisma } from "@prisma/client";
import { db } from "./db";

export type OptionGroup = { name: string; values: string[] };

export type SerializedProduct = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  price: number;
  comparePrice: number | null;
  images: string[];
  stock: number;
  rating: number | null;
  reviewCount: number;
  isNew: boolean;
  options: OptionGroup[];
  variants: { id: string; attributes: Record<string, string>; price: number; stock: number }[];
  category: string | null;
  categoryId: string | null;
};

export const productInclude = {
  variants: true,
  category: true,
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export function serializeProduct(p: ProductWithRelations): SerializedProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    description: p.description,
    price: p.price,
    comparePrice: p.comparePrice,
    images: p.images,
    stock: p.stock,
    rating: p.rating,
    reviewCount: p.reviewCount,
    isNew: p.isNew,
    options: (p.options as OptionGroup[] | null) ?? [],
    variants: p.variants.map((v) => ({
      id: v.id,
      attributes: v.attributes as Record<string, string>,
      price: v.price,
      stock: v.stock,
    })),
    category: p.category?.name ?? null,
    categoryId: p.categoryId,
  };
}

export async function getPublishedProducts(take = 8) {
  const rows = await db.product.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    take,
    include: productInclude,
  });
  return rows.map(serializeProduct);
}
