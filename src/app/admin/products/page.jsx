
"use client";

import { useMemo, useState } from "react";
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
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  X,
  Image as ImageIcon,
} from "lucide-react";

const initialProducts = [
  {
    id: "PRD-001",
    name: "Premium Oversized T-Shirt",
    sku: "VLR-TS-001",
    category: "T-Shirts",
    price: 1250,
    salePrice: 990,
    stock: 48,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "PRD-002",
    name: "Classic Cotton Hoodie",
    sku: "VLR-HD-002",
    category: "Hoodies",
    price: 2450,
    salePrice: 2190,
    stock: 22,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "PRD-003",
    name: "Relaxed Fit Denim",
    sku: "VLR-DN-003",
    category: "Jeans",
    price: 2850,
    salePrice: null,
    stock: 0,
    status: "Out of Stock",
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "PRD-004",
    name: "Minimalist Essential Shirt",
    sku: "VLR-SH-004",
    category: "Shirts",
    price: 1850,
    salePrice: 1650,
    stock: 35,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "PRD-005",
    name: "Urban Cargo Pants",
    sku: "VLR-CP-005",
    category: "Pants",
    price: 2650,
    salePrice: null,
    stock: 12,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "PRD-006",
    name: "Vintage Graphic Tee",
    sku: "VLR-TS-006",
    category: "T-Shirts",
    price: 1450,
    salePrice: 1190,
    stock: 8,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "PRD-007",
    name: "Premium Zip Jacket",
    sku: "VLR-JK-007",
    category: "Jackets",
    price: 3850,
    salePrice: null,
    stock: 16,
    status: "Draft",
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "PRD-008",
    name: "Essential White Sneakers",
    sku: "VLR-SN-008",
    category: "Shoes",
    price: 3250,
    salePrice: 2990,
    stock: 27,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "PRD-009",
    name: "Streetwear Sweatshirt",
    sku: "VLR-SW-009",
    category: "Sweatshirts",
    price: 2250,
    salePrice: null,
    stock: 5,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1578681994506-8f3f7e6e8b6e?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "PRD-010",
    name: "Linen Casual Shirt",
    sku: "VLR-SH-010",
    category: "Shirts",
    price: 1950,
    salePrice: null,
    stock: 0,
    status: "Draft",
    image:
      "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=300&q=80",
  },
];

const categories = [
  "All Categories",
  "T-Shirts",
  "Hoodies",
  "Jeans",
  "Shirts",
  "Pants",
  "Jackets",
  "Shoes",
  "Sweatshirts",
];

function formatPrice(price) {
  return `৳${Number(price || 0).toLocaleString("en-BD")}`;
}

function StatusBadge({ status }) {
  const styles = {
    Active: "bg-emerald-50 text-emerald-700 border-emerald-100",
    Draft: "bg-amber-50 text-amber-700 border-amber-100",
    "Out of Stock": "bg-red-50 text-red-600 border-red-100",
  };

  const dotStyles = {
    Active: "bg-emerald-500",
    Draft: "bg-amber-500",
    "Out of Stock": "bg-red-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600 border-gray-200"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[status] || "bg-gray-400"}`} />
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

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${bg}`}>
          <Icon size={20} className={color} />
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Status");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [activeMenu, setActiveMenu] = useState(null);

  const pageSize = 8;

  const stats = useMemo(() => {
    return {
      total: products.length,
      active: products.filter((p) => p.status === "Active").length,
      draft: products.filter((p) => p.status === "Draft").length,
      outOfStock: products.filter((p) => p.stock === 0).length,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const searchText = search.toLowerCase().trim();

      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(searchText) ||
          product.sku.toLowerCase().includes(searchText) ||
          product.category.toLowerCase().includes(searchText)
      );
    }

    if (category !== "All Categories") {
      result = result.filter((product) => product.category === category);
    }

    if (status !== "All Status") {
      result = result.filter((product) => product.status === status);
    }

    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "stock-low") {
      result.sort((a, b) => a.stock - b.stock);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, search, category, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));

  const paginatedProducts = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleDelete = (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setProducts((prev) => prev.filter((item) => item.id !== product.id));
    setActiveMenu(null);
  };

  const handleReset = () => {
    setSearch("");
    setCategory("All Categories");
    setStatus("All Status");
    setSort("newest");
    setPage(1);
  };

  const handleExport = () => {
    const headers = ["Name", "SKU", "Category", "Price", "Sale Price", "Stock", "Status"];

    const rows = filteredProducts.map((p) => [
      p.name,
      p.sku,
      p.category,
      p.price,
      p.salePrice ?? "",
      p.stock,
      p.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "velor-products.csv";
    link.click();

    URL.revokeObjectURL(url);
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

        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3 text-sm font-medium text-white transition hover:bg-black"
        >
          <Plus size={18} />
          Add New Product
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <ProductStatCard
          title="Total Products"
          value={stats.total}
          icon={Package}
          color="text-gray-800"
          bg="bg-gray-100"
        />

        <ProductStatCard
          title="Active Products"
          value={stats.active}
          icon={CheckCircle2}
          color="text-emerald-600"
          bg="bg-emerald-50"
        />

        <ProductStatCard
          title="Draft Products"
          value={stats.draft}
          icon={FileText}
          color="text-amber-600"
          bg="bg-amber-50"
        />

        <ProductStatCard
          title="Out of Stock"
          value={stats.outOfStock}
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
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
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

              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="h-11 min-w-[130px] rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-gray-400"
              >
                <option>All Status</option>
                <option>Active</option>
                <option>Draft</option>
                <option>Out of Stock</option>
              </select>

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

              <button
                onClick={handleReset}
                className="h-11 rounded-xl border border-gray-200 px-3.5 text-sm text-gray-600 transition hover:bg-gray-50"
              >
                Reset
              </button>

              <button
                onClick={handleExport}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 px-3.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                <Download size={16} />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-gray-500">
              Showing{" "}
              <span className="font-medium text-gray-800">
                {filteredProducts.length}
              </span>{" "}
              products
            </p>

            {(search || category !== "All Categories" || status !== "All Status") && (
              <button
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
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 accent-black"
                    aria-label="Select all products"
                  />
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
              {paginatedProducts.map((product) => (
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
                        {formatPrice(product.salePrice || product.price)}
                      </p>

                      {product.salePrice && (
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
                          product.stock === 0
                            ? "text-red-600"
                            : product.stock <= 10
                            ? "text-amber-600"
                            : "text-gray-800"
                        }`}
                      >
                        {product.stock} units
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {product.stock === 0
                          ? "Unavailable"
                          : product.stock <= 10
                          ? "Low stock"
                          : "In stock"}
                      </p>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-4">
                    <StatusBadge status={product.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-4 text-right">
                    <div className="relative inline-block">
                      <button
                        onClick={() =>
                          setActiveMenu(
                            activeMenu === product.id ? null : product.id
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                        aria-label="Product actions"
                      >
                        <MoreHorizontal size={19} />
                      </button>

                      {activeMenu === product.id && (
                        <>
                          <button
                            className="fixed inset-0 z-10 cursor-default"
                            onClick={() => setActiveMenu(null)}
                            aria-label="Close actions menu"
                          />

                          <div className="absolute right-0 top-10 z-20 w-44 rounded-xl border border-gray-100 bg-white p-1.5 text-left shadow-xl">
                            <button
                              onClick={() => {
                                setActiveMenu(null);
                                alert(
                                  "Product details page will be connected later."
                                );
                              }}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <Eye size={15} />
                              View Product
                            </button>

                            <button
                              onClick={() => {
                                setActiveMenu(null);
                                alert(
                                  "Edit Product functionality will be connected later."
                                );
                              }}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <Pencil size={15} />
                              Edit Product
                            </button>

                            <div className="my-1 border-t border-gray-100" />

                            <button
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
              {paginatedProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                      <Package size={24} />
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-gray-900">
                      No products found
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Try changing your search or filters.
                    </p>

                    <button
                      onClick={handleReset}
                      className="mt-4 text-sm font-medium text-gray-900 underline underline-offset-4"
                    >
                      Clear filters
                    </button>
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
              {filteredProducts.length === 0
                ? 0
                : (page - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium text-gray-800">
              {Math.min(page * pageSize, filteredProducts.length)}
            </span>{" "}
            of{" "}
            <span className="font-medium text-gray-800">
              {filteredProducts.length}
            </span>{" "}
            products
          </p>

          <div className="flex items-center gap-1.5">
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(0, 5)
              .map((pageNumber) => (
                <button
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
              disabled={page >= totalPages}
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

      {/* Bottom note */}
      <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4">
        <div className="rounded-lg bg-gray-100 p-2 text-gray-500">
          <Package size={17} />
        </div>

        <div>
          <p className="text-sm font-medium text-gray-800">
            Product inventory overview
          </p>
          <p className="mt-1 text-xs leading-5 text-gray-500">
            Keep product information, stock levels and availability updated to
            provide the best shopping experience.
          </p>
        </div>
      </div>
    </div>
  );
}
