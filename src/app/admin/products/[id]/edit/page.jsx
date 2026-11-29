
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Loader2,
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
  Check,
  AlertCircle,
  RefreshCw,
  Trash2,
  Eye,
  Info,
  Upload,
  Box,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const CATEGORIES = [
  "T-Shirts",
  "Shirts",
  "Pants",
  "Jeans",
  "Hoodies",
  "Jackets",
  "Sweaters",
  "Accessories",
  "Other",
];

const AVAILABLE_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

const PRESET_COLORS = [
  { name: "Black", hex: "#171717" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Gray", hex: "#808080" },
  { name: "Navy", hex: "#1E3A5F" },
  { name: "Blue", hex: "#2563EB" },
  { name: "Red", hex: "#DC2626" },
  { name: "Green", hex: "#15803D" },
  { name: "Brown", hex: "#92400E" },
  { name: "Beige", hex: "#D6C3A5" },
];

function getProductFromResponse(data) {
  if (!data) return null;

  if (data.product) return data.product;
  if (data.data?.product) return data.data.product;
  if (data.data && !Array.isArray(data.data)) return data.data;

  return data;
}

function normalizeImage(image) {
  if (typeof image === "string") {
    return {
      url: image,
      publicId: null,
      viewerUrl: null,
      thumbnailUrl: null,
    };
  }

  return {
    url: image?.url || image?.imageUrl || "",
    publicId: image?.publicId || null,
    viewerUrl: image?.viewerUrl || null,
    thumbnailUrl: image?.thumbnailUrl || null,
  };
}

function normalizeColor(color) {
  if (typeof color === "string") {
    const preset = PRESET_COLORS.find(
      (item) => item.name.toLowerCase() === color.toLowerCase()
    );

    return {
      name: color,
      hex: preset?.hex || "#808080",
    };
  }

  return {
    name: color?.name || "Color",
    hex: color?.hex || "#808080",
  };
}

function formatPrice(value) {
  return Number(value || 0).toLocaleString("en-BD");
}

function getErrorMessage(data, fallback) {
  return (
    data?.message ||
    data?.error ||
    data?.errors?.[0]?.message ||
    fallback
  );
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const productId = params?.id;

  const fileInputRef = useRef(null);
  const newImagesRef = useRef([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [originalProduct, setOriginalProduct] = useState(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");

  const [price, setPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [stock, setStock] = useState("");

  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);

  const [status, setStatus] = useState("active");
  const [featured, setFeatured] = useState(false);

  // Existing images from database
  const [existingImages, setExistingImages] = useState([]);

  // Newly selected images
  const [newImages, setNewImages] = useState([]);

  // Temporary color input
  const [customColorName, setCustomColorName] = useState("");
  const [customColorHex, setCustomColorHex] = useState("#808080");

  // ----------------------------------------------------------------
  // LOAD PRODUCT
  // ----------------------------------------------------------------

  const loadProduct = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    setLoadError("");
    setSaveError("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/products/admin/${productId}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Failed to load product information.")
        );
      }

      const product = getProductFromResponse(data);

      if (!product || !(product._id || product.id)) {
        throw new Error("Product data was not found in the server response.");
      }

      setOriginalProduct(product);

      setName(product.name || "");
      setSku(product.sku || "");
      setDescription(product.description || "");
      setCategory(product.category || "");
      setBrand(product.brand || "");

      setPrice(
        product.price !== undefined && product.price !== null
          ? String(product.price)
          : ""
      );

      setSalePrice(
        product.salePrice !== undefined && product.salePrice !== null
          ? String(product.salePrice)
          : ""
      );

      setStock(
        product.stock !== undefined && product.stock !== null
          ? String(product.stock)
          : "0"
      );

      setSizes(Array.isArray(product.sizes) ? product.sizes : []);

      setColors(
        Array.isArray(product.colors)
          ? product.colors.map(normalizeColor)
          : []
      );

      setStatus(product.status || "active");
      setFeatured(Boolean(product.featured));

      const images = Array.isArray(product.images)
        ? product.images.map(normalizeImage).filter((image) => image.url)
        : product.image
          ? [normalizeImage(product.image)]
          : [];

      setExistingImages(images);
      setNewImages([]);
    } catch (error) {
      console.error("Load product error:", error);
      setLoadError(error.message || "Unable to load this product.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  // ----------------------------------------------------------------
  // IMAGE PREVIEW CLEANUP
  // ----------------------------------------------------------------

  useEffect(() => {
    newImagesRef.current = newImages;
  }, [newImages]);

  useEffect(() => {
    return () => {
      newImagesRef.current.forEach((image) => {
        if (image.preview) {
          URL.revokeObjectURL(image.preview);
        }
      });
    };
  }, []);

  // ----------------------------------------------------------------
  // SIZES
  // ----------------------------------------------------------------

  const toggleSize = (size) => {
    setSizes((current) =>
      current.includes(size)
        ? current.filter((item) => item !== size)
        : [...current, size]
    );
  };

  // ----------------------------------------------------------------
  // COLORS
  // ----------------------------------------------------------------

  const togglePresetColor = (color) => {
    setColors((current) => {
      const exists = current.some(
        (item) => item.name.toLowerCase() === color.name.toLowerCase()
      );

      if (exists) {
        return current.filter(
          (item) => item.name.toLowerCase() !== color.name.toLowerCase()
        );
      }

      return [...current, color];
    });
  };

  const addCustomColor = () => {
    const colorName = customColorName.trim();

    if (!colorName) return;

    const exists = colors.some(
      (color) => color.name.toLowerCase() === colorName.toLowerCase()
    );

    if (exists) {
      setSaveError("This color has already been added.");
      return;
    }

    setColors((current) => [
      ...current,
      {
        name: colorName,
        hex: customColorHex,
      },
    ]);

    setCustomColorName("");
    setCustomColorHex("#808080");
    setSaveError("");
  };

  const removeColor = (colorName) => {
    setColors((current) =>
      current.filter(
        (color) => color.name.toLowerCase() !== colorName.toLowerCase()
      )
    );
  };

  // ----------------------------------------------------------------
  // IMAGES
  // ----------------------------------------------------------------

  const handleImageSelect = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    setSaveError("");

    const currentTotal = existingImages.length + newImages.length;

    const remainingSlots = MAX_IMAGES - currentTotal;

    if (remainingSlots <= 0) {
      setSaveError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      event.target.value = "";
      return;
    }

    const acceptedFiles = [];

    for (const file of files) {
      if (acceptedFiles.length >= remainingSlots) break;

      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setSaveError(
          `${file.name}: Only JPG, PNG, and WebP images are supported.`
        );
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setSaveError(`${file.name}: Image must be smaller than 5MB.`);
        continue;
      }

      acceptedFiles.push(file);
    }

    const preparedImages = acceptedFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setNewImages((current) => [...current, ...preparedImages]);

    event.target.value = "";
  };

  const removeExistingImage = (index) => {
    setExistingImages((current) =>
      current.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  const removeNewImage = (imageId) => {
    setNewImages((current) => {
      const imageToRemove = current.find((image) => image.id === imageId);

      if (imageToRemove?.preview) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      return current.filter((image) => image.id !== imageId);
    });
  };

  // ----------------------------------------------------------------
  // VALIDATION
  // ----------------------------------------------------------------

  const validateForm = () => {
    if (!name.trim()) {
      return "Product name is required.";
    }

    if (!sku.trim()) {
      return "SKU is required.";
    }

    if (!category.trim()) {
      return "Please select a product category.";
    }

    if (price === "" || Number(price) <= 0) {
      return "Regular price must be greater than 0.";
    }

    if (salePrice !== "" && Number(salePrice) < 0) {
      return "Sale price cannot be negative.";
    }

    if (salePrice !== "" && Number(salePrice) >= Number(price)) {
      return "Sale price must be lower than regular price.";
    }

    if (stock === "" || Number(stock) < 0 || !Number.isInteger(Number(stock))) {
      return "Stock must be a valid non-negative whole number.";
    }

    if (existingImages.length + newImages.length > MAX_IMAGES) {
      return `You can have a maximum of ${MAX_IMAGES} product images.`;
    }

    if (existingImages.length + newImages.length === 0) {
      return "Please add at least one product image.";
    }

    return null;
  };

  // ----------------------------------------------------------------
  // UPDATE PRODUCT
  // ----------------------------------------------------------------

  const handleSave = async (event) => {
    event.preventDefault();

    if (saving) return;

    setSaveError("");
    setSuccessMessage("");

    const validationError = validateForm();

    if (validationError) {
      setSaveError(validationError);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(true);

    try {
      const updatedProduct = {
        name: name.trim(),
        sku: sku.trim(),
        description: description.trim(),
        category,
        brand: brand.trim(),
        price: Number(price),
        salePrice: salePrice === "" ? null : Number(salePrice),
        stock: Number(stock),
        sizes,
        colors,
        status,
        featured,

        // Retained database images
        existingImages,

        // Keep existing variants if backend uses them.
        variants: Array.isArray(originalProduct?.variants)
          ? originalProduct.variants
          : [],
      };

      const formData = new FormData();

      formData.append("product", JSON.stringify(updatedProduct));

      newImages.forEach((image) => {
        formData.append("images", image.file);
      });

      const response = await fetch(
        `${API_URL}/api/v1/products/${productId}`,
        {
          method: "PATCH",
          credentials: "include",
          body: formData,
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Failed to update product.")
        );
      }

      setSuccessMessage("Product updated successfully!");

      // Clean up newly created image previews
      newImages.forEach((image) => {
        if (image.preview) {
          URL.revokeObjectURL(image.preview);
        }
      });

      setNewImages([]);

      // Go back to products list after successful update
      setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 900);
    } catch (error) {
      console.error("Update product error:", error);
      setSaveError(error.message || "Something went wrong while updating.");
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------------------------------
  // LOADING STATE
  // ----------------------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-neutral-200 border-t-black animate-spin" />
          <p className="text-sm text-neutral-500">
            Loading product information...
          </p>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------
  // ERROR STATE
  // ----------------------------------------------------------------

  if (loadError) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-red-100 flex items-center justify-center text-red-600">
            <AlertCircle size={25} />
          </div>

          <h2 className="mt-4 text-xl font-semibold text-neutral-900">
            Unable to load product
          </h2>

          <p className="mt-2 text-sm text-red-600">{loadError}</p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={loadProduct}
              className="inline-flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-white text-sm font-medium hover:bg-neutral-800"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

            <Link
              href="/admin/products"
              className="rounded-xl border border-neutral-200 px-5 py-3 text-sm font-medium hover:bg-neutral-100"
            >
              Back to Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------------

  const totalImages = existingImages.length + newImages.length;

  return (
    <div className="pb-12">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-black transition-colors mb-5"
        >
          <ArrowLeft size={16} />
          Back to Products
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
                <Package size={20} />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                  Edit Product
                </h1>

                <p className="text-sm text-neutral-500 mt-1">
                  Update product information and inventory.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-neutral-50 transition"
            >
              Cancel
            </Link>

            <button
              type="submit"
              form="edit-product-form"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60 transition"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {saveError && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div className="flex-1">{saveError}</div>
          <button
            type="button"
            onClick={() => setSaveError("")}
            className="text-red-500 hover:text-red-800"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3.5 text-sm text-green-700">
          <Check size={18} />
          {successMessage}
        </div>
      )}

      {/* Product form */}
      <form
        id="edit-product-form"
        onSubmit={handleSave}
        className="grid grid-cols-1 xl:grid-cols-3 gap-6"
      >
        {/* Main Column */}
        <div className="xl:col-span-2 space-y-6">
          {/* Basic information */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 py-5 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-neutral-100 flex items-center justify-center">
                  <Package size={17} />
                </div>

                <div>
                  <h2 className="font-semibold text-neutral-900">
                    Basic Information
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    General details about this product
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Product Name <span className="text-red-500">*</span>
                </label>

                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Premium Oversized Cotton T-Shirt"
                  required
                  className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    SKU <span className="text-red-500">*</span>
                  </label>

                  <input
                    value={sku}
                    onChange={(event) => setSku(event.target.value)}
                    placeholder="VEL-TSH-001"
                    required
                    className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Brand
                  </label>

                  <input
                    value={brand}
                    onChange={(event) => setBrand(event.target.value)}
                    placeholder="VELOR OUTFITS"
                    className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Category <span className="text-red-500">*</span>
                </label>

                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  required
                  className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm bg-white outline-none focus:border-black focus:ring-2 focus:ring-black/5"
                >
                  <option value="">Select category</option>

                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe the product, material, fit, quality, and details..."
                  rows={5}
                  className="w-full resize-y rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/5"
                />

                <p className="text-xs text-neutral-400 mt-2">
                  {description.length} characters
                </p>
              </div>
            </div>
          </section>

          {/* Images */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 py-5 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-neutral-100 flex items-center justify-center">
                  <ImagePlus size={17} />
                </div>

                <div>
                  <h2 className="font-semibold text-neutral-900">
                    Product Images
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Manage existing images or upload new ones
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-neutral-700">
                  Images ({totalImages}/{MAX_IMAGES})
                </span>

                <span className="text-xs text-neutral-400">
                  JPG, PNG, WebP · Max 5MB each
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {/* Existing images */}
                {existingImages.map((image, index) => (
                  <div
                    key={`existing-${image.url}-${index}`}
                    className="relative aspect-square rounded-xl border border-neutral-200 bg-neutral-50 overflow-hidden group"
                  >
                    <img
                      src={image.url}
                      alt={`Product image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />

                    <div className="absolute top-2 left-2 rounded-md bg-black/70 text-white px-2 py-1 text-[10px] font-medium">
                      Existing
                    </div>

                    {index === 0 && (
                      <div className="absolute bottom-2 left-2 rounded-md bg-white/90 text-black px-2 py-1 text-[10px] font-medium">
                        Main Image
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white text-red-600 shadow-sm flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                      title="Remove image"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                {/* Newly added images */}
                {newImages.map((image, index) => (
                  <div
                    key={image.id}
                    className="relative aspect-square rounded-xl border border-green-200 bg-green-50 overflow-hidden group"
                  >
                    <img
                      src={image.preview}
                      alt={`New image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />

                    <div className="absolute top-2 left-2 rounded-md bg-green-600 text-white px-2 py-1 text-[10px] font-medium">
                      New
                    </div>

                    <button
                      type="button"
                      onClick={() => removeNewImage(image.id)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white text-red-600 shadow-sm flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                      title="Remove image"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                {/* Upload tile */}
                {totalImages < MAX_IMAGES && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 hover:bg-neutral-100 hover:border-neutral-400 flex flex-col items-center justify-center gap-2 transition"
                  >
                    <div className="w-10 h-10 rounded-full bg-white border border-neutral-200 flex items-center justify-center">
                      <Upload size={17} className="text-neutral-600" />
                    </div>

                    <span className="text-xs font-medium text-neutral-600">
                      Add Image
                    </span>
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageSelect}
                className="hidden"
              />

              <div className="mt-4 flex items-start gap-2 text-xs text-neutral-500 bg-neutral-50 rounded-lg p-3">
                <Info size={15} className="shrink-0 mt-0.5" />
                <p>
                  Existing images are retained unless you remove them. New images
                  will be uploaded when you save your changes.
                </p>
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 py-5 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-neutral-100 flex items-center justify-center">
                  <DollarSign size={17} />
                </div>

                <div>
                  <h2 className="font-semibold text-neutral-900">
                    Pricing
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Update product pricing
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Regular Price (৳) <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                    ৳
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    required
                    placeholder="0.00"
                    className="w-full rounded-xl border border-neutral-200 pl-9 pr-4 py-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Sale Price (৳)
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                    ৳
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={salePrice}
                    onChange={(event) => setSalePrice(event.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-neutral-200 pl-9 pr-4 py-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/5"
                  />
                </div>

                <p className="text-xs text-neutral-400 mt-2">
                  Leave empty if this product has no discount.
                </p>
              </div>

              {price && salePrice && Number(salePrice) < Number(price) && (
                <div className="sm:col-span-2 rounded-xl bg-green-50 border border-green-100 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-green-700 font-medium">
                      Discount preview
                    </span>

                    <span className="text-sm font-bold text-green-700">
                      {Math.round(
                        ((Number(price) - Number(salePrice)) /
                          Number(price)) *
                          100
                      )}
                      % OFF
                    </span>
                  </div>

                  <p className="text-xs text-green-600 mt-1">
                    Customer price: ৳{formatPrice(salePrice)} · Regular price:
                    ৳{formatPrice(price)}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Sizes */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 py-5 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-neutral-100 flex items-center justify-center">
                  <Shirt size={17} />
                </div>

                <div>
                  <h2 className="font-semibold text-neutral-900">
                    Available Sizes
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Select sizes available for this product
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SIZES.map((size) => {
                  const selected = sizes.includes(size);

                  return (
                    <button
                      type="button"
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`min-w-14 px-4 py-3 rounded-xl border text-sm font-medium transition ${
                        selected
                          ? "bg-black border-black text-white"
                          : "bg-white border-neutral-200 text-neutral-700 hover:border-neutral-400"
                      }`}
                    >
                      {selected && <Check size={13} className="inline mr-1" />}
                      {size}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-neutral-400 mt-4">
                {sizes.length} size{sizes.length !== 1 ? "s" : ""} selected
              </p>
            </div>
          </section>

          {/* Colors */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 py-5 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-neutral-100 flex items-center justify-center">
                  <Palette size={17} />
                </div>

                <div>
                  <h2 className="font-semibold text-neutral-900">
                    Product Colors
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Choose available colors
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap gap-3">
                {PRESET_COLORS.map((color) => {
                  const selected = colors.some(
                    (item) =>
                      item.name.toLowerCase() === color.name.toLowerCase()
                  );

                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => togglePresetColor(color)}
                      className={`flex items-center gap-2 rounded-full border px-3 py-2 transition ${
                        selected
                          ? "border-black bg-neutral-100"
                          : "border-neutral-200 hover:border-neutral-400"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full border border-black/10 ${
                          color.hex === "#FFFFFF" ? "ring-1 ring-neutral-300" : ""
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />

                      <span className="text-xs font-medium">{color.name}</span>

                      {selected && <Check size={13} />}
                    </button>
                  );
                })}
              </div>

              {/* Custom color */}
              <div className="rounded-xl border border-neutral-200 p-4">
                <p className="text-sm font-medium text-neutral-700 mb-3">
                  Add custom color
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    value={customColorName}
                    onChange={(event) =>
                      setCustomColorName(event.target.value)
                    }
                    placeholder="Color name"
                    className="flex-1 rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-black"
                  />

                  <div className="flex items-center gap-2 border border-neutral-200 rounded-lg px-3">
                    <input
                      type="color"
                      value={customColorHex}
                      onChange={(event) =>
                        setCustomColorHex(event.target.value)
                      }
                      className="w-8 h-8 cursor-pointer border-0 bg-transparent"
                    />

                    <span className="text-xs text-neutral-500">
                      {customColorHex.toUpperCase()}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={addCustomColor}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-neutral-900 text-white px-4 py-2.5 text-sm hover:bg-neutral-700"
                  >
                    <Plus size={15} />
                    Add
                  </button>
                </div>
              </div>

              {/* Selected colors */}
              {colors.length > 0 && (
                <div>
                  <p className="text-xs text-neutral-500 mb-2">
                    Selected colors
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {colors.map((color, index) => (
                      <div
                        key={`${color.name}-${index}`}
                        className="flex items-center gap-2 rounded-lg bg-neutral-100 border border-neutral-200 pl-2 pr-1 py-1"
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/10"
                          style={{ backgroundColor: color.hex }}
                        />

                        <span className="text-xs font-medium">
                          {color.name}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeColor(color.name)}
                          className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-neutral-200 text-neutral-500"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-100">
              <h2 className="font-semibold text-neutral-900">
                Product Status
              </h2>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-3 text-sm outline-none focus:border-black"
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>

                <p className="text-xs text-neutral-400 mt-2">
                  Active products can appear on your storefront.
                </p>
              </div>

              <div className="border-t border-neutral-100 pt-4">
                <button
                  type="button"
                  onClick={() => setFeatured((current) => !current)}
                  className={`w-full flex items-center justify-between gap-3 rounded-xl border p-4 transition ${
                    featured
                      ? "border-amber-200 bg-amber-50"
                      : "border-neutral-200 bg-white hover:bg-neutral-50"
                  }`}
                >
                  <div className="flex items-center gap-3 text-left">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        featured
                          ? "bg-amber-100 text-amber-600"
                          : "bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      <Star
                        size={17}
                        fill={featured ? "currentColor" : "none"}
                      />
                    </div>

                    <div>
                      <p className="text-sm font-medium text-neutral-800">
                        Featured Product
                      </p>

                      <p className="text-xs text-neutral-500 mt-1">
                        Show in featured section
                      </p>
                    </div>
                  </div>

                  <div
                    className={`w-10 h-6 rounded-full p-1 transition ${
                      featured ? "bg-amber-500" : "bg-neutral-300"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                        featured ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </div>
                </button>
              </div>
            </div>
          </section>

          {/* Inventory */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <Layers3 size={17} className="text-neutral-500" />
                <h2 className="font-semibold text-neutral-900">
                  Inventory
                </h2>
              </div>
            </div>

            <div className="p-5">
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Total Stock <span className="text-red-500">*</span>
              </label>

              <input
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                required
                className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/5"
              />

              <div className="mt-3 rounded-xl bg-neutral-50 border border-neutral-100 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-500">Inventory status</span>

                  <span
                    className={`font-semibold ${
                      Number(stock) > 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {Number(stock) > 0 ? "In Stock" : "Out of Stock"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Product Preview */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <Eye size={17} className="text-neutral-500" />
                <h2 className="font-semibold text-neutral-900">
                  Product Summary
                </h2>
              </div>
            </div>

            <div className="p-5">
              <div className="flex gap-3">
                <div className="w-20 h-20 rounded-xl bg-neutral-100 border border-neutral-200 overflow-hidden shrink-0">
                  {existingImages[0]?.url || newImages[0]?.preview ? (
                    <img
                      src={newImages[0]?.preview || existingImages[0]?.url}
                      alt={name || "Product"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-400">
                      <Box size={24} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-neutral-900 line-clamp-2">
                    {name || "Product Name"}
                  </p>

                  <p className="text-xs text-neutral-500 mt-1">
                    {category || "Category"}
                  </p>

                  <p className="text-xs text-neutral-400 mt-1">
                    SKU: {sku || "—"}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-neutral-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-500">Price</span>

                  <div className="text-right">
                    {salePrice && Number(salePrice) < Number(price) ? (
                      <>
                        <p className="text-sm font-bold text-neutral-900">
                          ৳{formatPrice(salePrice)}
                        </p>

                        <p className="text-xs text-neutral-400 line-through">
                          ৳{formatPrice(price)}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm font-bold text-neutral-900">
                        ৳{formatPrice(price)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-neutral-500">Stock</span>
                  <span className="text-xs font-medium text-neutral-800">
                    {stock || 0} units
                  </span>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-neutral-500">Status</span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      status === "active"
                        ? "bg-green-50 text-green-700"
                        : status === "draft"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Save button */}
          <button
            type="submit"
            form="edit-product-form"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-black text-white py-3.5 px-5 font-semibold text-sm hover:bg-neutral-800 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-sm"
          >
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Updating Product...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Product Changes
              </>
            )}
          </button>

          <p className="text-center text-xs text-neutral-400">
            Changes will be saved to your product database.
          </p>
        </div>
      </form>
    </div>
  );
}
