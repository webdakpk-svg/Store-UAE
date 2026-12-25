"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useCart, type CartItem } from "./CartContext";
import { formatMoney } from "@/lib/money";

type Customer = {
  fullName: string;
  phone: string;
  email: string;
  nationality: string;
  city: string;
  address: string;
};

const FIELDS: { name: keyof Customer; label: string; type: string; autoComplete: string }[] = [
  { name: "fullName", label: "Full name", type: "text", autoComplete: "name" },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email" },
  { name: "nationality", label: "Nationality", type: "text", autoComplete: "country-name" },
  { name: "city", label: "City", type: "text", autoComplete: "address-level2" },
  { name: "address", label: "Full delivery address", type: "text", autoComplete: "street-address" },
];

type PaymentSession = {
  clientSecret: string;
  orderNumber: string;
  subtotal: number;
  shipping: number;
  total: number;
};

export default function CheckoutClient({ publishableKey }: { publishableKey: string | null }) {
  const cart = useCart();
  const params = useSearchParams();
  const direct = params.get("direct") === "1";

  const [directItems, setDirectItems] = useState<CartItem[] | null>(null);
  useEffect(() => {
    if (!direct) return;
    try {
      setDirectItems(JSON.parse(sessionStorage.getItem("khan-buy-now") ?? "[]"));
    } catch {
      setDirectItems([]);
    }
  }, [direct]);

  const items = direct ? directItems ?? [] : cart.items;
  const estimate = items.reduce((s, i) => s + i.price * i.quantity, 0);

  const [customer, setCustomer] = useState<Customer>({ fullName: "", phone: "", email: "", nationality: "", city: "", address: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState<PaymentSession | null>(null);

  const stripePromise = useMemo(() => (publishableKey ? loadStripe(publishableKey) : null), [publishableKey]);

  if (!direct && !cart.ready) return <p className="py-12 text-center text-gray-500">Loading…</p>;
  if (direct && directItems === null) return <p className="py-12 text-center text-gray-500">Loading…</p>;

  if (items.length === 0 && !session) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg">Nothing to check out.</p>
        <Link href="/" className="btn-primary mt-4">Continue shopping</Link>
      </div>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not start checkout. Please try again.");
        return;
      }
      setSession(data);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const summary = (
    <aside className="card h-fit p-5">
      <h2 className="mb-4 text-lg font-bold">Order summary</h2>
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.key} className="flex gap-3">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
              {i.image && <img src={i.image} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="flex-1 text-sm">
              <p className="font-medium">{i.name}</p>
              {i.variantLabel && <p className="text-gray-500">{i.variantLabel}</p>}
              <p className="text-gray-500">Qty {i.quantity}</p>
            </div>
            <p className="text-sm font-semibold">{formatMoney(i.price * i.quantity)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-4 space-y-1 border-t pt-4 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatMoney(session?.subtotal ?? estimate)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{formatMoney(session?.shipping ?? 0)}</span></div>
        <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatMoney(session?.total ?? estimate)}</span></div>
      </div>
    </aside>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        {!session ? (
          <form onSubmit={submit} className="card space-y-4 p-5" noValidate>
            <h2 className="text-lg font-bold">Customer information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map((f) => (
                <label key={f.name} className={`block text-sm ${f.name === "address" ? "sm:col-span-2" : ""}`}>
                  <span className="mb-1 block font-medium">{f.label}</span>
                  <input
                    required
                    type={f.type}
                    autoComplete={f.autoComplete}
                    value={customer[f.name]}
                    onChange={(e) => setCustomer({ ...customer, [f.name]: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-navy focus:ring-2 focus:ring-gold/40"
                  />
                </label>
              ))}
            </div>
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy || !publishableKey}>
              {busy ? "Preparing payment…" : "Continue to Store Payment"}
            </button>
            {!publishableKey && <p className="text-sm text-red-700">Payments are not configured yet. The store owner must set up the gateway in the admin panel.</p>}
          </form>
        ) : (
          <div className="card p-5">
            <h2 className="mb-1 text-lg font-bold">Store Payment</h2>
            <p className="mb-4 text-sm text-gray-500">Order {session.orderNumber} · Secured by our payment provider</p>
            {stripePromise && (
              <Elements stripe={stripePromise} options={{ clientSecret: session.clientSecret, appearance: { theme: "stripe" } }}>
                <PayForm orderNumber={session.orderNumber} />
              </Elements>
            )}
          </div>
        )}
      </div>
      {summary}
    </div>
  );
}

function PayForm({ orderNumber }: { orderNumber: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  async function onPay(e: FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);
    setMessage(null);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/thank-you/${orderNumber}` },
    });
    // On success the browser is redirected to the thank-you page; only errors arrive here.
    if (error) setMessage(error.message ?? "Payment failed. Please try again.");
    setPaying(false);
  }

  return (
    <form onSubmit={onPay} className="space-y-4">
      <PaymentElement />
      {message && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{message}</p>}
      <button type="submit" className="btn-primary w-full" disabled={!stripe || paying}>
        {paying ? "Processing…" : "Pay now"}
      </button>
    </form>
  );
}
