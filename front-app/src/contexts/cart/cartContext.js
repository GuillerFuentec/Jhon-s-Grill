"use client";

import { createContext, useContext, useReducer, useEffect, useState } from "react";
import { getMenuVariants } from "@/config/menu";
import { cartReducer } from "./cartReducer";

const CartContext = createContext();

const initialState = {
  items: [],
};

const getDefaultVariant = (item) => {
  if (typeof item.price?.single === "number") return "single";
  if (typeof item.price?.platter === "number") return "platter";
  return "single";
};

const getUnitPrice = (item, variant) => {
  if (typeof item.unitPrice === "number") return item.unitPrice;
  const chosen = item.price?.[variant];
  if (typeof chosen === "number") return chosen;
  if (typeof item.price?.single === "number") return item.price.single;
  if (typeof item.price?.platter === "number") return item.price.platter;
  return 0;
};

const normalizeCartItem = (item) => {
  if (Number.isSafeInteger(item.variant_id) && item.variant_id > 0) {
    return {
      ...item,
      unitPrice: item.unit_price_cents / 100,
      cartKey: `variant:${item.variant_id}`,
    };
  }

  const variant = item.variant || getDefaultVariant(item);
  const unitPrice = getUnitPrice(item, variant);
  const cartKey = item.cartKey || `${item.name}::${variant}`;
  const variantName = variant === "platter" ? "Platter" : "Regular";
  return { ...item, variant, variantName, unitPrice, cartKey };
};

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [cartLoaded, setCartLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("cart");
      if (!savedCart) return;

      const parsed = JSON.parse(savedCart);
      const normalized = {
        ...parsed,
        items: (parsed.items || []).map(normalizeCartItem),
      };
      dispatch({ type: "LOAD_CART", payload: normalized });
    } catch (error) {
      console.error("Error loading cart from localStorage:", error);
    } finally {
      setCartLoaded(true);
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (cartLoaded) localStorage.setItem("cart", JSON.stringify(state));
  }, [cartLoaded, state]);

  const addItem = (item, variant) => {
    if (Array.isArray(item.variants)) {
      const options = getMenuVariants(item);
      const selected = variant
        ? options.find((option) => option.key === variant)
        : options[0];
      if (!selected) return;

      const payload = normalizeCartItem({
        product_id: item.id,
        variant_id: selected.id,
        name: item.name,
        variantName: selected.name,
        imgUrl: item.imgUrl,
        unit_price_cents: selected.priceCents,
      });

      dispatch({ type: "ADD_ITEM", payload });
      return;
    }

    const chosenVariant = variant || getDefaultVariant(item);
    const payload = normalizeCartItem({ ...item, variant: chosenVariant });
    dispatch({ type: "ADD_ITEM", payload });
  };

  const removeItem = (cartKey) => {
    dispatch({ type: "REMOVE_ITEM", payload: { cartKey } });
  };

  const decreaseQty = (cartKey) => {
    dispatch({ type: "DECREASE_QTY", payload: { cartKey } });
  };

  const updateQuantity = (cartKey, quantity) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { cartKey, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" });
  };

  const getTotalItems = () => {
    return state.items.reduce((total, item) => total + item.quantity, 0);
  };

  const getSubtotal = () => {
    const subtotalCents = state.items.reduce((total, item) => {
      const price = typeof item.unitPrice === "number" ? item.unitPrice : 0;
      const priceCents = item.unit_price_cents ?? Math.round(price * 100);
      return total + priceCents * item.quantity;
    }, 0);
    return subtotalCents / 100;
  };

  const value = {
    items: state.items,
    addItem,
    removeItem,
    decreaseQty,
    updateQuantity,
    clearCart,
    getTotalItems,
    getSubtotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
