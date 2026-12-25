import { z } from "zod";

export const customerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(20),
  email: z.string().trim().email("Enter a valid email address").max(254),
  nationality: z.string().trim().min(2, "Enter your nationality").max(60),
  city: z.string().trim().min(2, "Enter your city").max(60),
  address: z.string().trim().min(5, "Enter your full delivery address").max(300),
});

export const checkoutSchema = z.object({
  customer: customerSchema,
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().nullable().optional(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1)
    .max(50),
});
