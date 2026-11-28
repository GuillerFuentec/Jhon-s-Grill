"use client";

import { useState, useEffect } from "react";
import { AddToCartButton } from "@/components/Cart/AddToCartButton";
import { getMenu } from "@/app/service/menu_service";
import { getMenuVariants } from "@/config/menu";

/* Utils */
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export function priceToText(p = {}) {
  const parts = [];
  if (typeof p.single === "number")
    parts.push(`${usd.format(p.single)} (single)`);
  if (typeof p.platter === "number")
    parts.push(`${usd.format(p.platter)} (platter)`);
  return parts.length ? parts.join(" - ") : "";
}

function MenuImage({ srcPrimary, srcFallback, alt }) {
  const [src, setSrc] = useState(
    srcPrimary ||
      srcFallback ||
      "https://via.placeholder.com/640x360?text=Photo",
  );

  const handleError = () => {
    if (src !== srcFallback && srcFallback) {
      setSrc(srcFallback);
    } else if (src !== "https://via.placeholder.com/640x360?text=Photo") {
      setSrc("https://via.placeholder.com/640x360?text=Photo");
    }
  };

  return (
    <img
      loading="lazy"
      decoding="async"
      alt={alt || "mexican food plate"}
      className="menu-img w-full h-full object-cover"
      src={src}
      onError={handleError}
    />
  );
}

function MenuCard({ item, index }) {
  const platterRegularInfo = {
    platter: "Platter´s plates comes with fries and coke",
    regular: "Regular´s plates it´s only the item you bought",
  };
  const variants = getMenuVariants(item);
  const priceText = item.variants
    ? variants
        .map(({ name, priceCents }) =>
          variants.length > 1
            ? `${usd.format(priceCents / 100)} (${name})`
            : usd.format(priceCents / 100),
        )
        .join(" - ")
    : priceToText(item.price);

  return (
    <div
      className="menu-item bg-white rounded-lg overflow-hidden shadow-lg"
      data-aos="fade-up"
      data-aos-delay={index ? index * 100 : 0}
    >
      <div className="h-48 overflow-hidden">
        <MenuImage
          key={item.imgUrl || item.imgNetUrl}
          srcPrimary={item.imgUrl}
          srcFallback={item.imgNetUrl}
          alt={item.name}
        />
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-red-600 mb-2">{item.name}</h3>
        {item.description && <p className="text-gray-600 mb-4">{item.description}</p>}
        {priceText && <p className="text-gray-800 font-bold text-lg">{priceText}</p>}
        {item.price && priceText && (
          <>
            <p className="text-gray-600 font-bold text-sm mt-4">
              Platter means: {platterRegularInfo.platter}
            </p>
            <p className="text-gray-600 font-bold text-sm mt-4">
              Regular means: {platterRegularInfo.regular}
            </p>
          </>
        )}
      </div>
      <div className="p-4">
        <AddToCartButton item={item} />
      </div>
    </div>
  );
}

function MenuNav({ categories, activeCategory, setActiveCategory }) {
  return (
    <div className="flex overflow-x-auto pb-4 mb-8">
      <div className="flex space-x-2">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`menu-category-btn px-4 py-2 rounded-full font-medium whitespace-nowrap ${
              activeCategory === cat
                ? "bg-red-600 text-white animate-blink"
                : "bg-white text-red-600"
            }`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );
}

function MenuGrid({ items }) {
  return (
    <div className="menu-category grid md:grid-cols-2 lg:grid-cols-3 gap-8">
      {items.map((item, i) => (
        <MenuCard key={item.id ?? item.name} item={item} index={i} />
      ))}
    </div>
  );
}

export function Menu({ apiUrl }) {
  const { data, categories, activeCategory, setActiveCategory, error, items } =
    useMenu(apiUrl);

  if (error) {
    return (
      <div className="text-center col-span-full text-red-600">{error}</div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3 text-gray-600">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-red-600" />
          <span className="text-sm font-medium">Loading menu...</span>
        </div>
      </div>
    );
  }

  if (!activeCategory) {
    return <p className="py-12 text-center text-gray-600">The menu is currently empty.</p>;
  }

  return (
    <div>
      <MenuNav
        categories={categories}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />
      <MenuGrid items={items} />
    </div>
  );
}

// Hook for custom usage
export function useMenu(apiUrl) {
  const [data, setData] = useState(null);
  const [selectedCategory, setActiveCategory] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError(null);

    async function loadMenu() {
      try {
        const menuData = await getMenu({ apiUrl, signal: controller.signal });
        if (!controller.signal.aborted) setData(menuData);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Menu loader error:", err);
        setError("We couldn't load the menu. Please refresh the page.");
      }
    }

    loadMenu();
    return () => controller.abort();
  }, [apiUrl]);

  const categories = Object.keys(data ?? {}).filter((key) => Array.isArray(data[key]));
  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : categories[0] ?? "";

  return {
    data,
    categories,
    activeCategory,
    setActiveCategory,
    error,
    items: data ? data[activeCategory] || [] : [],
  };
}

export { MenuNav, MenuGrid, MenuCard, MenuImage };
