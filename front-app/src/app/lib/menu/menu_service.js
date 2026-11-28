import "server-only";

import { publicMenuSchema } from "@/app/schemas/menu_schema";

export class MenuConfigurationError extends Error {}

export async function requestMenu(signal) {
  const apiUrl = (process.env.FASTAPI_URL || process.env.RACCKY_API_URL)?.trim();
  const configuredId = process.env.RACCKY_RESTAURANT_ID?.trim();

  if (!apiUrl && !configuredId) return { source: "manifest" };

  const restaurantId = Number(configuredId);
  if (!apiUrl || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
    throw new MenuConfigurationError("Restaurant menu is not configured.");
  }

  const baseUrl = apiUrl.replace(/\/+$/, "");
  const apiBase = baseUrl.endsWith("/api/v1") ? baseUrl : `${baseUrl}/api/v1`;
  const restaurantUrl = `${apiBase}/restaurants/${restaurantId}`;
  const [categories, products] = await Promise.all(
    ["categories", "products"].map(async (resource) => {
      const response = await fetch(`${restaurantUrl}/${resource}`, {
        cache: "no-store",
        signal,
      });

      if (!response.ok) {
        throw new Error(`Raccky ${resource} returned HTTP ${response.status}`);
      }

      return response.json();
    }),
  );

  return publicMenuSchema.parse({ categories, products });
}
