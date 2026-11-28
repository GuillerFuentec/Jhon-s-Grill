import { apiRequest } from "@/app/lib/api/client";
import { getCachedMenu } from "@/config/menu";

const bySortOrder = (a, b) => a.sort_order - b.sort_order || a.id - b.id;

function groupMenuProducts({ categories, products }) {
  const productsByCategory = new Map();

  for (const product of [...products].sort(bySortOrder)) {
    if (!product.is_available) continue;

    const variants = product.variants.filter((variant) => variant.is_available);
    if (!variants.length) continue;

    const items = productsByCategory.get(product.category_id) ?? [];
    items.push({
      ...product,
      imgUrl: product.image,
      variants: variants.sort(bySortOrder),
    });
    productsByCategory.set(product.category_id, items);
  }

  return Object.fromEntries(
    [...categories]
      .sort(bySortOrder)
      .filter((category) => productsByCategory.has(category.id))
      .map((category) => [category.name, productsByCategory.get(category.id)]),
  );
}

export async function getMenu({ apiUrl, signal } = {}) {
  if (apiUrl) return getCachedMenu(apiUrl, { signal });

  const catalog = await apiRequest("/menu", { cache: "no-store", signal });
  if (catalog.source === "manifest") return getCachedMenu(undefined, { signal });

  return groupMenuProducts(catalog);
}
