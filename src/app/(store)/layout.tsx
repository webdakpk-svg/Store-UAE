import { CartProvider } from "@/components/CartContext";
import Header from "@/components/Header";
import { db } from "@/lib/db";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } });
  const storeName = process.env.STORE_NAME ?? "Your Store";

  return (
    <CartProvider>
      <Header storeName={storeName} categories={categories} />
      <main className="flex-1">{children}</main>
      <footer className="mt-16 bg-navy text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-white/80">
          © {new Date().getFullYear()} {storeName}. All rights reserved.
        </div>
      </footer>
    </CartProvider>
  );
}
