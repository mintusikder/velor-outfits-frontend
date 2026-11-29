"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
  User,
  ShieldCheck,
  Minus,
  Plus,
  X,
  Tag,
  Mail,
  Phone,
  ChevronDown,
} from "lucide-react";

const CART_KEY = "velor-cart";
const ORDERS_KEY = "velor-orders";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const DISTRICTS = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokathi",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
};

function getItemName(item) {
  return (
    item?.name ||
    item?.title ||
    item?.productName ||
    item?.product?.name ||
    item?.product?.title ||
    "Product"
  );
}

function getItemImage(item) {
  return (
    item?.image ||
    item?.imageUrl ||
    item?.thumbnail ||
    item?.images?.[0] ||
    item?.product?.image ||
    item?.product?.images?.[0] ||
    ""
  );
}

function getItemPrice(item) {
  return Number(
    item?.salePrice ??
      item?.price ??
      item?.product?.salePrice ??
      item?.product?.price ??
      0,
  );
}

function getItemQuantity(item) {
  return Math.max(1, Number(item?.quantity || item?.qty || 1));
}

function getItemSize(item) {
  return item?.size || item?.selectedSize || item?.variant?.size || "";
}

function getItemColor(item) {
  return (
    item?.colorName ||
    item?.color ||
    item?.selectedColor ||
    item?.variant?.color ||
    ""
  );
}

function getCartItemId(item, index) {
  return (
    item?.cartId ||
    item?._id ||
    item?.id ||
    item?.productId ||
    item?.product?._id ||
    item?.product?.id ||
    `cart-item-${index}`
  );
}

// ========================================
// AUTH USER HELPERS
// ========================================

function getStoredUser() {
  if (typeof window === "undefined") return null;

  const possibleKeys = [
    "velor-user",
    "velor-auth-user",
    "auth-user",
    "currentUser",
    "user",
    "velor-auth",
  ];

  for (const key of possibleKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;

      const parsed = JSON.parse(raw);

      const user = parsed?.user || parsed?.data?.user || parsed?.data || parsed;

      if (user && typeof user === "object") {
        const email = user.email || user.user?.email;

        if (email) {
          return {
            ...user,
            email,
            name: user.name || user.fullName || user.user?.name || "",
          };
        }
      }
    } catch {
      // Ignore invalid localStorage values
    }
  }

  return null;
}

// ========================================
// MAIN CHECKOUT PAGE
// ========================================

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    district: "",
    address: "",
    notes: "",
    couponCode: "",
  });

  const [deliveryType, setDeliveryType] = useState("outside");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderInfo, setOrderInfo] = useState(null);

  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [discount, setDiscount] = useState(0);

  // ========================================
  // LOAD CART + USER
  // ========================================

  useEffect(() => {
    try {
      const storedCart = localStorage.getItem(CART_KEY);

      if (storedCart) {
        const parsedCart = JSON.parse(storedCart);

        if (Array.isArray(parsedCart)) {
          setCartItems(parsedCart);
        } else if (Array.isArray(parsedCart?.items)) {
          setCartItems(parsedCart.items);
        }
      }

      const storedUser = getStoredUser();

      if (storedUser) {
        setUser(storedUser);

        setForm((prev) => ({
          ...prev,
          email: storedUser.email || "",
          fullName: storedUser.name || storedUser.fullName || "",
        }));
      }
    } catch (error) {
      console.error("Checkout initialization error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // ========================================
  // CALCULATIONS
  // ========================================

  const subtotal = useMemo(() => {
    return cartItems.reduce((total, item) => {
      return total + getItemPrice(item) * getItemQuantity(item);
    }, 0);
  }, [cartItems]);

  const deliveryCharge = form.district
    ? form.district === "Dhaka"
      ? 80
      : 130
    : 0;

  const totalItems = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + getItemQuantity(item), 0);
  }, [cartItems]);

  const total = Math.max(0, subtotal + deliveryCharge - discount);

  // ========================================
  // FORM HANDLERS
  // ========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    if (name === "couponCode") {
      setCouponApplied(false);
      setDiscount(0);
      setCouponError("");
    }
  };

  // ========================================
  // COUPON
  // ========================================

  const handleApplyCoupon = () => {
    const code = form.couponCode.trim().toUpperCase();

    setCouponError("");
    setDiscount(0);
    setCouponApplied(false);

    if (!code) {
      setCouponError("Please enter a coupon code.");
      return;
    }

    // Example coupon: VELOR10
    if (code === "VELOR10") {
      if (subtotal <= 0) {
        setCouponError("Your cart is empty.");
        return;
      }

      const couponDiscount = Math.round(subtotal * 0.1);

      setDiscount(couponDiscount);
      setCouponApplied(true);
      setCouponError("");
      return;
    }

    setCouponError("Invalid coupon code.");
  };

  // ========================================
  // FORM VALIDATION
  // ========================================

  const validateForm = () => {
    const newErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (
      !/^(?:\+?88)?01[3-9]\d{8}$/.test(form.phone.replace(/\s/g, ""))
    ) {
      newErrors.phone = "Enter a valid Bangladesh phone number.";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!form.district) {
      newErrors.district = "Please select your district.";
    }

    if (!form.address.trim()) {
      newErrors.address = "Delivery address is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ========================================
  // QUANTITY HANDLERS
  // ========================================

  const updateQuantity = (itemIndex, newQuantity) => {
    if (newQuantity < 1) return;

    setCartItems((prev) => {
      const updated = prev.map((item, index) => {
        if (index !== itemIndex) return item;

        return {
          ...item,
          quantity: newQuantity,
          qty: newQuantity,
        };
      });

      try {
        localStorage.setItem(CART_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to update cart:", error);
      }

      return updated;
    });
  };

  const removeItem = (itemIndex) => {
    setCartItems((prev) => {
      const updated = prev.filter((_, index) => index !== itemIndex);

      try {
        localStorage.setItem(CART_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to update cart:", error);
      }

      return updated;
    });

    // Recheck coupon after removing an item
    setCouponApplied(false);
    setDiscount(0);
    setCouponError("");
  };

  // ========================================
  // PLACE ORDER
  // ========================================

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) return;

    if (!validateForm()) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    setSubmitting(true);

    try {
      const orderNumber = `VEL-${Date.now().toString().slice(-8)}`;

      const order = {
        orderNumber,

        customer: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
        },

        shippingAddress: {
          district: form.district,
          address: form.address.trim(),
        },

        deliveryType: form.district === "Dhaka" ? "inside" : "outside",

        deliveryCharge,
        paymentMethod,

        notes: form.notes.trim(),

        couponCode: couponApplied ? form.couponCode.trim().toUpperCase() : "",

        discount,

        items: cartItems.map((item, index) => ({
          productId:
            item?.productId ||
            item?.product?._id ||
            item?._id ||
            item?.id ||
            null,

          name: getItemName(item),
          image: getItemImage(item),
          price: getItemPrice(item),
          quantity: getItemQuantity(item),
          size: getItemSize(item),
          color: getItemColor(item),

          lineTotal: getItemPrice(item) * getItemQuantity(item),

          cartItemId: getCartItemId(item, index),
        })),

        subtotal,
        total,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      // Save locally for now.
      // Connect your backend order API here later.

      const existingOrders = JSON.parse(
        localStorage.getItem(ORDERS_KEY) || "[]",
      );

      existingOrders.unshift(order);

      localStorage.setItem(ORDERS_KEY, JSON.stringify(existingOrders));

      setOrderInfo(order);
      setOrderComplete(true);

      // Clear cart
      localStorage.removeItem(CART_KEY);
      setCartItems([]);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      console.error("Order placement failed:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-t-black" />

            <p className="mt-4 text-sm text-gray-500">
              Preparing your checkout...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // ORDER SUCCESS
  // ========================================

  if (orderComplete && orderInfo) {
    return (
      <div className="min-h-screen bg-[#f8f8f8]">
        <header className="border-b border-gray-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
            <Link href="/" className="text-2xl font-black tracking-[0.2em]">
              VELOR
            </Link>

            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Lock size={14} />
              Secure Checkout
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-20">
          <div className="border border-gray-200 bg-white px-5 py-10 text-center sm:px-10">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
              <CheckCircle2 size={42} className="text-green-600" />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-green-600">
              Order Successfully Placed
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-900">
              Thank you for your order!
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              Your order has been placed successfully. We will contact you
              shortly to confirm your delivery details.
            </p>

            <div className="mt-8 border border-gray-200 bg-gray-50 p-5">
              <p className="text-xs text-gray-500">Your Order Number</p>

              <p className="mt-2 text-xl font-bold tracking-wider text-gray-900">
                {orderInfo.orderNumber}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                Please keep this order number for your reference.
              </p>
            </div>

            {/* ORDER SUMMARY */}

            <div className="mt-8 text-left">
              <h2 className="text-sm font-semibold text-gray-900">
                Order Summary
              </h2>

              <div className="mt-4 divide-y divide-gray-100 border-y border-gray-100">
                {orderInfo.items.map((item, index) => (
                  <div
                    key={`${item.cartItemId}-${index}`}
                    className="flex items-center gap-4 py-4"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden bg-gray-100">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ShoppingBag size={20} className="text-gray-300" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Qty: {item.quantity}
                        {item.size && ` · Size: ${item.size}`}
                        {item.color && ` · Color: ${item.color}`}
                      </p>
                    </div>

                    <p className="text-sm font-medium">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatPrice(orderInfo.subtotal)}</span>
                </div>

                {orderInfo.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-{formatPrice(orderInfo.discount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-500">
                  <span>Delivery</span>
                  <span>{formatPrice(orderInfo.deliveryCharge)}</span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-4 text-base font-semibold text-gray-900">
                  <span>Total</span>
                  <span>{formatPrice(orderInfo.total)}</span>
                </div>
              </div>
            </div>

            {/* DELIVERY DETAILS */}

            <div className="mt-7 border border-gray-200 p-4 text-left">
              <div className="flex items-start gap-3">
                <Truck size={20} className="mt-0.5 text-gray-500" />

                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Delivery Information
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {orderInfo.shippingAddress.address},{" "}
                    {orderInfo.shippingAddress.district}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    Contact: {orderInfo.customer.phone}
                  </p>

                  {orderInfo.customer.email && (
                    <p className="mt-1 text-xs text-gray-500">
                      Email: {orderInfo.customer.email}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* BUTTONS */}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/products"
                className="flex flex-1 items-center justify-center gap-2 bg-black px-6 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-gray-800"
              >
                Continue Shopping
                <ArrowRight size={16} />
              </Link>

              <Link
                href="/"
                className="flex flex-1 items-center justify-center border border-gray-200 px-6 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-gray-700 transition hover:bg-gray-50"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ========================================
  // EMPTY CART
  // ========================================

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <header className="border-b border-gray-200">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
            <Link href="/" className="text-2xl font-black tracking-[0.2em]">
              VELOR
            </Link>
          </div>
        </header>

        <main className="flex min-h-[65vh] items-center justify-center px-4">
          <div className="max-w-md text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center bg-gray-50">
              <ShoppingBag size={30} className="text-gray-400" />
            </div>

            <h1 className="mt-6 text-2xl font-semibold text-gray-900">
              Your cart is empty
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Looks like you haven't added anything to your cart yet. Explore
              our collection and find something you love.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-flex items-center gap-2 bg-black px-7 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-white hover:bg-gray-800"
            >
              Explore Products
              <ArrowRight size={16} />
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // ========================================
  // CHECKOUT PAGE
  // ========================================

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-gray-900">
      {/* HEADER */}

      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <Link href="/" className="text-2xl font-black tracking-[0.2em]">
            VELOR
          </Link>

          <div className="hidden items-center gap-2 text-xs text-gray-500 sm:flex">
            <Lock size={14} />
            Secure Checkout
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="hidden max-w-[180px] text-right sm:block">
                <p className="text-xs font-medium text-gray-800">Signed in</p>
                <p className="truncate text-[10px] text-gray-500">
                  {user.email}
                </p>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-xs font-medium text-gray-700 transition hover:text-black"
              >
                <User size={15} />
                Sign in
              </Link>
            )}

            <Link
              href="/products"
              className="flex items-center gap-1.5 text-xs text-gray-500 transition hover:text-black"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Continue Shopping</span>
            </Link>
          </div>
        </div>
      </header>

      {/* CHECKOUT PROGRESS */}

      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-xl items-center justify-center">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center bg-black text-xs font-semibold text-white">
                1
              </span>

              <span className="text-xs font-semibold text-gray-900">
                Checkout
              </span>
            </div>

            <div className="mx-4 h-px flex-1 bg-gray-200" />

            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center border border-gray-200 text-xs text-gray-400">
                2
              </span>

              <span className="text-xs text-gray-400">Confirmation</span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN */}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_400px] lg:gap-10">
            {/* LEFT COLUMN */}

            <div className="space-y-6">
              {/* CONTACT INFORMATION */}

              <section className="border border-gray-200 bg-white">
                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">
                  <div className="flex h-9 w-9 items-center justify-center bg-gray-50">
                    <User size={18} />
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold">
                      Contact Information
                    </h2>

                    <p className="mt-1 text-xs text-gray-400">
                      Your personal details
                    </p>
                  </div>
                </div>

                <div className="space-y-4 p-5 sm:p-7">
                  {/* EMAIL */}

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-xs font-medium text-gray-700"
                    >
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Email address"
                        readOnly={!!user}
                        className={`w-full border bg-white py-3 pl-10 pr-3.5 text-sm outline-none transition placeholder:text-gray-300 focus:border-black ${
                          user
                            ? "border-gray-200 bg-gray-50 text-gray-500"
                            : errors.email
                              ? "border-red-400"
                              : "border-gray-200"
                        }`}
                      />
                    </div>

                    {user && (
                      <p className="mt-1.5 text-[11px] text-green-600">
                        Email loaded from your account.
                      </p>
                    )}

                    {errors.email && (
                      <p className="mt-1.5 text-[11px] text-red-500">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* FULL NAME */}

                  <FormField
                    label="Full Name"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    error={errors.fullName}
                    required
                  />

                  {/* PHONE */}

                  <FormField
                    label="Phone Number"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="01XXXXXXXXX"
                    error={errors.phone}
                    required
                    type="tel"
                    icon={<Phone size={16} />}
                  />
                </div>
              </section>

              {/* DELIVERY ADDRESS */}

              <section className="border border-gray-200 bg-white">
                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">
                  <div className="flex h-9 w-9 items-center justify-center bg-gray-50">
                    <MapPin size={18} />
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold">Delivery Address</h2>

                    <p className="mt-1 text-xs text-gray-400">
                      Where should we deliver your order?
                    </p>
                  </div>
                </div>

                <div className="space-y-4 p-5 sm:p-7">
                  {/* DISTRICT */}

                  <div>
                    <label
                      htmlFor="district"
                      className="mb-2 block text-xs font-medium text-gray-700"
                    >
                      District
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <select
                        id="district"
                        name="district"
                        value={form.district}
                        onChange={handleChange}
                        className={`w-full appearance-none border bg-white px-3.5 py-3 text-sm outline-none transition focus:border-black ${
                          errors.district ? "border-red-400" : "border-gray-200"
                        } ${form.district ? "text-gray-900" : "text-gray-400"}`}
                      >
                        <option value="">Select your district</option>

                        {DISTRICTS.map((district) => (
                          <option key={district} value={district}>
                            {district}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                    </div>

                    {errors.district && (
                      <p className="mt-1.5 text-[11px] text-red-500">
                        {errors.district}
                      </p>
                    )}

                    {/* AUTOMATIC DELIVERY CHARGE */}

                    {form.district && (
                      <div className="mt-3 flex items-center justify-between border border-gray-100 bg-gray-50 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Truck size={16} className="text-gray-500" />

                          <div>
                            <p className="text-xs font-medium text-gray-800">
                              {form.district === "Dhaka"
                                ? "Inside Dhaka"
                                : "Outside Dhaka"}
                            </p>

                            <p className="mt-0.5 text-[10px] text-gray-400">
                              Delivery charge automatically applied
                            </p>
                          </div>
                        </div>

                        <span className="text-sm font-semibold">
                          {formatPrice(deliveryCharge)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* ADDRESS */}

                  <FormField
                    label="Delivery Address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="House, road, area, landmark, etc."
                    error={errors.address}
                    required
                    multiline
                  />

                  {/* NOTES */}

                  <FormField
                    label="Order Notes (Optional)"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Special instructions for delivery..."
                    multiline
                  />
                </div>
              </section>

              {/* DELIVERY METHOD */}

              <section className="border border-gray-200 bg-white">
                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">
                  <div className="flex h-9 w-9 items-center justify-center bg-gray-50">
                    <Truck size={18} />
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold">Shipping Method</h2>

                    <p className="mt-1 text-xs text-gray-400">
                      Based on your selected district
                    </p>
                  </div>
                </div>

                <div className="p-5 sm:p-7">
                  <div className="flex items-center gap-4 border border-black bg-gray-50 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-white">
                      <Truck size={18} />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-medium">Standard Delivery</p>

                      <p className="mt-1 text-xs text-gray-500">
                        {form.district
                          ? form.district === "Dhaka"
                            ? "Delivery inside Dhaka"
                            : `Delivery to ${form.district}`
                          : "Select your district above"}
                      </p>
                    </div>

                    <p className="text-sm font-semibold">
                      {form.district ? formatPrice(deliveryCharge) : "--"}
                    </p>
                  </div>
                </div>
              </section>

              {/* PAYMENT */}

              <section className="border border-gray-200 bg-white">
                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">
                  <div className="flex h-9 w-9 items-center justify-center bg-gray-50">
                    <CreditCard size={18} />
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold">Payment Method</h2>

                    <p className="mt-1 text-xs text-gray-400">
                      Choose your preferred payment option
                    </p>
                  </div>
                </div>

                <div className="p-5 sm:p-7">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex w-full items-center gap-4 border p-4 text-left transition ${
                      paymentMethod === "cod"
                        ? "border-black bg-gray-50"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    <div className="flex h-11 w-11 items-center justify-center bg-white">
                      <Package size={20} />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-semibold">Cash on Delivery</p>

                      <p className="mt-1 text-xs text-gray-500">
                        Pay when your order arrives
                      </p>
                    </div>

                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        paymentMethod === "cod"
                          ? "border-black bg-black text-white"
                          : "border-gray-300"
                      }`}
                    >
                      {paymentMethod === "cod" && <Check size={12} />}
                    </span>
                  </button>

                  <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-gray-400">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0" />

                    <p>
                      Your order details are kept secure. You will pay the total
                      amount to the delivery person when your package arrives.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN: ORDER SUMMARY */}

            <aside className="h-fit lg:sticky lg:top-6">
              <section className="border border-gray-200 bg-white">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
                  <h2 className="text-sm font-semibold">Order Summary</h2>

                  <span className="text-xs text-gray-400">
                    {totalItems} {totalItems === 1 ? "item" : "items"}
                  </span>
                </div>

                {/* PRODUCTS */}

                <div className="max-h-[400px] space-y-0 overflow-y-auto px-5">
                  {cartItems.map((item, index) => {
                    const image = getItemImage(item);
                    const name = getItemName(item);
                    const price = getItemPrice(item);
                    const quantity = getItemQuantity(item);
                    const size = getItemSize(item);
                    const color = getItemColor(item);

                    return (
                      <div
                        key={getCartItemId(item, index)}
                        className="flex gap-3 border-b border-gray-100 py-5 last:border-b-0"
                      >
                        {/* IMAGE */}

                        <div className="relative h-[86px] w-[72px] shrink-0 overflow-hidden bg-gray-100">
                          {image ? (
                            <img
                              src={image}
                              alt={name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ShoppingBag
                                size={22}
                                className="text-gray-300"
                              />
                            </div>
                          )}

                          <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center bg-black px-1 text-[10px] text-white">
                            {quantity}
                          </span>
                        </div>

                        {/* PRODUCT DETAILS */}

                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-medium leading-5 text-gray-900">
                            {name}
                          </p>

                          {(size || color) && (
                            <p className="mt-1 text-[10px] text-gray-400">
                              {size && `Size: ${size}`}
                              {size && color && " · "}
                              {color && `Color: ${color}`}
                            </p>
                          )}

                          <p className="mt-2 text-xs font-medium">
                            {formatPrice(price)}
                          </p>

                          {/* QUANTITY */}

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-gray-200">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(index, quantity - 1)
                                }
                                disabled={quantity <= 1}
                                className="flex h-7 w-7 items-center justify-center text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={12} />
                              </button>

                              <span className="min-w-7 text-center text-xs">
                                {quantity}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(index, quantity + 1)
                                }
                                className="flex h-7 w-7 items-center justify-center text-gray-500 transition hover:bg-gray-50"
                                aria-label="Increase quantity"
                              >
                                <Plus size={12} />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              className="text-gray-400 transition hover:text-red-500"
                              aria-label="Remove product"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        </div>

                        {/* LINE TOTAL */}

                        <div className="text-right">
                          <p className="text-xs font-semibold">
                            {formatPrice(price * quantity)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* COUPON */}

                <div className="border-t border-gray-200 px-5 py-5">
                  <label
                    htmlFor="couponCode"
                    className="mb-2 block text-xs font-medium text-gray-700"
                  >
                    Coupon Code
                  </label>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        id="couponCode"
                        name="couponCode"
                        value={form.couponCode}
                        onChange={handleChange}
                        placeholder="Enter coupon code"
                        className="w-full border border-gray-200 bg-white py-3 pl-9 pr-3 text-xs outline-none transition focus:border-black"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponApplied}
                      className="border border-black bg-black px-4 text-xs font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50"
                    >
                      {couponApplied ? "Applied" : "Apply"}
                    </button>
                  </div>

                  {couponApplied && (
                    <p className="mt-2 text-xs text-green-600">
                      Coupon applied successfully! 10% discount.
                    </p>
                  )}

                  {couponError && (
                    <p className="mt-2 text-xs text-red-500">{couponError}</p>
                  )}

                  <p className="mt-2 text-[10px] text-gray-400">
                    Demo coupon: VELOR10 (10% off)
                  </p>
                </div>

                {/* TOTALS */}

                <div className="border-t border-gray-200 bg-gray-50 p-5">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>

                    {discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount</span>
                        <span>-{formatPrice(discount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-gray-500">
                      <span>Delivery Fee</span>
                      <span>
                        {form.district
                          ? formatPrice(deliveryCharge)
                          : "Select district"}
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-gray-200 pt-4 text-base font-semibold text-gray-900">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                  </div>

                  {/* PLACE ORDER */}

                  <button
                    type="submit"
                    disabled={
                      submitting || cartItems.length === 0 || !form.district
                    }
                    className="mt-6 flex w-full items-center justify-center gap-2 bg-black px-5 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Place Order
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-gray-400">
                    <Lock size={12} />
                    Secure & protected checkout
                  </div>
                </div>
              </section>

              {/* TRUST BADGES */}

              <div className="mt-4 grid grid-cols-3 gap-2">
                <TrustBadge
                  icon={<ShieldCheck size={16} />}
                  text="Secure Order"
                />

                <TrustBadge icon={<Truck size={16} />} text="Fast Delivery" />

                <TrustBadge icon={<CheckCircle2 size={16} />} text="Quality" />
              </div>
            </aside>
          </div>
        </form>

        {/* FOOTER */}

        <footer className="mt-12 border-t border-gray-200 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 text-[10px] text-gray-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} VELOR OUTFITS. All rights reserved.
            </p>

            <div className="flex items-center gap-4">
              <Link href="/privacy-policy">Privacy Policy</Link>

              <Link href="/terms">Terms & Conditions</Link>

              <Link href="/return-policy">Return Policy</Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

// ========================================
// FORM FIELD COMPONENT
// ========================================

function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  type = "text",
  icon,
  multiline = false,
}) {
  const commonClasses = `w-full border bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-gray-300 focus:border-black ${
    error ? "border-red-400" : "border-gray-200"
  }`;

  return (
    <div className="w-full">
      <label
        htmlFor={name}
        className="mb-2 block text-xs font-medium text-gray-700"
      >
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <div className="relative">
        {icon && !multiline && (
          <span className="absolute left-3.5 top-3.5 text-gray-400">
            {icon}
          </span>
        )}

        {multiline ? (
          <textarea
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            rows={3}
            className={`${commonClasses} resize-y`}
          />
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={`${commonClasses} ${icon ? "pl-10" : ""}`}
          />
        )}
      </div>

      {error && <p className="mt-1.5 text-[11px] text-red-500">{error}</p>}
    </div>
  );
}

// ========================================
// TRUST BADGE
// ========================================

function TrustBadge({ icon, text }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 border border-gray-200 bg-white py-4">
      <span className="text-gray-500">{icon}</span>

      <span className="text-[9px] font-medium text-gray-500">{text}</span>
    </div>
  );
}
