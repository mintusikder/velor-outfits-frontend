
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  SlidersHorizontal,
  Download,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  Package,
  CheckCircle2,
  FileText,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
  Image as ImageIcon,
  RefreshCw,
  Loader2,
  Archive,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const PAGE_SIZE = 8;

const DEFAULT_CATEGORIES = [
  "T-Shirts",
  "Hoodies",
  "Jeans",
  "Shirts",
  "Pants",
  "Jackets",
  "Shoes",
  "Sweatshirts",
  "Accessories",
];

function formatPrice(price) {
  return `৳${Number(price || 0).toLocaleString("en-BD")}`;
}

// Backend product status normalization.
function normalizeStatus(status) {
  const value = String(status || "draft").toLowerCase();

  if (value === "active") return "Active";
  if (value === "draft") return "Draft";
  if (value === "archived") return "Archived";

  return "Draft";
}

// Extract image URL from backend image objects or string.
function getProductImage(product) {
  if (product.image) return product.image;

  if (Array.isArray(product.images) && product.images.length > 0) {
    const firstImage = product.images[0];

    if (typeof firstImage === "string") {
      return firstImage;
    }

    return (
      firstImage?.url ||
      firstImage?.imageUrl ||
      firstImage?.src ||
      ""
    );
  }

  return "";
}

// Normalize backend product data for the table.
function normalizeProduct(product) {
  const stock = Number(product.stock ?? 0);
  const realStatus = normalizeStatus(product.status);

  return {
    id: String(product._id || product.id || ""),
    name: product.name || "Untitled Product",
    sku: product.sku || "N/A",
    slug: product.slug || "",
    category: product.category || "Uncategorized",
    price: Number(product.price || 0),
    salePrice:
      product.salePrice !== null &&
      product.salePrice !== undefined &&
      product.salePrice !== ""
        ? Number(product.salePrice)
        : null,
    stock,
    status: realStatus,
    displayStatus:
      stock === 0 && realStatus === "Active"
        ? "Out of Stock"
        : realStatus,
    image: getProductImage(product),
    featured: Boolean(product.featured),
    createdAt: product.createdAt || null,
    updatedAt: product.updatedAt || null,
  };
}

function StatusBadge({ status }) {
  const styles = {
    Active: "bg-emerald-50 text-emerald-700 border-emerald-100",
    Draft: "bg-amber-50 text-amber-700 border-amber-100",
    Archived: "bg-gray-100 text-gray-600 border-gray-200",
    "Out of Stock": "bg-red-50 text-red-600 border-red-100",
  };

  const dotStyles = {
    Active: "bg-emerald-500",
    Draft: "bg-amber-500",
    Archived: "bg-gray-400",
    "Out of Stock": "bg-red-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        styles[status] || styles.Draft
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          dotStyles[status] || dotStyles.Draft
        }`}
      />
      {status}
    </span>
  );
}

function ProductStatCard({ title, value, icon: Icon, color, bg }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>

          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${bg}`}
        >
          <Icon size={20} className={color} />
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Status");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [activeMenu, setActiveMenu] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [notice, setNotice] = useState("");

  // Fetch products from Admin API.
  const fetchProducts = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/products/admin/all`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      let result;

      try {
        result = await response.json();
      } catch {
        result = {};
      }

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(
            "Your session has expired. Please log in again."
          );
        }

        if (response.status === 403) {
          throw new Error(
            "Access denied. Admin permission is required."
          );
        }

        throw new Error(
          result.message ||
            result.error ||
            `Unable to fetch products (${response.status}).`
        );
      }

      // Support common API response structures.
      const rawProducts =
        Array.isArray(result)
          ? result
          : Array.isArray(result.products)
            ? result.products
            : Array.isArray(result.data)
              ? result.data
              : Array.isArray(result.data?.products)
                ? result.data.products
                : Array.isArray(result.data?.items)
                  ? result.data.items
                  : Array.isArray(result.items)
                    ? result.items
                    : [];

      const normalizedProducts = rawProducts.map(normalizeProduct);

      setProducts(normalizedProducts);

      if (showRefresh) {
        setNotice("Product list refreshed successfully.");
      }
    } catch (err) {
      console.error("Fetch products error:", err);

      setError(
        err.message ||
          "Could not load products. Please check your backend."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Load products when page opens.
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Statistics.
  const stats = useMemo(() => {
    return {
      total: products.length,

      active: products.filter(
        (product) => product.status === "Active"
      ).length,

      draft: products.filter(
        (product) => product.status === "Draft"
      ).length,

      outOfStock: products.filter(
        (product) => product.stock <= 0
      ).length,

      archived: products.filter(
        (product) => product.status === "Archived"
      ).length,
    };
  }, [products]);

  // Dynamic categories based on database products.
  const categories = useMemo(() => {
    const productCategories = products
      .map((product) => product.category)
      .filter(Boolean);

    return [
      "All Categories",
      ...new Set([...DEFAULT_CATEGORIES, ...productCategories]),
    ];
  }, [products]);

  // Search, category, status and sorting.
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search.
    if (search.trim()) {
      const searchText = search.toLowerCase().trim();

      result = result.filter((product) => {
        return (
          product.name.toLowerCase().includes(searchText) ||
          product.sku.toLowerCase().includes(searchText) ||
          product.category.toLowerCase().includes(searchText)
        );
      });
    }

    // Category filter.
    if (category !== "All Categories") {
      result = result.filter(
        (product) => product.category === category
      );
    }

    // Status filter.
    if (status !== "All Status") {
      if (status === "Out of Stock") {
        result = result.filter((product) => product.stock <= 0);
      } else {
        result = result.filter(
          (product) => product.status === status
        );
      }
    }

    // Sorting.
    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "stock-low") {
      result.sort((a, b) => a.stock - b.stock);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "newest") {
      result.sort((a, b) => {
        const dateA = a.createdAt
          ? new Date(a.createdAt).getTime()
          : 0;

        const dateB = b.createdAt
          ? new Date(b.createdAt).getTime()
          : 0;

        return dateB - dateA;
      });
    }

    return result;
  }, [products, search, category, status, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE)
  );

  // Keep page valid when filtering or deleting.
  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedProducts = filteredProducts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  // Reset all filters.
  const handleReset = () => {
    setSearch("");
    setCategory("All Categories");
    setStatus("All Status");
    setSort("newest");
    setPage(1);
    setActiveMenu(null);
  };

  // Delete product from database.
  const handleDelete = async (product) => {
    if (!product.id) {
      setNotice("Product ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(product.id);
    setActiveMenu(null);
    setNotice("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/products/${product.id}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        }
      );

      let result;

      try {
        result = await response.json();
      } catch {
        result = {};
      }

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Please log in again.");
        }

        if (response.status === 403) {
          throw new Error("Only admins can delete products.");
        }

        throw new Error(
          result.message ||
            result.error ||
            "Product deletion failed."
        );
      }

      // Remove the product from UI after backend success.
      setProducts((prev) =>
        prev.filter((item) => item.id !== product.id)
      );

      setNotice(`"${product.name}" was deleted successfully.`);
    } catch (err) {
      console.error("Delete product error:", err);

      setNotice(
        err.message || "Unable to delete this product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // CSV export.
  const handleExport = () => {
    if (filteredProducts.length === 0) {
      setNotice("There are no products to export.");
      return;
    }

    const headers = [
      "Name",
      "SKU",
      "Category",
      "Regular Price",
      "Sale Price",
      "Stock",
      "Status",
      "Featured",
    ];

    const rows = filteredProducts.map((product) => [
      product.name,
      product.sku,
      product.category,
      product.price,
      product.salePrice ?? "",
      product.stock,
      product.displayStatus,
      product.featured ? "Yes" : "No",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    // UTF-8 BOM helps Excel read Bengali/Unicode correctly.
    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "velor-products.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Refresh products.
  const handleRefresh = () => {
    setPage(1);
    fetchProducts(true);
  };

  return (
    <div className="space-y-6 pb-10">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-gray-600">Products</span>
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
            Products
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your products, inventory and product visibility.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3 text-sm font-medium text-white transition hover:bg-black"
          >
            <Plus size={18} />
            Add New Product
          </Link>
        </div>
      </div>

      {/* Notice */}
      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <p>{notice}</p>

          <button
            type="button"
            onClick={() => setNotice("")}
            className="shrink-0"
            aria-label="Dismiss notice"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={20}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <div className="flex-1">
              <h3 className="font-semibold text-red-800">
                Unable to load products
              </h3>

              <p className="mt-1 text-sm text-red-700">{error}</p>

              <button
                type="button"
                onClick={() => fetchProducts()}
                className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
              >
                <RefreshCw size={14} />
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <ProductStatCard
          title="Total Products"
          value={loading ? "—" : stats.total}
          icon={Package}
          color="text-gray-800"
          bg="bg-gray-100"
        />

        <ProductStatCard
          title="Active Products"
          value={loading ? "—" : stats.active}
          icon={CheckCircle2}
          color="text-emerald-600"
          bg="bg-emerald-50"
        />

        <ProductStatCard
          title="Draft Products"
          value={loading ? "—" : stats.draft}
          icon={FileText}
          color="text-amber-600"
          bg="bg-amber-50"
        />

        <ProductStatCard
          title="Out of Stock"
          value={loading ? "—" : stats.outOfStock}
          icon={AlertTriangle}
          color="text-red-600"
          bg="bg-red-50"
        />
      </div>

      {/* Product Table Section */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* Toolbar */}
        <div className="border-b border-gray-100 p-4 sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">

            {/* Search */}
            <div className="relative w-full xl:max-w-sm">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search products, SKU or category..."
                className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-10 text-sm outline-none transition focus:border-gray-400 focus:bg-white focus:ring-2 focus:ring-gray-100"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              {/* Category */}
              <div className="relative">
                <SlidersHorizontal
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                  className="h-11 min-w-[150px] appearance-none rounded-xl border border-gray-200 bg-white pl-9 pr-8 text-sm text-gray-700 outline-none focus:border-gray-400"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="h-11 min-w-[130px] rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-gray-400"
              >
                <option value="All Status">All Status</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>

              {/* Sorting */}
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="h-11 min-w-[140px] rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-gray-400"
              >
                <option value="newest">Newest First</option>
                <option value="name">Name A-Z</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="stock-low">Stock: Low to High</option>
              </select>

              {/* Reset */}
              <button
                type="button"
                onClick={handleReset}
                className="h-11 rounded-xl border border-gray-200 px-3.5 text-sm text-gray-600 transition hover:bg-gray-50"
              >
                Reset
              </button>

              {/* Export */}
              <button
                type="button"
                onClick={handleExport}
                disabled={loading || filteredProducts.length === 0}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 px-3.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download size={16} />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>

          {/* Results count */}
          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-gray-500">
              Showing{" "}
              <span className="font-medium text-gray-800">
                {loading ? "—" : filteredProducts.length}
              </span>{" "}
              products
            </p>

            {(search ||
              category !== "All Categories" ||
              status !== "All Status") && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-gray-600 underline underline-offset-4 hover:text-black"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-[#FAFAFA]">
              <tr className="border-b border-gray-100">
                <th className="w-12 px-5 py-4">
                  <span className="sr-only">Select</span>
                </th>

                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Product
                </th>

                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Category
                </th>

                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Price
                </th>

                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Stock
                </th>

                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>

                <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {/* Loading state */}
              {loading &&
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={`loading-${index}`}>
                    <td colSpan={7} className="px-5 py-4">
                      <div className="flex animate-pulse items-center gap-3">
                        <div className="h-14 w-14 rounded-xl bg-gray-100" />

                        <div className="flex-1 space-y-2">
                          <div className="h-3 w-48 rounded bg-gray-100" />
                          <div className="h-3 w-24 rounded bg-gray-100" />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}

              {/* Product rows */}
              {!loading &&
                !error &&
                paginatedProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="transition hover:bg-gray-50/70"
                  >
                    {/* Checkbox */}
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300 accent-black"
                        aria-label={`Select ${product.name}`}
                      />
                    </td>

                    {/* Product */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-gray-400">
                              <ImageIcon size={20} />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[260px] truncate text-sm font-semibold text-gray-900">
                            {product.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            SKU: {product.sku}
                          </p>

                          {product.featured && (
                            <span className="mt-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                              Featured
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-4 py-4">
                      <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600">
                        {product.category}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-4 py-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {formatPrice(
                            product.salePrice ?? product.price
                          )}
                        </p>

                        {product.salePrice !== null &&
                          product.salePrice < product.price && (
                            <p className="mt-0.5 text-xs text-gray-400 line-through">
                              {formatPrice(product.price)}
                            </p>
                          )}
                      </div>
                    </td>

                    {/* Stock */}
                    <td className="px-4 py-4">
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            product.stock <= 0
                              ? "text-red-600"
                              : product.stock <= 10
                                ? "text-amber-600"
                                : "text-gray-800"
                          }`}
                        >
                          {product.stock} units
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {product.stock <= 0
                            ? "Unavailable"
                            : product.stock <= 10
                              ? "Low stock"
                              : "In stock"}
                        </p>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-4">
                      <StatusBadge status={product.displayStatus} />
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-4 text-right">
                      <div className="relative inline-block">
                        <button
                          type="button"
                          disabled={deletingId === product.id}
                          onClick={() =>
                            setActiveMenu(
                              activeMenu === product.id
                                ? null
                                : product.id
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
                          aria-label="Product actions"
                        >
                          {deletingId === product.id ? (
                            <Loader2 size={18} className="animate-spin" />
                          ) : (
                            <MoreHorizontal size={19} />
                          )}
                        </button>

                        {activeMenu === product.id && (
                          <>
                            <button
                              type="button"
                              className="fixed inset-0 z-10 cursor-default"
                              onClick={() => setActiveMenu(null)}
                              aria-label="Close actions menu"
                            />

                            <div className="absolute right-0 top-10 z-20 w-48 rounded-xl border border-gray-100 bg-white p-1.5 text-left shadow-xl">

                              {/* View */}
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenu(null);

                                  if (product.slug) {
                                    window.open(
                                      `/products/${product.slug}`,
                                      "_blank"
                                    );
                                  } else {
                                    setNotice(
                                      "This product does not have a public slug yet."
                                    );
                                  }
                                }}
                                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                              >
                                <Eye size={15} />
                                View Product
                              </button>

                              {/* Edit */}
                          <Link
  href={`/admin/products/${product._id || product.id}/edit`}
  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 rounded-lg"
>
  <Pencil size={16} />
  Edit Product
</Link>

                              {/* Delete */}
                              <div className="my-1 border-t border-gray-100" />

                              <button
                                type="button"
                                onClick={() => handleDelete(product)}
                                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                              >
                                <Trash2 size={15} />
                                Delete Product
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

              {/* Empty state */}
              {!loading &&
                !error &&
                paginatedProducts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                        <Package size={24} />
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-gray-900">
                        {products.length === 0
                          ? "No products yet"
                          : "No products found"}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {products.length === 0
                          ? "Create your first product to get started."
                          : "Try changing your search or filters."}
                      </p>

                      {products.length === 0 ? (
                        <Link
                          href="/admin/products/new"
                          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                        >
                          <Plus size={16} />
                          Add Your First Product
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="mt-4 text-sm font-medium text-gray-900 underline underline-offset-4"
                        >
                          Clear filters
                        </button>
                      )}
                    </td>
                  </tr>
                )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-medium text-gray-800">
              {loading || filteredProducts.length === 0
                ? 0
                : (page - 1) * PAGE_SIZE + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium text-gray-800">
              {loading
                ? 0
                : Math.min(page * PAGE_SIZE, filteredProducts.length)}
            </span>{" "}
            of{" "}
            <span className="font-medium text-gray-800">
              {loading ? 0 : filteredProducts.length}
            </span>{" "}
            products
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={loading || page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(
                Math.max(0, Math.min(page - 3, totalPages - 5)),
                Math.max(5, page)
              )
              .map((pageNumber) => (
                <button
                  type="button"
                  key={pageNumber}
                  onClick={() => setPage(pageNumber)}
                  className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm transition ${
                    page === pageNumber
                      ? "bg-[#171717] text-white"
                      : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {pageNumber}
                </button>
              ))}

            <button
              type="button"
              disabled={loading || page >= totalPages}
              onClick={() =>
                setPage((prev) => Math.min(totalPages, prev + 1))
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Note */}
      <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4">
        <div className="rounded-lg bg-gray-100 p-2 text-gray-500">
          <Package size={17} />
        </div>

        <div>
          <p className="text-sm font-medium text-gray-800">
            Product inventory overview
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-500">
            Products displayed here are loaded directly from your database.
            Keep product information, stock levels and availability updated.
          </p>
        </div>
      </div>
    </div>
  );
}
