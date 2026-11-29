
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag, RefreshCw } from "lucide-react";

import ProductGrid from "@/components/products/ProductGrid";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// ========================================
// HOMEPAGE
// ========================================

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // FETCH PRODUCTS
  // ========================================

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/v1/products?page=1&limit=100`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Unable to fetch products. Status: ${response.status}`
        );
      }

      const result = await response.json();

      // ========================================
      // HANDLE DIFFERENT API RESPONSE STRUCTURES
      // ========================================

      const productList = Array.isArray(result)
        ? result
        : Array.isArray(result?.products)
        ? result.products
        : Array.isArray(result?.data?.products)
        ? result.data.products
        : Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result?.items)
        ? result.items
        : [];

      if (!Array.isArray(productList)) {
        throw new Error("Invalid product response from server.");
      }

      setProducts(productList);
    } catch (err) {
      console.error("Homepage products error:", err);

      setProducts([]);
      setError(
        err?.message ||
          "Something went wrong while loading products."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ========================================
  // INITIAL FETCH
  // ========================================

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ========================================
  // NEW ARRIVALS
  // ========================================

  const newArrivals = useMemo(() => {
    return [...products]
      .sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();

        return dateB - dateA;
      })
      .slice(0, 8);
  }, [products]);

  // ========================================
  // FEATURED PRODUCTS
  // ========================================

  const featuredProducts = useMemo(() => {
    return products
      .filter((product) => product.featured === true)
      .slice(0, 8);
  }, [products]);

  // ========================================
  // SALE PRODUCTS
  // ========================================

  const saleProducts = useMemo(() => {
    return products
      .filter((product) => {
        const price = Number(product.price);
        const salePrice = Number(product.salePrice);

        return (
          Number.isFinite(price) &&
          Number.isFinite(salePrice) &&
          salePrice > 0 &&
          salePrice < price
        );
      })
      .slice(0, 8);
  }, [products]);

  // ========================================
  // ALL PRODUCTS
  // ========================================

  const allProducts = useMemo(() => {
    return products.slice(0, 12);
  }, [products]);

  // ========================================
  // RENDER
  // ========================================

  return (
    <main className="min-h-screen bg-white text-black">

      {/* ========================================
          HERO SECTION
      ======================================== */}

      <section className="relative min-h-[600px] overflow-hidden bg-[#111] text-white md:min-h-[700px]">

        {/* BACKGROUND IMAGE */}

        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=2000&q=90')",
          }}
        />

        {/* OVERLAY */}

        <div className="absolute inset-0 bg-black/45" />

        {/* HERO CONTENT */}

        <div className="relative mx-auto flex min-h-[600px] max-w-7xl items-center px-6 md:min-h-[700px] md:px-12">
          <div className="max-w-2xl">

            <p className="mb-5 text-xs tracking-[0.4em] text-white/70">
              VELOR OUTFITS
            </p>

            <h1 className="text-5xl font-semibold leading-tight tracking-tight md:text-7xl">
              STYLE THAT
              <br />
              DEFINES YOU.
            </h1>

            <p className="mt-6 max-w-lg text-sm leading-7 text-white/75 md:text-base">
              Discover premium fashion designed for modern
              lifestyles. Express your individuality with
              VELOR OUTFITS.
            </p>

            <Link
              href="#all-products"
              className="mt-9 inline-flex items-center gap-3 bg-white px-7 py-4 text-sm font-medium text-black transition hover:bg-gray-200"
            >
              Shop Collection
              <ArrowRight size={18} />
            </Link>

          </div>
        </div>
      </section>

      {/* ========================================
          BRAND FEATURES
      ======================================== */}

      <section className="border-b border-gray-200">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 md:grid-cols-4 md:px-12">

          <div>
            <p className="text-sm font-medium">
              Premium Quality
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Quality you can trust
            </p>
          </div>

          <div>
            <p className="text-sm font-medium">
              Modern Style
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Made for your lifestyle
            </p>
          </div>

          <div>
            <p className="text-sm font-medium">
              Secure Shopping
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Shop with confidence
            </p>
          </div>

          <div>
            <p className="text-sm font-medium">
              Fast Delivery
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Delivery across Bangladesh
            </p>
          </div>

        </div>
      </section>

      {/* ========================================
          NEW ARRIVALS
      ======================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24">

        <div className="mb-10 flex items-end justify-between">

          <div>
            <p className="mb-3 text-xs tracking-[0.25em] text-gray-500">
              JUST DROPPED
            </p>

            <h2 className="text-3xl font-semibold md:text-4xl">
              New Arrivals
            </h2>
          </div>

          <Link
            href="/products"
            className="hidden items-center gap-2 text-sm transition hover:text-gray-500 md:flex"
          >
            View All
            <ArrowRight size={16} />
          </Link>

        </div>

        <ProductGrid
          products={newArrivals}
          loading={loading}
          error={error}
        />

      </section>

      {/* ========================================
          FEATURED PRODUCTS
      ======================================== */}

      {!loading &&
        !error &&
        featuredProducts.length > 0 && (
          <section className="bg-[#f7f7f7]">

            <div className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24">

              <div className="mb-10">
                <p className="mb-3 text-xs tracking-[0.25em] text-gray-500">
                  OUR SELECTION
                </p>

                <h2 className="text-3xl font-semibold md:text-4xl">
                  Featured Products
                </h2>
              </div>

              <ProductGrid
                products={featuredProducts}
              />

            </div>
          </section>
        )}

      {/* ========================================
          SALE PRODUCTS
      ======================================== */}

      {!loading &&
        !error &&
        saleProducts.length > 0 && (
          <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24">

            <div className="mb-10">
              <p className="mb-3 text-xs tracking-[0.25em] text-gray-500">
                SPECIAL OFFERS
              </p>

              <h2 className="text-3xl font-semibold md:text-4xl">
                Sale Collection
              </h2>
            </div>

            <ProductGrid
              products={saleProducts}
            />

          </section>
        )}

      {/* ========================================
          ALL PRODUCTS
      ======================================== */}

      <section
        id="all-products"
        className="border-t border-gray-200"
      >

        <div className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24">

          <div className="mb-10 flex items-end justify-between">

            <div>
              <p className="mb-3 text-xs tracking-[0.25em] text-gray-500">
                EXPLORE OUR COLLECTION
              </p>

              <h2 className="text-3xl font-semibold md:text-4xl">
                Shop All Products
              </h2>

              {!loading && !error && (
                <p className="mt-3 text-sm text-gray-500">
                  {products.length} products available
                </p>
              )}
            </div>

            <Link
              href="/products"
              className="hidden items-center gap-2 text-sm transition hover:text-gray-500 sm:flex"
            >
              Browse All
              <ArrowRight size={16} />
            </Link>

          </div>

          <ProductGrid
            products={allProducts}
            loading={loading}
            error={error}
          />

          {/* ========================================
              EMPTY PRODUCTS
          ======================================== */}

          {!loading &&
            !error &&
            products.length === 0 && (
              <div className="py-16 text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                  <ShoppingBag
                    size={26}
                    className="text-gray-400"
                  />
                </div>

                <h3 className="mt-5 text-lg font-semibold">
                  No Products Available
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Products will appear here once they are added.
                </p>

              </div>
            )}

          {/* ========================================
              API ERROR RETRY
          ======================================== */}

          {error && (
            <div className="mt-8 flex flex-col items-center justify-center gap-4 text-center">

              <p className="max-w-md text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchProducts}
                disabled={loading}
                className="inline-flex items-center gap-2 border border-black px-5 py-3 text-sm transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />

                {loading ? "Loading..." : "Retry Loading Products"}
              </button>

            </div>
          )}

        </div>
      </section>

      {/* ========================================
          CTA SECTION
      ======================================== */}

      <section className="bg-black px-6 py-20 text-center text-white md:py-28">

        <p className="mb-4 text-xs tracking-[0.3em] text-white/50">
          VELOR OUTFITS
        </p>

        <h2 className="text-3xl font-semibold md:text-5xl">
          ELEVATE YOUR STYLE.
        </h2>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-white/60">
          Discover the latest collection and find your
          next favourite outfit.
        </p>

        <Link
          href="/products"
          className="mt-8 inline-flex items-center gap-3 bg-white px-7 py-4 text-sm font-medium text-black transition hover:bg-gray-200"
        >
          Explore Products
          <ShoppingBag size={18} />
        </Link>

      </section>

      {/* ========================================
          FOOTER
      ======================================== */}

      <footer className="bg-white px-6 py-10">

        <div className="mx-auto max-w-7xl border-t border-gray-200 pt-8 md:px-12">

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

            {/* BRAND */}

            <div>
              <h3 className="text-xl font-semibold tracking-[0.2em]">
                VELOR
              </h3>

              <p className="mt-2 text-xs text-gray-500">
                Premium fashion for modern lifestyle.
              </p>
            </div>

            {/* COPYRIGHT */}

            <p className="text-xs text-gray-400">
              © {new Date().getFullYear()} VELOR OUTFITS.
              All rights reserved.
            </p>

          </div>
        </div>

      </footer>

    </main>
  );
}
