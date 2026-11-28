"use client";

import { useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import { getMenuVariants } from "@/config/menu";
import { useCart } from "@/contexts/cart/cartContext";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function AddToCartButton({ item, className = "" }) {
  const { addItem } = useCart();
  const [isRotating, setIsRotating] = useState(false);
  const [selectedKey, setSelectedKey] = useState(null);
  const variants = getMenuVariants(item);
  const selectedVariant =
    variants.find((option) => option.key === selectedKey) ?? variants[0];

  if (!selectedVariant) return null;

  const handleAddToCart = () => {
    setIsRotating(true);
    setTimeout(() => setIsRotating(false), 1500);
    addItem(item, selectedVariant.key);
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3">
        {variants.length > 1 && (
          <label className="inline-flex items-center gap-2 text-sm text-gray-600">
            <span className="sr-only">Select a presentation for {item.name}</span>
            <select
              value={selectedVariant.key}
              onChange={(event) => setSelectedKey(event.target.value)}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
            >
              {variants.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <span className="text-sm font-medium text-gray-900">
          {usd.format(selectedVariant.priceCents / 100)}
        </span>
      </div>

      <button
        type="button"
        className={`btn-icon inline-flex items-center bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full transition justify-center ${className}`}
        onClick={handleAddToCart}
      >
        <PlusIcon
          className={`plus-icon text-white size-5 ${isRotating ? "animate-rotate" : ""}`}
        />
        Add to Cart
      </button>
    </div>
  );
}
