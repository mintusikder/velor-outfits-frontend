
"use client";

import ProductCard from "./ProductCard";

export default function ProductGrid({
  products = [],
  loading = false,
  error = "",
}) {
  // Loading Skeleton
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="animate-pulse">
            <div className="aspect-[3/4] bg-[#F0F0F0]" />

            <div className="mt-4 h-3 w-24 bg-gray-200" />

            <div className="mt-3 h-4 w-3/4 bg-gray-200" />

            <div className="mt-3 h-4 w-20 bg-gray-200" />
          </div>
        ))}
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="py-24 text-center">
        <h3 className="text-xl font-semibold">
          Products Could Not Be Loaded
        </h3>

        <p className="mt-3 text-sm text-gray-500">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-6 border border-black px-6 py-3 text-xs font-semibold tracking-wider hover:bg-black hover:text-white"
        >
          TRY AGAIN
        </button>
      </div>
    );
  }

  // Empty State
  if (!products.length) {
    return (
      <div className="py-24 text-center">
        <h3 className="text-xl font-semibold">
          No Products Found
        </h3>

        <p className="mt-3 text-sm text-gray-500">
          New products will be available soon.
        </p>
      </div>
    );
  }

  // Products
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product._id || product.id || product.slug}
          product={product}
        />
      ))}
    </div>
  );
}
