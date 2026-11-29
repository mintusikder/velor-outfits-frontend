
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

const PRODUCT_LIMIT = 4;

const formatPrice = (price) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

function getProductImage(product) {
  return (
    product?.images?.[0]?.url ||
    product?.images?.[0]?.thumbnailUrl ||
    (String(product?.category || "").toLowerCase().includes("pant")
      ? "/images/categories/pants.jpg"
      : "/images/categories/shirts.jpg")
  );
}

function getEffectivePrice(product) {
  const price = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);

  return salePrice > 0 && salePrice < price
    ? salePrice
    : price;
}

function hasDiscount(product) {
  const price = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);

  return salePrice > 0 && salePrice < price;
}

function getProductLink(product) {
  return `/products/${product.slug || product._id}`;
}

function getProductDate(product) {
  const date = new Date(product?.createdAt || 0);

  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export default function BestSellingProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchBestSellingProducts() {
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
          throw new Error("Unable to load products.");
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

        // Only active products
        const activeProducts = productList.filter(
          (product) =>
            !product.status || product.status === "active"
        );

        // Featured products first
        const featuredProducts = activeProducts
          .filter((product) => product.featured === true)
          .sort(
            (a, b) =>
              getProductDate(b) - getProductDate(a)
          );

        // Fill remaining slots with newest active products
        const remainingProducts = activeProducts
          .filter(
            (product) =>
              !featuredProducts.some(
                (featured) =>
                  featured._id === product._id
              )
          )
          .sort(
            (a, b) =>
              getProductDate(b) - getProductDate(a)
          );

        const selectedProducts = [
          ...featuredProducts,
          ...remainingProducts,
        ].slice(0, PRODUCT_LIMIT);

        if (isMounted) {
          setProducts(selectedProducts);
        }
      } catch (err) {
        console.error("Best Selling Products Error:", err);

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

    fetchBestSellingProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-16 lg:py-24">
      <div className="mx-auto max-w-[1600px]">

        {/* Section Header */}
        <div className="mb-8 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-[#087BC1] sm:text-xs">
              CUSTOMER FAVORITES
            </p>

            <h2 className="text-3xl font-black uppercase tracking-[-0.05em] text-[#111827] sm:text-4xl md:text-5xl">
              Best Selling Products
            </h2>

            <p className="mt-3 max-w-md text-sm leading-7 text-gray-500">
              Discover our featured styles and latest
              favorites from the collection.
            </p>
          </div>

          {/* View All */}
          <Link
            href="/products"
            className="group inline-flex w-fit items-center gap-3 border-b border-[#111827] pb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#111827] transition-colors hover:border-[#087BC1] hover:text-[#087BC1]"
          >
            View All Products

            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
            {Array.from({ length: PRODUCT_LIMIT }).map(
              (_, index) => (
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
              )
            )}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-16 text-center">
            <p className="text-sm text-red-500">
              {error}
            </p>

            <button
              type="button"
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
                key={product._id || product.slug || index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group min-w-0"
              >
                {/* Product Image */}
                <Link
                  href={getProductLink(product)}
                  className="relative block overflow-hidden bg-[#F3F3F1]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={getProductImage(product)}
                      alt={product.name || "Product"}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>

                  {/* Badge */}
                  {product.featured && (
                    <span className="absolute left-3 top-3 z-10 bg-white px-2.5 py-2 text-[8px] font-extrabold tracking-[0.15em] text-[#111827] sm:left-4 sm:top-4 sm:text-[9px]">
                      FEATURED
                    </span>
                  )}

                  {/* Sale Badge */}
                  {hasDiscount(product) && (
                    <span className="absolute right-3 top-3 z-10 bg-[#FFE500] px-2.5 py-2 text-[8px] font-extrabold tracking-[0.15em] text-[#111827] sm:right-4 sm:top-4 sm:text-[9px]">
                      SALE
                    </span>
                  )}

                  {/* Image Arrow */}
                  <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-white text-[#111827] transition-all duration-300 group-hover:bg-[#FFE500] sm:bottom-4 sm:right-4 sm:h-11 sm:w-11">
                    <ArrowUpRight
                      size={18}
                      className="transition-transform duration-300 group-hover:rotate-45"
                    />
                  </span>
                </Link>

                {/* Product Info */}
                <div className="pt-4 sm:pt-5">
                  <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400 sm:text-[10px]">
                    {product.category || "FASHION"}
                  </p>

                  {/* Product Name */}
                  <Link
                    href={getProductLink(product)}
                    className="block"
                  >
                    <h3 className="line-clamp-2 text-sm font-bold text-[#111827] transition-colors group-hover:text-[#087BC1] sm:text-base">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Price */}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#111827] sm:text-base">
                      {formatPrice(getEffectivePrice(product))}
                    </span>

                    {hasDiscount(product) && (
                      <span className="text-xs text-gray-400 line-through sm:text-sm">
                        {formatPrice(product.price)}
                      </span>
                    )}
                  </div>

                  {/* Product Link */}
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
              No Products Available
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Active products added to your store
              will appear here.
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
