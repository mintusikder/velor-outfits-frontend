"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Sparkles,
  Heart,
  ShieldCheck,
  Star,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

const values = [
  {
    number: "01",
    icon: Sparkles,
    title: "Timeless Style",
    description:
      "Fashion that goes beyond temporary trends. We believe in styles that remain relevant, elegant, and effortlessly modern.",
  },
  {
    number: "02",
    icon: Heart,
    title: "Everyday Comfort",
    description:
      "Style should never come at the cost of comfort. We want you to feel as good in what you wear as you look.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Quality First",
    description:
      "Thoughtful selection, attention to detail, and a commitment to offering products that meet our standards.",
  },
  {
    number: "04",
    icon: Star,
    title: "Customer First",
    description:
      "Your trust matters. We strive to make every shopping experience simple, helpful, and enjoyable.",
  },
];

const reveal = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0 },
};

function Reveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      variants={reveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.7,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-24 bg-[#f8f7f4] text-[#171717] overflow-hidden"
    >
      {/* ABOUT INTRO */}

      {/* OUR VALUES */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20 md:py-28">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs tracking-[0.3em] uppercase text-[#8a8177] mb-5">
              What We Believe
            </p>

            <h2 className="text-4xl sm:text-5xl font-light tracking-tight">
              Our values, <span className="italic">our identity.</span>
            </h2>

            <p className="text-[#666] text-sm sm:text-base leading-7 mt-6">
              The principles that guide everything we do at VELOR.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#dedbd5]">
          {values.map((value, index) => {
            const Icon = value.icon;

            return (
              <Reveal key={value.number} delay={index * 0.08}>
                <div className="p-7 sm:p-8 border-b sm:border-r border-[#dedbd5] hover:bg-white transition-colors h-full">
                  <div className="flex items-center justify-between">
                    <span className="text-xs tracking-widest text-[#999]">
                      {value.number}
                    </span>

                    <Icon size={22} strokeWidth={1.4} className="text-[#777]" />
                  </div>

                  <h3 className="text-xl font-medium mt-10 mb-4">
                    {value.title}
                  </h3>

                  <p className="text-sm text-[#666] leading-7">
                    {value.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
