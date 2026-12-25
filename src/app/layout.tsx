import type { Metadata } from "next";
import "./globals.css";

const storeName = process.env.STORE_NAME ?? "Your Store";

export const metadata: Metadata = {
  title: { default: storeName, template: `%s | ${storeName}` },
  description: "Shop premium products online.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
