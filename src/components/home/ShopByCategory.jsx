
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Shirt, Layers, ArrowUpRight } from "lucide-react";

const categories = [
  {
    name: "Shirts",
    href: "/shirts",
    icon: Shirt,
  },
  {
    name: "Pants",
    href: "/pants",
    icon: Layers,
  },
];

export default function ShopByCategory() {
  return (
    <section className=" px-5  sm:pt-12 lg:pt-14  pt-10 sm:px-8  lg:px-16 ">
      <div className="mx-auto max-w-[1600px]">

        {/* Centered Heading */}
        <div className="mb-6 text-center sm:mb-7">
          <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#087BC1] sm:text-[10px]">
            EXPLORE VELOR
          </p>

          <h2 className="text-xl font-bold uppercase tracking-[-0.04em] text-[#111827] sm:text-2xl">
            Shop by Category
          </h2>
        </div>

        {/* Centered Category Items */}
        <div className="flex items-center justify-center gap-4 sm:gap-6">
          {categories.map((category, index) => {
            const Icon = category.icon;

            return (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.08,
                }}
              >
                <Link
                  href={category.href}
                  className="group flex w-[82px] flex-col items-center gap-2 sm:w-[96px]"
                >
                  {/* Icon Box */}
                  <div className="relative flex h-[62px] w-[62px] items-center justify-center rounded-full border border-gray-200 bg-[#F8F8F7] transition-all duration-300 group-hover:border-[#087BC1] group-hover:bg-[#087BC1] sm:h-[72px] sm:w-[72px]">
                    <Icon
                      size={23}
                      strokeWidth={1.5}
                      className="text-[#222222] transition-colors duration-300 group-hover:text-white sm:h-6 sm:w-6"
                    />

                    {/* Hover Arrow */}
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100">
                      <ArrowUpRight
                        size={12}
                        className="text-[#087BC1]"
                      />
                    </span>
                  </div>

                  {/* Category Name */}
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#333333] transition-colors group-hover:text-[#087BC1] sm:text-[11px]">
                    {category.name}
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
