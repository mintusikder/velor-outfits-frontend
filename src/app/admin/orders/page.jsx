"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Package,
  Eye,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Phone,
  MapPin,
  Calendar,
  ShoppingBag,
  Loader2,
  AlertCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ORDERS_API = `${API_URL}/api/v1/orders/admin`;

const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  processing: "bg-purple-50 text-purple-700 border-purple-200",
  shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

const formatPrice = (value) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getCustomerName = (order) => {
  const customer = order?.customer || {};

  if (customer.name) return customer.name;

  const firstName = customer.firstName || "";
  const lastName = customer.lastName || "";

  return `${firstName} ${lastName}`.trim() || "Guest Customer";
};

const getTotalQuantity = (order) =>
  (order?.items || []).reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0
  );

const getOrderTotal = (order) =>
  Number(order?.total ?? order?.totalAmount ?? order?.grandTotal ?? 0);

const getAuthToken = () => {
  if (typeof window === "undefined") return "";

  const possibleKeys = [
    "token",
    "accessToken",
    "authToken",
    "velor-token",
    "velor-auth-token",
    "jwt",
  ];

  for (const key of possibleKeys) {
    const value = localStorage.getItem(key);

    if (!value) continue;

    try {
      const parsed = JSON.parse(value);

      if (typeof parsed === "string") return parsed;
      if (parsed?.token) return parsed.token;
      if (parsed?.accessToken) return parsed.accessToken;
    } catch {
      return value;
    }
  }

  return "";
};

const getErrorMessage = (result, fallback) =>
  result?.message || result?.error || fallback;

function StatusBadge({ status }) {
  const normalizedStatus = status || "pending";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${STATUS_STYLES[normalizedStatus] || "border-gray-200 bg-gray-50 text-gray-600"}`}
    >
      {normalizedStatus}
    </span>
  );
}

function OrderDetailsModal({ order, onClose }) {
  if (!order) return null;

  const customer = order.customer || {};
  const address = order.shippingAddress || {};
  const items = order.items || [];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
          <div>
            <p className="text-xs text-gray-400">Order Details</p>
            <h2 className="mt-1 text-lg font-semibold">
              {order.orderNumber || order._id}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center border hover:bg-gray-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="border p-4">
              <div className="flex items-center gap-2 text-gray-500">
                <Phone size={15} />
                <span className="text-xs">Customer</span>
              </div>

              <p className="mt-2 text-sm font-semibold">
                {getCustomerName(order)}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {customer.phone || "No phone"}
              </p>

              {customer.email && (
                <p className="mt-1 break-all text-xs text-gray-500">
                  {customer.email}
                </p>
              )}
            </div>

            <div className="border p-4">
              <div className="flex items-center gap-2 text-gray-500">
                <MapPin size={15} />
                <span className="text-xs">Delivery Address</span>
              </div>

              <p className="mt-2 text-sm leading-6">
                {address.address || "Address not available"}
                {address.area ? `, ${address.area}` : ""}
                {address.district ? `, ${address.district}` : ""}
                {address.division ? `, ${address.division}` : ""}
                {address.postalCode ? ` - ${address.postalCode}` : ""}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">
              Ordered Products ({items.length})
            </h3>

            <div className="divide-y border">
              {items.map((item, index) => (
                <div
                  key={item.productId || item._id || index}
                  className="flex items-center gap-3 p-3 sm:p-4"
                >
                  <div className="h-16 w-14 shrink-0 overflow-hidden bg-gray-100">
                    {item.image || item.images?.[0] ? (
                      <img
                        src={item.image || item.images?.[0]}
                        alt={item.name || item.title || "Product"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Package size={20} className="text-gray-300" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {item.name || item.title || "Product"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Qty: {item.quantity || 1}
                      {item.size ? ` · Size: ${item.size}` : ""}
                      {item.color ? ` · Color: ${item.color}` : ""}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {formatPrice(item.price)} each
                    </p>
                  </div>

                  <p className="text-sm font-semibold">
                    {formatPrice(
                      item.lineTotal ??
                        item.price * (item.quantity || 1)
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border bg-gray-50 p-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>

              {Number(order.discount) > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-500">
                <span>Delivery</span>
                <span>{formatPrice(order.deliveryCharge)}</span>
              </div>

              <div className="flex justify-between border-t pt-3 text-base font-semibold">
                <span>Total</span>
                <span>{formatPrice(getOrderTotal(order))}</span>
              </div>
            </div>
          </div>

          {(order.note || order.notes) && (
            <div className="border p-4">
              <h3 className="text-xs font-semibold">Order Notes</h3>
              <p className="mt-2 text-sm text-gray-600">
                {order.note || order.notes}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="border p-3">
              <p className="text-xs text-gray-400">Payment</p>
              <p className="mt-1 text-sm font-medium">
                {order.paymentMethod === "cod" ||
                order.paymentMethod === "cash_on_delivery"
                  ? "Cash on Delivery"
                  : order.paymentMethod || "Cash on Delivery"}
              </p>
            </div>

            <div className="border p-3">
              <p className="text-xs text-gray-400">Status</p>
              <div className="mt-2">
                <StatusBadge status={order.status} />
              </div>
            </div>

            <div className="border p-3">
              <p className="text-xs text-gray-400">Created</p>
              <p className="mt-1 text-xs font-medium">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchOrders = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const token = getAuthToken();

        const params = new URLSearchParams({
          page: String(page),
          limit: "20",
        });

        if (statusFilter) params.set("status", statusFilter);
        if (search.trim()) params.set("search", search.trim());

        const headers = {};

        // Legacy JWT support. Better Auth uses the session cookie.
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(
          `${ORDERS_API}?${params.toString()}`,
          {
            method: "GET",
            headers,
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok || result.success === false) {
          throw new Error(
            getErrorMessage(result, "Failed to load orders")
          );
        }

        // Supports multiple common backend response formats.
        const fetchedOrders =
          result.orders ||
          result.data?.orders ||
          result.data ||
          result.results ||
          [];

        setOrders(Array.isArray(fetchedOrders) ? fetchedOrders : []);

        setPagination(
          result.pagination ||
            result.data?.pagination || {
              page,
              total: fetchedOrders.length,
              totalPages: 1,
            }
        );
      } catch (err) {
        setError(err.message || "Something went wrong");
        setOrders([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, statusFilter, search]
  );

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Automatically refresh order data every 30 seconds.
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchOrders]);

  const updateStatus = async (orderId, newStatus) => {
    const token = getAuthToken();

    setUpdatingId(orderId);

    try {
      const headers = {
        "Content-Type": "application/json",
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        `${ORDERS_API}/${orderId}/status`,
        {
          method: "PATCH",
          headers,
          credentials: "include",
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(
          getErrorMessage(result, "Failed to update order")
        );
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) =>
          prev ? { ...prev, status: newStatus } : prev
        );
      }
    } catch (err) {
      alert(err.message);
      await fetchOrders(true);
    } finally {
      setUpdatingId("");
    }
  };

  const deleteOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this order?"
    );

    if (!confirmed) return;

    const token = getAuthToken();

    setDeletingId(orderId);

    try {
      const headers = {};

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        `${ORDERS_API}/${orderId}`,
        {
          method: "DELETE",
          headers,
          credentials: "include",
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(
          getErrorMessage(result, "Failed to delete order")
        );
      }

      setOrders((prev) =>
        prev.filter((order) => order._id !== orderId)
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder(null);
      }

      await fetchOrders(true);
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId("");
    }
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const totalOrderValue = orders.reduce(
    (sum, order) => sum + getOrderTotal(order),
    0
  );

  const pendingCount = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const totalOrders = pagination.total || orders.length;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400">
            VELOR ADMIN
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
            Orders
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage customer orders and fulfillment.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 border border-gray-200 bg-white px-4 py-3 text-xs font-medium transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh Orders
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-gray-200 bg-white p-5">
          <p className="text-xs text-gray-500">Total Orders</p>
          <p className="mt-2 text-2xl font-semibold">
            {totalOrders}
          </p>
        </div>

        <div className="border border-gray-200 bg-white p-5">
          <p className="text-xs text-gray-500">
            Pending on this page
          </p>
          <p className="mt-2 text-2xl font-semibold text-amber-600">
            {pendingCount}
          </p>
        </div>

        <div className="border border-gray-200 bg-white p-5">
          <p className="text-xs text-gray-500">
            Order value on this page
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {formatPrice(totalOrderValue)}
          </p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col gap-3 border border-gray-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search order, customer, phone..."
            className="w-full border border-gray-200 py-3 pl-9 pr-3 text-sm outline-none focus:border-black"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => handleStatusFilter(e.target.value)}
          className="border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-black sm:w-48"
        >
          <option value="">All Status</option>

          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <AlertCircle size={18} className="shrink-0" />
          <div>
            <p className="font-medium">Could not load orders</p>
            <p className="mt-1">{error}</p>
            <button
              onClick={() => fetchOrders(true)}
              className="mt-2 underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* TABLE */}
      <div className="overflow-hidden border border-gray-200 bg-white">
        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <div className="text-center">
              <Loader2
                size={28}
                className="mx-auto animate-spin text-gray-400"
              />
              <p className="mt-3 text-sm text-gray-500">
                Loading orders from backend...
              </p>
            </div>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center px-5 text-center">
            <Package size={32} className="text-gray-300" />
            <h3 className="mt-4 text-sm font-semibold">
              No orders found
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Orders will appear here when customers place orders.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="border-b bg-gray-50">
                <tr className="text-[10px] uppercase tracking-wider text-gray-500">
                  <th className="px-4 py-4">Order</th>
                  <th className="px-4 py-4">Customer</th>
                  <th className="px-4 py-4">District</th>
                  <th className="px-4 py-4">Items</th>
                  <th className="px-4 py-4">Total</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-4 py-4">
                      <p className="text-xs font-semibold">
                        {order.orderNumber || order._id}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-xs font-medium">
                        {getCustomerName(order)}
                      </p>
                      <p className="mt-1 text-[10px] text-gray-500">
                        {order.customer?.phone || "No phone"}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-xs text-gray-600">
                      {order.shippingAddress?.district || "—"}
                    </td>

                    <td className="px-4 py-4 text-xs text-gray-600">
                      {getTotalQuantity(order)}
                    </td>

                    <td className="px-4 py-4 text-xs font-semibold">
                      {formatPrice(getOrderTotal(order))}
                    </td>

                    <td className="px-4 py-4 text-[10px] text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-2">
                        <StatusBadge status={order.status} />

                        <select
                          value={order.status || "pending"}
                          disabled={updatingId === order._id}
                          onChange={(e) =>
                            updateStatus(order._id, e.target.value)
                          }
                          className="max-w-[130px] border border-gray-200 bg-white px-2 py-1.5 text-[10px] outline-none disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {updatingId === order._id && (
                          <span className="text-[10px] text-gray-400">
                            Updating...
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          title="View order"
                          className="flex h-8 w-8 items-center justify-center border border-gray-200 transition hover:bg-gray-100"
                        >
                          <Eye size={14} />
                        </button>

                        <button
                          onClick={() => deleteOrder(order._id)}
                          disabled={deletingId === order._id}
                          title="Delete order"
                          className="flex h-8 w-8 items-center justify-center border border-gray-200 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === order._id ? (
                            <Loader2
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={14} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {!loading && pagination.totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">
            Page {pagination.page || page} of {pagination.totalPages} ·{" "}
            {pagination.total || totalOrders} orders
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="flex h-9 items-center gap-1 border border-gray-200 px-3 text-xs disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="flex h-9 items-center gap-1 border border-gray-200 px-3 text-xs disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
