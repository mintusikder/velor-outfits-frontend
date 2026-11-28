
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Package,
  ImagePlus,
  X,
  Plus,
  Tag,
  DollarSign,
  Layers3,
  Shirt,
  Palette,
  Star,
  ChevronDown,
  Check,
  Save,
  Eye,
  Info,
  Box,
  Sparkles,
  Upload,
} from "lucide-react";

export default function AddNewProductPage() {
  // ===============================
  // FORM STATES
  // ===============================

  const [productName, setProductName] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("VELOR");
  const [regularPrice, setRegularPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [stock, setStock] = useState("");
  const [status, setStatus] = useState("active");
  const [featured, setFeatured] = useState(false);

  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);

  const [notice, setNotice] = useState("");

  // ===============================
  // PRODUCT SIZES
  // ===============================

  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

  // ===============================
  // PRODUCT COLORS
  // ===============================

  const colors = [
    { name: "Black", hex: "#171717" },
    { name: "White", hex: "#FFFFFF" },
    { name: "Gray", hex: "#9CA3AF" },
    { name: "Navy", hex: "#1E3A8A" },
    { name: "Beige", hex: "#D6C4A8" },
    { name: "Olive", hex: "#69734A" },
    { name: "Brown", hex: "#795548" },
    { name: "Red", hex: "#B91C1C" },
  ];

  // ===============================
  // SIZE TOGGLE
  // ===============================

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size)
        ? prev.filter((item) => item !== size)
        : [...prev, size]
    );
  };

  // ===============================
  // COLOR TOGGLE
  // ===============================

  const toggleColor = (color) => {
    setSelectedColors((prev) =>
      prev.includes(color.name)
        ? prev.filter((item) => item !== color.name)
        : [...prev, color.name]
    );
  };

  // ===============================
  // UI ONLY SAVE HANDLER
  // ===============================

  const handleSave = (type) => {
    setNotice(
      type === "draft"
        ? "Save Draft functionality will be connected in the next step."
        : "Publish functionality will be connected in the next step."
    );
  };

  // ===============================
  // COMMON INPUT CLASS
  // ===============================

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-900 focus:ring-2 focus:ring-gray-900/5";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  return (
    <div className="min-h-screen bg-[#F8F9FB]">

      {/* ========================================= */}
      {/* PAGE CONTAINER */}
      {/* ========================================= */}

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

        {/* ========================================= */}
        {/* BREADCRUMB */}
        {/* ========================================= */}

        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link
            href="/admin"
            className="transition hover:text-gray-900"
          >
            Dashboard
          </Link>

          <span>/</span>

          <Link
            href="/admin/products"
            className="transition hover:text-gray-900"
          >
            Products
          </Link>

          <span>/</span>

          <span className="font-medium text-gray-900">
            Add New Product
          </span>
        </div>

        {/* ========================================= */}
        {/* PAGE HEADER */}
        {/* ========================================= */}

        <div className="mb-8 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

          {/* Title */}
          <div>
            <Link
              href="/admin/products"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900"
            >
              <ArrowLeft size={16} />
              Back to Products
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-900 text-white shadow-lg shadow-gray-900/10">
                <Package size={22} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                  Add New Product
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Create and manage a new product for your store.
                </p>
              </div>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex flex-wrap items-center gap-3">

            <Link
              href="/admin/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              <ArrowLeft size={16} />
              Cancel
            </Link>

            <button
              type="button"
              onClick={() => handleSave("draft")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
            >
              <Save size={16} />
              Save Draft
            </button>

            <button
              type="button"
              onClick={() => handleSave("publish")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-gray-900/10 transition hover:bg-gray-700"
            >
              <Check size={16} />
              Publish Product
            </button>
          </div>
        </div>

        {/* ========================================= */}
        {/* UI NOTICE */}
        {/* ========================================= */}

        {notice && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
            <Info size={18} className="mt-0.5 shrink-0" />

            <div className="flex-1">
              {notice}
            </div>

            <button
              type="button"
              onClick={() => setNotice("")}
              className="text-blue-500 hover:text-blue-800"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* ========================================= */}
        {/* MAIN FORM LAYOUT */}
        {/* ========================================= */}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* ========================================= */}
          {/* LEFT COLUMN */}
          {/* ========================================= */}

          <div className="space-y-6 xl:col-span-2">

            {/* ========================================= */}
            {/* BASIC INFORMATION */}
            {/* ========================================= */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              {/* Section Header */}
              <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Package size={19} />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Basic Information
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Enter the main details of your product.
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Content */}
              <div className="space-y-5 p-5 sm:p-6">

                {/* Product Name */}
                <div>
                  <label className={labelClass}>
                    Product Name
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="e.g. Premium Oversized T-Shirt"
                    className={inputClass}
                  />

                  <p className="mt-2 text-xs text-gray-400">
                    Use a clear and descriptive product name.
                  </p>
                </div>

                {/* SKU + Brand */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  {/* SKU */}
                  <div>
                    <label className={labelClass}>
                      SKU
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="VEL-TS-001"
                      className={inputClass}
                    />
                  </div>

                  {/* Brand */}
                  <div>
                    <label className={labelClass}>
                      Brand
                    </label>

                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="VELOR"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className={labelClass}>
                    Category
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className={`${inputClass} appearance-none pr-10`}
                    >
                      <option value="">
                        Select a category
                      </option>

                      <option value="T-Shirts">
                        T-Shirts
                      </option>

                      <option value="Hoodies">
                        Hoodies
                      </option>

                      <option value="Pants">
                        Pants
                      </option>

                      <option value="Jackets">
                        Jackets
                      </option>

                      <option value="Shirts">
                        Shirts
                      </option>

                      <option value="Sweatshirts">
                        Sweatshirts
                      </option>

                      <option value="Accessories">
                        Accessories
                      </option>
                    </select>

                    <ChevronDown
                      size={17}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className={labelClass}>
                    Product Description
                  </label>

                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                    placeholder="Describe your product, materials, fit, features and details..."
                    className={`${inputClass} resize-y`}
                  />

                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs text-gray-400">
                      Provide useful details for your customers.
                    </p>

                    <span className="text-xs text-gray-400">
                      {description.length} characters
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* ========================================= */}
            {/* PRODUCT IMAGES */}
            {/* ========================================= */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              {/* Header */}
              <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <ImagePlus size={19} />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Product Images
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Add product photos to showcase your item.
                    </p>
                  </div>
                </div>
              </div>

              {/* Image Upload UI */}
              <div className="p-5 sm:p-6">

                <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/70 p-6 sm:p-8">

                  <div className="mx-auto flex max-w-md flex-col items-center text-center">

                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-gray-700 shadow-sm">
                      <Upload size={25} />
                    </div>

                    <h3 className="mt-4 text-sm font-bold text-gray-900">
                      Upload Product Images
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      Drag and drop your images here, or browse files from your computer.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setNotice(
                          "Image upload and preview will be implemented in Step 3."
                        )
                      }
                      className="mt-5 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-gray-50"
                    >
                      <ImagePlus size={16} />
                      Browse Images
                    </button>

                    <p className="mt-4 text-xs text-gray-400">
                      JPG, PNG, WEBP · Image upload will be enabled in Step 3
                    </p>
                  </div>
                </div>

                {/* Image Placeholder */}
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

                  {/* Main Image Placeholder */}
                  <div className="relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-300">
                      <ImagePlus size={25} />
                      <span className="text-xs font-medium">
                        Main Image
                      </span>
                    </div>

                    <span className="absolute left-2 top-2 rounded-md bg-gray-900 px-2 py-1 text-[10px] font-semibold text-white">
                      Primary
                    </span>
                  </div>

                  {/* Additional Placeholders */}
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                    >
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-300">
                        <Plus size={24} />

                        <span className="text-xs font-medium">
                          Image {item + 1}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ========================================= */}
            {/* SIZE VARIANTS */}
            {/* ========================================= */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              {/* Header */}
              <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Shirt size={19} />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Product Sizes
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Select the available sizes for this product.
                    </p>
                  </div>
                </div>
              </div>

              {/* Size Selector */}
              <div className="p-5 sm:p-6">

                <label className={labelClass}>
                  Available Sizes
                </label>

                <div className="flex flex-wrap gap-3">
                  {sizes.map((size) => {
                    const isSelected = selectedSizes.includes(size);

                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`flex h-12 min-w-12 items-center justify-center rounded-xl border px-4 text-sm font-semibold transition ${
                          isSelected
                            ? "border-gray-900 bg-gray-900 text-white"
                            : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 text-xs text-gray-400">
                  Selected:{" "}
                  {selectedSizes.length
                    ? selectedSizes.join(", ")
                    : "No sizes selected"}
                </p>
              </div>
            </section>

            {/* ========================================= */}
            {/* COLOR VARIANTS */}
            {/* ========================================= */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              {/* Header */}
              <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
                    <Palette size={19} />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Product Colors
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Select the available colors.
                    </p>
                  </div>
                </div>
              </div>

              {/* Colors */}
              <div className="p-5 sm:p-6">

                <label className={labelClass}>
                  Available Colors
                </label>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {colors.map((color) => {
                    const isSelected = selectedColors.includes(color.name);

                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => toggleColor(color)}
                        className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                          isSelected
                            ? "border-gray-900 bg-gray-50 ring-1 ring-gray-900"
                            : "border-gray-200 hover:border-gray-400"
                        }`}
                      >
                        {/* Color */}
                        <div
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/10"
                          style={{ backgroundColor: color.hex }}
                        >
                          {isSelected && (
                            <Check
                              size={14}
                              className={
                                color.hex === "#FFFFFF"
                                  ? "text-gray-900"
                                  : "text-white"
                              }
                            />
                          )}
                        </div>

                        {/* Name */}
                        <span className="truncate text-xs font-semibold text-gray-700">
                          {color.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 text-xs text-gray-400">
                  Selected colors:{" "}
                  {selectedColors.length
                    ? selectedColors.join(", ")
                    : "No colors selected"}
                </p>
              </div>
            </section>

          </div>

          {/* ========================================= */}
          {/* RIGHT COLUMN */}
          {/* ========================================= */}

          <div className="space-y-6">

            {/* ========================================= */}
            {/* PRODUCT STATUS */}
            {/* ========================================= */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              {/* Header */}
              <div className="border-b border-gray-100 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                    <Layers3 size={19} />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Product Status
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Control product visibility.
                    </p>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="p-5">

                <label className={labelClass}>
                  Status
                </label>

                <div className="relative">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="active">
                      Active
                    </option>

                    <option value="draft">
                      Draft
                    </option>

                    <option value="archived">
                      Archived
                    </option>
                  </select>

                  <ChevronDown
                    size={17}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>

                {/* Status Info */}
                <div className="mt-4 rounded-xl bg-gray-50 p-3">
                  <div className="flex items-start gap-2">
                    <Info
                      size={15}
                      className="mt-0.5 shrink-0 text-gray-400"
                    />

                    <p className="text-xs leading-5 text-gray-500">
                      {status === "active"
                        ? "Active products are intended to be available in your store."
                        : status === "draft"
                        ? "Draft products are saved for later publishing."
                        : "Archived products are intended to be hidden from active listings."}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ========================================= */}
            {/* PRICING */}
            {/* ========================================= */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              {/* Header */}
              <div className="border-b border-gray-100 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <DollarSign size={19} />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Pricing
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Set product prices in BDT.
                    </p>
                  </div>
                </div>
              </div>

              {/* Price Fields */}
              <div className="space-y-5 p-5">

                {/* Regular Price */}
                <div>
                  <label className={labelClass}>
                    Regular Price (৳)
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
                      ৳
                    </span>

                    <input
                      type="number"
                      min="0"
                      value={regularPrice}
                      onChange={(e) => setRegularPrice(e.target.value)}
                      placeholder="1490"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>

                {/* Sale Price */}
                <div>
                  <label className={labelClass}>
                    Sale Price (৳)
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
                      ৳
                    </span>

                    <input
                      type="number"
                      min="0"
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      placeholder="1290"
                      className={`${inputClass} pl-9`}
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Optional promotional price.
                  </p>
                </div>

                {/* Price Preview */}
                {regularPrice && (
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                    <p className="text-xs font-medium text-emerald-700">
                      Price Preview
                    </p>

                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="text-xl font-bold text-gray-900">
                        ৳
                        {salePrice &&
                        Number(salePrice) > 0 &&
                        Number(salePrice) < Number(regularPrice)
                          ? salePrice
                          : regularPrice}
                      </span>

                      {salePrice &&
                        Number(salePrice) > 0 &&
                        Number(salePrice) < Number(regularPrice) && (
                          <span className="text-sm text-gray-400 line-through">
                            ৳{regularPrice}
                          </span>
                        )}
                    </div>

                    {salePrice &&
                      Number(salePrice) > 0 &&
                      Number(salePrice) < Number(regularPrice) && (
                        <p className="mt-2 text-xs font-semibold text-emerald-700">
                          {Math.round(
                            ((Number(regularPrice) -
                              Number(salePrice)) /
                              Number(regularPrice)) *
                              100
                          )}
                          % discount
                        </p>
                      )}
                  </div>
                )}
              </div>
            </section>

            {/* ========================================= */}
            {/* INVENTORY */}
            {/* ========================================= */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              {/* Header */}
              <div className="border-b border-gray-100 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Box size={19} />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Inventory
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Manage product stock.
                    </p>
                  </div>
                </div>
              </div>

              {/* Inventory Content */}
              <div className="p-5">

                <label className={labelClass}>
                  Stock Quantity
                </label>

                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="50"
                  className={inputClass}
                />

                {/* Stock Preview */}
                <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-50 p-3">
                  <span className="text-xs font-medium text-gray-500">
                    Stock Preview
                  </span>

                  <span className="text-sm font-bold text-gray-900">
                    {stock || 0} Units
                  </span>
                </div>

                <div className="mt-3 flex items-start gap-2">
                  <Info
                    size={14}
                    className="mt-0.5 shrink-0 text-gray-400"
                  />

                  <p className="text-xs leading-5 text-gray-400">
                    Inventory management and stock alerts will be connected in a later step.
                  </p>
                </div>
              </div>
            </section>

            {/* ========================================= */}
            {/* FEATURED PRODUCT */}
            {/* ========================================= */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              <div className="p-5">

                <div className="flex items-start justify-between gap-4">

                  {/* Featured Info */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600">
                      <Star size={19} />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold text-gray-900">
                        Featured Product
                      </h2>

                      <p className="mt-1 text-xs leading-5 text-gray-500">
                        Highlight this product in your store.
                      </p>
                    </div>
                  </div>

                  {/* Toggle */}
                  <button
                    type="button"
                    onClick={() => setFeatured((prev) => !prev)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      featured ? "bg-gray-900" : "bg-gray-200"
                    }`}
                    aria-label="Toggle featured product"
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
                        featured ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                {featured && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-yellow-50 p-3 text-xs text-yellow-700">
                    <Sparkles size={15} />
                    This product will be marked as featured.
                  </div>
                )}
              </div>
            </section>

            {/* ========================================= */}
            {/* SUMMARY */}
            {/* ========================================= */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              <div className="border-b border-gray-100 px-5 py-4">
                <h2 className="text-sm font-bold text-gray-900">
                  Product Summary
                </h2>
              </div>

              <div className="space-y-4 p-5">

                {/* Name */}
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs text-gray-500">
                    Product
                  </span>

                  <span className="max-w-[170px] break-words text-right text-xs font-semibold text-gray-900">
                    {productName || "Not specified"}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                {/* SKU */}
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs text-gray-500">
                    SKU
                  </span>

                  <span className="text-xs font-semibold text-gray-900">
                    {sku || "Not specified"}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                {/* Category */}
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs text-gray-500">
                    Category
                  </span>

                  <span className="text-xs font-semibold text-gray-900">
                    {category || "Not selected"}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                {/* Status */}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500">
                    Status
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      status === "active"
                        ? "bg-green-50 text-green-700"
                        : status === "draft"
                        ? "bg-gray-100 text-gray-600"
                        : "bg-orange-50 text-orange-700"
                    }`}
                  >
                    {status}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                {/* Price */}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500">
                    Price
                  </span>

                  <span className="text-sm font-bold text-gray-900">
                    ৳{salePrice || regularPrice || "0"}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                {/* Stock */}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500">
                    Stock
                  </span>

                  <span className="text-xs font-semibold text-gray-900">
                    {stock || "0"} Units
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                {/* Sizes */}
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs text-gray-500">
                    Sizes
                  </span>

                  <span className="max-w-[170px] text-right text-xs font-semibold text-gray-900">
                    {selectedSizes.length
                      ? selectedSizes.join(", ")
                      : "None selected"}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                {/* Colors */}
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs text-gray-500">
                    Colors
                  </span>

                  <span className="max-w-[170px] text-right text-xs font-semibold text-gray-900">
                    {selectedColors.length
                      ? selectedColors.join(", ")
                      : "None selected"}
                  </span>
                </div>
              </div>
            </section>

          </div>
        </div>

        {/* ========================================= */}
        {/* BOTTOM ACTIONS */}
        {/* ========================================= */}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">

          <Link
            href="/admin/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <ArrowLeft size={16} />
            Back to Products
          </Link>

          <div className="flex flex-col gap-3 sm:flex-row">

            <button
              type="button"
              onClick={() => handleSave("draft")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
            >
              <Save size={16} />
              Save as Draft
            </button>

            <button
              type="button"
              onClick={() => handleSave("publish")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-gray-900/10 transition hover:bg-gray-700"
            >
              <Check size={16} />
              Publish Product
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
