import { Suspense } from "react";
import CheckoutClient from "@/components/CheckoutClient";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const cfg = await db.gatewayConfig.findUnique({ where: { id: "default" } });
  const publishableKey = cfg?.active && cfg.publishableKey ? cfg.publishableKey : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Checkout</h1>
      <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
        <CheckoutClient publishableKey={publishableKey} />
      </Suspense>
    </div>
  );
}
