
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronDown,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

import ProductGrid from "@/components/products/ProductGrid";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// ========================================
// CATEGORY CONFIGURATION
// ========================================

const CATEGORY_CONFIG = {
  shirts: {
    title: "Shirts",
    matchType: "shirts",
    keywords: ["shirt", "shirts"],
  },

  pants: {
    title: "Pants",
    matchType: "pants",
    keywords: [
      "pant",
      "pants",
      "trouser",
      "trousers",
      "jean",
      "jeans",
      "bottom",
      "bottoms",
    ],
  },

  "t-shirts": {
    title: "T-Shirts",
    matchType: "tshirts",
    keywords: [
      "t-shirt",
      "t-shirts",
      "t shirt",
      "t shirts",
      "tshirt",
      "tshirts",
      "tee",
      "tees",
    ],
  },

  shorts: {
    title: "Shorts",
    matchType: "shorts",
    keywords: ["shorts", "short"],
  },

  hoodies: {
    title: "Hoodies",
    matchType: "hoodies",
    keywords: ["hoodie", "hoodies"],
  },

  jackets: {
    title: "Jackets",
    matchType: "jackets",
    keywords: ["jacket", "jackets"],
  },

  sweaters: {
    title: "Sweaters",
    matchType: "sweaters",
    keywords: ["sweater", "sweaters", "jumper"],
  },

  "all-products": {
    title: "All Products",
    matchType: "all",
    keywords: [],
  },
};

// ========================================
// TEXT NORMALIZATION
// ========================================

function normalizeText(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ");
}

// ========================================
// CATEGORY DETECTION
// ========================================

// T-Shirt, T-Shirts, T Shirt, T Shirts, Tshirt, Tshirts, Tee, Tees
function isTShirtCategory(text = "") {
  const normalized = normalizeText(text);

  return (
    /\bt\s*shirts?\b/i.test(normalized) ||
    /\btshirts?\b/i.test(normalized) ||
    /\btees?\b/i.test(normalized)
  );
}

// Shirts, Shirt, Formal Shirts, Casual Shirts
// T-Shirts are excluded from this category.
function isRegularShirtCategory(text = "") {
  const normalized = normalizeText(text);

  if (isTShirtCategory(normalized)) {
    return false;
  }

  return /\bshirts?\b/i.test(normalized);
}

// Match full words instead of accidental partial matches.
function containsKeyword(text = "", keyword = "") {
  const normalizedTextValue = normalizeText(text);
  const normalizedKeyword = normalizeText(keyword);

  if (!normalizedKeyword) {
    return false;
  }

  const escapedKeyword = normalizedKeyword.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const regex = new RegExp(
    `(^|\\s)${escapedKeyword}(\\s|$)`,
    "i"
  );

  return regex.test(normalizedTextValue);
}

// ========================================
// CATEGORY FILTER
// ========================================

function matchesCategory(product, category) {
  if (!category || category.matchType === "all") {
    return true;
  }

  const productCategory = normalizeText(product?.category);

  if (!productCategory) {
    return false;
  }

  switch (category.matchType) {
    case "shirts":
      return isRegularShirtCategory(productCategory);

    case "tshirts":
      return isTShirtCategory(productCategory);

    case "pants":
    case "shorts":
    case "hoodies":
    case "jackets":
    case "sweaters":
      return category.keywords.some((keyword) =>
        containsKeyword(productCategory, keyword)
      );

    default:
      return false;
  }
}

// ========================================
// EFFECTIVE PRODUCT PRICE
// ========================================

function getProductPrice(product) {
  const regularPrice = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);

  if (
    salePrice > 0 &&
    regularPrice > 0 &&
    salePrice < regularPrice
  ) {
    return salePrice;
  }

  return regularPrice;
}

// ========================================
// API RESPONSE NORMALIZATION
// ========================================

function getProductList(result) {
  if (Array.isArray(result)) {
    return result;
  }

  if (Array.isArray(result?.products)) {
    return result.products;
  }

  if (Array.isArray(result?.data?.products)) {
    return result.data.products;
  }

  if (Array.isArray(result?.data?.items)) {
    return result.data.items;
  }

  if (Array.isArray(result?.items)) {
    return result.items;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  return [];
}

// ========================================
// CATEGORY PAGE
// ========================================

export default function CategoryPage({ categorySlug }) {
  const params = useParams();

  const rawSlug = categorySlug ?? params?.slug ?? "";

  const slug = normalizeText(rawSlug).replace(/\s+/g, "-");

  const category = CATEGORY_CONFIG[slug];

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // ========================================
  // FETCH PRODUCTS
  // ========================================

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      if (!category) {
        setProducts([]);
        setLoading(false);
        setError("");
        return;
      }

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
            `Failed to fetch products (${response.status}).`
          );
        }

        const result = await response.json();
        const productList = getProductList(result);

        if (!Array.isArray(productList)) {
          throw new Error("Invalid products response.");
        }

        const filteredProducts = productList.filter((product) =>
          matchesCategory(product, category)
        );

        if (isMounted) {
          setProducts(filteredProducts);
        }
      } catch (err) {
        console.error("Category fetch error:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load products."
          );
          setProducts([]);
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
  }, [slug]);

  // ========================================
  // SORT PRODUCTS
  // ========================================

  const sortedProducts = useMemo(() => {
    const list = [...products];

    switch (sortBy) {
      case "price-low":
        return list.sort(
          (a, b) => getProductPrice(a) - getProductPrice(b)
        );

      case "price-high":
        return list.sort(
          (a, b) => getProductPrice(b) - getProductPrice(a)
        );

      case "name":
        return list.sort((a, b) =>
          String(a.name || "").localeCompare(
            String(b.name || "")
          )
        );

      case "newest":
      default:
        return list.sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        );
    }
  }, [products, sortBy]);

  // ========================================
  // CATEGORY NOT FOUND
  // ========================================

  if (!category) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-5">
        <div className="text-center">
          <h1 className="text-2xl font-bold">
            Category Not Found
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            The category you are looking for does not exist.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-block border border-black px-6 py-3 text-sm transition hover:bg-black hover:text-white"
          >
            View All Products
          </Link>
        </div>
      </main>
    );
  }

  // ========================================
  // MAIN PAGE
  // ========================================

  return (
    <main className="min-h-screen bg-white text-[#111]">

      {/* BREADCRUMB */}

      <div className="border-b border-gray-100">
        <div className="mx-auto max-w-[1600px] px-5 py-4 sm:px-8 lg:px-16">
          <nav className="flex items-center gap-2 text-[11px] text-gray-400">
            <Link
              href="/"
              className="transition hover:text-black"
            >
              HOME
            </Link>

            <span>/</span>

            <Link
              href="/products"
              className="transition hover:text-black"
            >
              SHOP
            </Link>

            <span>/</span>

            <span className="font-medium text-black">
              {category.title.toUpperCase()}
            </span>
          </nav>
        </div>
      </div>

      {/* COLLECTION TOOLBAR */}

      <section className="px-5 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-[1600px] border-y border-gray-200 py-4">
          <div className="flex items-center justify-between gap-3">

            {/* COLLECTION NAME */}

            <div className="flex items-center gap-2">
              <ShoppingBag
                size={15}
                className="text-gray-500"
              />

              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-600 sm:text-xs">
                {category.title} COLLECTION
              </p>
            </div>

            {/* PRODUCT COUNT */}

            <p className="text-xs text-gray-500">
              {loading
                ? "Loading..."
                : `${products.length} Products`}
            </p>

            {/* SORTING */}

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-transparent py-2 pl-3 pr-8 text-xs outline-none"
                aria-label="Sort products"
              >
                <option value="newest">
                  Newest
                </option>

                <option value="price-low">
                  Price: Low to High
                </option>

                <option value="price-high">
                  Price: High to Low
                </option>

                <option value="name">
                  Name: A-Z
                </option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT GRID */}

      <section className="px-5 pb-16 pt-5 sm:px-8 sm:pb-20 sm:pt-7 lg:px-16">
        <div className="mx-auto max-w-[1600px]">

          <ProductGrid
            products={sortedProducts}
            loading={loading}
            error={error}
          />

          {/* EMPTY CATEGORY */}

          {!loading &&
            !error &&
            products.length === 0 && (
              <div className="py-16 text-center">
                <ShoppingBag
                  size={32}
                  strokeWidth={1}
                  className="mx-auto text-gray-300"
                />

                <h2 className="mt-4 text-lg font-semibold">
                  No Products Available
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Products in this collection will appear here soon.
                </p>

                <Link
                  href="/products"
                  className="mt-6 inline-flex items-center gap-2 bg-black px-6 py-3 text-xs font-semibold text-white transition hover:bg-gray-800"
                >
                  SHOP ALL PRODUCTS
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}

        </div>
      </section>
    </main>
  );
}
