export const CURRENCY_CODE = "aed";
export const SHIPPING_FLAT = 0; // minor units; set to e.g. 1500 for AED 15.00

export function formatMoney(minor: number): string {
  return new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" }).format(minor / 100);
}
