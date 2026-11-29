
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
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
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola",
  "Bogura", "Brahmanbaria", "Chandpur", "Chattogram",
  "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur",
  "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj",
  "Habiganj", "Jamalpur", "Jashore", "Jhalokathi", "Jhenaidah",
  "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj",
  "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur",
  "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon",
  "Narail", "Narayanganj", "Narsingdi", "Natore", "Netrokona",
  "Nilphamari", "Noakhali", "Pabna", "Panchagarh",
  "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi",
  "Rangamati", "Rangpur", "Satkhira", "Shariatpur",
  "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail",
  "Thakurgaon",
];

// ========================================
// HELPERS
// ========================================

const formatPrice = (price) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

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
  const image =
    item?.image ||
    item?.imageUrl ||
    item?.thumbnail ||
    item?.product?.image ||
    item?.product?.imageUrl ||
    item?.product?.thumbnail ||
    item?.images?.[0] ||
    item?.product?.images?.[0] ||
    "";

  if (typeof image === "object") {
    return image?.url || image?.src || "";
  }

  return image;
}

function getItemPrice(item) {
  return Number(
    item?.salePrice ??
      item?.price ??
      item?.product?.salePrice ??
      item?.product?.price ??
      0
  );
}

function getItemQuantity(item) {
  const quantity = Number(item?.quantity || item?.qty || 1);
  return Number.isFinite(quantity) && quantity > 0
    ? quantity
    : 1;
}

function getItemSize(item) {
  return (
    item?.size ||
    item?.selectedSize ||
    item?.variant?.size ||
    ""
  );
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

function getProductId(item) {
  const id =
    item?.productId ||
    item?.product?._id ||
    item?.product?.id ||
    item?._id ||
    item?.id;

  return id ? String(id) : "";
}

function getCartItemId(item, index) {
  const itemId =
    item?.cartItemKey ||
    item?.cartId ||
    item?._id ||
    item?.id ||
    item?.productId ||
    item?.product?._id ||
    "cart-item";

  return `${itemId}-${index}`;
}

function getServerItemImage(item) {
  if (typeof item?.image === "string") return item.image;

  if (item?.image?.url) return item.image.url;

  return "";
}

// ========================================
// MAIN CHECKOUT
// ========================================

export default function CheckoutPage() {
  const { data: session, isPending: sessionPending } = useSession();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    district: "",
    address: "",
    notes: "",
    couponCode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [couponMessage, setCouponMessage] = useState("");

  const [orderComplete, setOrderComplete] = useState(false);
  const [orderInfo, setOrderInfo] = useState(null);

  // ========================================
  // SESSION USER
  // ========================================

  const user = session?.user || null;

  // ========================================
  // LOAD CART + AUTH USER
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
    } catch (error) {
      console.error("Checkout cart initialization error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Prefill authenticated user's information
  useEffect(() => {
    if (!user) return;

    setForm((previous) => ({
      ...previous,
      email: user.email || previous.email,
      fullName: user.name || previous.fullName,
    }));
  }, [user]);

  // ========================================
  // CALCULATIONS
  // ========================================

  const subtotal = useMemo(() => {
    return cartItems.reduce(
      (total, item) =>
        total + getItemPrice(item) * getItemQuantity(item),
      0
    );
  }, [cartItems]);

  const deliveryCharge = form.district
    ? form.district === "Dhaka"
      ? 80
      : 130
    : 0;

  const totalItems = useMemo(() => {
    return cartItems.reduce(
      (sum, item) => sum + getItemQuantity(item),
      0
    );
  }, [cartItems]);

  // Coupon is not yet server-validated.
  // Do not apply client-side discounts to real orders.
  const discount = 0;

  const total = subtotal + deliveryCharge;

  // ========================================
  // FORM HANDLERS
  // ========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitError("");

    if (errors[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: "",
      }));
    }
  };

  // ========================================
  // COUPON
  // ========================================

  const handleApplyCoupon = () => {
    const code = form.couponCode.trim();

    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    setCouponMessage(
      "Coupon discount is not yet enabled for server checkout."
    );
  };

  // ========================================
  // VALIDATION
  // ========================================

  const validateForm = () => {
    const newErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    const normalizedPhone = form.phone.replace(/\s/g, "");

    if (!normalizedPhone) {
      newErrors.phone = "Phone number is required.";
    } else if (
      !/^(?:\+?88)?01[3-9]\d{8}$/.test(normalizedPhone)
    ) {
      newErrors.phone =
        "Enter a valid Bangladesh phone number.";
    }

    if (
      form.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!form.district) {
      newErrors.district = "Please select your district.";
    }

    if (!form.address.trim()) {
      newErrors.address = "Delivery address is required.";
    }

    if (cartItems.length === 0) {
      newErrors.cart = "Your cart is empty.";
    }

    // Product IDs must exist for backend product validation
    for (const item of cartItems) {
      if (!getProductId(item)) {
        newErrors.cart =
          "A product in your cart has an invalid product ID. Please remove it and add the product again.";
        break;
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ========================================
  // QUANTITY
  // ========================================

  const updateQuantity = (itemIndex, newQuantity) => {
    if (newQuantity < 1) return;

    setCartItems((previous) => {
      const updated = previous.map((item, index) => {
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

  // ========================================
  // REMOVE ITEM
  // ========================================

  const removeItem = (itemIndex) => {
    setCartItems((previous) => {
      const updated = previous.filter(
        (_, index) => index !== itemIndex
      );

      try {
        localStorage.setItem(CART_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to update cart:", error);
      }

      return updated;
    });
  };

  // ========================================
  // PLACE ORDER - REAL BACKEND API
  // ========================================

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setSubmitError("");

    if (!validateForm()) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    setSubmitting(true);

    try {
      // Build payload expected by backend
      const payload = {
        customer: {
          name: form.fullName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
        },

        shippingAddress: {
          address: form.address.trim(),
          district: form.district,
          city: form.district,
          area: "",
          postalCode: "",
        },

        items: cartItems.map((item) => ({
          productId: getProductId(item),
          quantity: getItemQuantity(item),
          size: getItemSize(item),
          color: getItemColor(item),
        })),

        paymentMethod: "cod",

        note: form.notes.trim(),
      };

      // ========================================
      // CALL BACKEND
      // ========================================

      const response = await fetch(
        `${API_URL}/api/v1/orders`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      let result;

      try {
        result = await response.json();
      } catch {
        throw new Error("Invalid response from order server.");
      }

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Unable to place your order."
        );
      }

      if (!result?.order) {
        throw new Error(
          "Order was created but server returned no order details."
        );
      }

      // ========================================
      // SUCCESS
      // ========================================

      const savedOrder = result.order;

      setOrderInfo(savedOrder);
      setOrderComplete(true);

      // Clear cart only after confirmed backend success
      localStorage.removeItem(CART_KEY);
      setCartItems([]);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      console.error("Order placement error:", error);

      setSubmitError(
        error?.message ||
          "Something went wrong. Please try again."
      );

      // Cart is NOT cleared if order fails
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading || sessionPending) {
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
    const savedItems = orderInfo.items || [];
    const pricing = orderInfo.pricing || {};

    const savedSubtotal = Number(
      pricing.subtotal ??
        orderInfo.subtotal ??
        0
    );

    const savedDelivery = Number(
      pricing.deliveryCharge ??
        orderInfo.deliveryCharge ??
        0
    );

    const savedDiscount = Number(
      pricing.discount ??
        orderInfo.discount ??
        0
    );

    const savedTotal = Number(
      pricing.total ??
        orderInfo.total ??
        savedSubtotal + savedDelivery - savedDiscount
    );

    const orderCustomer = orderInfo.customer || {};
    const orderAddress = orderInfo.shippingAddress || {};

    return (
      <div className="min-h-screen bg-[#f8f8f8]">
        <header className="border-b border-gray-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="text-2xl font-black tracking-[0.2em]"
            >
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
              <CheckCircle2
                size={42}
                className="text-green-600"
              />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-green-600">
              Order Successfully Placed
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-900">
              Thank you for your order!
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              Your order has been saved successfully. Our team
              will contact you shortly to confirm your delivery.
            </p>

            {/* ORDER NUMBER */}

            <div className="mt-8 border border-gray-200 bg-gray-50 p-5">
              <p className="text-xs text-gray-500">
                Your Order Number
              </p>

              <p className="mt-2 text-xl font-bold tracking-wider text-gray-900">
                {orderInfo.orderNumber || "Order created"}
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
                {savedItems.map((item, index) => {
                  const image = getServerItemImage(item);
                  const name = item.name || "Product";
                  const quantity = Number(item.quantity || 1);
                  const unitPrice = Number(
                    item.unitPrice ?? item.price ?? 0
                  );
                  const lineTotal = Number(
                    item.subtotal ??
                      item.lineTotal ??
                      unitPrice * quantity
                  );

                  return (
                    <div
                      key={`${item.productId || item._id || index}-${index}`}
                      className="flex items-center gap-4 py-4"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden bg-gray-100">
                        {image ? (
                          <img
                            src={image}
                            alt={name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ShoppingBag
                              size={20}
                              className="text-gray-300"
                            />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Qty: {quantity}
                          {item.size && ` · Size: ${item.size}`}
                          {item.color && ` · Color: ${item.color}`}
                        </p>
                      </div>

                      <p className="text-sm font-medium">
                        {formatPrice(lineTotal)}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* TOTALS */}

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatPrice(savedSubtotal)}</span>
                </div>

                {savedDiscount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-{formatPrice(savedDiscount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-500">
                  <span>Delivery</span>
                  <span>{formatPrice(savedDelivery)}</span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-4 text-base font-semibold text-gray-900">
                  <span>Total</span>
                  <span>{formatPrice(savedTotal)}</span>
                </div>
              </div>
            </div>

            {/* DELIVERY INFORMATION */}

            <div className="mt-7 border border-gray-200 p-4 text-left">
              <div className="flex items-start gap-3">
                <Truck size={20} className="mt-0.5 text-gray-500" />

                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Delivery Information
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {orderAddress.address},{" "}
                    {orderAddress.area
                      ? `${orderAddress.area}, `
                      : ""}
                    {orderAddress.district}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    Contact: {orderCustomer.phone}
                  </p>

                  {orderCustomer.email && (
                    <p className="mt-1 text-xs text-gray-500">
                      Email: {orderCustomer.email}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* PAYMENT */}

            <div className="mt-4 border border-gray-200 p-4 text-left">
              <div className="flex items-center gap-3">
                <CreditCard size={18} className="text-gray-500" />

                <div>
                  <p className="text-sm font-medium">
                    Payment Method
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Cash on Delivery
                  </p>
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
            <Link
              href="/"
              className="text-2xl font-black tracking-[0.2em]"
            >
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
              Looks like you haven't added anything to your cart
              yet. Explore our collection and find something you love.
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
  // CHECKOUT UI
  // ========================================

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-gray-900">

      {/* HEADER */}

      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-2xl font-black tracking-[0.2em]"
          >
            VELOR
          </Link>

          <div className="hidden items-center gap-2 text-xs text-gray-500 sm:flex">
            <Lock size={14} />
            Secure Checkout
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="hidden max-w-[180px] text-right sm:block">
                <p className="text-xs font-medium text-gray-800">
                  Signed in
                </p>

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
              <span className="hidden sm:inline">
                Continue Shopping
              </span>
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

              <span className="text-xs text-gray-400">
                Confirmation
              </span>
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

              {/* ERROR MESSAGE */}

              {submitError && (
                <div className="border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-medium text-red-700">
                    Order could not be placed
                  </p>

                  <p className="mt-1 text-xs leading-5 text-red-600">
                    {submitError}
                  </p>
                </div>
              )}

              {errors.cart && (
                <div className="border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  {errors.cart}
                </div>
              )}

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

                  {/* NAME */}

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
                    <h2 className="text-sm font-semibold">
                      Delivery Address
                    </h2>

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
                          errors.district
                            ? "border-red-400"
                            : "border-gray-200"
                        } ${
                          form.district
                            ? "text-gray-900"
                            : "text-gray-400"
                        }`}
                      >
                        <option value="">
                          Select your district
                        </option>

                        {DISTRICTS.map((district) => (
                          <option
                            key={district}
                            value={district}
                          >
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

              {/* SHIPPING */}

              <section className="border border-gray-200 bg-white">
                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">
                  <div className="flex h-9 w-9 items-center justify-center bg-gray-50">
                    <Truck size={18} />
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold">
                      Shipping Method
                    </h2>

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
                      <p className="text-sm font-medium">
                        Standard Delivery
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {form.district
                          ? form.district === "Dhaka"
                            ? "Delivery inside Dhaka"
                            : `Delivery to ${form.district}`
                          : "Select your district above"}
                      </p>
                    </div>

                    <p className="text-sm font-semibold">
                      {form.district
                        ? formatPrice(deliveryCharge)
                        : "--"}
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
                    <h2 className="text-sm font-semibold">
                      Payment Method
                    </h2>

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
                      <p className="text-sm font-semibold">
                        Cash on Delivery
                      </p>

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
                    <ShieldCheck
                      size={16}
                      className="mt-0.5 shrink-0"
                    />

                    <p>
                      You will pay the total amount to the delivery
                      person when your package arrives.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN */}

            <aside className="h-fit lg:sticky lg:top-6">
              <section className="border border-gray-200 bg-white">

                {/* SUMMARY HEADER */}

                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
                  <h2 className="text-sm font-semibold">
                    Order Summary
                  </h2>

                  <span className="text-xs text-gray-400">
                    {totalItems}{" "}
                    {totalItems === 1 ? "item" : "items"}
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

                        {/* DETAILS */}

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
                                  updateQuantity(
                                    index,
                                    quantity - 1
                                  )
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
                                  updateQuantity(
                                    index,
                                    quantity + 1
                                  )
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

                        {/* ITEM TOTAL */}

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
                      className="border border-black bg-black px-4 text-xs font-semibold text-white transition hover:bg-gray-800"
                    >
                      Apply
                    </button>
                  </div>

                  {couponMessage && (
                    <p className="mt-2 text-xs text-gray-500">
                      {couponMessage}
                    </p>
                  )}

                  <p className="mt-2 text-[10px] text-gray-400">
                    Coupon discounts will be available once server-side
                    coupon validation is enabled.
                  </p>
                </div>

                {/* TOTALS */}

                <div className="border-t border-gray-200 bg-gray-50 p-5">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>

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
                      submitting ||
                      cartItems.length === 0 ||
                      !form.district
                    }
                    className="mt-6 flex w-full items-center justify-center gap-2 bg-black px-5 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Saving Order...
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

                <TrustBadge
                  icon={<Truck size={16} />}
                  text="Fast Delivery"
                />

                <TrustBadge
                  icon={<CheckCircle2 size={16} />}
                  text="Quality"
                />
              </div>
            </aside>
          </div>
        </form>

        {/* FOOTER */}

        <footer className="mt-12 border-t border-gray-200 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 text-[10px] text-gray-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} VELOR OUTFITS.
              All rights reserved.
            </p>

            <div className="flex items-center gap-4">
              <Link href="/privacy-policy">
                Privacy Policy
              </Link>

              <Link href="/terms">
                Terms & Conditions
              </Link>

              <Link href="/return-policy">
                Return Policy
              </Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

// ========================================
// FORM FIELD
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
        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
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

      {error && (
        <p className="mt-1.5 text-[11px] text-red-500">
          {error}
        </p>
      )}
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

      <span className="text-[9px] font-medium text-gray-500">
        {text}
      </span>
    </div>
  );
}
