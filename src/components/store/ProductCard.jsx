
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

// ========================================
// CONFIGURATION
// ========================================

export const NEW_ARRIVALS_DAYS = 60;

// ========================================
// FORMAT PRICE
// ========================================

export function formatPrice(price) {
  return `৳${Number(price || 0).toLocaleString("en-BD")}`;
}

// ========================================
// GET PRODUCT CATEGORY
// ========================================

export function getProductCategory(product) {
  const category = product?.category;

  if (typeof category === "string") {
    return category;
  }

  if (category && typeof category === "object") {
    return (
      category.name ||
      category.title ||
      category.label ||
      category.slug ||
      "FASHION"
    );
  }

  if (Array.isArray(product?.categories)) {
    const firstCategory = product.categories[0];

    if (typeof firstCategory === "string") {
      return firstCategory;
    }

    return (
      firstCategory?.name ||
      firstCategory?.title ||
      firstCategory?.label ||
      firstCategory?.slug ||
      "FASHION"
    );
  }

  return "FASHION";
}

// ========================================
// GET PRODUCT IMAGE
// ========================================

export function getProductImage(product) {
  const firstImage = product?.images?.[0];

  return (
    (typeof firstImage === "string" ? firstImage : null) ||
    firstImage?.url ||
    firstImage?.viewerUrl ||
    firstImage?.thumbnailUrl ||
    firstImage?.src ||
    product?.image?.url ||
    (typeof product?.image === "string" ? product.image : null) ||
    product?.thumbnail ||
    product?.thumbnailUrl ||
    product?.coverImage ||
    (getProductCategory(product).toLowerCase().includes("pant")
      ? "/images/categories/pants.jpg"
      : "/images/categories/shirts.jpg")
  );
}

// ========================================
// EFFECTIVE PRICE
// ========================================

export function getEffectivePrice(product) {
  const price = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);

  return salePrice > 0 && salePrice < price
    ? salePrice
    : price;
}

// ========================================
// DISCOUNT CHECK
// ========================================

export function hasDiscount(product) {
  const price = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);

  return salePrice > 0 && salePrice < price;
}

// ========================================
// NEW ARRIVAL CHECK
// Within Last 60 Days
// ========================================

export function isNewArrival(product) {
  const createdAt =
    product?.createdAt ||
    product?.created_at ||
    product?.dateCreated ||
    product?.createdDate;

  if (!createdAt) return false;

  const createdDate = new Date(createdAt);

  if (Number.isNaN(createdDate.getTime())) {
    return false;
  }

  const age = Date.now() - createdDate.getTime();

  const sixtyDays =
    NEW_ARRIVALS_DAYS * 24 * 60 * 60 * 1000;

  return age >= 0 && age <= sixtyDays;
}

// ========================================
// BEST SELLING CHECK
// Backend Controlled
// ========================================

export function isBestSelling(product) {
  return (
    product?.isBestSeller === true ||
    product?.bestSeller === true ||
    product?.isBestSelling === true ||
    product?.bestSelling === true ||
    product?.is_bestseller === true
  );
}

// ========================================
// FEATURED CHECK
// Backend Controlled
// No Badge Displayed
// ========================================

export function isFeatured(product) {
  return product?.featured === true;
}

// ========================================
// GET PRODUCT LINK
// ========================================

export function getProductLink(product) {
  const identifier =
    product?.slug ||
    product?._id ||
    product?.id;

  return identifier
    ? `/products/${identifier}`
    : "/products";
}

// ========================================
// REUSABLE PRODUCT CARD
// ========================================

export default function ProductCard({
  product,
  index = 0,
}) {
  if (!product) return null;

  // Product Information
  const image = getProductImage(product);

  const category = getProductCategory(product);

  const productLink = getProductLink(product);

  // Price
  const effectivePrice = getEffectivePrice(product);

  const discount = hasDiscount(product);

  // Product Status
  const newArrival = isNewArrival(product);

  const bestSelling = isBestSelling(product);

  // Featured is controlled by backend.
  // No FEATURED badge is displayed.
  const featured = isFeatured(product);

  // ========================================
  // BADGE PRIORITY
  // BEST SELLING > NEW ARRIVAL
  // ========================================

  const badgeType = bestSelling
    ? "best-selling"
    : newArrival
      ? "new-arrival"
      : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: 0.5,
        delay: Math.min(index * 0.1, 0.4),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group min-w-0"
    >
      {/* ================================= */}
      {/* PRODUCT IMAGE */}
      {/* ================================= */}

      <Link
        href={productLink}
        className="relative block overflow-hidden bg-[#F3F3F1]"
      >
        <div className="relative aspect-[4/5] overflow-hidden">

          <img
            src={image}
            alt={product.name || "Product"}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

        </div>

        {/* ================================= */}
        {/* PRODUCT STATUS BADGE */}
        {/* BEST SELLING HAS PRIORITY */}
        {/* ================================= */}

        {badgeType === "best-selling" && (
          <span className="absolute left-3 top-3 z-10 bg-[#111827] px-2.5 py-2 text-[8px] font-extrabold tracking-[0.15em] text-white shadow-sm sm:left-4 sm:top-4 sm:text-[9px]">
            BEST SELLING
          </span>
        )}

        {badgeType === "new-arrival" && (
          <span className="absolute left-3 top-3 z-10 bg-[#E52525] px-2.5 py-2 text-[8px] font-extrabold tracking-[0.15em] text-white shadow-sm sm:left-4 sm:top-4 sm:text-[9px]">
            NEW ARRIVAL
          </span>
        )}

        {/* ================================= */}
        {/* SALE BADGE */}
        {/* ================================= */}

        {discount && (
          <span className="absolute bottom-3 left-3 z-10 bg-[#FFE500] px-2.5 py-2 text-[8px] font-extrabold tracking-[0.15em] text-[#111827] sm:bottom-4 sm:left-4 sm:text-[9px]">
            SALE
          </span>
        )}

        {/* ================================= */}
        {/* IMAGE ARROW */}
        {/* ================================= */}

        <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-white text-[#111827] transition-all duration-300 group-hover:bg-[#FFE500] sm:bottom-4 sm:right-4 sm:h-11 sm:w-11">

          <ArrowUpRight
            size={18}
            className="transition-transform duration-300 group-hover:rotate-45"
          />

        </span>
      </Link>

      {/* ================================= */}
      {/* PRODUCT INFORMATION */}
      {/* ================================= */}

      <div className="pt-4 sm:pt-5">

        {/* CATEGORY */}

        <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400 sm:text-[10px]">
          {category}
        </p>

        {/* PRODUCT NAME */}

        <Link
          href={productLink}
          className="block"
        >
          <h3 className="line-clamp-2 text-sm font-bold text-[#111827] transition-colors group-hover:text-[#087BC1] sm:text-base">
            {product.name || "Unnamed Product"}
          </h3>
        </Link>

        {/* PRICE */}

        <div className="mt-2 flex flex-wrap items-center gap-2">

          <span className="text-sm font-bold text-[#111827] sm:text-base">
            {formatPrice(effectivePrice)}
          </span>

          {discount && (
            <span className="text-xs text-gray-400 line-through sm:text-sm">
              {formatPrice(product.price)}
            </span>
          )}

        </div>

        {/* ================================= */}
        {/* VIEW PRODUCT BUTTON */}
        {/* ================================= */}

        <Link
          href={productLink}
          className="mt-4 flex w-full items-center justify-center gap-2 border border-[#111827] px-3 py-3 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#111827] transition-all duration-300 hover:bg-[#111827] hover:text-white sm:text-[10px]"
        >
          View Product

          <ArrowRight size={13} />

        </Link>

      </div>
    </motion.article>
  );
}
