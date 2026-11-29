
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  Package,
  X,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FILTERS = [
  "All",
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function normalizeOrders(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.orders)) return data.orders;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.orders)) return data.data.orders;
  return [];
}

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

function orderId(order) {
  return order._id || order.id;
}

function orderTotal(order) {
  return (
    order.totalAmount ??
    order.total ??
    order.grandTotal ??
    order.finalAmount ??
    0
  );
}

function orderDate(order) {
  return order.createdAt || order.orderDate || order.date;
}

function statusStyle(status = "") {
  const value = status.toLowerCase();

  switch (value) {
    case "delivered":
      return "bg-green-50 text-green-700";

    case "shipped":
    case "shipping":
      return "bg-blue-50 text-blue-700";

    case "confirmed":
      return "bg-indigo-50 text-indigo-700";

    case "processing":
      return "bg-purple-50 text-purple-700";

    case "cancelled":
    case "canceled":
      return "bg-red-50 text-red-700";

    default:
      return "bg-amber-50 text-amber-700";
  }
}

function displayStatus(status = "pending") {
  const value = status.toLowerCase();

  if (value === "canceled") return "Cancelled";

  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/v1/orders/my-orders`,
        {
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load your orders."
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

  const filteredOrders = useMemo(() => {
    return [...orders]
      .filter((order) => {
        const id = String(orderId(order) || "").toLowerCase();
        const searchText = search.trim().toLowerCase();

        const matchesSearch =
          !searchText ||
          id.includes(searchText) ||
          id.slice(-8).includes(searchText);

        const currentStatus = (
          order.status || "pending"
        ).toLowerCase();

        const matchesFilter =
          filter === "All" ||
          currentStatus === filter.toLowerCase() ||
          (filter === "Cancelled" && currentStatus === "canceled");

        return matchesSearch && matchesFilter;
      })
      .sort(
        (a, b) =>
          new Date(orderDate(b) || 0) -
          new Date(orderDate(a) || 0)
      );
  }, [orders, search, filter]);

  return (
    <div className="space-y-7">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs tracking-[2px] text-gray-400 uppercase mb-2">
            ORDER HISTORY
          </p>

          <h1 className="text-2xl sm:text-3xl font-semibold">
            My Orders
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Track, view and manage your purchases.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center justify-center gap-2 border border-gray-200 bg-white px-4 py-3 text-sm hover:border-black transition"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Orders
        </button>
      </div>

      {/* Search */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID..."
            className="w-full pl-11 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-black transition"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-black"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto mt-4 pb-1">
          {FILTERS.map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`px-4 py-2 rounded-full text-xs whitespace-nowrap border transition ${
                filter === item
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-600 border-gray-200 hover:border-black"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Orders */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold">
            Orders{" "}
            {!loading && (
              <span className="text-gray-400 font-normal">
                ({filteredOrders.length})
              </span>
            )}
          </h2>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="w-7 h-7 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-gray-400 mt-4">
              Loading your orders...
            </p>
          </div>
        ) : error ? (
          <div className="py-12 px-5 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={fetchOrders}
              className="mt-4 underline text-sm"
            >
              Try Again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 px-5 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag size={25} className="text-gray-400" />
            </div>

            <h3 className="font-medium mt-4">
              {orders.length === 0
                ? "You haven't placed any orders yet"
                : "No matching orders found"}
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              {orders.length === 0
                ? "Your purchase history will appear here."
                : "Try changing the search or filter."}
            </p>

            {orders.length === 0 && (
              <Link
                href="/products"
                className="inline-flex mt-5 bg-black text-white px-5 py-3 text-sm"
              >
                Start Shopping
              </Link>
            )}

            {orders.length > 0 && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                }}
                className="mt-5 text-sm underline"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredOrders.map((order) => {
              const id = orderId(order);
              const status = order.status || "pending";
              const items = order.items || order.products || [];

              return (
                <div
                  key={id}
                  className="p-5 sm:p-6 hover:bg-gray-50/70 transition"
                >
                  {/* Order top */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">
                        Order #{String(id).slice(-8).toUpperCase()}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        Placed on {formatDate(orderDate(order))}
                      </p>
                    </div>

                    <span
                      className={`self-start px-3 py-1.5 rounded-full text-xs font-medium ${statusStyle(status)}`}
                    >
                      {displayStatus(status)}
                    </span>
                  </div>

                  {/* Products info */}
                  <div className="flex items-center gap-3 mt-5">
                    <div className="w-11 h-11 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Package size={20} className="text-gray-500" />
                    </div>

                    <div>
                      <p className="text-sm font-medium">
                        {items.length}{" "}
                        {items.length === 1 ? "item" : "items"}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {order.paymentMethod
                          ? `Payment: ${order.paymentMethod}`
                          : "Order details"}
                      </p>
                    </div>
                  </div>

                  {/* Bottom */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-5 pt-4 border-t border-gray-100">
                    <div>
                      <p className="text-xs text-gray-500">Order Total</p>
                      <p className="text-lg font-semibold mt-1">
                        {formatPrice(orderTotal(order))}
                      </p>
                    </div>

                    <Link
                      href={`/dashboard/orders/${id}`}
                      className="inline-flex items-center justify-center gap-2 border border-black px-5 py-3 text-sm hover:bg-black hover:text-white transition"
                    >
                      View Details
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom */}
      <div className="flex justify-center">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-black hover:underline"
        >
          Continue Shopping
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
