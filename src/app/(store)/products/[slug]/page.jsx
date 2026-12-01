"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  RotateCcw,
  ShieldCheck,
  Star,
  MessageCircle,
  Send,
  X,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const CART_STORAGE_KEY = "velor-cart";

// নিজের WhatsApp নম্বর বসাবে (880 দিয়ে শুরু, + ছাড়া)
const WHATSAPP_NUMBER = "8801XXXXXXXXX";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85";

// ========================================
// HELPERS
// ========================================

function getProductId(product) {
  return product?._id || product?.id || product?.productId || "";
}

function getProductImages(product) {
  const raw = product?.images || product?.image || [];
  const images = Array.isArray(raw) ? raw : [raw];

  const result = images
    .map((image) =>
      typeof image === "string"
        ? image
        : image?.url || image?.src || image?.imageUrl || ""
    )
    .filter(Boolean);

  return result.length ? result : [FALLBACK_IMAGE];
}

function getPrice(product) {
  return Number(product?.price || 0);
}

function getSalePrice(product) {
  const sale = Number(product?.salePrice || product?.sale_price || 0);
  const price = getPrice(product);

  return sale > 0 && sale < price ? sale : price;
}

function getDiscount(product) {
  const price = getPrice(product);
  const sale = getSalePrice(product);

  return price > sale && price > 0
    ? Math.round(((price - sale) / price) * 100)
    : 0;
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function getCategory(category) {
  if (typeof category === "string") return category;

  return (
    category?.name ||
    category?.title ||
    category?.slug ||
    category?.categoryName ||
    "Fashion"
  );
}

function getCategoryKey(product) {
  const category = product?.category;

  if (typeof category === "string") {
    return normalizeText(category);
  }

  return normalizeText(
    category?.slug ||
      category?.name ||
      category?.title ||
      category?._id ||
      category?.id ||
      product?.categoryName ||
      product?.categorySlug ||
      ""
  );
}

function getOptions(values) {
  if (!Array.isArray(values)) return [];

  return values
    .map((item) =>
      typeof item === "string"
        ? item
        : item?.name || item?.value || item?.size || item?.color || ""
    )
    .filter(Boolean);
}

function getSizes(product) {
  const sizes = getOptions(product?.sizes);

  if (sizes.length) return sizes;

  return [
    ...new Set(
      (product?.variants || [])
        .map((variant) => variant?.size)
        .filter(Boolean)
    ),
  ];
}

function getColors(product) {
  const colors = getOptions(product?.colors);

  if (colors.length) return colors;

  return [
    ...new Set(
      (product?.variants || [])
        .map((variant) => variant?.color)
        .filter(Boolean)
    ),
  ];
}

function getStock(product, size, color) {
  if (!product) return 0;

  const variants = product?.variants || [];

  if (variants.length && (size || color)) {
    const matchingVariants = variants.filter(
      (item) =>
        (!size || item.size === size) &&
        (!color || item.color === color)
    );

    if (matchingVariants.length) {
      return matchingVariants.reduce(
        (total, item) => total + Number(item.stock || 0),
        0
      );
    }

    return 0;
  }

  return Number(product?.stock || 0);
}

function getColorHex(color) {
  const colors = {
    black: "#111111",
    white: "#FFFFFF",
    red: "#DC2626",
    blue: "#2563EB",
    navy: "#1E3A8A",
    green: "#16A34A",
    olive: "#65733A",
    beige: "#D6C4A5",
    cream: "#F5F0E6",
    gray: "#9CA3AF",
    grey: "#9CA3AF",
    brown: "#78350F",
    pink: "#EC4899",
    yellow: "#EAB308",
    orange: "#F97316",
    purple: "#9333EA",
  };

  return colors[normalizeText(color)] || null;
}

function normalizeResponse(data) {
  return data?.product || data?.data?.product || null;
}

function getProductList(data) {
  const result =
    data?.products ||
    data?.data?.products ||
    data?.data ||
    [];

  return Array.isArray(result) ? result : [];
}

// ========================================
// SIZE GUIDE MODAL
// ========================================

function SizeGuideModal({ open, onClose }) {
  const sizeData = [
    { size: "XS", chestIn: 34, chestCm: 86, waistIn: 28, waistCm: 71 },
    { size: "S", chestIn: 36, chestCm: 91, waistIn: 30, waistCm: 76 },
    { size: "M", chestIn: 38, chestCm: 97, waistIn: 32, waistCm: 81 },
    { size: "L", chestIn: 40, chestCm: 102, waistIn: 34, waistCm: 86 },
    { size: "XL", chestIn: 42, chestCm: 107, waistIn: 36, waistCm: 91 },
    { size: "XXL", chestIn: 44, chestCm: 112, waistIn: 38, waistCm: 97 },
    { size: "XXXL", chestIn: 46, chestCm: 117, waistIn: 40, waistCm: 102 },
  ];

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-0 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[100dvh] w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl sm:max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.25em] text-gray-400">
              VELOR OUTFITS
            </p>

            <h2 className="mt-1 text-lg font-semibold tracking-tight text-gray-900 sm:text-xl">
              Size Guide
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="flex h-9 w-9 items-center justify-center border border-gray-200 transition hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-7">
          <div className="mb-5 flex items-start gap-3 bg-gray-50 p-4">
            <div className="shrink-0 text-gray-600">
              <RulerIcon />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Standard Body Measurement
              </h3>

              <p className="mt-1 text-xs leading-5 text-gray-500">
                Use this general size guide to help select your preferred size.
                Measurements may vary slightly depending on the product and fit.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-gray-200">
            <table className="w-full min-w-[540px] border-collapse text-center text-sm">
              <thead>
                <tr className="bg-black text-white">
                  <th className="px-3 py-3 font-medium">Size</th>
                  <th className="px-3 py-3 font-medium">Chest (in)</th>
                  <th className="px-3 py-3 font-medium">Chest (cm)</th>
                  <th className="px-3 py-3 font-medium">Waist (in)</th>
                  <th className="px-3 py-3 font-medium">Waist (cm)</th>
                </tr>
              </thead>

              <tbody>
                {sizeData.map((item, index) => (
                  <tr
                    key={item.size}
                    className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="border-b border-gray-100 px-3 py-3 font-semibold text-gray-900">
                      {item.size}
                    </td>

                    <td className="border-b border-gray-100 px-3 py-3 text-gray-600">
                      {item.chestIn}
                    </td>

                    <td className="border-b border-gray-100 px-3 py-3 text-gray-600">
                      {item.chestCm}
                    </td>

                    <td className="border-b border-gray-100 px-3 py-3 text-gray-600">
                      {item.waistIn}
                    </td>

                    <td className="border-b border-gray-100 px-3 py-3 text-gray-600">
                      {item.waistCm}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-7">
            <h3 className="text-sm font-semibold text-gray-900">
              How to Measure
            </h3>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="border border-gray-200 p-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center bg-gray-100 text-xs font-semibold">
                    01
                  </span>

                  <h4 className="text-sm font-semibold">Chest</h4>
                </div>

                <p className="mt-2 text-xs leading-5 text-gray-500">
                  Measure around the fullest part of your chest. Keep the
                  measuring tape level and comfortably snug without pulling it
                  too tight.
                </p>
              </div>

              <div className="border border-gray-200 p-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center bg-gray-100 text-xs font-semibold">
                    02
                  </span>

                  <h4 className="text-sm font-semibold">Waist</h4>
                </div>

                <p className="mt-2 text-xs leading-5 text-gray-500">
                  Measure around your natural waistline. Keep the tape relaxed
                  and straight.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 border-l-2 border-black bg-gray-50 p-4">
            <h4 className="text-sm font-semibold text-gray-900">Size Tip</h4>

            <p className="mt-1 text-xs leading-5 text-gray-600">
              If your measurements fall between two sizes, choose the larger
              size for a more relaxed fit. For a closer fit, consider the
              smaller size.
            </p>
          </div>

          <p className="mt-5 text-[11px] leading-5 text-gray-400">
            This is a general reference size chart. Actual measurements may vary
            depending on the product, fabric, design, and manufacturing.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-6 flex w-full items-center justify-center bg-black px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-gray-800"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}

// ========================================
// RULER ICON
// ========================================

function RulerIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m21.3 8.7-6-6a2 2 0 0 0-2.8 0l-10 10a2 2 0 0 0 0 2.8l6 6a2 2 0 0 0 2.8 0l10-10a2 2 0 0 0 0-2.8Z" />
      <path d="m7.5 7.5 2 2" />
      <path d="m10.5 4.5 2 2" />
      <path d="m4.5 10.5 2 2" />
      <path d="m13.5 13.5 2 2" />
      <path d="m16.5 10.5 2 2" />
    </svg>
  );
}

// ========================================
// RELATED PRODUCT CARD
// ========================================

function RelatedProductCard({ product }) {
  const image = getProductImages(product)[0];
  const price = getPrice(product);
  const sale = getSalePrice(product);

  const href = `/products/${product.slug || getProductId(product)}`;

  return (
    <Link href={href} className="group block">
      <div className="relative overflow-hidden bg-gray-100">
        <div className="aspect-[3/4]">
          <img
            src={image}
            alt={product.name || "Product"}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
        </div>

        {getDiscount(product) > 0 && (
          <span className="absolute left-2 top-2 bg-black px-2 py-1 text-[10px] text-white">
            -{getDiscount(product)}%
          </span>
        )}
      </div>

      <div className="pt-2">
        <h3 className="line-clamp-1 text-sm font-medium">
          {product.name}
        </h3>

        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">
            ৳{formatPrice(sale)}
          </span>

          {sale < price && (
            <span className="text-xs text-gray-400 line-through">
              ৳{formatPrice(price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

// ========================================
// REVIEWS
// ========================================

function ReviewsSection({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const averageRating = reviews.length
    ? (
        reviews.reduce((sum, item) => sum + item.rating, 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim() || !reviewText.trim()) return;

    const newReview = {
      id: Date.now(),
      productId,
      name: name.trim(),
      rating,
      comment: reviewText.trim(),
      date: new Date().toLocaleDateString("en-BD"),
    };

    setReviews((current) => [newReview, ...current]);
    setName("");
    setReviewText("");
    setRating(5);
    setSubmitted(true);
  };

  return (
    <section
      id="reviews"
      className="scroll-mt-24 border-t border-gray-200 pt-8"
    >
      <div className="grid gap-6 md:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
            Customer Feedback
          </p>

          <h2 className="mt-2 text-2xl font-semibold">
            Reviews & Ratings
          </h2>

          <div className="mt-5 flex items-center gap-3">
            <span className="text-4xl font-semibold">
              {averageRating}
            </span>

            <div>
              <div className="flex gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    fill={
                      Number(averageRating) >= star
                        ? "currentColor"
                        : "none"
                    }
                  />
                ))}
              </div>

              <p className="mt-1 text-xs text-gray-500">
                {reviews.length}{" "}
                {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-gray-500">
            Share your experience about product quality, fitting,
            comfort and delivery.
          </p>
        </div>

        <div className="border border-gray-200 p-5 sm:p-6">
          <h3 className="text-base font-semibold">
            Write a Review
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Share your experience with this product.
          </p>

          {submitted && (
            <div className="mt-4 flex items-center gap-2 bg-green-50 p-3 text-sm text-green-700">
              <Check size={16} />
              Review added to this page preview.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-medium">
                Your Rating
              </label>

              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} stars`}
                    className="p-1"
                  >
                    <Star
                      size={22}
                      className={
                        value <= rating
                          ? "text-amber-400"
                          : "text-gray-300"
                      }
                      fill={value <= rating ? "currentColor" : "none"}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium">
                Your Name
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
                className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium">
                Your Review
              </label>

              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="How was this product?"
                required
                rows={4}
                className="w-full resize-none border border-gray-200 px-3 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            <button
              type="submit"
              className="flex h-11 w-full items-center justify-center gap-2 bg-black text-sm font-medium text-white transition hover:bg-gray-800"
            >
              Submit Review
              <Send size={15} />
            </button>
          </form>

          <p className="mt-3 text-[11px] leading-5 text-gray-400">
            Reviews are currently temporary page data. Backend
            storage and moderation can be added later.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="mb-5 text-lg font-semibold">
          Customer Reviews ({reviews.length})
        </h3>

        {reviews.length === 0 ? (
          <div className="border border-dashed border-gray-300 py-10 text-center">
            <Star
              className="mx-auto mb-3 text-gray-300"
              size={30}
            />

            <p className="text-sm font-medium">
              No reviews yet
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Be the first to review this product.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="border-b border-gray-100 pb-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">
                    {review.name}
                  </p>

                  <span className="text-xs text-gray-400">
                    {review.date}
                  </span>
                </div>

                <div className="mt-2 flex gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={14}
                      fill={
                        star <= review.rating
                          ? "currentColor"
                          : "none"
                      }
                    />
                  ))}
                </div>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {review.comment}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ========================================
// MAIN PRODUCT DETAILS PAGE
// ========================================

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug;

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  // ========================================
  // WISHLIST STATE
  // ========================================

  const [favorite, setFavorite] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistFeedback, setWishlistFeedback] = useState("");

  // CART STATE
  const [cartMessage, setCartMessage] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);

  // SIZE GUIDE MODAL STATE
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // ========================================
  // FETCH PRODUCT + CATEGORY PRODUCTS
  // ========================================

  useEffect(() => {
    if (!slug) return;

    let cancelled = false;

    async function loadProduct() {
      setLoading(true);
      setError("");

      try {
        let currentProduct = null;

        const isObjectId = /^[a-f\d]{24}$/i.test(String(slug));

        // First try direct ID request
        if (isObjectId) {
          const response = await fetch(
            `${API_URL}/api/v1/products/${slug}`
          );

          const data = await response.json();

          if (response.ok) {
            currentProduct = normalizeResponse(data);
          }
        }

        // Slug fallback
        if (!currentProduct) {
          const response = await fetch(
            `${API_URL}/api/v1/products?limit=100`
          );

          const data = await response.json();

          currentProduct = getProductList(data).find(
            (item) =>
              String(item.slug) === String(slug) ||
              String(item._id) === String(slug) ||
              String(item.id) === String(slug)
          );
        }

        if (!currentProduct) {
          throw new Error("Product not found.");
        }

        if (cancelled) return;

        setProduct(currentProduct);

        // Fetch other products from the same category
        const relatedResponse = await fetch(
          `${API_URL}/api/v1/products?limit=100`
        );

        const relatedData = await relatedResponse.json();
        const list = getProductList(relatedData);

        const currentId = getProductId(currentProduct);
        const currentCategoryKey = getCategoryKey(currentProduct);

        const related = list
          .filter(
            (item) =>
              String(getProductId(item)) !== String(currentId) &&
              item.status !== "inactive"
          )
          .filter((item) => {
            const itemCategoryKey = getCategoryKey(item);

            return (
              itemCategoryKey &&
              currentCategoryKey &&
              itemCategoryKey === currentCategoryKey
            );
          })
          .slice(0, 4);

        if (!cancelled) {
          setRelatedProducts(related);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Product load failed.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // ========================================
  // LOAD WISHLIST STATUS FROM BACKEND
  // ========================================

  useEffect(() => {
    if (!product) return;

    const productId = getProductId(product);

    if (!productId) return;

    let cancelled = false;

    async function loadWishlistStatus() {
      try {
        const response = await fetch(
          `${API_URL}/api/v1/wishlist`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        // Guest user - wishlist requires login
        if (response.status === 401) {
          if (!cancelled) {
            setFavorite(false);
          }
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load wishlist."
          );
        }

        const productIds =
          data?.wishlist?.productIds ||
          data?.data?.wishlist?.productIds ||
          [];

        const isFavorite = productIds.some(
          (id) => String(id) === String(productId)
        );

        if (!cancelled) {
          setFavorite(isFavorite);
        }
      } catch (error) {
        console.error("Wishlist status error:", error);

        if (!cancelled) {
          setFavorite(false);
        }
      }
    }

    loadWishlistStatus();

    return () => {
      cancelled = true;
    };
  }, [product]);

  // ========================================
  // TOGGLE WISHLIST
  // ========================================

  const handleWishlistToggle = useCallback(async () => {
    if (!product || wishlistLoading) return;

    const productId = getProductId(product);

    if (!productId) {
      setWishlistFeedback("Product ID not found.");
      return;
    }

    setWishlistLoading(true);
    setWishlistFeedback("");

    try {
      const method = favorite ? "DELETE" : "POST";

      const response = await fetch(
        `${API_URL}/api/v1/wishlist/${productId}`,
        {
          method,
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      // Login required
      if (response.status === 401) {
        const callbackURL =
          window.location.pathname + window.location.search;

        router.push(
          `/login?callbackURL=${encodeURIComponent(callbackURL)}`
        );

        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Wishlist request failed."
        );
      }

      if (method === "POST") {
        setFavorite(true);
        setWishlistFeedback("Added to your wishlist.");
      } else {
        setFavorite(false);
        setWishlistFeedback("Removed from your wishlist.");
      }
    } catch (error) {
      console.error("Wishlist toggle error:", error);

      setWishlistFeedback(
        error.message || "Unable to update wishlist."
      );
    } finally {
      setWishlistLoading(false);
    }
  }, [product, favorite, wishlistLoading, router]);

  // ========================================
  // PRODUCT DATA
  // ========================================

  const images = useMemo(
    () => getProductImages(product),
    [product]
  );

  const sizes = useMemo(
    () => getSizes(product),
    [product]
  );

  const colors = useMemo(
    () => getColors(product),
    [product]
  );

  const price = getPrice(product);
  const salePrice = getSalePrice(product);
  const discount = getDiscount(product);

  const stock = getStock(product, selectedSize, selectedColor);

  const category = getCategory(product?.category);

  const hasSizes = sizes.length > 0;
  const hasColors = colors.length > 0;
  const outOfStock = stock <= 0;

  // Reset selections when product changes
  useEffect(() => {
    if (!product) return;

    setActiveImage(0);
    setSelectedSize("");
    setSelectedColor("");
    setQuantity(1);
    setCartMessage("");
    setWishlistFeedback("");
  }, [product]);

  // ========================================
  // VALIDATION
  // ========================================

  const validate = useCallback(() => {
    if (hasSizes && !selectedSize) {
      setCartMessage("Please select a size.");
      return false;
    }

    if (hasColors && !selectedColor) {
      setCartMessage("Please select a color.");
      return false;
    }

    if (stock <= 0) {
      setCartMessage("This product is out of stock.");
      return false;
    }

    if (quantity > stock) {
      setCartMessage(`Only ${stock} items available.`);
      return false;
    }

    setCartMessage("");
    return true;
  }, [
    hasSizes,
    hasColors,
    selectedSize,
    selectedColor,
    stock,
    quantity,
  ]);

  // ========================================
  // ADD TO CART
  // ========================================

// ========================================
// ADD TO CART - UPDATED
// Same product + size + color = quantity increase
// ========================================

const handleAddToCart = useCallback(() => {
  if (!product || !validate()) return false;

  setAddingToCart(true);
  setCartMessage("");

  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    const parsedCart = savedCart ? JSON.parse(savedCart) : [];

    // Support both array and { items: [] } cart formats
    const safeCart = Array.isArray(parsedCart)
      ? parsedCart
      : Array.isArray(parsedCart?.items)
        ? parsedCart.items
        : [];

    const productId = String(getProductId(product));

    // Unique key for product + size + color
    const cartItemKey = [
      productId,
      normalizeText(selectedSize),
      normalizeText(selectedColor),
    ].join("-");

    // Find same product with same selected size and color
const existingIndex = safeCart.findIndex((item) => {
  const existingProductId = String(
    item.productId || item._id || item.id || ""
  );

  return (
    existingProductId === productId &&
    normalizeText(item.size) === normalizeText(selectedSize) &&
    normalizeText(item.color) === normalizeText(selectedColor)
  );
});

    // Existing item: increase quantity
    if (existingIndex !== -1) {
      const existingItem = safeCart[existingIndex];

      const currentQuantity = Number(
        existingItem.quantity ?? existingItem.qty ?? 0
      );

      const newQuantity = currentQuantity + quantity;

      if (newQuantity > stock) {
        setCartMessage(
          `Maximum available stock for this variant is ${stock}.`
        );
        return false;
      }

      safeCart[existingIndex] = {
        ...existingItem,
        cartItemKey,
        quantity: newQuantity,
        qty: newQuantity,
        stock,
      };
    } else {
      // New cart item
      if (quantity > stock) {
        setCartMessage(`Only ${stock} items available.`);
        return false;
      }

      safeCart.push({
        cartItemKey,
        productId,
        name: product.name,
        slug: product.slug,
        image: images[0],
        price,
        salePrice,
        quantity,
        qty: quantity,
        size: selectedSize,
        color: selectedColor,
        stock,
      });
    }

    // Save updated cart
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(safeCart)
    );

    // Update Navbar and other cart listeners
    window.dispatchEvent(
      new Event("velor-cart-updated")
    );

    setCartMessage(
      `${quantity} item${quantity > 1 ? "s" : ""} added to cart successfully!`
    );

    return true;
  } catch (error) {
    console.error("Add to cart error:", error);

    setCartMessage("Unable to add product to cart.");
    return false;
  } finally {
    setAddingToCart(false);
  }
}, [
  product,
  validate,
  selectedSize,
  selectedColor,
  quantity,
  stock,
  images,
  price,
  salePrice,
]);

  // ========================================
  // BUY NOW
  // ========================================

  const handleBuyNow = () => {
    const success = handleAddToCart();

    if (success) {
      router.push("/checkout");
    }
  };

  // ========================================
  // WHATSAPP ORDER
  // ========================================

  const handleWhatsAppOrder = () => {
    if (!product || !validate()) return;

    if (WHATSAPP_NUMBER.includes("X")) {
      setCartMessage(
        "Please set your WhatsApp number in the page code first."
      );
      return;
    }

    const total = salePrice * quantity;

    const productUrl =
      typeof window !== "undefined"
        ? window.location.href
        : "";

    const message = [
      "Assalamu Alaikum, I want to order this product.",
      "",
      `Product: ${product.name}`,
      `Product ID: ${getProductId(product)}`,
      `Price: ৳${formatPrice(salePrice)}`,
      selectedSize ? `Size: ${selectedSize}` : "",
      selectedColor ? `Color: ${selectedColor}` : "",
      `Quantity: ${quantity}`,
      `Total: ৳${formatPrice(total)}`,
      `Product Link: ${productUrl}`,
      "",
      "Please confirm my order.",
    ]
      .filter(Boolean)
      .join("\n");

    const whatsappUrl =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="mx-auto aspect-[4/5] w-full max-w-[520px] animate-pulse bg-gray-100" />

          <div className="space-y-4">
            <div className="h-5 w-32 animate-pulse bg-gray-100" />
            <div className="h-8 w-3/4 animate-pulse bg-gray-100" />
            <div className="h-6 w-40 animate-pulse bg-gray-100" />
            <div className="h-12 animate-pulse bg-gray-100" />
            <div className="h-12 animate-pulse bg-gray-100" />
          </div>
        </div>
      </main>
    );
  }

  // ========================================
  // ERROR
  // ========================================

  if (error || !product) {
    return (
      <main className="flex min-h-[55vh] items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">
            Product Not Found
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {error || "This product could not be found."}
          </p>

          <Link
            href="/products"
            className="mt-5 inline-flex items-center gap-2 bg-black px-5 py-3 text-sm text-white"
          >
            <ArrowLeft size={16} />
            All Products
          </Link>
        </div>
      </main>
    );
  }

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <div className="mx-auto max-w-[1280px] px-4 pb-12 pt-4 sm:px-6 lg:px-8">

        {/* BREADCRUMB */}

        <nav className="mb-4 flex items-center gap-2 overflow-hidden text-xs text-gray-500">
          <Link href="/" className="shrink-0 hover:text-black">
            Home
          </Link>

          <ChevronRight size={13} />

          <Link href="/products" className="shrink-0 hover:text-black">
            Products
          </Link>

          <ChevronRight size={13} />

          <span className="truncate text-gray-900">
            {product.name}
          </span>
        </nav>

        {/* PRODUCT SECTION */}

        <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">

          {/* IMAGE GALLERY */}

          <div className="mx-auto w-full max-w-[560px]">

            {/* MAIN IMAGE */}

            <div className="relative mx-auto max-w-[460px] overflow-hidden bg-gray-50">
              <div className="aspect-[4/5] max-h-[560px]">
                <img
                  key={activeImage}
                  src={images[activeImage] || FALLBACK_IMAGE}
                  alt={product.name}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />
              </div>

              {/* DISCOUNT */}

              {discount > 0 && (
                <span className="absolute left-3 top-3 bg-black px-2.5 py-1.5 text-[10px] font-semibold text-white">
                  -{discount}% OFF
                </span>
              )}

              {/* PREVIOUS IMAGE */}

              {images.length > 1 && (
                <button
                  onClick={() =>
                    setActiveImage((current) =>
                      current === 0
                        ? images.length - 1
                        : current - 1
                    )
                  }
                  className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow"
                  aria-label="Previous image"
                >
                  <ArrowLeft size={15} />
                </button>
              )}

              {/* NEXT IMAGE */}

              {images.length > 1 && (
                <button
                  onClick={() =>
                    setActiveImage((current) =>
                      current === images.length - 1
                        ? 0
                        : current + 1
                    )
                  }
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow"
                  aria-label="Next image"
                >
                  <ArrowRight size={15} />
                </button>
              )}

              {/* IMAGE COUNTER */}

              <span className="absolute bottom-3 right-3 bg-white/90 px-2.5 py-1 text-[10px]">
                {activeImage + 1} / {images.length}
              </span>
            </div>

            {/* THUMBNAILS */}

            {images.length > 1 && (
              <div className="mt-3">
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      onClick={() => setActiveImage(index)}
                      className={`relative w-[64px] shrink-0 overflow-hidden border sm:w-[72px] ${
                        activeImage === index
                          ? "border-black"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="aspect-[3/4]">
                        <img
                          src={image}
                          alt={`${product.name} image ${index + 1}`}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                        />
                      </div>

                      {activeImage === index && (
                        <span className="absolute inset-0 border-2 border-black" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* PRODUCT INFORMATION */}

          <div className="min-w-0 lg:sticky lg:top-20">

            {/* CATEGORY + WISHLIST */}

            <div className="flex items-center justify-between">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gray-500 sm:text-xs">
                {category}
              </p>

              {/* BACKEND WISHLIST HEART */}

              <button
                type="button"
                onClick={handleWishlistToggle}
                disabled={wishlistLoading}
                className={`flex h-9 w-9 items-center justify-center border transition-all duration-200 ${
                  favorite
                    ? "border-red-200 bg-red-50"
                    : "border-gray-200 hover:border-black"
                } ${
                  wishlistLoading
                    ? "cursor-wait opacity-60"
                    : "cursor-pointer"
                }`}
                aria-label={
                  favorite
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                aria-pressed={favorite}
                title={
                  favorite
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
              >
                <Heart
                  size={17}
                  className={`transition-colors duration-200 ${
                    favorite
                      ? "fill-red-500 text-red-500"
                      : "text-gray-700"
                  }`}
                />
              </button>
            </div>

            {/* WISHLIST FEEDBACK */}

            {wishlistFeedback && (
              <p
                className={`mt-2 text-xs ${
                  wishlistFeedback.includes("Added") ||
                  wishlistFeedback.includes("Removed")
                    ? "text-green-600"
                    : "text-red-600"
                }`}
                role="status"
              >
                {wishlistFeedback}
              </p>
            )}

            {/* TITLE */}

            <h1 className="mt-2 text-xl font-semibold leading-tight sm:text-2xl lg:text-3xl">
              {product.name}
            </h1>

            {/* SKU */}

            {product.sku && (
              <p className="mt-1 text-[11px] text-gray-400">
                SKU: {product.sku}
              </p>
            )}

            {/* PRICE */}

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <span className="text-xl font-semibold sm:text-2xl">
                ৳{formatPrice(salePrice)}
              </span>

              {salePrice < price && (
                <>
                  <span className="text-sm text-gray-400 line-through">
                    ৳{formatPrice(price)}
                  </span>

                  <span className="bg-red-50 px-2 py-1 text-[10px] font-medium text-red-600">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            {/* STOCK */}

            <div className="mt-2">
              {outOfStock ? (
                <span className="text-xs font-medium text-red-600">
                  ● Out of Stock
                </span>
              ) : stock <= 5 ? (
                <span className="text-xs font-medium text-orange-600">
                  ● Only {stock} left
                </span>
              ) : (
                <span className="text-xs font-medium text-green-700">
                  ● In Stock
                </span>
              )}
            </div>

            {/* DESCRIPTION */}

            {product.description && (
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
                {product.description}
              </p>
            )}

            {/* COLORS */}

            {hasColors && (
              <div className="mt-4">
                <div className="mb-2 flex items-center gap-2 text-xs">
                  <span className="font-medium">Color:</span>
                  <span className="text-gray-500">
                    {selectedColor || "Choose color"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => {
                    const hex = getColorHex(color);

                    return (
                      <button
                        key={color}
                        onClick={() => {
                          setSelectedColor(color);
                          setQuantity(1);
                          setCartMessage("");
                        }}
                        title={color}
                        className={`flex h-8 min-w-8 items-center justify-center rounded-full border p-1 ${
                          selectedColor === color
                            ? "border-black"
                            : "border-gray-200"
                        }`}
                      >
                        {hex ? (
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full ${
                              normalizeText(color) === "white"
                                ? "border border-gray-200"
                                : ""
                            }`}
                            style={{ backgroundColor: hex }}
                          >
                            {selectedColor === color && (
                              <Check
                                size={13}
                                className={
                                  [
                                    "white",
                                    "cream",
                                    "beige",
                                    "yellow",
                                  ].includes(normalizeText(color))
                                    ? "text-black"
                                    : "text-white"
                                }
                              />
                            )}
                          </span>
                        ) : (
                          <span className="px-2 text-[10px]">
                            {color}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SIZE */}

            {hasSizes && (
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium">
                    Select Size
                  </span>

                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="text-[10px] text-gray-500 underline underline-offset-2 transition hover:text-black"
                  >
                    Size Guide
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                        setCartMessage("");
                      }}
                      className={`flex h-9 min-w-10 items-center justify-center border px-3 text-xs transition ${
                        selectedSize === size
                          ? "border-black bg-black text-white"
                          : "border-gray-200 hover:border-black"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUANTITY */}

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-medium">Quantity</span>

              <div className="flex h-9 items-center border border-gray-200">
                <button
                  onClick={() =>
                    setQuantity((q) => Math.max(1, q - 1))
                  }
                  disabled={quantity <= 1}
                  className="flex h-9 w-9 items-center justify-center disabled:opacity-30"
                >
                  <Minus size={14} />
                </button>

                <span className="min-w-8 text-center text-xs">
                  {quantity}
                </span>

                <button
                  onClick={() =>
                    setQuantity((q) => Math.min(stock, q + 1))
                  }
                  disabled={quantity >= stock}
                  className="flex h-9 w-9 items-center justify-center disabled:opacity-30"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* SUBTOTAL */}

            <div className="mt-2 flex items-center justify-between border-t border-gray-100 pt-2">
              <span className="text-xs text-gray-500">
                Subtotal
              </span>

              <span className="text-sm font-semibold">
                ৳{formatPrice(salePrice * quantity)}
              </span>
            </div>

            {/* CART FEEDBACK */}

        {cartMessage && (
  <p
    role="status"
    className={`mt-3 text-xs ${
      cartMessage.includes("successfully")
        ? "text-green-600"
        : "text-red-600"
    }`}
  >
    {cartMessage}
  </p>
)}

            {/* ACTION BUTTONS */}

            <div className="mt-4 grid gap-2">
              <button
                onClick={handleAddToCart}
                disabled={outOfStock || addingToCart}
                className="flex h-11 items-center justify-center gap-2 bg-black text-xs font-semibold uppercase tracking-wider text-white hover:bg-gray-800 disabled:bg-gray-300"
              >
                <ShoppingBag size={16} />
                {addingToCart ? "Adding..." : "Add to Cart"}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={outOfStock}
                className="flex h-11 items-center justify-center gap-2 border border-black text-xs font-semibold uppercase tracking-wider hover:bg-gray-50 disabled:opacity-40"
              >
                Buy Now
                <ArrowRight size={16} />
              </button>

              {/* WHATSAPP */}

              <button
                onClick={handleWhatsAppOrder}
                disabled={outOfStock}
                className="flex h-11 items-center justify-center gap-2 bg-[#25D366] text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#1eb956] disabled:opacity-40"
              >
                <MessageCircle size={17} />
                Order via WhatsApp
              </button>
            </div>

            {/* DELIVERY INFO */}

            <div className="mt-4 grid grid-cols-3 gap-2 border-y border-gray-100 py-3">
              <div className="flex flex-col items-center gap-1 text-center">
                <Truck size={17} className="text-gray-500" />
                <span className="text-[9px] leading-4 text-gray-500 sm:text-[10px]">
                  Nationwide Delivery
                </span>
              </div>

              <div className="flex flex-col items-center gap-1 text-center">
                <RotateCcw size={17} className="text-gray-500" />
                <span className="text-[9px] leading-4 text-gray-500 sm:text-[10px]">
                  Easy Return Policy
                </span>
              </div>

              <div className="flex flex-col items-center gap-1 text-center">
                <ShieldCheck size={17} className="text-gray-500" />
                <span className="text-[9px] leading-4 text-gray-500 sm:text-[10px]">
                  Secure Shopping
                </span>
              </div>
            </div>

            {/* PRODUCT META */}

            <div className="mt-3 space-y-1.5 text-xs">
              {product.brand && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Brand</span>
                  <span>{product.brand}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-gray-500">Category</span>
                <span>{category}</span>
              </div>

              {product.sku && (
                <div className="flex justify-between">
                  <span className="text-gray-500">SKU</span>
                  <span>{product.sku}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RELATED PRODUCTS */}

        {relatedProducts.length > 0 && (
          <section className="mt-10 border-t border-gray-200 pt-7">
            <div className="mb-5 flex items-end justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
                  You may also like
                </p>

                <h2 className="mt-1 text-xl font-semibold sm:text-2xl">
                  More from {category}
                </h2>
              </div>

              <Link
                href="/products"
                className="flex items-center gap-1 text-xs underline underline-offset-4"
              >
                View All
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <RelatedProductCard
                  key={getProductId(item)}
                  product={item}
                />
              ))}
            </div>
          </section>
        )}

        {/* REVIEWS */}

        <div className="mt-10">
          <ReviewsSection productId={getProductId(product)} />
        </div>
      </div>

      {/* SIZE GUIDE MODAL */}

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />
    </main>
  );
}
