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
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image */}
          <Reveal>
            <div className="relative">
              <div className="aspect-[4/5] overflow-hidden bg-[#e8e1d7]">
                <img
                  src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=85"
                  alt="VELOR modern fashion"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="absolute -bottom-5 -right-2 sm:-right-5 bg-black text-white p-6 sm:p-8 max-w-[230px]">
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/60 mb-3">
                  Our Philosophy
                </p>

                <p className="text-xl sm:text-2xl font-light leading-snug">
                  Style is personal.
                  <br />
                  <span className="italic font-medium">
                    Confidence is timeless.
                  </span>
                </p>
              </div>
            </div>
          </Reveal>

          {/* Content */}
          <Reveal delay={0.1}>
            <div className="lg:pl-4 pt-5 lg:pt-0">
              <p className="text-xs tracking-[0.3em] uppercase text-[#8a8177] mb-5">
                Discover VELOR
              </p>

              <h2 className="text-4xl sm:text-5xl md:text-6xl font-light leading-[1.08] tracking-tight">
                More than
                <br />
                <span className="italic font-medium">just fashion.</span>
              </h2>

              <div className="w-14 h-[1px] bg-black mt-8 mb-8" />

              <p className="text-[#555] leading-8 text-sm sm:text-base">
                At VELOR, we believe fashion is more than what you wear. It is
                an expression of who you are, what you believe, and how you
                choose to show up every day.
              </p>

              <p className="text-[#555] leading-8 text-sm sm:text-base mt-5">
                Our vision is to bring together modern style, everyday comfort,
                and timeless design. We carefully curate fashion that fits your
                lifestyle, helping you feel confident in every moment.
              </p>

              <p className="text-[#171717] leading-8 text-sm sm:text-base mt-5 font-medium">
                We don't believe in dressing to fit in. We believe in dressing
                to express who you are.
              </p>

              <Link
                href="/products"
                className="inline-flex items-center gap-3 mt-8 border-b border-black pb-2 text-xs tracking-[0.2em] uppercase font-medium group"
              >
                Discover Our Collection
                <ArrowRight
                  size={17}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>

      {/* BRAND PHILOSOPHY */}
      <div className="bg-[#171717] text-white py-20 md:py-28 px-5 sm:px-8">
        <Reveal>
          <div className="max-w-5xl mx-auto text-center">
            <p className="text-white/50 text-xs tracking-[0.35em] uppercase mb-8">
              The VELOR Philosophy
            </p>

            <h2 className="text-3xl sm:text-5xl md:text-7xl font-light leading-[1.2] tracking-tight">
              Fashion fades.
              <br />
              <span className="text-[#c9b8a4] italic">
                Your identity stays.
              </span>
            </h2>

            <p className="max-w-2xl mx-auto mt-8 text-white/60 text-sm sm:text-base leading-8">
              Trends come and go, but personal style is timeless. We celebrate
              individuality through thoughtfully selected fashion that feels
              authentic, comfortable, and uniquely yours.
            </p>
          </div>
        </Reveal>
      </div>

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

                    <Icon
                      size={22}
                      strokeWidth={1.4}
                      className="text-[#777]"
                    />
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

      {/* EDITORIAL SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="min-h-[400px] md:min-h-[600px] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=85"
            alt="Contemporary fashion lifestyle"
            className="w-full h-full min-h-[400px] md:min-h-[600px] object-cover"
          />
        </div>

        <div className="bg-[#e9e3da] flex items-center px-7 py-20 sm:px-12 lg:px-20">
          <Reveal>
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.3em] text-[#84796e] mb-6">
                Everyday, Elevated
              </p>

              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.1] tracking-tight">
                Make the
                <br />
                everyday
                <br />
                <span className="italic font-medium">exceptional.</span>
              </h2>

              <p className="text-[#625b54] text-sm sm:text-base leading-8 mt-7">
                Your everyday wardrobe deserves more. Discover versatile styles,
                thoughtful details, and pieces that help you express your
                individuality wherever you go.
              </p>

              <Link
                href="/products"
                className="inline-flex items-center gap-3 border-b border-black pb-2 mt-8 text-xs tracking-[0.2em] uppercase group"
              >
                Explore Products
                <ArrowRight
                  size={17}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>

      {/* FINAL CTA */}
      <div className="bg-[#171717] text-white px-5 sm:px-8 py-20 md:py-28">
        <Reveal>
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-white/50 text-xs tracking-[0.35em] uppercase mb-6">
              Your Style Journey Starts Here
            </p>

            <h2 className="text-4xl sm:text-6xl md:text-7xl font-light leading-tight tracking-tight">
              Find what feels
              <br />
              <span className="italic text-[#c9b8a4]">like you.</span>
            </h2>

            <p className="max-w-xl mx-auto mt-7 text-white/60 text-sm sm:text-base leading-8">
              Explore the VELOR collection and discover styles that match your
              personality.
            </p>

            <Link
              href="/products"
              className="inline-flex items-center gap-4 mt-9 bg-white text-black px-8 py-4 text-xs tracking-[0.2em] uppercase hover:bg-[#e8e1d7] transition-colors group"
            >
              Shop Collection
              <ArrowRight
                size={17}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}