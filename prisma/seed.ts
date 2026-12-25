import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

type Opt = { name: string; values: string[] };
type Seed = {
  slug: string; name: string; sku: string; category: string;
  shortDescription: string; description: string;
  price: number; comparePrice: number | null;
  images: string[]; stock: number; rating: number; reviewCount: number;
  options: Opt[];
};

const SIZES = ["S", "M", "L", "XL"];

// Prices are in fils (AED x 100).
const PRODUCTS: Seed[] = [
  { slug: "classic-cotton-tee", name: "Classic Cotton Tee", sku: "TEE-001", category: "apparel",
    shortDescription: "Soft, breathable cotton with a relaxed fit.", description: "Made from 100% combed cotton.\nRelaxed fit, reinforced collar, pre-shrunk.",
    price: 9900, comparePrice: 12900, images: ["/products/tee-navy.png", "/products/tee-black.png", "/products/tee-white.png"], stock: 0, rating: 4.5, reviewCount: 24,
    options: [{ name: "Color", values: ["Black", "White", "Navy"] }, { name: "Size", values: SIZES }] },
  { slug: "linen-overshirt", name: "Linen Overshirt", sku: "APP-002", category: "apparel",
    shortDescription: "Lightweight linen layer for warm evenings.", description: "Breathable European linen, two chest pockets, relaxed fit.",
    price: 24900, comparePrice: null, images: ["/products/overshirt-sand.png", "/products/overshirt-olive.png"], stock: 0, rating: 4.7, reviewCount: 11,
    options: [{ name: "Color", values: ["Sand", "Olive"] }, { name: "Size", values: SIZES }] },
  { slug: "merino-crew-sweater", name: "Merino Crew Sweater", sku: "APP-003", category: "apparel",
    shortDescription: "Fine-knit merino wool for cool days.", description: "Extra-fine merino, machine washable on wool cycle, ribbed cuffs and hem.",
    price: 18900, comparePrice: null, images: ["/products/sweater.png"], stock: 0, rating: 4.8, reviewCount: 16,
    options: [{ name: "Color", values: ["Olive", "Cream"] }, { name: "Size", values: SIZES }] },
  { slug: "ceramic-pour-over-set", name: "Ceramic Pour-Over Set", sku: "KIT-001", category: "kitchen",
    shortDescription: "Dripper and carafe set for slow, clean coffee.", description: "Heat-resistant ceramic dripper with a 600 ml glass carafe.",
    price: 18900, comparePrice: null, images: ["/products/pourover.png"], stock: 15, rating: 4.8, reviewCount: 9, options: [] },
  { slug: "cast-iron-skillet", name: "Cast Iron Skillet 26 cm", sku: "KIT-002", category: "kitchen",
    shortDescription: "Pre-seasoned cast iron that gets better with use.", description: "Pre-seasoned with natural oil. Works on gas, electric, induction and oven up to 260 C.",
    price: 21900, comparePrice: null, images: ["/products/skillet.png"], stock: 14, rating: 4.9, reviewCount: 31, options: [] },
  { slug: "stoneware-dinner-set", name: "Stoneware Dinner Set for 4", sku: "KIT-003", category: "kitchen",
    shortDescription: "Matte stoneware plates and bowls, dishwasher safe.", description: "Set of 4 dinner plates and 4 bowls. Chip resistant, microwave and dishwasher safe.",
    price: 25900, comparePrice: 29900, images: ["/products/plates.png"], stock: 9, rating: 4.6, reviewCount: 12, options: [] },
  { slug: "ceramic-mug-set", name: "Ceramic Mug Set of 4", sku: "KIT-004", category: "kitchen",
    shortDescription: "Four glazed mugs, 350 ml each.", description: "Glazed stoneware, comfortable handle, dishwasher and microwave safe.",
    price: 9900, comparePrice: null, images: ["/products/mugs.png"], stock: 22, rating: 4.7, reviewCount: 20, options: [] },
  { slug: "insulated-steel-bottle", name: "Insulated Steel Bottle 750 ml", sku: "HOME-002", category: "home",
    shortDescription: "Keeps drinks cold 24 hours, hot 12 hours.", description: "Double-wall vacuum steel. Leak-proof lid. BPA-free.",
    price: 11900, comparePrice: 14900, images: ["/products/bottle-gold.png", "/products/bottle-silver.png"], stock: 0, rating: 4.6, reviewCount: 37,
    options: [{ name: "Finish", values: ["Gold", "Silver"] }] },
  { slug: "soy-candle-trio", name: "Soy Wax Candle Trio", sku: "HOME-003", category: "home",
    shortDescription: "Three hand-poured candles in signature scents.", description: "Natural soy wax, cotton wicks, about 40 hours burn time each.",
    price: 13900, comparePrice: 15900, images: ["/products/candle.png"], stock: 25, rating: 4.9, reviewCount: 52, options: [] },
  { slug: "oak-serving-board", name: "Oak Serving Board", sku: "HOME-004", category: "home",
    shortDescription: "Solid oak board for cheese, bread and more.", description: "Food-safe oil finish. Hand-sanded edges. 40 x 20 cm.",
    price: 15900, comparePrice: null, images: ["/products/board.png"], stock: 12, rating: 4.6, reviewCount: 14, options: [] },
  { slug: "canvas-tote-bag", name: "Canvas Tote Bag", sku: "ACC-001", category: "accessories",
    shortDescription: "Heavyweight canvas tote with leather handles.", description: "Durable 12 oz canvas, interior pocket, fits a 14-inch laptop.",
    price: 7900, comparePrice: null, images: ["/products/tote.png"], stock: 30, rating: 4.4, reviewCount: 18, options: [] },
  { slug: "leather-weekender-bag", name: "Leather Weekender Bag", sku: "ACC-002", category: "accessories",
    shortDescription: "Full-grain leather bag for two-night trips.", description: "Full-grain vegetable-tanned leather, brass hardware, detachable strap, 35 litres.",
    price: 44900, comparePrice: null, images: ["/products/weekender.png"], stock: 0, rating: 4.8, reviewCount: 8,
    options: [{ name: "Color", values: ["Tan", "Black"] }] },
];

const CATEGORIES = [
  { name: "Apparel", slug: "apparel", description: "Everyday essentials", sortOrder: 1 },
  { name: "Kitchen", slug: "kitchen", description: "Cookware and tableware", sortOrder: 2 },
  { name: "Home", slug: "home", description: "For your space", sortOrder: 3 },
  { name: "Accessories", slug: "accessories", description: "Carry it with you", sortOrder: 4 },
];

// Every combination of the options, e.g. Color x Size.
function combinations(options: Opt[]): Record<string, string>[] {
  return options.reduce<Record<string, string>[]>(
    (acc, o) => acc.flatMap((c) => o.values.map((v) => ({ ...c, [o.name]: v }))),
    [{}]
  );
}

async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ chars) before seeding.");
  }
  await db.admin.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash: await bcrypt.hash(password, 12) },
  });

  const catIds: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const row = await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
    catIds[c.slug] = row.id;
  }

  for (const p of PRODUCTS) {
    const product = await db.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug, name: p.name, sku: p.sku,
        shortDescription: p.shortDescription, description: p.description,
        price: p.price, comparePrice: p.comparePrice, images: p.images,
        stock: p.stock, rating: p.rating, reviewCount: p.reviewCount,
        options: p.options, categoryId: catIds[p.category],
      },
    });

    // Variations: one row per combination, each with its own SKU and stock.
    if (p.options.length > 0 && (await db.variant.count({ where: { productId: product.id } })) === 0) {
      for (const attrs of combinations(p.options)) {
        const suffix = Object.values(attrs).map((v) => v.slice(0, 2).toUpperCase()).join("");
        await db.variant.create({
          data: { productId: product.id, attributes: attrs, sku: `${p.sku}-${suffix}`, price: p.price, stock: 10 },
        });
      }
    }
  }

  // Homepage hero slides (editable later from the admin panel)
  await db.setting.upsert({
    where: { key: "hero" },
    update: {},
    create: {
      key: "hero",
      value: [
        { imageUrl: "/products/hero-1.png", title: "New season arrivals", subtitle: "Fresh essentials, delivered fast across the UAE.", buttonText: "Shop new", link: "/search?q=" },
        { imageUrl: "/products/hero-2.png", title: "Kitchen, made properly", subtitle: "Cookware and tableware that lasts for years.", buttonText: "Shop kitchen", link: "/category/kitchen" },
        { imageUrl: "/products/hero-3.png", title: "Everyday carry", subtitle: "Bags and bottles built for daily use.", buttonText: "Shop accessories", link: "/category/accessories" },
        { imageUrl: "/products/hero-4.png", title: "Best sellers", subtitle: "The pieces our customers reorder most.", buttonText: "Explore", link: "/search?q=" },
      ],
    },
  });

  console.log(`Seed complete: ${PRODUCTS.length} products, ${CATEGORIES.length} categories.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
