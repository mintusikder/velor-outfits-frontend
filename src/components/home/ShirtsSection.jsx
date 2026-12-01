
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

import ProductCard, {
  getProductCategory,
} from "@/components/store/ProductCard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const PRODUCT_LIMIT = 8;

// ========================================
// PRODUCTS RESPONSE HELPER
// ========================================

function getProductsFromResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.data?.products)) return data.data.products;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.items)) return data.items;

  return [];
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
          `${API_URL}/api/v1/products?page=1&limit=100`,
          {
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load shirt products.");
        }

        const data = await response.json();

        const allProducts = getProductsFromResponse(data);

        // ========================================
        // FILTER ONLY SHIRTS
        // ========================================

        const shirts = allProducts.filter((product) => {
          const categoryName = getProductCategory(product)
            .toLowerCase()
            .trim();

          const isShirt =
            categoryName === "shirt" ||
            categoryName === "shirts";

          const isActive =
            !product.status ||
            product.status.toLowerCase() === "active";

          return isShirt && isActive;
        });

        // Newest products first
        shirts.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();

          return dateB - dateA;
        });

        if (!cancelled) {
          setProducts(shirts.slice(0, PRODUCT_LIMIT));
        }
      } catch (err) {
        console.error("Shirts Section Error:", err);

        if (!cancelled) {
          setError(
            err.message || "Unable to load shirts right now."
          );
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
      className="bg-white pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-14 lg:pb-14 px-5 sm:px-8 lg:px-16"
    >
      <div className="mx-auto max-w-[1600px]">

        {/* SECTION HEADER */}

        <div className="mb-8 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-[#087BC1] sm:text-xs">
              Everyday Essentials
            </p>

            <h2 className="text-3xl font-black uppercase tracking-[-0.05em] text-[#111827] sm:text-4xl md:text-5xl">
              Shirts
            </h2>

            <p className="mt-3 max-w-md text-sm leading-7 text-gray-500">
              Discover your everyday style with our latest
              shirt collection.
            </p>
          </div>

          {/* VIEW ALL */}

          <Link
            href="/category/shirts"
            className="group inline-flex w-fit items-center gap-3 border-b border-[#111827] pb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#111827] transition-colors hover:border-[#087BC1] hover:text-[#087BC1]"
          >
            View All Shirts

            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* ========================================
            LOADING SKELETON
        ======================================== */}

        {loading && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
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

        {/* ========================================
            ERROR
        ======================================== */}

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

        {/* ========================================
            SHIRTS PRODUCT GRID
            CENTRAL PRODUCT CARD USED HERE
        ======================================== */}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product._id || product.slug || index}
                product={product}
                index={index}
              />
            ))}
          </div>
        )}

        {/* ========================================
            EMPTY STATE
        ======================================== */}

        {!loading && !error && products.length === 0 && (
          <div className="py-16 text-center">
            <ShoppingBag
              size={38}
              strokeWidth={1}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-5 text-lg font-semibold text-gray-900">
              No Shirts Available
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Active shirt products added to your store
              will appear here.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 border border-black px-6 py-3 text-xs font-bold uppercase text-black transition hover:bg-black hover:text-white"
            >
              Explore Products

              <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
