
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  X,
  Plus,
  Tag,
  DollarSign,
  Layers3,
  Shirt,
  Palette,
  Star,
  Check,
  Save,
  Eye,
  Info,
  Box,
  Upload,
  Trash2,
  Loader2,
  Package,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const CATEGORIES = [
  "T-Shirts",
  "Hoodies",
  "Pants",
  "Jackets",
  "Shirts",
  "Sweatshirts",
  "Accessories",
];

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

const COLORS = [
  { name: "Black", hex: "#171717" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Gray", hex: "#9CA3AF" },
  { name: "Navy", hex: "#1E3A8A" },
  { name: "Beige", hex: "#D6C3A5" },
  { name: "Olive", hex: "#68734D" },
  { name: "Brown", hex: "#795548" },
  { name: "Red", hex: "#DC2626" },
];

const INITIAL_FORM = {
  name: "",
  sku: "",
  description: "",
  category: "",
  brand: "VELOR",
  regularPrice: "",
  salePrice: "",
  stock: "",
  status: "active",
  featured: false,
};

function formatPrice(value) {
  if (!value || Number.isNaN(Number(value))) return "৳0";

  return `৳${Number(value).toLocaleString("en-BD")}`;
}

export default function NewProductPage() {
  const router = useRouter();

  const fileInputRef = useRef(null);
  const imagesRef = useRef([]);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitType, setSubmitType] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);

  // Keep the latest image list in a ref for cleanup.
  useEffect(() => {
    imagesRef.current = selectedImages;
  }, [selectedImages]);

  // Revoke preview URLs when leaving the page.
  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => {
        if (image.preview) {
          URL.revokeObjectURL(image.preview);
        }
      });
    };
  }, []);

  // Update form fields.
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Toggle size.
  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size)
        ? prev.filter((item) => item !== size)
        : [...prev, size]
    );

    setErrors((prev) => ({
      ...prev,
      sizes: "",
    }));
  };

  // Toggle color.
  const toggleColor = (color) => {
    setSelectedColors((prev) =>
      prev.some((item) => item.name === color.name)
        ? prev.filter((item) => item.name !== color.name)
        : [...prev, color]
    );

    setErrors((prev) => ({
      ...prev,
      colors: "",
    }));
  };

  // Handle image selection.
  const handleImageSelect = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const remainingSlots = MAX_IMAGES - selectedImages.length;

    if (remainingSlots <= 0) {
      setNotice({
        type: "error",
        message: `Maximum ${MAX_IMAGES} images allowed.`,
      });

      event.target.value = "";
      return;
    }

    const validFiles = [];
    const rejectedMessages = [];

    files.forEach((file) => {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        rejectedMessages.push(`${file.name}: unsupported file type`);
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        rejectedMessages.push(`${file.name}: exceeds 5 MB`);
        return;
      }

      validFiles.push(file);
    });

    const filesToAdd = validFiles.slice(0, remainingSlots);

    const newImages = filesToAdd.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
    }));

    setSelectedImages((prev) => [...prev, ...newImages]);

    if (filesToAdd.length < validFiles.length) {
      rejectedMessages.push(`Only ${remainingSlots} additional images can be added.`);
    }

    if (rejectedMessages.length > 0) {
      setNotice({
        type: "error",
        message: rejectedMessages.join(". "),
      });
    } else if (filesToAdd.length > 0) {
      setNotice({
        type: "success",
        message: `${filesToAdd.length} image(s) added successfully.`,
      });
    }

    setErrors((prev) => ({
      ...prev,
      images: "",
    }));

    // Allow selecting the same file again.
    event.target.value = "";
  };

  // Remove selected image.
  const removeImage = (imageId) => {
    const imageToRemove = selectedImages.find(
      (image) => image.id === imageId
    );

    if (imageToRemove?.preview) {
      URL.revokeObjectURL(imageToRemove.preview);
    }

    setSelectedImages((prev) =>
      prev.filter((image) => image.id !== imageId)
    );
  };

  // Form validation.
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required.";
    }

    if (!formData.sku.trim()) {
      newErrors.sku = "SKU is required.";
    }

    if (!formData.category) {
      newErrors.category = "Please select a category.";
    }

    if (
      formData.regularPrice === "" ||
      Number(formData.regularPrice) <= 0
    ) {
      newErrors.regularPrice = "Regular price must be greater than 0.";
    }

    if (
      formData.salePrice !== "" &&
      Number(formData.salePrice) < 0
    ) {
      newErrors.salePrice = "Sale price cannot be negative.";
    }

    if (
      formData.salePrice !== "" &&
      Number(formData.salePrice) >= Number(formData.regularPrice)
    ) {
      newErrors.salePrice = "Sale price must be lower than regular price.";
    }

    if (
      formData.stock === "" ||
      Number(formData.stock) < 0 ||
      !Number.isInteger(Number(formData.stock))
    ) {
      newErrors.stock = "Stock must be a valid non-negative whole number.";
    }

    if (selectedSizes.length === 0) {
      newErrors.sizes = "Select at least one size.";
    }

    if (selectedColors.length === 0) {
      newErrors.colors = "Select at least one color.";
    }

    if (selectedImages.length === 0) {
      newErrors.images = "Upload at least one product image.";
    }

    if (selectedImages.length > MAX_IMAGES) {
      newErrors.images = `Maximum ${MAX_IMAGES} images are allowed.`;
    }

    selectedImages.forEach((image) => {
      if (image.file.size > MAX_IMAGE_SIZE) {
        newErrors.images = "Each image must be under 5 MB.";
      }
    });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit product to backend.
  const handleSave = async (saveType) => {
    if (isSubmitting) return;

    setNotice(null);

    if (!validateForm()) {
      setNotice({
        type: "error",
        message: "Please check the form and fix the highlighted errors.",
      });

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    setIsSubmitting(true);
    setSubmitType(saveType);

    try {
      const finalStatus =
        saveType === "draft"
          ? "draft"
          : formData.status === "draft"
            ? "active"
            : formData.status;

      const productData = {
        name: formData.name.trim(),
        sku: formData.sku.trim().toUpperCase(),
        description: formData.description.trim(),
        category: formData.category,
        brand: formData.brand.trim() || "VELOR",
        price: Number(formData.regularPrice),
        salePrice:
          formData.salePrice !== ""
            ? Number(formData.salePrice)
            : null,
        stock: Number(formData.stock),
        status: finalStatus,
        featured: Boolean(formData.featured),
        sizes: selectedSizes,
        colors: selectedColors,
      };

      const formDataToSend = new FormData();

      formDataToSend.append("product", JSON.stringify(productData));

      selectedImages.forEach((image) => {
        formDataToSend.append("images", image.file);
      });

      const response = await fetch(`${API_URL}/api/v1/products`, {
        method: "POST",
        body: formDataToSend,
        credentials: "include",
      });

      let result;

      try {
        result = await response.json();
      } catch {
        result = {};
      }

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            `Product creation failed (${response.status})`
        );
      }

      setNotice({
        type: "success",
        message:
          saveType === "draft"
            ? "Product saved as draft successfully!"
            : "Product published successfully!",
      });

      // Redirect after successful creation.
      setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 1000);
    } catch (error) {
      console.error("Create product error:", error);

      setNotice({
        type: "error",
        message:
          error.message ||
          "Something went wrong while creating the product.",
      });
    } finally {
      setIsSubmitting(false);
      setSubmitType("");
    }
  };

  const salePrice = Number(formData.salePrice);
  const regularPrice = Number(formData.regularPrice);

  const discountPercentage =
    formData.salePrice !== "" &&
    regularPrice > 0 &&
    salePrice >= 0 &&
    salePrice < regularPrice
      ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-gray-900">
      {/* Page container */}
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/admin/products"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900"
          >
            <ArrowLeft size={16} />
            Back to Products
          </Link>

          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-full bg-black px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-white">
                  VELOR OUTFITS
                </span>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                  Product Management
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Add New Product
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Create and manage a new product in your store.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/admin/products"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                <Eye size={16} />
                View Products
              </Link>

              <button
                type="button"
                onClick={() => handleSave("draft")}
                disabled={isSubmitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting && submitType === "draft" ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                Save Draft
              </button>

              <button
                type="button"
                onClick={() => handleSave("publish")}
                disabled={isSubmitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-black px-5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting && submitType === "publish" ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Plus size={17} />
                )}
                Publish Product
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Notification */}
        {notice && (
          <div
            className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 ${
              notice.type === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 className="mt-0.5 shrink-0" size={18} />
            ) : (
              <AlertCircle className="mt-0.5 shrink-0" size={18} />
            )}

            <p className="text-sm font-medium">{notice.message}</p>

            <button
              type="button"
              onClick={() => setNotice(null)}
              className="ml-auto shrink-0"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Main layout */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_350px]">

          {/* Main column */}
          <div className="space-y-6">

            {/* Basic information */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                  <Package size={19} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">Basic Information</h2>
                  <p className="text-sm text-gray-500">
                    Product name and essential details
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {/* Product name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Product Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Premium Oversized Cotton T-Shirt"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-black/5 ${
                      errors.name ? "border-red-400" : "border-gray-200"
                    }`}
                  />

                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* SKU & Brand */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      SKU <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      name="sku"
                      value={formData.sku}
                      onChange={handleChange}
                      placeholder="VEL-TS-001"
                      className={`w-full rounded-xl border px-4 py-3 text-sm uppercase outline-none focus:border-black ${
                        errors.sku ? "border-red-400" : "border-gray-200"
                      }`}
                    />

                    {errors.sku && (
                      <p className="mt-1.5 text-xs text-red-500">
                        {errors.sku}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Brand
                    </label>

                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      placeholder="VELOR"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Category <span className="text-red-500">*</span>
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-black ${
                      errors.category ? "border-red-400" : "border-gray-200"
                    }`}
                  >
                    <option value="">Select product category</option>

                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>

                  {errors.category && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.category}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Product Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Describe your product, materials, fit, style and other details..."
                    className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm leading-6 outline-none focus:border-black"
                  />

                  <div className="mt-1 flex justify-between text-xs text-gray-400">
                    <span>
                      Write a clear description of your product.
                    </span>

                    <span>{formData.description.length} characters</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Images */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                  <ImagePlus size={19} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">Product Images</h2>
                  <p className="text-sm text-gray-500">
                    Upload product images for your store
                  </p>
                </div>
              </div>

              {/* Upload box */}
              <div
                onClick={() => {
                  if (selectedImages.length < MAX_IMAGES) {
                    fileInputRef.current?.click();
                  }
                }}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition sm:p-10 ${
                  selectedImages.length >= MAX_IMAGES
                    ? "cursor-not-allowed border-gray-200 bg-gray-50"
                    : "border-gray-300 hover:border-black hover:bg-gray-50"
                }`}
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100">
                  <Upload size={23} className="text-gray-600" />
                </div>

                <p className="font-semibold">
                  Click to upload or drag images here
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  PNG, JPG or WebP · Max 5 MB per image
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {selectedImages.length} of {MAX_IMAGES} images uploaded
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  hidden
                  onChange={handleImageSelect}
                  disabled={selectedImages.length >= MAX_IMAGES}
                />
              </div>

              {errors.images && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.images}
                </p>
              )}

              {/* Preview */}
              {selectedImages.length > 0 && (
                <div className="mt-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold">
                      Uploaded Images
                    </h3>

                    <span className="text-xs text-gray-400">
                      First image will be the main image
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {selectedImages.map((image, index) => (
                      <div
                        key={image.id}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
                      >
                        <img
                          src={image.preview}
                          alt={image.name}
                          className="h-full w-full object-cover"
                        />

                        {index === 0 && (
                          <span className="absolute left-2 top-2 rounded-md bg-black px-2 py-1 text-[10px] font-bold text-white">
                            MAIN IMAGE
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImage(image.id);
                          }}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-red-600 shadow transition hover:bg-red-50"
                          aria-label="Remove image"
                        >
                          <Trash2 size={15} />
                        </button>

                        <div className="absolute inset-x-0 bottom-0 bg-black/60 px-2 py-2">
                          <p className="truncate text-[10px] text-white">
                            {image.name}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Price */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                  <DollarSign size={19} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">Pricing</h2>
                  <p className="text-sm text-gray-500">
                    Set your product pricing
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Regular price */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Regular Price (৳) <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                      ৳
                    </span>

                    <input
                      type="number"
                      name="regularPrice"
                      min="0"
                      step="0.01"
                      value={formData.regularPrice}
                      onChange={handleChange}
                      placeholder="0.00"
                      className={`w-full rounded-xl border py-3 pl-9 pr-4 text-sm outline-none focus:border-black ${
                        errors.regularPrice
                          ? "border-red-400"
                          : "border-gray-200"
                      }`}
                    />
                  </div>

                  {errors.regularPrice && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.regularPrice}
                    </p>
                  )}
                </div>

                {/* Sale price */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Sale Price (৳)
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                      ৳
                    </span>

                    <input
                      type="number"
                      name="salePrice"
                      min="0"
                      step="0.01"
                      value={formData.salePrice}
                      onChange={handleChange}
                      placeholder="Optional"
                      className={`w-full rounded-xl border py-3 pl-9 pr-4 text-sm outline-none focus:border-black ${
                        errors.salePrice
                          ? "border-red-400"
                          : "border-gray-200"
                      }`}
                    />
                  </div>

                  {errors.salePrice && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.salePrice}
                    </p>
                  )}
                </div>
              </div>

              {/* Discount preview */}
              {discountPercentage > 0 && (
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-green-50 p-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-700">
                    <Tag size={17} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-green-800">
                      {discountPercentage}% discount
                    </p>

                    <p className="text-xs text-green-700">
                      Customer saves{" "}
                      {formatPrice(regularPrice - salePrice)}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Inventory */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                  <Layers3 size={19} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">Inventory</h2>
                  <p className="text-sm text-gray-500">
                    Stock quantity and product availability
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Stock Quantity <span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  name="stock"
                  min="0"
                  step="1"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="Enter available quantity"
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-black ${
                    errors.stock ? "border-red-400" : "border-gray-200"
                  }`}
                />

                {errors.stock && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.stock}
                  </p>
                )}

                <p className="mt-2 text-xs text-gray-400">
                  Enter the total available stock for this product.
                </p>
              </div>
            </section>

            {/* Sizes */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                  <Shirt size={19} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">Product Sizes</h2>
                  <p className="text-sm text-gray-500">
                    Select all available sizes
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {SIZES.map((size) => {
                  const selected = selectedSizes.includes(size);

                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`flex h-12 min-w-14 items-center justify-center rounded-xl border px-4 text-sm font-semibold transition ${
                        selected
                          ? "border-black bg-black text-white"
                          : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
                      }`}
                    >
                      {selected && <Check size={14} className="mr-1" />}
                      {size}
                    </button>
                  );
                })}
              </div>

              {errors.sizes && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.sizes}
                </p>
              )}
            </section>

            {/* Colors */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                  <Palette size={19} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">Product Colors</h2>
                  <p className="text-sm text-gray-500">
                    Select available product colors
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {COLORS.map((color) => {
                  const selected = selectedColors.some(
                    (item) => item.name === color.name
                  );

                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => toggleColor(color)}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-sm transition ${
                        selected
                          ? "border-black bg-gray-50 ring-1 ring-black"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/10"
                        style={{ backgroundColor: color.hex }}
                      >
                        {selected && (
                          <Check
                            size={14}
                            className={
                              color.hex === "#FFFFFF" ||
                              color.hex === "#D6C3A5" ||
                              color.hex === "#9CA3AF"
                                ? "text-black"
                                : "text-white"
                            }
                          />
                        )}
                      </span>

                      <span className="font-medium">{color.name}</span>
                    </button>
                  );
                })}
              </div>

              {errors.colors && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.colors}
                </p>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">

            {/* Product status */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100">
                  <Sparkles size={17} />
                </div>

                <h2 className="font-bold">Product Status</h2>
              </div>

              <label className="mb-2 block text-sm font-semibold">
                Status
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>

              <div className="mt-4 rounded-xl bg-gray-50 p-3">
                <div className="flex items-start gap-2">
                  <Info size={15} className="mt-0.5 shrink-0 text-gray-500" />

                  <p className="text-xs leading-5 text-gray-500">
                    Active products can be displayed in your online store.
                    Draft products are saved but not publicly displayed.
                  </p>
                </div>
              </div>
            </section>

            {/* Featured */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Star size={18} />
                </div>

                <div className="flex-1">
                  <h2 className="font-bold">Featured Product</h2>
                  <p className="text-xs text-gray-500">
                    Highlight this product
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      featured: !prev.featured,
                    }))
                  }
                  className={`relative h-6 w-11 rounded-full transition ${
                    formData.featured ? "bg-black" : "bg-gray-300"
                  }`}
                  aria-label="Toggle featured product"
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                      formData.featured ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>

              {formData.featured && (
                <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                  This product is marked as featured and may appear in featured
                  product sections.
                </div>
              )}
            </section>

            {/* Preview card */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-100 p-5">
                <div className="flex items-center gap-2">
                  <Eye size={17} className="text-gray-500" />
                  <h2 className="font-bold">Product Preview</h2>
                </div>

                <p className="mt-1 text-xs text-gray-500">
                  Preview of your product information
                </p>
              </div>

              <div className="p-5">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-gray-100">
                  {selectedImages.length > 0 ? (
                    <img
                      src={selectedImages[0].preview}
                      alt="Product preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-gray-400">
                      <ImagePlus size={34} />
                      <p className="mt-3 text-sm">Product image preview</p>
                    </div>
                  )}

                  {formData.featured && (
                    <span className="absolute left-3 top-3 rounded-md bg-black px-2.5 py-1 text-[10px] font-bold tracking-wide text-white">
                      FEATURED
                    </span>
                  )}

                  {discountPercentage > 0 && (
                    <span className="absolute right-3 top-3 rounded-md bg-red-500 px-2.5 py-1 text-[10px] font-bold text-white">
                      -{discountPercentage}%
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                    {formData.brand || "VELOR"}
                  </p>

                  <h3 className="mt-1 line-clamp-2 font-bold">
                    {formData.name || "Your Product Name"}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {formData.salePrice !== "" &&
                    discountPercentage > 0 ? (
                      <>
                        <span className="text-lg font-bold">
                          {formatPrice(formData.salePrice)}
                        </span>

                        <span className="text-sm text-gray-400 line-through">
                          {formatPrice(formData.regularPrice)}
                        </span>
                      </>
                    ) : (
                      <span className="text-lg font-bold">
                        {formatPrice(formData.regularPrice)}
                      </span>
                    )}
                  </div>

                  {formData.category && (
                    <p className="mt-2 text-xs text-gray-500">
                      {formData.category}
                    </p>
                  )}

                  {selectedSizes.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold text-gray-500">
                        Available Sizes
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {selectedSizes.map((size) => (
                          <span
                            key={size}
                            className="rounded-md border border-gray-200 px-2 py-1 text-[10px] font-medium"
                          >
                            {size}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedColors.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold text-gray-500">
                        Available Colors
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {selectedColors.map((color) => (
                          <span
                            key={color.name}
                            title={color.name}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-black/10"
                            style={{
                              backgroundColor: color.hex,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Tips */}
            <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <div className="flex items-center gap-2 text-blue-800">
                <Info size={17} />
                <h3 className="text-sm font-bold">Product Tips</h3>
              </div>

              <ul className="mt-3 space-y-2 text-xs leading-5 text-blue-700">
                <li>• Use clear, high-quality product images.</li>
                <li>• Keep product names descriptive and simple.</li>
                <li>• Use a unique SKU for every product.</li>
                <li>• Check pricing before publishing.</li>
                <li>• Make sure stock quantity is accurate.</li>
              </ul>
            </section>
          </aside>
        </div>

        {/* Bottom actions */}
        <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:items-center">
          <Link
            href="/admin/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
          >
            <ArrowLeft size={16} />
            Cancel
          </Link>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => handleSave("draft")}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold transition hover:bg-gray-50 disabled:opacity-60"
            >
              {isSubmitting && submitType === "draft" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              Save as Draft
            </button>

            <button
              type="button"
              onClick={() => handleSave("publish")}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
            >
              {isSubmitting && submitType === "publish" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}
              Publish Product
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-gray-100 pt-5 text-xs text-gray-400 sm:flex-row">
          <p>© {new Date().getFullYear()} VELOR OUTFITS. All rights reserved.</p>
          <p>Product Management System</p>
        </div>
      </div>
    </div>
  );
}
