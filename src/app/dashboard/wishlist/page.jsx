
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  ArrowLeft,
  ShoppingCart,
  Package,
  Check,
  AlertCircle,
  RefreshCw,
  X,
  Sparkles,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const CART_KEY = "velor-cart";

// ========================================
// PRODUCT HELPERS
// ========================================

function getProductId(product) {
  return String(
    product?._id ||
      product?.id ||
      product?.productId?._id ||
      product?.productId ||
      product?.product?._id ||
      product?.product?.id ||
      ""
  );
}

function unwrapProduct(item) {
  return item?.product || item?.productDetails || item;
}

function getProductImage(product) {
  const images = product?.images;
  const image = Array.isArray(images) ? images[0] : images;

  if (typeof image === "string") return image;

  return (
    image?.thumbnailUrl ||
    image?.url ||
    image?.viewerUrl ||
    product?.image ||
    product?.thumbnail ||
    product?.imageUrl ||
    ""
  );
}

function getProductPrice(product) {
  const salePrice = Number(product?.salePrice || 0);
  const price = Number(product?.price || 0);

  return salePrice > 0 && salePrice < price ? salePrice : price;
}

function getOriginalPrice(product) {
  return Number(product?.price || 0);
}

function hasDiscount(product) {
  const sale = Number(product?.salePrice || 0);
  const price = Number(product?.price || 0);

  return sale > 0 && price > sale;
}

function getDiscountPercentage(product) {
  const price = getOriginalPrice(product);
  const sale = getProductPrice(product);

  if (!price || sale >= price) return 0;

  return Math.round(((price - sale) / price) * 100);
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function getProductLink(product) {
  return `/products/${product?.slug || getProductId(product)}`;
}

function getStock(product) {
  if (product?.stock === undefined || product?.stock === null) {
    return null;
  }

  return Number(product.stock);
}

// ========================================
// FIXED WISHLIST RESPONSE NORMALIZER
// ========================================

function normalizeWishlistResponse(response) {
  /*
    Expected backend response:

    {
      success: true,
      wishlist: {
        productIds: ["productId1", "productId2"],
        products: [
          { ...product1 },
          { ...product2 }
        ],
        totalItems: 2
      }
    }
  */

  const possibleLists = [
    response?.wishlist?.products,
    response?.data?.wishlist?.products,
    response?.data?.products,
    response?.products,

    // Alternative response shapes
    response?.wishlist,
    response?.data?.wishlist,
    response?.data,
  ];

  const list = possibleLists.find(Array.isArray);

  if (!list) {
    console.warn("Wishlist response format:", response);
    return [];
  }

  const uniqueProducts = new Map();

  for (const item of list) {
    const product = unwrapProduct(item);
    const id = getProductId(product);

    if (!id) continue;

    uniqueProducts.set(id, product);
  }

  return Array.from(uniqueProducts.values());
}

// ========================================
// TOAST
// ========================================

function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 left-1/2 z-[100] w-[calc(100%-32px)] max-w-sm -translate-x-1/2">
      <div
        className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm shadow-2xl ${
          toast.type === "error"
            ? "bg-red-600 text-white"
            : "bg-gray-900 text-white"
        }`}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
          {toast.type === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <Check size={18} />
          )}
        </div>

        <p className="flex-1 font-medium">{toast.message}</p>

        <button
          onClick={onClose}
          className="rounded-lg p-1.5 transition hover:bg-white/10"
          aria-label="Close notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

// ========================================
// WISHLIST PRODUCT CARD
// ========================================

function WishlistProductCard({
  product,
  onRemove,
  onAddToCart,
  removingId,
}) {
  const productId = getProductId(product);
  const image = getProductImage(product);
  const price = getProductPrice(product);
  const originalPrice = getOriginalPrice(product);
  const discount = getDiscountPercentage(product);
  const stock = getStock(product);
  const isOutOfStock = stock !== null && stock <= 0;
  const isRemoving = removingId === productId;

  return (
    <article className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:border-gray-300 hover:shadow-lg">
      {/* Product Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
        <Link
          href={getProductLink(product)}
          className="block h-full w-full"
        >
          {image ? (
            <img
              src={image}
              alt={product.name || "Wishlist product"}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-300">
              <Package size={40} />
            </div>
          )}
        </Link>

        {/* Discount */}
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-black px-2.5 py-1 text-[10px] font-bold tracking-wide text-white">
            -{discount}%
          </span>
        )}

        {/* Remove */}
        <button
          onClick={() => onRemove(productId)}
          disabled={isRemoving}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-500 shadow-md transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          aria-label="Remove from wishlist"
          title="Remove from wishlist"
        >
          {isRemoving ? (
            <RefreshCw size={15} className="animate-spin" />
          ) : (
            <Heart size={16} className="fill-current" />
          )}
        </button>

        {/* Desktop Quick Add */}
        {!isOutOfStock && (
          <button
            onClick={() => onAddToCart(product)}
            className="absolute bottom-3 left-3 right-3 flex translate-y-3 items-center justify-center gap-2 rounded-xl bg-black/90 py-3 text-xs font-semibold text-white opacity-0 transition duration-300 hover:bg-black group-hover:translate-y-0 group-hover:opacity-100"
          >
            <ShoppingCart size={15} />
            Add to Cart
          </button>
        )}

        {/* Out of Stock */}
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-gray-900">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-4">
        <Link href={getProductLink(product)}>
          <p className="line-clamp-1 text-xs font-medium uppercase tracking-wider text-gray-400">
            {typeof product.category === "string"
              ? product.category
              : product.category?.name || product.brand || "VELOR"}
          </p>

          <h3 className="mt-1.5 line-clamp-2 min-h-[40px] text-sm font-semibold leading-5 text-gray-900 transition hover:text-gray-500">
            {product.name || "Unnamed Product"}
          </h3>
        </Link>

        {/* Price */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-gray-900">
            {formatPrice(price)}
          </span>

          {hasDiscount(product) && (
            <span className="text-xs text-gray-400 line-through">
              {formatPrice(originalPrice)}
            </span>
          )}
        </div>

        {/* Stock */}
        {stock !== null && (
          <p
            className={`mt-2 text-xs ${
              isOutOfStock
                ? "text-red-500"
                : stock <= 5
                ? "text-amber-600"
                : "text-emerald-600"
            }`}
          >
            {isOutOfStock
              ? "Currently unavailable"
              : stock <= 5
              ? `Only ${stock} left`
              : "In Stock"}
          </p>
        )}

        {/* Mobile Add to Cart */}
        <button
          onClick={() => onAddToCart(product)}
          disabled={isOutOfStock}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-black px-3 py-3 text-xs font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          <ShoppingBag size={15} />
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}

// ========================================
// EMPTY WISHLIST
// ========================================

function EmptyWishlist() {
  return (
    <div className="rounded-3xl border border-gray-200 bg-white px-6 py-16 text-center sm:px-10">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
        <Heart size={32} className="text-gray-400" />
      </div>

      <h2 className="mt-6 text-xl font-bold text-gray-900">
        Your wishlist is empty
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
        Save your favorite styles here and come back whenever
        you&apos;re ready to shop.
      </p>

      <Link
        href="/products"
        className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-gray-800"
      >
        Explore Products
        <ArrowRight size={16} />
      </Link>

      <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
        <Sparkles size={14} />
        Discover your next favorite look
      </div>
    </div>
  );
}

// ========================================
// ERROR STATE
// ========================================

function WishlistError({ message, onRetry }) {
  return (
    <div className="rounded-3xl border border-red-100 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
        <AlertCircle size={28} />
      </div>

      <h2 className="mt-5 text-lg font-bold text-gray-900">
        Unable to load wishlist
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
        {message ||
          "Something went wrong while loading your wishlist. Please try again."}
      </p>

      <button
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
      >
        <RefreshCw size={15} />
        Try Again
      </button>
    </div>
  );
}

// ========================================
// LOADING SKELETON
// ========================================

function WishlistSkeleton() {
  return (
    <div className="min-h-[60vh] bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-8 w-48 rounded bg-gray-200" />
        <div className="mt-4 h-4 w-72 rounded bg-gray-100" />

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl bg-white"
            >
              <div className="aspect-[4/5] bg-gray-200" />

              <div className="space-y-3 p-4">
                <div className="h-4 rounded bg-gray-200" />
                <div className="h-4 w-2/3 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ========================================
// WISHLIST PAGE
// ========================================

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [removingId, setRemovingId] = useState("");

  // ========================================
  // TOAST
  // ========================================

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });

    window.setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  // ========================================
  // FETCH WISHLIST FROM BACKEND
  // ========================================

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/v1/wishlist`, {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Please login to view your wishlist.");
        }

        throw new Error(
          data.message || "Failed to load wishlist."
        );
      }

      const products = normalizeWishlistResponse(data);

      setWishlist(products);
    } catch (err) {
      console.error("Wishlist fetch error:", err);
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  // ========================================
  // REMOVE PRODUCT FROM WISHLIST
  // ========================================

  const removeFromWishlist = useCallback(
    async (productId) => {
      if (!productId || removingId) return;

      setRemovingId(String(productId));

      try {
        const response = await fetch(
          `${API_URL}/api/v1/wishlist/${encodeURIComponent(productId)}`,
          {
            method: "DELETE",
            credentials: "include",
            headers: {
              Accept: "application/json",
            },
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to remove product."
          );
        }

        setWishlist((current) =>
          current.filter(
            (product) => getProductId(product) !== String(productId)
          )
        );

        showToast("Product removed from wishlist.");
      } catch (err) {
        console.error("Wishlist remove error:", err);
        showToast(err.message || "Unable to remove product.", "error");
      } finally {
        setRemovingId("");
      }
    },
    [removingId, showToast]
  );

  // ========================================
  // ADD PRODUCT TO CART
  // ========================================

  const addToCart = useCallback(
    (product) => {
      const stock = getStock(product);

      if (stock !== null && stock <= 0) {
        showToast("This product is out of stock.", "error");
        return;
      }

      try {
        const savedCart = localStorage.getItem(CART_KEY);
        const cart = savedCart ? JSON.parse(savedCart) : [];

        if (!Array.isArray(cart)) {
          showToast("Unable to update cart.", "error");
          return;
        }

        const productId = getProductId(product);

        if (!productId) {
          showToast("Invalid product.", "error");
          return;
        }

        const existingIndex = cart.findIndex((item) => {
          const itemId = String(
            item?.productId || item?._id || item?.id || ""
          );

          return itemId === productId && !item.size && !item.color;
        });

        if (existingIndex >= 0) {
          const updatedCart = [...cart];

          const currentQuantity = Number(
            updatedCart[existingIndex].quantity ||
              updatedCart[existingIndex].qty ||
              1
          );

          updatedCart[existingIndex] = {
            ...updatedCart[existingIndex],
            quantity: currentQuantity + 1,
            qty: currentQuantity + 1,
          };

          localStorage.setItem(
            CART_KEY,
            JSON.stringify(updatedCart)
          );
        } else {
          const cartProduct = {
            ...product,
            productId,
            quantity: 1,
            qty: 1,
            size: "",
            color: "",
            unitPrice: getProductPrice(product),
          };

          localStorage.setItem(
            CART_KEY,
            JSON.stringify([...cart, cartProduct])
          );
        }

        window.dispatchEvent(
          new CustomEvent("velor-cart-updated")
        );

        showToast("Product added to cart.");
      } catch (err) {
        console.error("Add to cart error:", err);
        showToast("Unable to add product to cart.", "error");
      }
    },
    [showToast]
  );

  // ========================================
  // MOVE ALL WISHLIST PRODUCTS TO CART
  // ========================================

  const moveAllToCart = useCallback(() => {
    if (!wishlist.length) return;

    try {
      const savedCart = localStorage.getItem(CART_KEY);
      const cart = savedCart ? JSON.parse(savedCart) : [];

      if (!Array.isArray(cart)) {
        showToast("Unable to update cart.", "error");
        return;
      }

      const updatedCart = [...cart];
      let addedCount = 0;

      wishlist.forEach((product) => {
        const stock = getStock(product);

        if (stock !== null && stock <= 0) return;

        const productId = getProductId(product);

        if (!productId) return;

        const existingIndex = updatedCart.findIndex((item) => {
          const itemId = String(
            item?.productId || item?._id || item?.id || ""
          );

          return itemId === productId && !item.size && !item.color;
        });

        if (existingIndex >= 0) {
          const currentQuantity = Number(
            updatedCart[existingIndex].quantity ||
              updatedCart[existingIndex].qty ||
              1
          );

          updatedCart[existingIndex] = {
            ...updatedCart[existingIndex],
            quantity: currentQuantity + 1,
            qty: currentQuantity + 1,
          };
        } else {
          updatedCart.push({
            ...product,
            productId,
            quantity: 1,
            qty: 1,
            size: "",
            color: "",
            unitPrice: getProductPrice(product),
          });
        }

        addedCount++;
      });

      localStorage.setItem(
        CART_KEY,
        JSON.stringify(updatedCart)
      );

      window.dispatchEvent(
        new CustomEvent("velor-cart-updated")
      );

      if (addedCount > 0) {
        showToast(`${addedCount} product(s) added to cart.`);
      } else {
        showToast("All wishlist products are out of stock.", "error");
      }
    } catch (err) {
      console.error("Move wishlist to cart error:", err);
      showToast("Unable to move products to cart.", "error");
    }
  }, [wishlist, showToast]);

  // ========================================
  // CLEAR WISHLIST
  // ========================================

  const clearWishlist = useCallback(async () => {
    if (!wishlist.length) return;

    const confirmed = window.confirm(
      "Are you sure you want to clear your entire wishlist?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/api/v1/wishlist`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to clear wishlist."
        );
      }

      setWishlist([]);
      showToast("Wishlist cleared.");
    } catch (err) {
      console.error("Clear wishlist error:", err);
      showToast(err.message || "Unable to clear wishlist.", "error");
    }
  }, [wishlist.length, showToast]);

  // ========================================
  // CALCULATIONS
  // ========================================

  const totalWishlistValue = useMemo(() => {
    return wishlist.reduce((total, product) => {
      return total + getProductPrice(product);
    }, 0);
  }, [wishlist]);

  const availableProducts = useMemo(() => {
    return wishlist.filter((product) => {
      const stock = getStock(product);
      return stock === null || stock > 0;
    });
  }, [wishlist]);

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return <WishlistSkeleton />;
  }

  // ========================================
  // ERROR
  // ========================================

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/dashboard"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-black"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <WishlistError
            message={error}
            onRetry={fetchWishlist}
          />

          {error.toLowerCase().includes("login") && (
            <div className="mt-5 text-center">
              <Link
                href="/login"
                className="inline-flex rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
              >
                Login to Your Account
              </Link>
            </div>
          )}
        </div>
      </main>
    );
  }

  // ========================================
  // MAIN PAGE
  // ========================================

  return (
    <main className="min-h-screen bg-gray-50 pb-12">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-black"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
        </div>

        {/* Header */}
        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white">
          <div className="relative p-6 sm:p-8">
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-gray-50 blur-3xl" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
                  <Heart size={13} className="fill-current" />
                  Your Favorites
                </div>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                  My Wishlist
                </h1>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Keep the pieces you love in one place.
                </p>
              </div>

              <div className="flex gap-3">
                <div className="rounded-2xl bg-gray-50 px-5 py-4">
                  <p className="text-xs text-gray-500">Saved Items</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">
                    {wishlist.length}
                  </p>
                </div>

                <div className="rounded-2xl bg-gray-50 px-5 py-4">
                  <p className="text-xs text-gray-500">Wishlist Value</p>
                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {formatPrice(totalWishlistValue)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        {wishlist.length > 0 && (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <p className="text-sm font-semibold text-gray-900">
                {wishlist.length} saved product
                {wishlist.length !== 1 ? "s" : ""}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Your favorites are saved to your account.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                onClick={moveAllToCart}
                disabled={availableProducts.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-4 py-3 text-xs font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                <ShoppingCart size={15} />
                Move All to Cart
              </button>

              <button
                onClick={clearWishlist}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-xs font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={15} />
                Clear Wishlist
              </button>
            </div>
          </div>
        )}

        {/* Products */}
        <div className="mt-6">
          {wishlist.length === 0 ? (
            <EmptyWishlist />
          ) : (
            <>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">
                  Saved Products
                </h2>

                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 transition hover:text-black"
                >
                  Continue Shopping
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {wishlist.map((product) => (
                  <WishlistProductCard
                    key={getProductId(product)}
                    product={product}
                    onRemove={removeFromWishlist}
                    onAddToCart={addToCart}
                    removingId={removingId}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Continue Shopping */}
        {wishlist.length > 0 && (
          <div className="mt-10 flex justify-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:border-black hover:text-black"
            >
              <ArrowLeft size={16} />
              Continue Shopping
            </Link>
          </div>
        )}
      </div>

      {/* Toast */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  );
}
