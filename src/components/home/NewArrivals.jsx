
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

import ProductCard from "@/components/store/ProductCard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// কত দিনের নতুন Product দেখাবে
const NEW_ARRIVALS_DAYS = 60;

// সর্বোচ্চ কতটি Product দেখাবে
const NEW_ARRIVALS_LIMIT = 4;

// ========================================
// PRODUCTS RESPONSE HELPER
// ========================================

function getProductsFromResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.data?.products)) return data.data.products;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;

  return [];
}

// ========================================
// NEW ARRIVALS
// ========================================

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // FETCH NEW ARRIVALS
  // ========================================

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

        const productList = getProductsFromResponse(result);

        // ========================================
        // LAST 60 DAYS FILTER
        // ========================================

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
              product.status.toLowerCase() !== "active"
            ) {
              return false;
            }

            // Product creation date
            if (!product.createdAt) {
              return false;
            }

            const productDate = new Date(product.createdAt);

            if (Number.isNaN(productDate.getTime())) {
              return false;
            }

            // Product must be created within last 60 days
            return (
              productDate >= cutoffDate &&
              productDate <= now
            );
          })
          .sort((a, b) => {
            return (
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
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
            err.message || "Unable to load new arrivals."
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

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      id="new-arrivals"
      className="
        scroll-mt-24
        px-5
        pt-10
        sm:px-8
        sm:pt-12
        lg:px-16
        lg:pt-14
      "
    >
      <div className="mx-auto max-w-[1600px]">

        {/* ========================================
            SECTION HEADER
        ======================================== */}

        <div className="
          mb-8
          flex flex-col gap-5
          sm:mb-12
          sm:flex-row
          sm:items-end
          sm:justify-between
        ">
          <div>

            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#087BC1]" />

              <p className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.3em]
                text-[#087BC1]
                sm:text-xs
              ">
                JUST DROPPED
              </p>
            </div>

            <h2 className="
              text-2xl
              font-black
              uppercase
              leading-[0.95]
              tracking-[-0.055em]
              text-[#111827]
              sm:text-2xl
              md:text-2xl
            ">
              New Arrivals
            </h2>

            <p className="
              mt-3
              max-w-md
              text-sm
              leading-7
              text-gray-500
            ">
              Discover our latest styles, freshly added to
              the collection.
            </p>

          </div>

          {/* VIEW ALL */}

          <Link
            href="/products?sort=newest"
            className="
              group
              inline-flex
              w-fit
              items-center
              gap-3
              border-b
              border-[#111827]
              pb-2
              text-xs
              font-bold
              uppercase
              tracking-[0.15em]
              text-[#111827]
              transition-colors
              hover:border-[#087BC1]
              hover:text-[#087BC1]
            "
          >
            View All Products

            <ArrowRight
              size={16}
              className="
                transition-transform
                duration-300
                group-hover:translate-x-1
              "
            />
          </Link>

        </div>

        {/* ========================================
            LOADING SKELETON
        ======================================== */}

        {loading && (
          <div className="
            grid
            grid-cols-2
            gap-x-4
            gap-y-8
            sm:gap-x-6
            sm:gap-y-10
            lg:grid-cols-4
          ">
            {Array.from({
              length: NEW_ARRIVALS_LIMIT,
            }).map((_, index) => (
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
              className="
                mt-5
                border
                border-black
                px-5
                py-3
                text-xs
                font-bold
                uppercase
                transition
                hover:bg-black
                hover:text-white
              "
            >
              Try Again
            </button>

          </div>
        )}

        {/* ========================================
            PRODUCTS GRID
        ======================================== */}

        {!loading && !error && products.length > 0 && (
          <div className="
            grid
            grid-cols-2
            gap-x-4
            gap-y-8
            sm:gap-x-6
            sm:gap-y-10
            lg:grid-cols-4
          ">
            {products.map((product, index) => (
              <ProductCard
                key={
                  product._id ||
                  product.id ||
                  product.slug
                }
                product={product}
                index={index}
              />
            ))}
          </div>
        )}

        {/* ========================================
            EMPTY STATE
        ======================================== */}

        {!loading &&
          !error &&
          products.length === 0 && (
            <div className="py-16 text-center">

              <ShoppingBag
                size={38}
                strokeWidth={1}
                className="mx-auto text-gray-300"
              />

              <h3 className="
                mt-5
                text-lg
                font-semibold
                text-gray-900
              ">
                No New Arrivals Yet
              </h3>

              <p className="
                mx-auto
                mt-2
                max-w-sm
                text-sm
                leading-6
                text-gray-500
              ">
                New active products added within the
                last 60 days will appear here.
              </p>

              <Link
                href="/products"
                className="
                  mt-6
                  inline-flex
                  items-center
                  gap-2
                  border
                  border-black
                  px-6
                  py-3
                  text-xs
                  font-bold
                  uppercase
                  text-black
                  transition
                  hover:bg-black
                  hover:text-white
                "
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
