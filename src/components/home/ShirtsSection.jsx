
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1596755090484-9f2a0e0a8e36?auto=format&fit=crop&w=800&q=80";

// ========================================
// HELPERS
// ========================================

function getProductsFromResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.data?.products)) return data.data.products;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;

  return [];
}

function getCategoryName(product) {
  const category = product?.category;

  if (typeof category === "string") {
    return category;
  }

  if (category && typeof category === "object") {
    return (
      category.name ||
      category.title ||
      category.label ||
      category.slug ||
      ""
    );
  }

  if (Array.isArray(product?.categories)) {
    return product.categories
      .map((item) =>
        typeof item === "string"
          ? item
          : item?.name || item?.title || item?.slug || ""
      )
      .join(" ");
  }

  return "";
}

function getProductImage(product) {
  const image =
    product?.images?.[0] ||
    product?.image ||
    product?.thumbnail ||
    product?.coverImage;

  if (typeof image === "string") {
    return image || FALLBACK_IMAGE;
  }

  if (image && typeof image === "object") {
    return (
      image.url ||
      image.viewerUrl ||
      image.thumbnailUrl ||
      image.src ||
      FALLBACK_IMAGE
    );
  }

  return FALLBACK_IMAGE;
}

function getProductPrice(product) {
  const price = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);

  return salePrice > 0 && salePrice < price
    ? salePrice
    : price;
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(price || 0));
}

// ========================================
// SHIRT PRODUCT CARD
// ========================================

function ShirtProductCard({ product }) {
  const price = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);
  const finalPrice = getProductPrice(product);

  const discount =
    salePrice > 0 && salePrice < price
      ? Math.round(((price - salePrice) / price) * 100)
      : 0;

  const image = getProductImage(product);

  const productHref = `/products/${
    product.slug || product._id || product.id
  }`;

  return (
    <Link
      href={productHref}
      className="group block"
    >
      {/* IMAGE */}

      <div className="relative aspect-[3/4] overflow-hidden bg-[#F3F3F1]">

        <img
          src={image}
          alt={product.name || "VELOR Shirt"}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
          onError={(event) => {
            event.currentTarget.src = FALLBACK_IMAGE;
          }}
        />

        {/* DISCOUNT */}

        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-sm bg-[#FFE500] px-2 py-1 text-[9px] font-bold text-[#171715]">
            -{discount}%
          </span>
        )}

        {/* QUICK SHOP ICON */}

        <div className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-3 items-center justify-center rounded-full bg-white text-[#087BC1] opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ShoppingBag size={17} />
        </div>
      </div>

      {/* PRODUCT INFO */}

      <div className="pt-3">
        <p className="truncate text-[10px] font-medium uppercase tracking-[0.12em] text-gray-400">
          {product.brand || "VELOR"}
        </p>

        <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-[#171715] transition group-hover:text-[#087BC1] sm:text-base">
          {product.name || "Shirt"}
        </h3>

        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm font-bold text-[#171715]">
            {formatPrice(finalPrice)}
          </span>

          {discount > 0 && (
            <span className="text-xs text-gray-400 line-through">
              {formatPrice(price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

// ========================================
// SHIRTS SECTION
// ========================================

export default function ShirtsSection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchShirts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/v1/products?limit=100`,
          {
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load shirt products.");
        }

        const data = await response.json();
        const allProducts = getProductsFromResponse(data);

        // ONLY SHIRTS CATEGORY
        const shirts = allProducts.filter((product) => {
          const categoryName = getCategoryName(product)
            .toLowerCase()
            .trim();

          const isShirt =
            categoryName === "shirt" ||
            categoryName === "shirts";

          const isActive =
            product.status === undefined ||
            product.status === "active";

          return isShirt && isActive;
        });

        if (!cancelled) {
          setProducts(shirts.slice(0, 8));
        }
      } catch (err) {
        console.error("Shirts section error:", err);

        if (!cancelled) {
          setError("Unable to load shirts right now.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchShirts();

    return () => {
      cancelled = true;
    };
  }, []);

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      id="shirts"
      className="bg-white py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">

        {/* SECTION HEADER */}

        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#087BC1] sm:text-xs">
              Everyday Essentials
            </p>

            <h2 className="text-3xl font-black uppercase tracking-tight text-[#171715] sm:text-4xl lg:text-5xl">
              Shirts
            </h2>

            <p className="mt-2 max-w-md text-xs leading-5 text-gray-500 sm:text-sm">
              Discover your everyday style with our latest shirt collection.
            </p>
          </div>

          {/* VIEW ALL */}

          <Link
            href="/category/shirts"
            className="group flex shrink-0 items-center gap-2 border-b border-[#087BC1] pb-1 text-[10px] font-bold uppercase tracking-wider text-[#087BC1] transition hover:text-[#075F99] sm:text-xs"
          >
            View All

            <ArrowRight
              size={15}
              className="transition group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse"
              >
                <div className="aspect-[3/4] bg-gray-100" />

                <div className="mt-3 h-3 w-1/3 bg-gray-100" />

                <div className="mt-2 h-4 w-3/4 bg-gray-100" />

                <div className="mt-2 h-4 w-1/2 bg-gray-100" />
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="py-12 text-center">
            <p className="text-sm text-gray-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 text-xs font-semibold text-[#087BC1] underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY */}

        {!loading && !error && products.length === 0 && (
          <div className="border border-dashed border-gray-200 py-14 text-center">
            <ShoppingBag
              size={28}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-3 text-sm font-semibold text-gray-700">
              No Shirts Available Yet
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Shirt products will appear here once added.
            </p>
          </div>
        )}

        {/* SHIRT PRODUCTS */}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-4">
            {products.map((product) => (
              <ShirtProductCard
                key={product._id || product.id || product.slug}
                product={product}
              />
            ))}
          </div>
        )}

        {/* BOTTOM CTA */}

        {!loading && products.length > 0 && (
          <div className="mt-10 flex justify-center sm:mt-14">
            <Link
              href="/category/shirts"
              className="inline-flex items-center gap-2 border border-[#171715] px-7 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#171715] transition hover:bg-[#171715] hover:text-white sm:px-9 sm:py-3.5 sm:text-xs"
            >
              Explore All Shirts

              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
