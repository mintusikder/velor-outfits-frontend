
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// কত দিনের নতুন product দেখাবে
const NEW_ARRIVALS_DAYS = 60;

// সর্বোচ্চ কতটি product দেখাবে
const NEW_ARRIVALS_LIMIT = 4;

const formatPrice = (price) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

function getProductImage(product) {
  return (
    product?.images?.[0]?.url ||
    product?.images?.[0]?.thumbnailUrl ||
    product?.image ||
    (normalizeCategory(product?.category).includes("pant")
      ? "/images/categories/pants.jpg"
      : "/images/categories/shirts.jpg")
  );
}

function normalizeCategory(category = "") {
  return String(category).trim().toLowerCase();
}

function getProductPrice(product) {
  const price = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);

  if (salePrice > 0 && salePrice < price) {
    return salePrice;
  }

  return price;
}

function hasDiscount(product) {
  const price = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);

  return salePrice > 0 && salePrice < price;
}

function getProductDate(product) {
  if (!product?.createdAt) return null;

  const date = new Date(product.createdAt);

  if (Number.isNaN(date.getTime())) return null;

  return date;
}

function getProductLink(product) {
  return `/products/${product.slug || product._id}`;
}

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchNewArrivals() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/v1/products?page=1&limit=100`,
          {
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load new arrivals.");
        }

        const result = await response.json();

        const productList = Array.isArray(result)
          ? result
          : result.products ||
            result.data?.products ||
            result.data ||
            result.items ||
            [];

        if (!Array.isArray(productList)) {
          throw new Error("Invalid products response.");
        }

        // Last 60 days
        const now = new Date();

        const cutoffDate = new Date(
          now.getTime() -
            NEW_ARRIVALS_DAYS * 24 * 60 * 60 * 1000
        );

        const recentProducts = productList
          .filter((product) => {
            // Only active products
            if (
              product.status &&
              product.status !== "active"
            ) {
              return false;
            }

            const productDate = getProductDate(product);

            // Ignore products without valid creation date
            if (!productDate) return false;

            // Must be created within last 60 days
            return (
              productDate >= cutoffDate &&
              productDate <= now
            );
          })
          .sort((a, b) => {
            return (
              new Date(b.createdAt) -
              new Date(a.createdAt)
            );
          })
          .slice(0, NEW_ARRIVALS_LIMIT);

        if (isMounted) {
          setProducts(recentProducts);
        }
      } catch (err) {
        console.error("New Arrivals Error:", err);

        if (isMounted) {
          setError(
            err.message || "Something went wrong."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchNewArrivals();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="bg-[#F5F5F2] px-5 py-16 sm:px-8 sm:py-20 lg:px-16 lg:py-24">
      <div className="mx-auto max-w-[1600px]">

        {/* Section Header */}
        <div className="mb-8 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#087BC1]" />

              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#087BC1] sm:text-xs">
                JUST DROPPED
              </p>
            </div>

            <h2 className="text-3xl font-black uppercase tracking-[-0.05em] text-[#111827] sm:text-4xl md:text-5xl">
              New Arrivals
            </h2>

            <p className="mt-3 max-w-md text-sm leading-7 text-gray-500">
              Discover our latest styles, freshly added
              to the collection.
            </p>
          </div>

          {/* View All */}
          <Link
            href="/products?sort=newest"
            className="group inline-flex w-fit items-center gap-3 border-b border-[#111827] pb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#111827] transition-colors hover:border-[#087BC1] hover:text-[#087BC1]"
          >
            View All Products

            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse"
              >
                <div className="aspect-[4/5] bg-gray-200" />

                <div className="pt-4">
                  <div className="h-3 w-20 bg-gray-200" />

                  <div className="mt-3 h-4 w-3/4 bg-gray-200" />

                  <div className="mt-3 h-4 w-1/3 bg-gray-200" />

                  <div className="mt-4 h-10 bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="py-16 text-center">
            <p className="text-sm text-red-500">
              {error}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 border border-black px-5 py-3 text-xs font-bold uppercase transition hover:bg-black hover:text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
            {products.map((product, index) => (
              <motion.article
                key={product._id || product.id || product.slug}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group min-w-0"
              >
                {/* Product Image */}
                <Link
                  href={getProductLink(product)}
                  className="relative block overflow-hidden bg-white"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={getProductImage(product)}
                      alt={product.name || "Product"}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>

                  {/* NEW Badge */}
                  <span className="absolute left-3 top-3 z-10 bg-[#087BC1] px-3 py-2 text-[8px] font-extrabold tracking-[0.15em] text-white sm:left-4 sm:top-4 sm:text-[9px]">
                    NEW ARRIVAL
                  </span>

                  {/* Sale Badge */}
                  {/* {hasDiscount(product) && (
                    <span className="absolute right-3 top-3 z-10 bg-[#FFE500] px-2 py-1 text-[9px] font-extrabold text-black sm:right-4 sm:top-4">
                      SALE
                    </span>
                  )} */}

                  {/* Product Arrow */}
                  <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-white text-[#111827] transition-all duration-300 group-hover:bg-[#FFE500] sm:bottom-4 sm:right-4 sm:h-11 sm:w-11">
                    <ArrowUpRight
                      size={18}
                      className="transition-transform duration-300 group-hover:rotate-45"
                    />
                  </span>
                </Link>

                {/* Product Info */}
                <div className="pt-4 sm:pt-5">

                  {/* Category */}
                  <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400 sm:text-[10px]">
                    {product.category || "FASHION"}
                  </p>

                  {/* Product Name */}
                  <Link href={getProductLink(product)}>
                    <h3 className="line-clamp-2 text-sm font-bold text-[#111827] transition-colors group-hover:text-[#087BC1] sm:text-base">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Price */}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#111827] sm:text-base">
                      {formatPrice(getProductPrice(product))}
                    </span>

                    {hasDiscount(product) && (
                      <span className="text-xs text-gray-400 line-through sm:text-sm">
                        {formatPrice(product.price)}
                      </span>
                    )}
                  </div>

                  {/* Product Details Link */}
                  <Link
                    href={getProductLink(product)}
                    className="mt-4 flex w-full items-center justify-center gap-2 border border-[#111827] px-3 py-3 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#111827] transition-all duration-300 hover:bg-[#111827] hover:text-white sm:text-[10px]"
                  >
                    View Product

                    <ArrowRight size={13} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="py-16 text-center">
            <ShoppingBag
              size={38}
              strokeWidth={1}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-5 text-lg font-semibold text-gray-900">
              No New Arrivals Yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              New products added to our store within
              the last 60 days will appear here.
            </p>

            <Link
              href="/shirts"
              className="mt-6 inline-flex items-center gap-2 border border-black px-6 py-3 text-xs font-bold uppercase text-black transition hover:bg-black hover:text-white"
            >
              Explore Collection

              <ArrowRight size={14} />
            </Link>
          </div>
        )}

      </div>
    </section>
  );
}
