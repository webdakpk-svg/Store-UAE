import Stripe from "stripe";
import { db } from "./db";
import { decrypt } from "./crypto";

export async function getGatewayConfig() {
  return db.gatewayConfig.findUnique({ where: { id: "default" } });
}

// Server-only. Secrets are decrypted here and never leave the server.
export async function getStripe(): Promise<Stripe> {
  const cfg = await getGatewayConfig();
  if (!cfg?.active || !cfg.encryptedSecret) throw new Error("Payment gateway is not configured");
  return new Stripe(decrypt(cfg.encryptedSecret), { apiVersion: "2024-06-20" });
}

export function stripeFromSecret(secret: string): Stripe {
  return new Stripe(secret, { apiVersion: "2024-06-20" });
}
