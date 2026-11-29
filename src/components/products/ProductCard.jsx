
"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function ProductCard({ product }) {
  const image =
    product?.images?.[0]?.url ||
    product?.images?.[0]?.thumbnailUrl ||
    product?.images?.[0]?.viewerUrl ||
    "";

  const price = Number(product?.price || 0);
  const salePrice = Number(product?.salePrice || 0);

  const hasDiscount = salePrice > 0 && salePrice < price;
  const finalPrice = hasDiscount ? salePrice : price;

  const discountPercentage = hasDiscount
    ? Math.round(((price - salePrice) / price) * 100)
    : 0;

  const productLink = `/products/${product?.slug || product?._id || product?.id}`;

  return (
    <Link href={productLink} className="group block">
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F3F3F3]">

        {image ? (
          <img
            src={image}
            alt={product?.name || "Fashion product"}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F3F3F3]">
            <span className="text-xs tracking-widest text-gray-400">
              NO IMAGE
            </span>
          </div>
        )}

        {/* Sale Badge */}
        {hasDiscount && (
          <span className="absolute left-3 top-3 bg-black px-3 py-1.5 text-[10px] font-semibold tracking-wider text-white">
            -{discountPercentage}%
          </span>
        )}

        {/* Featured Badge */}
        {product?.featured && (
          <span className="absolute right-3 top-3 bg-white px-3 py-1.5 text-[9px] font-bold tracking-wider text-black">
            FEATURED
          </span>
        )}

        {/* Hover Button */}
        <div className="absolute bottom-3 left-3 right-3 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <div className="flex items-center justify-between bg-white px-4 py-3">
            <span className="text-xs font-semibold tracking-wide text-black">
              VIEW PRODUCT
            </span>

            <ArrowUpRight size={17} className="text-black" />
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-4">
        <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-gray-400">
          {product?.category || "COLLECTION"}
        </p>

        <h3 className="line-clamp-1 text-sm font-medium text-[#171717] transition-colors group-hover:text-gray-500">
          {product?.name || "Untitled Product"}
        </h3>

        {/* Price */}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-black">
            ৳{finalPrice.toLocaleString("en-BD")}
          </span>

          {hasDiscount && (
            <span className="text-xs text-gray-400 line-through">
              ৳{price.toLocaleString("en-BD")}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
