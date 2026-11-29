
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUpRight,
  ShoppingBag,
  RotateCcw,
  Loader2,
  Package,
  Check,
} from "lucide-react";

// ==========================================
// CONFIG
// ==========================================

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const PRODUCTS_PER_PAGE = 12;

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
  { label: "Price: Low to High", value: "priceLow" },
  { label: "Price: High to Low", value: "priceHigh" },
  { label: "Name: A to Z", value: "name" },
];

const FALLBACK_IMAGE = {
  shirts:
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
  pants:
    "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=85",
  default:
    "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
};

// ==========================================
// HELPERS
// ==========================================

function normalizeText(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getCategoryName(category) {
  if (!category) return "Other";

  if (typeof category === "string") {
    return category;
  }

  if (typeof category === "object") {
    return (
      category.name ||
      category.title ||
      category.label ||
      category.slug ||
      "Other"
    );
  }

  return "Other";
}

function getProductImage(product) {
  const images = product?.images;

  if (Array.isArray(images) && images.length > 0) {
    const first = images[0];

    if (typeof first === "string") return first;

    if (typeof first === "object") {
      return (
        first.url ||
        first.viewerUrl ||
        first.thumbnailUrl ||
        first.src ||
        null
      );
    }
  }

  if (typeof images === "string") return images;

  const category = normalizeText(getCategoryName(product?.category));

  if (
    category.includes("shirt") ||
    category.includes("tee")
  ) {
    return FALLBACK_IMAGE.shirts;
  }

  if (
    category.includes("pant") ||
    category.includes("jean") ||
    category.includes("trouser")
  ) {
    return FALLBACK_IMAGE.pants;
  }

  return FALLBACK_IMAGE.default;
}

function getProductPrice(product) {
  return Number(product?.price || 0);
}

function getSalePrice(product) {
  const salePrice = Number(product?.salePrice || 0);

  if (salePrice > 0 && salePrice < getProductPrice(product)) {
    return salePrice;
  }

  return null;
}

function getDiscountPercentage(product) {
  const price = getProductPrice(product);
  const salePrice = getSalePrice(product);

  if (!salePrice || !price) return 0;

  return Math.round(((price - salePrice) / price) * 100);
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(Number(price || 0));
}

function getProductId(product) {
  return product?._id || product?.id;
}

function getProductLink(product) {
  return `/products/${product?.slug || getProductId(product)}`;
}

function normalizeProductResponse(result) {
  if (Array.isArray(result)) {
    return {
      products: result,
      pagination: {},
    };
  }

  const payload = result?.data ?? result;

  if (Array.isArray(payload)) {
    return {
      products: payload,
      pagination: {},
    };
  }

  return {
    products:
      payload?.products ||
      payload?.items ||
      payload?.result ||
      [],
    pagination:
      payload?.pagination ||
      payload?.meta ||
      result?.pagination ||
      {},
  };
}

function getCategoryFallback(category) {
  const slug = normalizeText(category);

  if (slug.includes("shirt") || slug.includes("tee")) {
    return FALLBACK_IMAGE.shirts;
  }

  if (
    slug.includes("pant") ||
    slug.includes("jean") ||
    slug.includes("trouser")
  ) {
    return FALLBACK_IMAGE.pants;
  }

  return FALLBACK_IMAGE.default;
}

// ==========================================
// PRODUCT CARD
// ==========================================

function ProductCard({ product, index = 0 }) {
  const image = getProductImage(product);
  const price = getProductPrice(product);
  const salePrice = getSalePrice(product);
  const discount = getDiscountPercentage(product);
  const category = getCategoryName(product?.category);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.035, 0.25),
      }}
      className="group min-w-0"
    >
      <Link
        href={getProductLink(product)}
        className="block"
      >
        {/* Image */}
        <div className="relative aspect-[3/4] overflow-hidden bg-[#f2f2f2]">
          <img
            src={image || getCategoryFallback(category)}
            alt={product?.name || "VELOR product"}
            loading={index < 4 ? "eager" : "lazy"}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src =
                getCategoryFallback(category);
            }}
          />

          {/* Discount badge */}
          {discount > 0 && (
            <span className="absolute left-3 top-3 bg-black px-2.5 py-1 text-[9px] font-medium tracking-[0.12em] text-white">
              -{discount}%
            </span>
          )}

          {/* Featured badge */}
          {!discount && product?.featured && (
            <span className="absolute left-3 top-3 bg-white px-2.5 py-1 text-[9px] font-medium tracking-[0.12em] text-black">
              FEATURED
            </span>
          )}

          {/* Quick View Arrow */}
          <div className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center bg-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight size={17} strokeWidth={1.5} />
          </div>
        </div>

        {/* Product Details */}
        <div className="pt-3">
          <p className="mb-1 text-[9px] uppercase tracking-[0.16em] text-gray-400">
            {category}
          </p>

          <h3 className="line-clamp-1 text-[12px] font-medium tracking-wide text-gray-900 sm:text-[13px]">
            {product?.name || "Untitled Product"}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {salePrice ? (
              <>
                <span className="text-[12px] font-medium text-black">
                  ৳{formatPrice(salePrice)}
                </span>

                <span className="text-[11px] text-gray-400 line-through">
                  ৳{formatPrice(price)}
                </span>
              </>
            ) : (
              <span className="text-[12px] font-medium text-black">
                ৳{formatPrice(price)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

// ==========================================
// PRODUCT SKELETON
// ==========================================

function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] bg-gray-100" />

      <div className="space-y-2 pt-3">
        <div className="h-2 w-16 bg-gray-100" />
        <div className="h-3 w-3/4 bg-gray-100" />
        <div className="h-3 w-20 bg-gray-100" />
      </div>
    </div>
  );
}

// ==========================================
// FILTER SECTION
// ==========================================

function FilterSection({
  title,
  children,
  defaultOpen = true,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border-b border-gray-200 py-5">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[11px] font-medium uppercase tracking-[0.15em]">
          {title}
        </span>

        <ChevronDown
          size={15}
          className={`text-gray-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="pt-4">
          {children}
        </div>
      )}
    </section>
  );
}

// ==========================================
// CATEGORY BUTTON
// ==========================================

function CategoryButton({
  active,
  label,
  count,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 whitespace-nowrap border px-4 py-2.5 text-[10px] uppercase tracking-[0.12em] transition ${
        active
          ? "border-black bg-black text-white"
          : "border-gray-200 bg-white text-gray-600 hover:border-black hover:text-black"
      }`}
    >
      {label}

      {typeof count === "number" && (
        <span
          className={`text-[9px] ${
            active ? "text-gray-300" : "text-gray-400"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [page, setPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [mobileFiltersOpen, setMobileFiltersOpen] =
    useState(false);

  // ========================================
  // FETCH CATEGORIES
  // ========================================

  useEffect(() => {
    let cancelled = false;

    async function fetchCategories() {
      setCategoriesLoading(true);

      try {
        const response = await fetch(
          `${API_URL}/api/v1/products?limit=100`,
          {
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load categories");
        }

        const result = await response.json();
        const normalized = normalizeProductResponse(result);

        const uniqueCategories = new Map();

        normalized.products.forEach((product) => {
          const categoryName = getCategoryName(
            product?.category
          );

          if (!categoryName || categoryName === "Other") {
            return;
          }

          const categorySlug = normalizeText(categoryName);

          if (!uniqueCategories.has(categorySlug)) {
            uniqueCategories.set(categorySlug, {
              name: categoryName,
              slug: categorySlug,
            });
          }
        });

        if (!cancelled) {
          setCategories(
            Array.from(uniqueCategories.values()).sort((a, b) =>
              a.name.localeCompare(b.name)
            )
          );
        }
      } catch (err) {
        console.error("Category loading error:", err);
      } finally {
        if (!cancelled) {
          setCategoriesLoading(false);
        }
      }
    }

    fetchCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // ========================================
  // FETCH PRODUCTS
  // ========================================

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      params.set("page", String(page));
      params.set("limit", String(PRODUCTS_PER_PAGE));
      params.set("sort", sort);

      if (category !== "all") {
        params.set("category", category);
      }

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (minPrice !== "") {
        params.set("minPrice", minPrice);
      }

      if (maxPrice !== "") {
        params.set("maxPrice", maxPrice);
      }

      const response = await fetch(
        `${API_URL}/api/v1/products?${params.toString()}`,
        {
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load products");
      }

      const result = await response.json();
      const normalized = normalizeProductResponse(result);

      const fetchedProducts = normalized.products || [];
      const pagination = normalized.pagination || {};

      setProducts(fetchedProducts);

      const total =
        Number(
          pagination.total ??
            pagination.totalProducts ??
            pagination.totalItems ??
            result?.total ??
            fetchedProducts.length
        ) || 0;

      const pages =
        Number(
          pagination.totalPages ??
            pagination.pages ??
            result?.totalPages ??
            Math.ceil(total / PRODUCTS_PER_PAGE)
        ) || 1;

      setTotalProducts(total);
      setTotalPages(Math.max(pages, 1));
    } catch (err) {
      console.error("Products loading error:", err);
      setError(
        "Products could not be loaded. Please check your connection and try again."
      );
      setProducts([]);
      setTotalProducts(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [page, sort, category, search, minPrice, maxPrice]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ========================================
  // SEARCH
  // ========================================

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  // ========================================
  // FILTER HANDLERS
  // ========================================

  const handleCategoryChange = (value) => {
    setCategory(value);
    setPage(1);
    setMobileFiltersOpen(false);
  };

  const handleMinPriceChange = (value) => {
    setMinPrice(value);
    setPage(1);
  };

  const handleMaxPriceChange = (value) => {
    setMaxPrice(value);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
  };

  const clearAllFilters = () => {
    setSearch("");
    setCategory("all");
    setSort("newest");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
    setMobileFiltersOpen(false);
  };

  // ========================================
  // CATEGORY COUNTS
  // ========================================

  const categoryCounts = useMemo(() => {
    const counts = {};

    products.forEach((product) => {
      const slug = normalizeText(
        getCategoryName(product?.category)
      );

      counts[slug] = (counts[slug] || 0) + 1;
    });

    return counts;
  }, [products]);

  // ========================================
  // FILTER STATE
  // ========================================

  const hasFilters =
    search.trim() !== "" ||
    category !== "all" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sort !== "newest";

  // ========================================
  // PAGINATION
  // ========================================

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    let start = Math.max(1, page - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  // ========================================
  // FILTER SIDEBAR
  // ========================================

  const FilterContent = () => (
    <div>
      {/* Categories */}
      <FilterSection title="Categories">
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            className="flex w-full items-center justify-between text-left"
          >
            <span
              className={`text-[11px] ${
                category === "all"
                  ? "font-medium text-black"
                  : "text-gray-500"
              }`}
            >
              All Products
            </span>

            {category === "all" && (
              <Check size={14} />
            )}
          </button>

          {categories.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() =>
                handleCategoryChange(item.slug)
              }
              className="flex w-full items-center justify-between text-left"
            >
              <span
                className={`text-[11px] ${
                  category === item.slug
                    ? "font-medium text-black"
                    : "text-gray-500 hover:text-black"
                }`}
              >
                {item.name}
              </span>

              {category === item.slug && (
                <Check size={14} />
              )}
            </button>
          ))}

          {categoriesLoading && (
            <div className="flex items-center gap-2 text-[10px] text-gray-400">
              <Loader2 size={12} className="animate-spin" />
              Loading categories
            </div>
          )}
        </div>
      </FilterSection>

      {/* Price */}
      <FilterSection title="Price Range">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1.5 block text-[9px] uppercase tracking-wider text-gray-400">
              Minimum
            </label>

            <div className="flex items-center border border-gray-200 px-2">
              <span className="text-[10px] text-gray-400">
                ৳
              </span>

              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) =>
                  handleMinPriceChange(e.target.value)
                }
                placeholder="0"
                className="w-full bg-transparent px-1 py-2 text-[11px] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[9px] uppercase tracking-wider text-gray-400">
              Maximum
            </label>

            <div className="flex items-center border border-gray-200 px-2">
              <span className="text-[10px] text-gray-400">
                ৳
              </span>

              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) =>
                  handleMaxPriceChange(e.target.value)
                }
                placeholder="50000"
                className="w-full bg-transparent px-1 py-2 text-[11px] outline-none"
              />
            </div>
          </div>
        </div>
      </FilterSection>

      {/* Sort */}
      <FilterSection title="Sort By">
        <div className="space-y-3">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() =>
                handleSortChange(option.value)
              }
              className="flex w-full items-center justify-between text-left"
            >
              <span
                className={`text-[11px] ${
                  sort === option.value
                    ? "font-medium text-black"
                    : "text-gray-500 hover:text-black"
                }`}
              >
                {option.label}
              </span>

              {sort === option.value && (
                <Check size={14} />
              )}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Clear */}
      {hasFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="mt-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-gray-500 transition hover:text-black"
        >
          <RotateCcw size={12} />
          Clear All Filters
        </button>
      )}
    </div>
  );

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <main className="min-h-screen bg-white text-black">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-[1600px] px-4 py-3 sm:px-6 lg:px-10">
        <nav className="flex items-center gap-2 text-[10px] tracking-wide text-gray-400">
          <Link
            href="/"
            className="transition hover:text-black"
          >
            Home
          </Link>

          <span>/</span>

          <span className="text-black">Shop</span>
        </nav>
      </div>

      {/* Category Navigation */}
      <section className="mx-auto max-w-[1600px] px-4 pb-5 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <CategoryButton
            active={category === "all"}
            label="All Products"
            onClick={() => handleCategoryChange("all")}
          />

          {categories.map((item) => (
            <CategoryButton
              key={item.slug}
              active={category === item.slug}
              label={item.name}
              onClick={() =>
                handleCategoryChange(item.slug)
              }
            />
          ))}
        </div>
      </section>

      {/* Toolbar */}
      <section className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-4 border-y border-gray-200 py-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Left */}
          <div className="flex items-center justify-between gap-4 sm:justify-start">
            <p className="text-[10px] uppercase tracking-[0.12em] text-gray-500">
              {loading ? (
                "Loading products..."
              ) : (
                <>
                  {totalProducts}{" "}
                  {totalProducts === 1
                    ? "Product"
                    : "Products"}
                {category !== "all" && (
                  <span className="text-black">
                    {" "}
                    /{" "}
                    {categories.find(
                      (item) => item.slug === category
                    )?.name || category}
                  </span>
                )}
              </>
              )}
            </p>

            {/* Mobile Filter */}
            <button
              type="button"
              onClick={() =>
                setMobileFiltersOpen(true)
              }
              className="flex items-center gap-2 border border-gray-200 px-3 py-2 text-[10px] uppercase tracking-[0.12em] transition hover:border-black lg:hidden"
            >
              <SlidersHorizontal size={13} />
              Filter
            </button>
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="flex items-center border-b border-gray-300 pb-2 sm:w-[210px]">
              <Search
                size={14}
                className="shrink-0 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(e) =>
                  handleSearchChange(e.target.value)
                }
                placeholder="Search products..."
                className="ml-2 w-full bg-transparent text-[11px] outline-none placeholder:text-gray-400"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="relative flex items-center gap-2">
              <ArrowUpDown
                size={13}
                className="text-gray-400"
              />

              <select
                value={sort}
                onChange={(e) =>
                  handleSortChange(e.target.value)
                }
                className="w-full cursor-pointer appearance-none bg-white pr-5 text-[10px] uppercase tracking-[0.1em] outline-none sm:w-auto"
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={12}
                className="pointer-events-none absolute right-0 text-gray-400"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)]">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <div className="mb-5 flex items-center gap-2">
                <SlidersHorizontal size={14} />

                <h2 className="text-[10px] font-medium uppercase tracking-[0.16em]">
                  Filters
                </h2>
              </div>

              <FilterContent />
            </div>
          </aside>

          {/* Product Area */}
          <div className="min-w-0">
            {/* Loading */}
            {loading && (
              <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
                {Array.from({
                  length: PRODUCTS_PER_PAGE,
                }).map((_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                <Package
                  size={32}
                  strokeWidth={1}
                  className="mb-4 text-gray-300"
                />

                <h2 className="text-sm font-medium">
                  Something went wrong
                </h2>

                <p className="mt-2 max-w-sm text-xs leading-6 text-gray-500">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={fetchProducts}
                  className="mt-5 border border-black px-6 py-3 text-[10px] uppercase tracking-[0.12em] transition hover:bg-black hover:text-white"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty */}
            {!loading &&
              !error &&
              products.length === 0 && (
                <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                  <ShoppingBag
                    size={35}
                    strokeWidth={1}
                    className="mb-4 text-gray-300"
                  />

                  <h2 className="text-sm font-medium">
                    No products found
                  </h2>

                  <p className="mt-2 text-xs text-gray-500">
                    Try changing your search or filters.
                  </p>

                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mt-5 border border-black px-6 py-3 text-[10px] uppercase tracking-[0.12em] transition hover:bg-black hover:text-white"
                  >
                    Clear Filters
                  </button>
                </div>
              )}

            {/* Products */}
            {!loading &&
              !error &&
              products.length > 0 && (
                <>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
                    {products.map((product, index) => (
                      <ProductCard
                        key={
                          getProductId(product) ||
                          product?.slug ||
                          index
                        }
                        product={product}
                        index={index}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-12 flex flex-col items-center gap-4 border-t border-gray-200 pt-6 sm:mt-16">
                      <div className="flex items-center gap-1">
                        {/* Previous */}
                        <button
                          type="button"
                          disabled={page <= 1}
                          onClick={() =>
                            setPage((prev) =>
                              Math.max(1, prev - 1)
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center border border-gray-200 transition hover:border-black disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label="Previous page"
                        >
                          <ChevronLeft size={15} />
                        </button>

                        {/* Page Numbers */}
                        {getPageNumbers().map(
                          (pageNumber) => (
                            <button
                              key={pageNumber}
                              type="button"
                              onClick={() =>
                                setPage(pageNumber)
                              }
                              className={`flex h-9 min-w-9 items-center justify-center border px-2 text-[10px] transition ${
                                page === pageNumber
                                  ? "border-black bg-black text-white"
                                  : "border-gray-200 hover:border-black"
                              }`}
                            >
                              {pageNumber}
                            </button>
                          )
                        )}

                        {/* Next */}
                        <button
                          type="button"
                          disabled={page >= totalPages}
                          onClick={() =>
                            setPage((prev) =>
                              Math.min(
                                totalPages,
                                prev + 1
                              )
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center border border-gray-200 transition hover:border-black disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label="Next page"
                        >
                          <ChevronRight size={15} />
                        </button>
                      </div>

                      <p className="text-[9px] uppercase tracking-[0.12em] text-gray-400">
                        Page {page} of {totalPages}
                      </p>
                    </div>
                  )}
                </>
              )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            {/* Overlay */}
            <motion.button
              type="button"
              aria-label="Close filters"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() =>
                setMobileFiltersOpen(false)
              }
              className="fixed inset-0 z-[100] bg-black/40"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{
                type: "tween",
                duration: 0.3,
              }}
              className="fixed right-0 top-0 z-[101] flex h-full w-full max-w-[380px] flex-col bg-white"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-5 py-5">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={15} />

                  <h2 className="text-[11px] font-medium uppercase tracking-[0.15em]">
                    Filters
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setMobileFiltersOpen(false)
                  }
                  className="flex h-8 w-8 items-center justify-center"
                  aria-label="Close filter panel"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto px-5">
                <FilterContent />
              </div>

              {/* Drawer Footer */}
              <div className="grid grid-cols-2 gap-3 border-t border-gray-200 p-5">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="border border-gray-200 py-3 text-[10px] uppercase tracking-[0.12em] transition hover:border-black"
                >
                  Reset
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setMobileFiltersOpen(false)
                  }
                  className="bg-black py-3 text-[10px] uppercase tracking-[0.12em] text-white transition hover:bg-gray-800"
                >
                  Show Products
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
