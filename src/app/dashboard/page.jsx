
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Clock3,
  CheckCircle2,
  ArrowRight,
  Package,
  RefreshCw,
  ShoppingCart,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function formatPrice(amount) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function formatDate(date) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatus(status = "") {
  const normalized = status.toLowerCase();

  if (normalized === "delivered") {
    return {
      label: "Delivered",
      className: "bg-green-50 text-green-700",
    };
  }

  if (
    normalized === "cancelled" ||
    normalized === "canceled"
  ) {
    return {
      label: "Cancelled",
      className: "bg-red-50 text-red-700",
    };
  }

  if (
    normalized === "shipped" ||
    normalized === "shipping"
  ) {
    return {
      label: "Shipped",
      className: "bg-blue-50 text-blue-700",
    };
  }

  if (
    normalized === "processing" ||
    normalized === "confirmed"
  ) {
    return {
      label: normalized === "confirmed" ? "Confirmed" : "Processing",
      className: "bg-purple-50 text-purple-700",
    };
  }

  return {
    label: "Pending",
    className: "bg-amber-50 text-amber-700",
  };
}

function getOrderId(order) {
  return order._id || order.id;
}

function getOrderTotal(order) {
  return (
    order.totalAmount ??
    order.total ??
    order.grandTotal ??
    order.finalAmount ??
    0
  );
}

function getOrderDate(order) {
  return order.createdAt || order.orderDate || order.date;
}

function normalizeOrders(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.orders)) return data.orders;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.orders)) return data.data.orders;
  return [];
}

export default function DashboardOverview() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/v1/orders/my-orders`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load your orders."
        );
      }

      setOrders(normalizeOrders(data));
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const stats = useMemo(() => {
    const total = orders.length;

    const pending = orders.filter((order) => {
      const status = (order.status || "pending").toLowerCase();
      return [
        "pending",
        "processing",
        "confirmed",
      ].includes(status);
    }).length;

    const delivered = orders.filter(
      (order) => (order.status || "").toLowerCase() === "delivered"
    ).length;

    return { total, pending, delivered };
  }, [orders]);

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort(
        (a, b) =>
          new Date(getOrderDate(b) || 0) -
          new Date(getOrderDate(a) || 0)
      )
      .slice(0, 5);
  }, [orders]);

  const statCards = [
    {
      label: "Total Orders",
      value: stats.total,
      icon: ShoppingBag,
      description: "All your orders",
      color: "bg-gray-100",
    },
    {
      label: "In Progress",
      value: stats.pending,
      icon: Clock3,
      description: "Orders being processed",
      color: "bg-amber-50",
    },
    {
      label: "Delivered",
      value: stats.delivered,
      icon: CheckCircle2,
      description: "Successfully delivered",
      color: "bg-green-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[2px] text-gray-400 mb-2">
              ACCOUNT OVERVIEW
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              My Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              Welcome back! Manage your orders and account.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 bg-black text-white px-5 py-3 text-sm hover:bg-gray-800 transition"
          >
            Shop Now
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="bg-white border border-gray-200 rounded-xl p-5 sm:p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>

                  <p className="text-3xl font-semibold mt-3">
                    {loading ? "—" : card.value}
                  </p>

                  <p className="text-xs text-gray-400 mt-2">
                    {card.description}
                  </p>
                </div>

                <div className={`p-3 rounded-xl ${card.color}`}>
                  <Icon size={21} strokeWidth={1.7} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Quick actions */}
      <section>
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/dashboard/orders"
            className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4 hover:border-black transition"
          >
            <div className="bg-gray-100 p-3 rounded-xl">
              <Package size={22} />
            </div>

            <div className="flex-1">
              <h3 className="font-medium text-sm">View My Orders</h3>
              <p className="text-xs text-gray-500 mt-1">
                Track and manage your orders
              </p>
            </div>

            <ArrowRight size={18} />
          </Link>

          <Link
            href="/products"
            className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4 hover:border-black transition"
          >
            <div className="bg-gray-100 p-3 rounded-xl">
              <ShoppingCart size={22} />
            </div>

            <div className="flex-1">
              <h3 className="font-medium text-sm">Continue Shopping</h3>
              <p className="text-xs text-gray-500 mt-1">
                Explore the latest collection
              </p>
            </div>

            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Recent Orders</h2>
            <p className="text-xs text-gray-500 mt-1">
              Your latest order activity
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            title="Refresh orders"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </div>

        {error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchOrders}
              className="mt-3 text-sm underline"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="p-10 text-center text-sm text-gray-400">
            Loading orders...
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag size={23} className="text-gray-400" />
            </div>

            <h3 className="font-medium mt-4">No orders yet</h3>

            <p className="text-sm text-gray-500 mt-2">
              Your orders will appear here when you make a purchase.
            </p>

            <Link
              href="/products"
              className="inline-block mt-5 bg-black text-white px-5 py-3 text-sm"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {recentOrders.map((order) => {
                const status = getStatus(order.status);
                const id = getOrderId(order);

                return (
                  <div
                    key={id}
                    className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">
                        Order #{String(id).slice(-8).toUpperCase()}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(getOrderDate(order))}
                      </p>
                    </div>

                    <div>
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="font-medium text-sm sm:text-right sm:min-w-[100px]">
                      {formatPrice(getOrderTotal(order))}
                    </div>

                    <Link
                      href={`/dashboard/orders/${id}`}
                      className="text-sm flex items-center gap-1 hover:underline"
                    >
                      Details
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                );
              })}
            </div>

            <div className="p-4 border-t border-gray-100 text-center">
              <Link
                href="/dashboard/orders"
                className="text-sm font-medium hover:underline inline-flex items-center gap-2"
              >
                View All Orders
                <ArrowRight size={16} />
              </Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
