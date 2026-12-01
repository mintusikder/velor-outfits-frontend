"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ProductCard from "@/components/store/ProductCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// ========================================
// API RESPONSE NORMALIZATION
// ========================================

function getProductList(result) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.products)) return result.products;
  if (Array.isArray(result?.data?.products)) return result.data.products;
  if (Array.isArray(result?.data?.items)) return result.data.items;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.results)) return result.results;

  return [];
}

// ========================================
// ALL PRODUCTS SECTION
// ========================================

export default function AllProductsSection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/v1/products?page=1&limit=100`,
          { cache: "no-store" },
        );

        if (!response.ok) {
          throw new Error(`Failed to load products (${response.status})`);
        }

        const result = await response.json();
        const productList = getProductList(result);

        const activeProducts = productList
          .filter(
            (product) =>
              !product?.status ||
              String(product.status).toLowerCase() === "active",
          )
          .sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
          )
          .slice(0, 8);

        if (isMounted) {
          setProducts(activeProducts);
        }
      } catch (err) {
        console.error("All Products section error:", err);

        if (isMounted) {
          setError(err.message || "Unable to load products.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className=" px-5  sm:pt-12 lg:pt-14  pt-10 sm:px-8  lg:px-16 ">
      <div className="mx-auto max-w-[1600px]">
        {/* SECTION HEADER */}
        <div className="mb-7 flex flex-col gap-4 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#087BC1]" />

              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#087BC1] sm:text-xs">
                EXPLORE EVERYTHING
              </p>
            </div>

            <h2 className="text-2xl font-black uppercase leading-[0.95] tracking-[-0.055em] text-[#111827] sm:text-2xl md:text-2xl">
              All Products
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:max-w-[350px]">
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
        </div>

        {/* LOADING */}
        {loading && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[3/4] bg-gray-100" />

                <div className="pt-4">
                  <div className="mb-2 h-2.5 w-20 bg-gray-200" />
                  <div className="h-3.5 w-3/4 bg-gray-200" />
                  <div className="mt-3 h-3 w-16 bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="py-12 text-center">
            <p className="text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 border border-black px-5 py-3 text-xs font-semibold transition hover:bg-black hover:text-white"
            >
              TRY AGAIN
            </button>
          </div>
        )}

        {/* PRODUCTS */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-9 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product?._id || product?.id || product?.slug || index}
                product={product}
              />
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && products.length === 0 && (
          <div className="py-14 text-center">
            <p className="text-sm text-gray-500">
              Products will be available here soon.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
