"use client";

import { useEffect } from "react";
import { useCart } from "./CartContext";

// Rendered only on a verified paid order's thank-you page.
export default function ClearCart() {
  const { clear } = useCart();
  useEffect(() => {
    clear();
    sessionStorage.removeItem("khan-buy-now");
  }, [clear]);
  return null;
}
