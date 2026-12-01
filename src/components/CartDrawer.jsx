"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

const CART_KEY = "velor-cart";

const formatPrice = (value) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function getCartItems(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function getItemImage(item) {
  const image =
    item?.image ||
    item?.imageUrl ||
    item?.thumbnail ||
    item?.images?.[0];

  if (typeof image === "string") return image;

  return (
    image?.url ||
    image?.viewerUrl ||
    image?.thumbnailUrl ||
    image?.src ||
    ""
  );
}

function getItemName(item) {
  return item?.name || item?.title || item?.productName || "Product";
}

function getItemPrice(item) {
  return Number(
    item?.salePrice ??
      item?.price ??
      item?.unitPrice ??
      0
  );
}

function getItemQuantity(item) {
  return Math.max(
    1,
    Number(item?.quantity ?? item?.qty ?? 1)
  );
}

function getItemKey(item, index) {
  return (
    item?.cartItemKey ||
    [
      item?.productId || item?._id || item?.id || "product",
      item?.size || item?.selectedSize || "",
      item?.color || item?.selectedColor || "",
    ].join("-") ||
    String(index)
  );
}

export default function CartDrawer({ open, onClose }) {
  const [cartItems, setCartItems] = useState([]);

  // ========================================
  // LOAD CART
  // ========================================

  const loadCart = useCallback(() => {
    try {
      const stored = localStorage.getItem(CART_KEY);

      if (!stored) {
        setCartItems([]);
        return;
      }

      const parsed = JSON.parse(stored);
      setCartItems(getCartItems(parsed));
    } catch (error) {
      console.error("Load cart error:", error);
      setCartItems([]);
    }
  }, []);

  useEffect(() => {
    loadCart();

    const handleCartUpdate = () => loadCart();

    window.addEventListener(
      "velor-cart-updated",
      handleCartUpdate
    );

    // Also sync when LocalStorage changes in another tab
    window.addEventListener("storage", handleCartUpdate);

    return () => {
      window.removeEventListener(
        "velor-cart-updated",
        handleCartUpdate
      );

      window.removeEventListener(
        "storage",
        handleCartUpdate
      );
    };
  }, [loadCart]);

  // ========================================
  // SAVE CART
  // ========================================

  const saveCart = useCallback((items) => {
    try {
      const stored = localStorage.getItem(CART_KEY);
      const parsed = stored ? JSON.parse(stored) : [];

      const updatedData = Array.isArray(parsed)
        ? items
        : parsed && typeof parsed === "object"
          ? { ...parsed, items }
          : items;

      localStorage.setItem(
        CART_KEY,
        JSON.stringify(updatedData)
      );

      setCartItems(items);

      window.dispatchEvent(
        new Event("velor-cart-updated")
      );
    } catch (error) {
      console.error("Save cart error:", error);
    }
  }, []);

  // ========================================
  // UPDATE QUANTITY
  // ========================================

  const updateQuantity = (index, newQuantity) => {
    const item = cartItems[index];

    if (!item) return;

    const stock = Number(item.stock);

    // Minimum quantity = 1
    if (newQuantity < 1) return;

    // Do not exceed known stock
    if (
      Number.isFinite(stock) &&
      stock > 0 &&
      newQuantity > stock
    ) {
      return;
    }

    const updatedItems = cartItems.map((cartItem, i) => {
      if (i !== index) return cartItem;

      return {
        ...cartItem,
        quantity: newQuantity,
        qty: newQuantity,
      };
    });

    saveCart(updatedItems);
  };

  // ========================================
  // REMOVE ITEM
  // ========================================

  const removeItem = (index) => {
    const updatedItems = cartItems.filter(
      (_, i) => i !== index
    );

    saveCart(updatedItems);
  };

  // ========================================
  // CART TOTALS
  // ========================================

  const totalQuantity = cartItems.reduce(
    (total, item) => total + getItemQuantity(item),
    0
  );

  const subtotal = cartItems.reduce(
    (total, item) =>
      total +
      getItemPrice(item) *
        getItemQuantity(item),
    0
  );

  // ========================================
  // CLOSE DRAWER
  // ========================================

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  // ========================================
  // RENDER
  // ========================================

  return (
    <>
      {/* BACKDROP */}

      {open && (
        <div
          className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-[2px]"
          onClick={onClose}
        />
      )}

      {/* DRAWER */}

      <div
        className={`fixed right-0 top-0 z-[110] flex h-dvh w-full max-w-[440px] flex-col bg-white text-[#171715] shadow-2xl transition-transform duration-300 ease-out ${
          open
            ? "translate-x-0"
            : "translate-x-full pointer-events-none"
        }`}
        aria-hidden={!open}
      >
        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-lg font-bold">
              Your Shopping Bag
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {totalQuantity} item
              {totalQuantity !== 1 ? "s" : ""} in your bag
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* CART CONTENT */}

        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {cartItems.length === 0 ? (
            <div className="flex h-full min-h-[350px] flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-50">
                <ShoppingBag
                  size={30}
                  className="text-gray-400"
                />
              </div>

              <h3 className="mt-5 text-base font-bold">
                Your bag is empty
              </h3>

              <p className="mt-2 max-w-[250px] text-sm leading-6 text-gray-500">
                Discover your favorite styles and add
                something to your bag.
              </p>

              <Link
                href="/products"
                onClick={onClose}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#087BC1] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#075F99]"
              >
                Start Shopping
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {cartItems.map((item, index) => {
                const image = getItemImage(item);
                const name = getItemName(item);
                const price = getItemPrice(item);
                const quantity = getItemQuantity(item);
                const key = getItemKey(item, index);

                return (
                  <div
                    key={key}
                    className="flex gap-3 border-b border-gray-100 pb-5"
                  >
                    {/* PRODUCT IMAGE */}

                    <div className="h-[112px] w-[88px] shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {image ? (
                        <img
                          src={image}
                          alt={name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ShoppingBag
                            size={22}
                            className="text-gray-300"
                          />
                        </div>
                      )}
                    </div>

                    {/* PRODUCT INFO */}

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="line-clamp-2 text-sm font-semibold">
                            {name}
                          </h3>

                          {item.size && (
                            <p className="mt-1 text-xs text-gray-500">
                              Size: {item.size}
                            </p>
                          )}

                          {item.color && (
                            <p className="mt-1 text-xs text-gray-500">
                              Color: {item.color}
                            </p>
                          )}
                        </div>

                        {/* REMOVE */}

                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          aria-label={`Remove ${name}`}
                          className="shrink-0 rounded-md p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      {/* PRICE */}

                      <p className="mt-2 text-sm font-bold text-[#087BC1]">
                        {formatPrice(price)}
                      </p>

                      {/* QUANTITY */}

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex h-8 items-center rounded-md border border-gray-200">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                index,
                                quantity - 1
                              )
                            }
                            disabled={quantity <= 1}
                            aria-label="Decrease quantity"
                            className="flex h-8 w-8 items-center justify-center text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Minus size={13} />
                          </button>

                          <span className="min-w-[28px] text-center text-xs font-semibold">
                            {quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                index,
                                quantity + 1
                              )
                            }
                            disabled={
                              Number(item.stock) > 0 &&
                              quantity >= Number(item.stock)
                            }
                            aria-label="Increase quantity"
                            className="flex h-8 w-8 items-center justify-center text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <p className="text-xs font-bold">
                          {formatPrice(price * quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER */}

        {cartItems.length > 0 && (
          <div className="border-t border-gray-100 bg-white px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
            {/* SUBTOTAL */}

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">
                Subtotal
              </span>

              <span className="text-lg font-bold">
                {formatPrice(subtotal)}
              </span>
            </div>

            <p className="mt-2 text-[11px] leading-5 text-gray-500">
              Shipping and delivery charges will be
              calculated at checkout.
            </p>

            {/* CHECKOUT */}

            <Link
              href="/checkout"
              onClick={onClose}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#087BC1] py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#075F99]"
            >
              Checkout
              <ArrowRight size={16} />
            </Link>

            {/* VIEW CART */}

            <Link
              href="/cart"
              onClick={onClose}
              className="mt-2 flex w-full items-center justify-center rounded-lg border border-gray-200 py-3 text-xs font-bold uppercase tracking-[0.12em] transition hover:bg-gray-50"
            >
              View Cart
            </Link>

            {/* CONTINUE SHOPPING */}

            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full text-center text-xs font-medium text-gray-500 underline underline-offset-4 transition hover:text-[#087BC1]"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}