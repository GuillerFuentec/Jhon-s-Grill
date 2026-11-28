import { z } from "zod";

const id = z.number().int().positive();
const sortOrder = z.number().int().nonnegative();
const priceCents = z.number().int().nonnegative();

const categorySchema = z.object({
  id,
  restaurant_id: id,
  name: z.string(),
  sort_order: sortOrder,
});

const variantSchema = z.object({
  id,
  name: z.string(),
  price_cents: priceCents,
  is_available: z.boolean(),
  sort_order: sortOrder,
});

const productSchema = z.object({
  id,
  restaurant_id: id,
  category_id: id,
  name: z.string(),
  image: z.string(),
  price_cents: priceCents,
  is_available: z.boolean(),
  sort_order: sortOrder,
  variants: z.array(variantSchema),
});

export const publicMenuSchema = z.object({
  categories: z.array(categorySchema),
  products: z.array(productSchema),
});
