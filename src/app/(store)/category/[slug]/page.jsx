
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

const CATEGORY_CONFIG = {
  shirts: {
    title: "Shirts",
    keywords: ["shirt", "shirts", "t-shirt", "t-shirts", "tee", "tees"],
  },

  pants: {
    title: "Pants",
    keywords: ["pant", "pants", "trouser", "trousers", "jeans", "bottom"],
  },
};

function normalizeText(value = "") {
  return String(value).trim().toLowerCase();
}

function matchesCategory(product, category) {
  const productCategory = normalizeText(product?.category);

  return category.keywords.some((keyword) =>
    productCategory.includes(normalizeText(keyword))
  );
}

export default function CategoryPage({ categorySlug }) {
  const params = useParams();
  const slug = categorySlug ?? params?.slug;

  const category = CATEGORY_CONFIG[normalizeText(slug)];

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    if (!category) {
      setLoading(false);
      return;
    }

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/v1/products?page=1&limit=100`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products.");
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

        const filtered = productList.filter((product) =>
          matchesCategory(product, category)
        );

        setProducts(filtered);
      } catch (err) {
        console.error("Category fetch error:", err);
        setError(err.message || "Unable to load products.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [category]);

  const sortedProducts = useMemo(() => {
    const list = [...products];

    switch (sortBy) {
      case "price-low":
        return list.sort(
          (a, b) =>
            Number(a.salePrice || a.price) -
            Number(b.salePrice || b.price)
        );

      case "price-high":
        return list.sort(
          (a, b) =>
            Number(b.salePrice || b.price) -
            Number(a.salePrice || a.price)
        );

      case "name":
        return list.sort((a, b) =>
          String(a.name || "").localeCompare(String(b.name || ""))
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

  // Category Not Found
  if (!category) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-5">
        <div className="text-center">
          <h1 className="text-2xl font-bold">
            Category Not Found
          </h1>

          <Link
            href="/"
            className="mt-6 inline-block border border-black px-6 py-3 text-sm"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-[#111]">

      {/* Breadcrumb */}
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

            <span className="font-medium text-black">
              {category.title.toUpperCase()}
            </span>
          </nav>
        </div>
      </div>

      {/* Collection Toolbar */}
      <section className="px-5 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-[1600px] border-y border-gray-200 py-4">
          <div className="flex items-center justify-between gap-4">

            {/* Collection Name */}
            <div className="flex items-center gap-2">
              <ShoppingBag
                size={15}
                className="text-gray-500"
              />

              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-600 sm:text-xs">
                {category.title} COLLECTION
              </p>
            </div>

            {/* Product Count */}
            <p className="text-xs text-gray-500">
              {loading
                ? "Loading..."
                : `${products.length} Products`}
            </p>

            {/* Sorting */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-transparent py-2 pl-3 pr-8 text-xs outline-none"
              >
                <option value="newest">Newest</option>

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

      {/* Product Grid */}
      <section className="px-5 pb-16 pt-5 sm:px-8 sm:pb-20 sm:pt-7 lg:px-16">
        <div className="mx-auto max-w-[1600px]">

          <ProductGrid
            products={sortedProducts}
            loading={loading}
            error={error}
          />

          {/* Empty Category */}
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
                  href="/"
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
