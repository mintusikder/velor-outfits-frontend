
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag, RefreshCw } from "lucide-react";

import ProductGrid from "@/components/products/ProductGrid";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProducts() {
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
          throw new Error(
            `Product API failed: ${response.status}`
          );
        }

        const result = await response.json();

        // API response থেকে products বের করা
        const productList =
          Array.isArray(result) 
            ? result
            : result.products ||
              result.data?.products ||
              result.data ||
              result.items ||
              [];

        if (!Array.isArray(productList)) {
          throw new Error("Invalid products response from server.");
        }

        setProducts(productList);
      } catch (err) {
        console.error("Homepage products error:", err);

        setError(
          err.message || "Something went wrong while loading products."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // Newest products
  const newArrivals = useMemo(() => {
    return [...products]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
      .slice(0, 8);
  }, [products]);

  // Featured products
  const featuredProducts = useMemo(() => {
    return products
      .filter((product) => product.featured === true)
      .slice(0, 8);
  }, [products]);

  // Sale products
  const saleProducts = useMemo(() => {
    return products
      .filter(
        (product) =>
          Number(product.salePrice) > 0 &&
          Number(product.salePrice) < Number(product.price)
      )
      .slice(0, 8);
  }, [products]);

  // All products
  const allProducts = useMemo(() => {
    return products.slice(0, 12);
  }, [products]);

  return (
    <main className="min-h-screen bg-white text-black">

      {/* HERO SECTION */}
      <section className="relative min-h-[600px] overflow-hidden bg-[#111] text-white md:min-h-[700px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=2000&q=90')",
          }}
        />

        <div className="absolute inset-0 bg-black/45" />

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

      {/* BRAND FEATURES */}
      <section className="border-b border-gray-200">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 md:grid-cols-4 md:px-12">
          <div>
            <p className="text-sm font-medium">Premium Quality</p>
            <p className="mt-1 text-xs text-gray-500">
              Quality you can trust
            </p>
          </div>

          <div>
            <p className="text-sm font-medium">Modern Style</p>
            <p className="mt-1 text-xs text-gray-500">
              Made for your lifestyle
            </p>
          </div>

          <div>
            <p className="text-sm font-medium">Secure Shopping</p>
            <p className="mt-1 text-xs text-gray-500">
              Shop with confidence
            </p>
          </div>

          <div>
            <p className="text-sm font-medium">Fast Delivery</p>
            <p className="mt-1 text-xs text-gray-500">
              Delivery across Bangladesh
            </p>
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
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
            href="#all-products"
            className="hidden items-center gap-2 text-sm md:flex"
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

      {/* FEATURED PRODUCTS */}
      {!loading && !error && featuredProducts.length > 0 && (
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

            <ProductGrid products={featuredProducts} />
          </div>
        </section>
      )}

      {/* SALE PRODUCTS */}
      {!loading && !error && saleProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24">
          <div className="mb-10">
            <p className="mb-3 text-xs tracking-[0.25em] text-gray-500">
              SPECIAL OFFERS
            </p>

            <h2 className="text-3xl font-semibold md:text-4xl">
              Sale Collection
            </h2>
          </div>

          <ProductGrid products={saleProducts} />
        </section>
      )}

      {/* ALL PRODUCTS */}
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
          </div>

          <ProductGrid
            products={allProducts}
            loading={loading}
            error={error}
          />

          {/* API retry hint */}
          {error && (
            <button
              onClick={() => window.location.reload()}
              className="mx-auto mt-6 flex items-center gap-2 border border-black px-5 py-3 text-sm"
            >
              <RefreshCw size={16} />
              Reload Page
            </button>
          )}
        </div>
      </section>

      {/* CTA */}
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
          href="#all-products"
          className="mt-8 inline-flex items-center gap-3 bg-white px-7 py-4 text-sm font-medium text-black hover:bg-gray-200"
        >
          Explore Products
          <ShoppingBag size={18} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="bg-white px-6 py-10">
        <div className="mx-auto max-w-7xl border-t border-gray-200 pt-8 md:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h3 className="text-xl font-semibold tracking-[0.2em]">
                VELOR
              </h3>

              <p className="mt-2 text-xs text-gray-500">
                Premium fashion for modern lifestyle.
              </p>
            </div>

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
