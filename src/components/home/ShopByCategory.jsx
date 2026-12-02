
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

// ========================================
// CATEGORY DATA
// ========================================

const categories = [
  {
    id: "t-shirts",
    name: "T-Shirts",
    image: "/images/categories/t-shirts.png",
    href: "/category/t-shirts",
  },
  {
    id: "polo",
    name: "Polo",
    image: "/images/categories/polo.png",
    href: "/category/polo",
  },
  {
    id: "shirts",
    name: "Shirts",
    image: "/images/categories/shirts.png",
    href: "/category/shirts",
  },
  {
    id: "pants",
    name: "Pants",
    image: "/images/categories/pants.png",
    href: "/category/pants",
  },
  {
    id: "shorts",
    name: "Shorts",
    image: "/images/categories/shorts.png",
    href: "/category/shorts",
  },
  {
    id: "hoodies",
    name: "Hoodies",
    image: "/images/categories/hoodies.png",
    href: "/category/hoodies",
  },
  {
    id: "jackets",
    name: "Jackets",
    image: "/images/categories/jackets.png",
    href: "/category/jackets",
  },
];

// ========================================
// ANIMATION VARIANTS
// ========================================

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 25,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

// ========================================
// SHOP BY CATEGORY COMPONENT
// ========================================

export default function ShopByCategory() {
  return (
    <section className="relative overflow-hidden bg-[#faf9f6] py-12 sm:py-16 lg:py-20">

      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">

        {/* ========================================
            SECTION HEADING
        ======================================== */}

        <div className="mb-8 text-center sm:mb-12">

          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#087BC1] sm:text-[11px]"
          >
            Find Your Style
          </motion.span>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="text-2xl font-extrabold tracking-tight text-[#123B59] sm:text-3xl lg:text-4xl"
          >
            Shop By Category
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mx-auto mt-3 max-w-xl text-xs leading-6 text-gray-500 sm:text-sm lg:text-base"
          >
            Explore our latest collection and discover styles
            made for your everyday look.
          </motion.p>

        </div>

        {/* ========================================
            CATEGORY GRID
            Mobile: 4 + 3
            Tablet: 4 + 3
            Desktop: 7 in one row
        ======================================== */}

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-4 gap-2.5 sm:gap-4 md:grid-cols-7 md:gap-5"
        >

          {categories.map((category) => (

            <motion.div
              key={category.id}
              variants={itemVariants}
              className="min-w-0"
            >

              <Link
                href={category.href}
                aria-label={`Shop ${category.name}`}
                className="group relative flex min-h-[125px] flex-col items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white px-1.5 py-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#087BC1]/30 hover:shadow-xl sm:min-h-[155px] sm:rounded-2xl sm:px-3 sm:py-5 md:min-h-[175px] md:rounded-3xl"
              >

                {/* Decorative Background */}

                <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-[#087BC1]/[0.04] transition-transform duration-500 group-hover:scale-[2.2]" />

                {/* Category Icon Background */}

                <div className="relative mb-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f5f8fa] transition-all duration-300 group-hover:bg-[#eaf5fc] sm:mb-4 sm:h-[76px] sm:w-[76px] md:h-[88px] md:w-[88px]">

                  <Image
                    src={category.image}
                    alt={category.name}
                    width={64}
                    height={64}
                    className="h-8 w-8 object-contain transition-transform duration-500 group-hover:scale-110 sm:h-[48px] sm:w-[48px] md:h-[58px] md:w-[58px]"
                  />

                </div>

                {/* Category Name */}

                <div className="relative flex w-full items-center justify-center gap-0.5">

                  <h3 className="truncate text-center text-[11px] font-bold leading-tight text-[#123B59] transition-colors duration-300 group-hover:text-[#087BC1] sm:text-sm md:text-base">
                    {category.name}
                  </h3>

                  <ArrowUpRight
                    size={13}
                    className="hidden shrink-0 text-[#087BC1] opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 sm:block"
                  />

                </div>

                {/* Bottom Accent */}

                <span className="absolute bottom-0 left-1/2 h-[3px] w-0 -translate-x-1/2 rounded-full bg-[#087BC1] transition-all duration-300 group-hover:w-1/2" />

              </Link>

            </motion.div>

          ))}

        </motion.div>

        {/* ========================================
            BOTTOM TEXT
        ======================================== */}

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-7 text-center text-[10px] text-gray-400 sm:mt-8 sm:text-xs"
        >
          Discover your everyday fashion with VELOR.
        </motion.p>

      </div>

    </section>
  );
}
