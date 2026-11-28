"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Download,
  Pencil,
  Trash2,
  Eye,
  X,
  Layers3,
  Package,
  CheckCircle2,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
} from "lucide-react";

const initialCategories = [
  {
    id: "CAT-001",
    name: "T-Shirts",
    slug: "t-shirts",
    description: "Everyday essentials and premium casual t-shirts.",
    products: 24,
    status: "Active",
    image: "",
  },
  {
    id: "CAT-002",
    name: "Shirts",
    slug: "shirts",
    description: "Casual and formal shirts for modern styling.",
    products: 18,
    status: "Active",
    image: "",
  },
  {
    id: "CAT-003",
    name: "Hoodies",
    slug: "hoodies",
    description: "Comfortable premium hoodies and sweatshirts.",
    products: 12,
    status: "Active",
    image: "",
  },
  {
    id: "CAT-004",
    name: "Jeans",
    slug: "jeans",
    description: "Denim essentials with modern fits.",
    products: 15,
    status: "Active",
    image: "",
  },
  {
    id: "CAT-005",
    name: "Jackets",
    slug: "jackets",
    description: "Layering pieces for a refined wardrobe.",
    products: 9,
    status: "Active",
    image: "",
  },
  {
    id: "CAT-006",
    name: "Pants & Trousers",
    slug: "pants-trousers",
    description: "Versatile trousers for everyday and formal wear.",
    products: 11,
    status: "Active",
    image: "",
  },
  {
    id: "CAT-007",
    name: "Accessories",
    slug: "accessories",
    description: "Finishing touches for your everyday outfits.",
    products: 8,
    status: "Active",
    image: "",
  },
  {
    id: "CAT-008",
    name: "Sweaters",
    slug: "sweaters",
    description: "Soft knitwear for elevated comfort.",
    products: 6,
    status: "Inactive",
    image: "",
  },
  {
    id: "CAT-009",
    name: "Shorts",
    slug: "shorts",
    description: "Relaxed fits for warmer days.",
    products: 7,
    status: "Active",
    image: "",
  },
  {
    id: "CAT-010",
    name: "New Arrivals",
    slug: "new-arrivals",
    description: "Discover the latest additions to VELOR.",
    products: 16,
    status: "Active",
    image: "",
  },
];

const tabs = ["All Categories", "Active", "Inactive"];

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Inactive: "bg-gray-100 text-gray-600 border-gray-200",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        statusStyles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, iconBg, iconColor, subtitle }) {
  return (
    <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#242424]">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${iconBg}`}>
          <Icon size={20} className={iconColor} />
        </div>
      </div>

      <p className="mt-4 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

function CategoryModal({ category, onClose, onSave }) {
  const isEditing = Boolean(category);

  const [form, setForm] = useState({
    name: category?.name || "",
    slug: category?.slug || "",
    description: category?.description || "",
    status: category?.status || "Active",
    image: category?.image || "",
  });

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEditing);

  function handleNameChange(value) {
    setForm((previous) => ({
      ...previous,
      name: value,
      ...(slugManuallyEdited
        ? {}
        : {
            slug: value
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          }),
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim()) return;

    onSave({
      ...form,
      name: form.name.trim(),
      slug: form.slug.trim(),
    });
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <p className="text-xs text-gray-400">Category management</p>
            <h2 className="mt-1 text-xl font-semibold text-gray-900">
              {isEditing ? "Edit Category" : "Create New Category"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Category Name <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. T-Shirts"
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-gray-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Category Slug
            </label>

            <input
              type="text"
              value={form.slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setForm((previous) => ({
                  ...previous,
                  slug: e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, ""),
                }));
              }}
              placeholder="category-slug"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-gray-400"
            />

            <p className="mt-1.5 text-xs text-gray-400">
              Slug is used in the category URL.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Description
            </label>

            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((previous) => ({
                  ...previous,
                  description: e.target.value,
                }))
              }
              placeholder="Write a short category description..."
              className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-gray-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Image URL
            </label>

            <div className="relative">
              <ImagePlus
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="url"
                value={form.image}
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    image: e.target.value,
                  }))
                }
                placeholder="https://example.com/category-image.jpg"
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Status
            </label>

            <select
              value={form.status}
              onChange={(e) =>
                setForm((previous) => ({
                  ...previous,
                  status: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-400"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Preview */}
          {form.image && (
            <div className="overflow-hidden rounded-xl border border-gray-100">
              <p className="border-b border-gray-100 px-3 py-2 text-xs text-gray-400">
                Image preview
              </p>

              <img
                src={form.image}
                alt="Category preview"
                className="h-40 w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-[#242424] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black"
            >
              {isEditing ? "Save Changes" : "Create Category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteModal({ category, onClose, onConfirm }) {
  if (!category) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Trash2 size={20} />
        </div>

        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          Delete Category?
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Are you sure you want to delete{" "}
          <span className="font-medium text-gray-800">{category.name}</span>?
          This action cannot be undone.
        </p>

        <div className="mt-5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState(initialCategories);
  const [activeTab, setActiveTab] = useState("All Categories");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteCategory, setDeleteCategory] = useState(null);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesTab =
        activeTab === "All Categories" || category.status === activeTab;

      const searchText = search.toLowerCase();

      const matchesSearch =
        category.name.toLowerCase().includes(searchText) ||
        category.slug.toLowerCase().includes(searchText) ||
        category.description.toLowerCase().includes(searchText);

      return matchesTab && matchesSearch;
    });
  }, [categories, activeTab, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / pageSize)
  );

  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const activeCount = categories.filter(
    (category) => category.status === "Active"
  ).length;

  const inactiveCount = categories.filter(
    (category) => category.status === "Inactive"
  ).length;

  const totalProducts = categories.reduce(
    (sum, category) => sum + category.products,
    0
  );

  function openCreateModal() {
    setEditingCategory(null);
    setShowModal(true);
  }

  function openEditModal(category) {
    setEditingCategory(category);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingCategory(null);
  }

  function saveCategory(formData) {
    if (editingCategory) {
      setCategories((previous) =>
        previous.map((category) =>
          category.id === editingCategory.id
            ? { ...category, ...formData }
            : category
        )
      );
    } else {
      const newCategory = {
        id: `CAT-${String(Date.now()).slice(-6)}`,
        ...formData,
        products: 0,
      };

      setCategories((previous) => [newCategory, ...previous]);
      setCurrentPage(1);
    }

    closeModal();
  }

  function confirmDelete() {
    setCategories((previous) =>
      previous.filter((category) => category.id !== deleteCategory.id)
    );

    setDeleteCategory(null);
    setCurrentPage(1);
  }

  function toggleStatus(categoryId) {
    setCategories((previous) =>
      previous.map((category) =>
        category.id === categoryId
          ? {
              ...category,
              status: category.status === "Active" ? "Inactive" : "Active",
            }
          : category
      )
    );
  }

  function exportCategories() {
    const headers = [
      "Category ID",
      "Name",
      "Slug",
      "Description",
      "Products",
      "Status",
    ];

    const rows = filteredCategories.map((category) => [
      category.id,
      category.name,
      category.slug,
      category.description,
      category.products,
      category.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "velor-categories.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#242424]">
            Categories
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Organize your products into categories and manage your store catalog.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCategories}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E3DE] bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Download size={16} />
            Export
          </button>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#242424] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black"
          >
            <Plus size={16} />
            Add Category
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Categories"
          value={categories.length}
          icon={Layers3}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          subtitle="All product categories"
        />

        <StatCard
          title="Active Categories"
          value={activeCount}
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          subtitle="Visible categories"
        />

        <StatCard
          title="Inactive Categories"
          value={inactiveCount}
          icon={FolderOpen}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          subtitle="Hidden from active listing"
        />

        <StatCard
          title="Products Assigned"
          value={totalProducts}
          icon={Package}
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
          subtitle="Across all categories"
        />
      </div>

      {/* Categories Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE8E3] bg-white">
        {/* Tabs */}
        <div className="border-b border-gray-100">
          <div className="flex gap-1 overflow-x-auto px-4 pt-4 sm:px-5">
            {tabs.map((tab) => {
              const count =
                tab === "All Categories"
                  ? categories.length
                  : categories.filter((category) => category.status === tab).length;

              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setCurrentPage(1);
                  }}
                  className={`flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 text-sm transition ${
                    activeTab === tab
                      ? "border-[#242424] font-medium text-[#242424]"
                      : "border-transparent text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {tab}

                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      activeTab === tab
                        ? "bg-gray-100 text-gray-700"
                        : "bg-gray-50 text-gray-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search category or slug..."
              className="w-full rounded-xl border border-gray-200 bg-[#FAFAF9] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400 focus:bg-white"
            />
          </div>

          <p className="text-sm text-gray-500">
            {filteredCategories.length} categories found
          </p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead>
              <tr className="bg-[#FAFAF9] text-xs font-medium text-gray-500">
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Category ID</th>
                <th className="px-5 py-3.5">Slug</th>
                <th className="px-5 py-3.5">Products</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Visibility</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paginatedCategories.map((category) => (
                <tr
                  key={category.id}
                  className="transition hover:bg-[#FAFAF8]"
                >
                  {/* Category */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-[#F5F4F1]">
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Layers3 size={18} className="text-gray-400" />
                        )}
                      </div>

                      <div>
                        <p className="font-medium text-gray-800">
                          {category.name}
                        </p>
                        <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                          {category.description || "No description"}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Category ID */}
                  <td className="px-5 py-4 text-sm font-medium text-gray-600">
                    {category.id}
                  </td>

                  {/* Slug */}
                  <td className="px-5 py-4">
                    <span className="rounded-md bg-gray-50 px-2 py-1 text-xs text-gray-600">
                      {category.slug}
                    </span>
                  </td>

                  {/* Product Count */}
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
                      <Package size={14} className="text-gray-400" />
                      {category.products}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <StatusBadge status={category.status} />
                  </td>

                  {/* Visibility toggle */}
                  <td className="px-5 py-4">
                    <button
                      onClick={() => toggleStatus(category.id)}
                      className={`relative h-6 w-11 rounded-full transition ${
                        category.status === "Active"
                          ? "bg-emerald-500"
                          : "bg-gray-300"
                      }`}
                      title="Toggle category visibility"
                    >
                      <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
                          category.status === "Active"
                            ? "left-6"
                            : "left-1"
                        }`}
                      />
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => openEditModal(category)}
                        title="Edit category"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        onClick={() => setDeleteCategory(category)}
                        title="Delete category"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedCategories.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                      <Layers3 size={20} className="text-gray-400" />
                    </div>

                    <h3 className="mt-3 font-medium text-gray-800">
                      No categories found
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Try another search or create a new category.
                    </p>

                    <button
                      onClick={openCreateModal}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#242424] px-4 py-2 text-sm font-medium text-white hover:bg-black"
                    >
                      <Plus size={15} />
                      Add Category
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span>Rows per page</span>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm outline-none"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>

            <span>
              Showing{" "}
              {filteredCategories.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}
              -
              {Math.min(currentPage * pageSize, filteredCategories.length)} of{" "}
              {filteredCategories.length}
            </span>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={currentPage === 1}
              className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="min-w-20 text-center text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              disabled={currentPage >= totalPages}
              className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <CategoryModal
          category={editingCategory}
          onClose={closeModal}
          onSave={saveCategory}
        />
      )}

      {/* Delete Confirmation */}
      {deleteCategory && (
        <DeleteModal
          category={deleteCategory}
          onClose={() => setDeleteCategory(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}