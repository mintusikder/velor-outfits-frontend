
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Package,
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock3,
  MapPin,
  CreditCard,
  ShoppingBag,
  RefreshCw,
  AlertCircle,
  Phone,
  User,
  CalendarDays,
  Hash,
  ChevronRight,
  XCircle,
  Receipt,
  ShieldCheck,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const STATUS_STEPS = [
  {
    key: "pending",
    label: "Order Placed",
    description: "Your order has been received",
    icon: ShoppingBag,
  },
  {
    key: "confirmed",
    label: "Confirmed",
    description: "Your order has been confirmed",
    icon: CheckCircle2,
  },
  {
    key: "processing",
    label: "Processing",
    description: "Your items are being prepared",
    icon: Package,
  },
  {
    key: "shipped",
    label: "Shipped",
    description: "Your order is on the way",
    icon: Truck,
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Your order has been delivered",
    icon: PackageCheck,
  },
];

const STATUS_STYLES = {
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  processing: {
    label: "Processing",
    className: "bg-violet-50 text-violet-700 border-violet-200",
  },
  shipped: {
    label: "Shipped",
    className: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  delivered: {
    label: "Delivered",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-50 text-red-700 border-red-200",
  },
};

function formatPrice(value) {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getOrderStatus(status) {
  const normalized = String(status || "pending").toLowerCase();

  return (
    STATUS_STYLES[normalized] || {
      label: normalized.replace(/_/g, " "),
      className: "bg-gray-100 text-gray-700 border-gray-200",
    }
  );
}

function getOrderProgress(status) {
  const index = STATUS_STEPS.findIndex(
    (step) => step.key === String(status || "").toLowerCase()
  );

  return index >= 0 ? index : 0;
}

function getProductImage(item) {
  if (!item) return "";

  if (typeof item.image === "string") {
    return item.image;
  }

  if (item.image?.url) {
    return item.image.url;
  }

  if (typeof item.images?.[0] === "string") {
    return item.images[0];
  }

  if (item.images?.[0]?.url) {
    return item.images[0].url;
  }

  return "";
}

function getItemPrice(item) {
  return Number(
    item?.unitPrice ??
      item?.salePrice ??
      item?.price ??
      0
  );
}

function getItemSubtotal(item) {
  if (item?.subtotal !== undefined) {
    return Number(item.subtotal || 0);
  }

  return getItemPrice(item) * Number(item?.quantity || 1);
}

function getOrderSubtotal(order) {
  return Number(
    order?.pricing?.subtotal ??
      order?.subtotal ??
      order?.totalAmount ??
      0
  );
}

function getDeliveryCharge(order) {
  return Number(
    order?.pricing?.deliveryCharge ??
      order?.deliveryCharge ??
      order?.deliveryFee ??
      0
  );
}

function getDiscount(order) {
  return Number(
    order?.pricing?.discount ??
      order?.discount ??
      0
  );
}

function getOrderTotal(order) {
  const directTotal =
    order?.pricing?.total ??
    order?.total ??
    order?.grandTotal;

  if (directTotal !== undefined && directTotal !== null) {
    return Number(directTotal);
  }

  return (
    getOrderSubtotal(order) +
    getDeliveryCharge(order) -
    getDiscount(order)
  );
}

function getPaymentMethod(order) {
  return (
    order?.payment?.method ||
    order?.paymentMethod ||
    "Cash on Delivery"
  );
}

function getPaymentStatus(order) {
  return (
    order?.payment?.status ||
    order?.paymentStatus ||
    "unpaid"
  );
}

function getShippingAddress(order) {
  return order?.shippingAddress || order?.address || {};
}

function getAddressText(address) {
  return [
    address?.address,
    address?.street,
    address?.area,
    address?.district,
    address?.city,
    address?.postalCode,
  ]
    .filter(Boolean)
    .join(", ");
}

function getCustomerPhone(order) {
  return (
    order?.customer?.phone ||
    order?.phone ||
    ""
  );
}

function getCustomerName(order) {
  return (
    order?.customer?.name ||
    order?.customer?.fullName ||
    "Customer"
  );
}

function getOrderNumber(order) {
  return (
    order?.orderNumber ||
    order?._id ||
    "N/A"
  );
}

function SectionHeading({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
        <Icon size={19} />
      </div>

      <div>
        <h2 className="text-base font-semibold text-gray-900">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-1 text-sm text-gray-500">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const statusInfo = getOrderStatus(status);

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${statusInfo.className}`}
    >
      <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />
      {statusInfo.label}
    </span>
  );
}

function OrderTracking({ status }) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  if (normalizedStatus === "cancelled") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-600">
            <XCircle size={22} />
          </div>

          <div>
            <h3 className="font-semibold text-red-800">
              Order Cancelled
            </h3>

            <p className="mt-1 text-sm text-red-600">
              This order has been cancelled.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentIndex = getOrderProgress(normalizedStatus);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-gray-900">
            Order Progress
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Track your order from confirmation to delivery.
          </p>
        </div>

        <StatusBadge status={normalizedStatus} />
      </div>

      <div className="relative">
        {STATUS_STEPS.map((step, index) => {
          const Icon = step.icon;

          const completed = index <= currentIndex;
          const active = index === currentIndex;

          return (
            <div
              key={step.key}
              className="relative flex gap-4 pb-7 last:pb-0"
            >
              {index !== STATUS_STEPS.length - 1 && (
                <div
                  className={`absolute left-[19px] top-10 h-[calc(100%-20px)] w-0.5 ${
                    index < currentIndex
                      ? "bg-black"
                      : "bg-gray-200"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                  completed
                    ? "border-black bg-black text-white"
                    : "border-gray-200 bg-white text-gray-400"
                } ${
                  active
                    ? "ring-4 ring-gray-100"
                    : ""
                }`}
              >
                <Icon size={17} />
              </div>

              <div className="flex-1 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className={`text-sm font-semibold ${
                      completed
                        ? "text-gray-900"
                        : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </p>

                  {active && (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gray-600">
                      Current
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-gray-500">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const orderId = params?.id;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrder = async () => {
    if (!orderId) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/orders/my-orders/${encodeURIComponent(orderId)}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        router.push("/login?redirect=/dashboard/orders");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load order details."
        );
      }

      setOrder(data.order || null);
    } catch (err) {
      setError(
        err.message || "Something went wrong while loading this order."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const items = useMemo(() => {
    return Array.isArray(order?.items) ? order.items : [];
  }, [order]);

  const address = useMemo(() => {
    return getShippingAddress(order);
  }, [order]);

  const orderStatus = String(order?.status || "pending").toLowerCase();

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-5xl animate-pulse">
          <div className="mb-8 h-5 w-40 rounded bg-gray-200" />

          <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6">
            <div className="h-7 w-52 rounded bg-gray-200" />
            <div className="mt-4 h-4 w-72 rounded bg-gray-100" />
            <div className="mt-6 h-24 rounded-xl bg-gray-100" />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="h-64 rounded-2xl bg-white" />
              <div className="h-48 rounded-2xl bg-white" />
            </div>

            <div className="h-72 rounded-2xl bg-white" />
          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // ERROR
  // ========================================

  if (error || !order) {
    return (
      <div className="min-h-[70vh] bg-gray-50 px-4 py-12">
        <div className="mx-auto max-w-lg">
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle size={28} />
            </div>

            <h1 className="mt-5 text-xl font-semibold text-gray-900">
              Order Not Found
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {error ||
                "We couldn't find this order. It may not exist or may not belong to your account."}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={fetchOrder}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
              >
                <RefreshCw size={16} />
                Try Again
              </button>

              <Link
                href="/dashboard/orders"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <ArrowLeft size={16} />
                Back to Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // ORDER DETAILS
  // ========================================

  const statusInfo = getOrderStatus(orderStatus);

  const subtotal = getOrderSubtotal(order);
  const deliveryCharge = getDeliveryCharge(order);
  const discount = getDiscount(order);
  const total = getOrderTotal(order);

  const paymentMethod = getPaymentMethod(order);
  const paymentStatus = getPaymentStatus(order);

  const orderNumber = getOrderNumber(order);
  const orderDate = order.createdAt || order.orderDate;

  return (
    <main className="min-h-screen bg-gray-50 pb-12">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">

        {/* Breadcrumb / Back */}
        <div className="mb-6">
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-black"
          >
            <ArrowLeft size={16} />
            Back to My Orders
          </Link>
        </div>

        {/* Order Header */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="p-5 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-gray-500">
                    <Receipt size={14} />
                    Order Details
                  </span>

                  <StatusBadge status={orderStatus} />
                </div>

                <h1 className="mt-3 break-all text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                  {orderNumber}
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                  Thank you for shopping with VELOR.
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 px-4 py-3 sm:min-w-[180px]">
                <p className="text-xs font-medium text-gray-500">
                  Order Date
                </p>

                <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-gray-800">
                  <CalendarDays size={16} className="text-gray-400" />
                  {formatDate(orderDate)}
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3 border-t border-gray-100 pt-5 sm:grid-cols-3">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Order Number</p>

                <p className="mt-1 break-all text-sm font-semibold text-gray-900">
                  {orderNumber}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Total Amount</p>

                <p className="mt-1 text-lg font-bold text-gray-900">
                  {formatPrice(total)}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Payment Method</p>

                <p className="mt-1 text-sm font-semibold capitalize text-gray-900">
                  {String(paymentMethod).replace(/_/g, " ")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid items-start gap-6 lg:grid-cols-3">

          {/* Left Column */}
          <div className="space-y-6 lg:col-span-2">

            {/* Tracking */}
            <OrderTracking status={orderStatus} />

            {/* Ordered Items */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <div className="border-b border-gray-100 p-5 sm:p-6">
                <SectionHeading
                  icon={ShoppingBag}
                  title="Ordered Items"
                  subtitle={`${items.length} product${items.length !== 1 ? "s" : ""} in this order`}
                />
              </div>

              {items.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-500">
                  No products found in this order.
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {items.map((item, index) => {
                    const image = getProductImage(item);
                    const itemName =
                      item.name ||
                      item.productName ||
                      "Product";

                    const quantity = Number(item.quantity || 1);
                    const price = getItemPrice(item);
                    const itemSubtotal = getItemSubtotal(item);

                    return (
                      <div
                        key={item.productId || item._id || index}
                        className="flex gap-4 p-4 sm:p-5"
                      >
                        <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 sm:h-28 sm:w-24">
                          {image ? (
                            <img
                              src={image}
                              alt={itemName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-gray-300">
                              <Package size={28} />
                            </div>
                          )}
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 sm:text-base">
                              {itemName}
                            </h3>

                            {item.sku && (
                              <p className="mt-1 text-xs text-gray-400">
                                SKU: {item.sku}
                              </p>
                            )}

                            <div className="mt-2 flex flex-wrap gap-2">
                              {item.size && (
                                <span className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-600">
                                  Size: {item.size}
                                </span>
                              )}

                              {item.color && (
                                <span className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-600">
                                  Color: {item.color}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                            <div>
                              <p className="text-xs text-gray-500">
                                {formatPrice(price)} × {quantity}
                              </p>

                              <p className="mt-1 text-sm font-semibold text-gray-900">
                                {formatPrice(itemSubtotal)}
                              </p>
                            </div>

                            <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600">
                              Qty: {quantity}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Shipping Address */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <SectionHeading
                icon={MapPin}
                title="Delivery Address"
                subtitle="Your order will be delivered to this address"
              />

              <div className="mt-5 rounded-xl bg-gray-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-gray-500">
                    <User size={17} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {getCustomerName(order)}
                    </p>

                    {getCustomerPhone(order) && (
                      <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                        <Phone size={14} />
                        {getCustomerPhone(order)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-gray-500">
                    <MapPin size={17} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      Shipping Address
                    </p>

                    <p className="mt-1 text-sm leading-6 text-gray-600">
                      {getAddressText(address) || "Address not available"}
                    </p>
                  </div>
                </div>

                {order.customer?.email && (
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <p className="text-xs text-gray-500">
                      Email Address
                    </p>

                    <p className="mt-1 break-all text-sm text-gray-700">
                      {order.customer.email}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Customer Note */}
            {order.note && (
              <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
                <SectionHeading
                  icon={Receipt}
                  title="Order Note"
                />

                <div className="mt-4 rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
                  {order.note}
                </div>
              </section>
            )}
          </div>

          {/* Right Column */}
          <aside className="space-y-6">

            {/* Summary */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <SectionHeading
                icon={Receipt}
                title="Order Summary"
              />

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-gray-500">
                    Subtotal
                  </span>

                  <span className="font-medium text-gray-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-gray-500">
                    Delivery Charge
                  </span>

                  <span className="font-medium text-gray-900">
                    {deliveryCharge === 0
                      ? "Free"
                      : formatPrice(deliveryCharge)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-gray-500">
                      Discount
                    </span>

                    <span className="font-medium text-emerald-600">
                      -{formatPrice(discount)}
                    </span>
                  </div>
                )}

                <div className="border-t border-dashed border-gray-200 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-gray-900">
                      Total
                    </span>

                    <span className="text-xl font-bold text-gray-900">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-gray-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-gray-600">
                    <CreditCard size={17} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold capitalize text-gray-900">
                      {String(paymentMethod).replace(/_/g, " ")}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Payment Status:{" "}
                      <span className="font-medium capitalize text-gray-700">
                        {String(paymentStatus).replace(/_/g, " ")}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Order Information */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <SectionHeading
                icon={Hash}
                title="Order Information"
              />

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs text-gray-500">
                    Order ID
                  </p>

                  <p className="mt-1 break-all text-xs font-medium text-gray-800">
                    {order._id}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Order Number
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                    {orderNumber}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Created At
                  </p>

                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {formatDateTime(orderDate)}
                  </p>
                </div>

                {order.updatedAt && (
                  <div>
                    <p className="text-xs text-gray-500">
                      Last Updated
                    </p>

                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {formatDateTime(order.updatedAt)}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Help */}
            <section className="rounded-2xl border border-gray-200 bg-gray-900 p-5 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">
                    Need Help?
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    We are here to assist you.
                  </p>
                </div>
              </div>

              <Link
                href="/contact"
                className="mt-5 flex items-center justify-between rounded-xl border border-white/15 px-4 py-3 text-sm font-medium transition hover:bg-white/10"
              >
                Contact Support
                <ArrowRight size={16} />
              </Link>
            </section>
          </aside>
        </div>

        {/* Bottom Navigation */}
        <div className="mt-8 flex flex-col justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Want to check another order?
            </p>

            <p className="mt-1 text-xs text-gray-500">
              View all your previous and current orders.
            </p>
          </div>

          <Link
            href="/dashboard/orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            My Orders
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </main>
  );
}
