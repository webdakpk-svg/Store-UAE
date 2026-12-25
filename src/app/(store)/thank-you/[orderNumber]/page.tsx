import Link from "next/link";
import { notFound } from "next/navigation";
import ClearCart from "@/components/ClearCart";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function ThankYouPage({ params }: { params: { orderNumber: string } }) {
  const order = await db.order.findUnique({
    where: { orderNumber: params.orderNumber },
    include: { items: true },
  });
  if (!order) notFound();

  // Only a server-verified payment (set by the Stripe webhook) shows success.
  if (order.paymentStatus === "paid") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ClearCart />
        <div className="card p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">✓</div>
          <h1 className="mt-4 text-2xl font-bold">Thank you, {order.customerName.split(" ")[0]}!</h1>
          <p className="mt-2 text-gray-600">Your order is confirmed. A receipt has been sent to {order.email}.</p>
          <p className="mt-4 font-mono text-sm">Order #{order.orderNumber}</p>

          <ul className="mt-6 divide-y text-left">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between py-3 text-sm">
                <span>{i.name}{i.variantLabel ? ` (${i.variantLabel})` : ""} × {i.quantity}</span>
                <span>{formatMoney(i.unitPrice * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-between border-t pt-3 font-bold">
            <span>Total paid</span>
            <span>{formatMoney(order.total)}</span>
          </div>
          <p className="mt-4 text-sm text-gray-600">Payment status: <span className="font-semibold text-green-700">Paid</span></p>
          <p className="mt-1 text-sm text-gray-600">Delivery to: {order.address}, {order.city}, {order.nationality}</p>
          <Link href="/" className="btn-primary mt-8 w-full">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  if (order.status === "PAYMENT_FAILED") {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Payment was not completed</h1>
        <p className="mt-2 text-gray-600">Your card was not charged. You can try again with the same cart.</p>
        <Link href="/checkout" className="btn-primary mt-6">Try again</Link>
      </div>
    );
  }

  // Payment still awaiting confirmation from the provider; do NOT show success.
  return (
    <>
      <meta httpEquiv="refresh" content="5" />
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Confirming your payment…</h1>
        <p className="mt-2 text-gray-600">This page will update automatically. Order #{order.orderNumber}</p>
      </div>
    </>
  );
}
