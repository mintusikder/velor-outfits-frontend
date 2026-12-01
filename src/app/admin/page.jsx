
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Clock3,
  ArrowRight,
  Plus,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Truck,
  XCircle,
  Boxes,
  BarChart3,
  CalendarDays,
  Eye,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ORDERS_API = `${API_URL}/api/v1/orders/admin`;
const PRODUCTS_API = `${API_URL}/api/v1/products/admin/all`;

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

// ========================================
// HELPERS
// ========================================

function getAuthToken() {
  if (typeof window === "undefined") return "";

  const keys = [
    "token",
    "accessToken",
    "authToken",
    "velor-token",
    "velor-auth-token",
    "jwt",
  ];

  for (const key of keys) {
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
}

function getOrderTotal(order) {
  return Number(
    order?.total ??
      order?.pricing?.total ??
      order?.grandTotal ??
      0
  );
}

function getOrderSubtotal(order) {
  return Number(
    order?.subtotal ??
      order?.pricing?.subtotal ??
      0
  );
}

function getDeliveryCharge(order) {
  return Number(
    order?.deliveryCharge ??
      order?.pricing?.deliveryCharge ??
      0
  );
}

function getCustomerName(order) {
  const customer = order?.customer || {};

  const fullName =
    customer.name ||
    customer.fullName ||
    `${customer.firstName || ""} ${customer.lastName || ""}`.trim();

  return fullName || "Guest Customer";
}

function getOrderItems(order) {
  return Array.isArray(order?.items) ? order.items : [];
}

function getItemQuantity(item) {
  return Number(item?.quantity || item?.qty || 1);
}

function getProductName(item) {
  return item?.name || item?.productName || "Unknown Product";
}

function getProductStock(product) {
  return Number(product?.stock || 0);
}

function getProductImage(product) {
  const firstImage =
    product?.images?.[0]?.url ||
    product?.images?.[0]?.viewerUrl ||
    product?.images?.[0]?.thumbnailUrl ||
    product?.images?.[0] ||
    product?.image ||
    product?.imageUrl ||
    "";

  return typeof firstImage === "string" ? firstImage : "";
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateShort(value) {
  return new Date(value).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
  });
}

function getStatusStyle(status) {
  const styles = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    confirmed: "bg-blue-50 text-blue-700 border-blue-200",
    processing: "bg-purple-50 text-purple-700 border-purple-200",
    shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
    delivered: "bg-green-50 text-green-700 border-green-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  return styles[status] || "bg-gray-50 text-gray-600 border-gray-200";
}

function getDateStart(daysAgo = 0) {
  const date = new Date();

  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);

  return date;
}

function isSameDay(dateA, dateB) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function isInCurrentMonth(date) {
  const now = new Date();

  return (
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

// ========================================
// PAGINATED API FETCH
// ========================================

async function fetchAllPages(endpoint, token) {
  const firstUrl = `${endpoint}?page=1&limit=100`;
  const headers = token
    ? { Authorization: `Bearer ${token}` }
    : {};

  const firstResponse = await fetch(firstUrl, {
    headers,
    credentials: "include",
    cache: "no-store",
  });

  const firstResult = await firstResponse.json();

  if (!firstResponse.ok || !firstResult.success) {
    throw new Error(
      firstResult.message || "Failed to load dashboard data."
    );
  }

  const firstItems =
    firstResult.orders || firstResult.products || [];

  const totalPages = Number(
    firstResult.pagination?.totalPages || 1
  );

  if (totalPages <= 1) {
    return {
      items: firstItems,
      total: Number(firstResult.pagination?.total ?? firstItems.length),
    };
  }

  const requests = Array.from(
    { length: totalPages - 1 },
    (_, index) => index + 2
  ).map(async (page) => {
    const response = await fetch(
      `${endpoint}?page=${page}&limit=100`,
      {
        headers,
        credentials: "include",
        cache: "no-store",
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || `Failed to load page ${page}.`
      );
    }

    return result.orders || result.products || [];
  });

  const remainingItems = await Promise.all(requests);

  return {
    items: [
      ...firstItems,
      ...remainingItems.flat(),
    ],
    total: Number(firstResult.pagination?.total ?? firstItems.length),
  };
}

// ========================================
// STATUS BADGE
// ========================================

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${getStatusStyle(status)}`}
    >
      {status || "pending"}
    </span>
  );
}

// ========================================
// STAT CARD
// ========================================

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconBg = "bg-gray-50",
  iconColor = "text-gray-600",
}) {
  return (
    <div className="rounded-xl border border-[#EAE8E3] bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-3 break-words text-xl font-bold text-[#171717] sm:text-2xl">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-2.5 ${iconBg}`}>
          <Icon size={18} className={iconColor} />
        </div>
      </div>

      <p className="mt-3 text-[11px] text-gray-400">
        {description}
      </p>
    </div>
  );
}

// ========================================
// SALES CHART
// ========================================

function SalesChart({ data }) {
  const maxValue = Math.max(
    ...data.map((item) => item.revenue),
    1
  );

  return (
    <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#171717]">
            Last 7 Days Sales
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Revenue from delivered orders
          </p>
        </div>

        <BarChart3 size={18} className="text-gray-400" />
      </div>

      <div className="mt-6 flex h-48 items-end gap-2 sm:gap-3">
        {data.map((day) => {
          const height =
            day.revenue > 0
              ? Math.max((day.revenue / maxValue) * 100, 5)
              : 3;

          return (
            <div
              key={day.key}
              className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              <div className="flex h-full w-full items-end justify-center">
                <div
                  title={formatPrice(day.revenue)}
                  className="w-full max-w-10 rounded-t-md bg-[#123B59] transition-all duration-500 hover:bg-[#087BC1]"
                  style={{
                    height: `${height}%`,
                    minHeight: "3px",
                  }}
                />
              </div>

              <p className="truncate text-[9px] text-gray-400 sm:text-[10px]">
                {day.label}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
        <span className="h-2.5 w-2.5 rounded-sm bg-[#123B59]" />

        <span className="text-[10px] text-gray-500">
          Delivered order revenue
        </span>
      </div>
    </div>
  );
}

// ========================================
// ORDER STATUS OVERVIEW
// ========================================

function OrderStatusOverview({ orders }) {
  const counts = useMemo(() => {
    const result = {};

    ORDER_STATUSES.forEach((status) => {
      result[status] = 0;
    });

    orders.forEach((order) => {
      const status = order.status || "pending";

      if (result[status] !== undefined) {
        result[status] += 1;
      }
    });

    return result;
  }, [orders]);

  const total = orders.length || 1;

  return (
    <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
      <h3 className="text-sm font-semibold text-[#171717]">
        Order Status Overview
      </h3>

      <p className="mt-1 text-xs text-gray-500">
        Current order fulfillment breakdown
      </p>

      <div className="mt-5 space-y-4">
        {ORDER_STATUSES.map((status) => {
          const count = counts[status] || 0;
          const percentage = (count / total) * 100;

          return (
            <div key={status}>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs capitalize text-gray-600">
                  {status}
                </span>

                <span className="text-xs font-semibold text-gray-800">
                  {count}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#123B59] transition-all duration-500"
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ========================================
// TOP PRODUCTS
// ========================================

function TopProducts({ products }) {
  return (
    <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#171717]">
            Top Selling Products
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Based on ordered quantities
          </p>
        </div>

        <Link
          href="/admin/products"
          className="text-xs text-gray-500 hover:text-black"
        >
          View All
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="flex min-h-40 items-center justify-center text-center">
          <p className="text-xs text-gray-400">
            No product sales data available yet.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {products.slice(0, 5).map((product, index) => (
            <div
              key={product.id}
              className="flex items-center gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-50 text-[10px] font-semibold text-gray-500">
                {index + 1}
              </div>

              <div className="h-12 w-10 shrink-0 overflow-hidden rounded-md bg-gray-100">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Package size={16} className="text-gray-300" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-gray-800">
                  {product.name}
                </p>

                <p className="mt-1 text-[10px] text-gray-400">
                  {product.sold} sold
                </p>
              </div>

              <p className="shrink-0 text-xs font-semibold text-gray-700">
                {formatPrice(product.revenue)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========================================
// INVENTORY OVERVIEW
// ========================================

function InventoryOverview({ products }) {
  const totalStock = products.reduce(
    (sum, product) => sum + getProductStock(product),
    0
  );

  const lowStockProducts = products.filter((product) => {
    const stock = getProductStock(product);

    return stock > 0 && stock <= 5;
  });

  const outOfStockProducts = products.filter(
    (product) => getProductStock(product) <= 0
  );

  return (
    <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#171717]">
          Inventory Overview
        </h3>

        <Link
          href="/admin/products"
          className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 hover:text-black"
        >
          Products
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-[10px] text-gray-500">
            Total Stock
          </p>

          <p className="mt-2 text-lg font-bold text-gray-900">
            {totalStock}
          </p>
        </div>

        <div className="rounded-lg bg-amber-50 p-3">
          <p className="text-[10px] text-amber-700">
            Low Stock
          </p>

          <p className="mt-2 text-lg font-bold text-amber-700">
            {lowStockProducts.length}
          </p>
        </div>

        <div className="rounded-lg bg-red-50 p-3">
          <p className="text-[10px] text-red-600">
            Out of Stock
          </p>

          <p className="mt-2 text-lg font-bold text-red-600">
            {outOfStockProducts.length}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        {lowStockProducts.slice(0, 4).map((product) => (
          <div
            key={product._id}
            className="flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50/50 px-3 py-2"
          >
            <p className="truncate text-xs text-gray-700">
              {product.name}
            </p>

            <span className="ml-3 shrink-0 text-xs font-semibold text-amber-700">
              {getProductStock(product)} left
            </span>
          </div>
        ))}

        {outOfStockProducts.slice(0, 4).map((product) => (
          <div
            key={product._id}
            className="flex items-center justify-between rounded-lg border border-red-100 bg-red-50/50 px-3 py-2"
          >
            <p className="truncate text-xs text-gray-700">
              {product.name}
            </p>

            <span className="ml-3 shrink-0 text-xs font-semibold text-red-600">
              Out of stock
            </span>
          </div>
        ))}

        {lowStockProducts.length === 0 &&
          outOfStockProducts.length === 0 && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3">
              <CheckCircle2 size={16} className="text-green-600" />

              <p className="text-xs text-green-700">
                All products have sufficient stock.
              </p>
            </div>
          )}
      </div>
    </div>
  );
}

// ========================================
// RECENT ORDERS
// ========================================

function RecentOrders({ orders }) {
  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 8);

  return (
    <div className="overflow-hidden rounded-xl border border-[#EAE8E3] bg-white xl:col-span-2">
      <div className="flex items-center justify-between border-b border-[#F0EEEA] p-5">
        <div>
          <h3 className="text-sm font-semibold text-[#171717]">
            Recent Orders
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Latest orders from your store
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500 transition hover:text-black"
        >
          View All
          <ArrowRight size={13} />
        </Link>
      </div>

      {recentOrders.length === 0 ? (
        <div className="flex min-h-52 items-center justify-center p-6 text-center">
          <div>
            <ShoppingBag
              size={30}
              strokeWidth={1.3}
              className="mx-auto text-gray-300"
            />

            <p className="mt-3 text-sm font-medium text-gray-600">
              No orders yet
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Orders will appear here after customers place them.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead className="border-b bg-gray-50">
              <tr className="text-[10px] uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {recentOrders.map((order) => (
                <tr
                  key={order._id}
                  className="transition hover:bg-gray-50"
                >
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-gray-800">
                      {order.orderNumber || order._id}
                    </p>
                  </td>

                  <td className="px-4 py-3">
                    <p className="max-w-36 truncate text-xs text-gray-700">
                      {getCustomerName(order)}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-400">
                      {order.customer?.phone || "—"}
                    </p>
                  </td>

                  <td className="px-4 py-3 text-xs font-semibold">
                    {formatPrice(getOrderTotal(order))}
                  </td>

                  <td className="px-4 py-3 text-[10px] text-gray-500">
                    {formatDate(order.createdAt)}
                  </td>

                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ========================================
// MAIN DASHBOARD
// ========================================

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const [totalOrders, setTotalOrders] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ========================================
  // FETCH DASHBOARD DATA
  // ========================================

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const token = getAuthToken();

      const [ordersData, productsData] = await Promise.all([
        fetchAllPages(ORDERS_API, token),
        fetchAllPages(PRODUCTS_API, token),
      ]);

      setOrders(ordersData.items);
      setProducts(productsData.items);

      setTotalOrders(ordersData.total);
      setTotalProducts(productsData.total);
    } catch (err) {
      console.error("Dashboard fetch error:", err);

      setError(
        err.message || "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // ========================================
  // CALCULATIONS
  // ========================================

  const deliveredOrders = useMemo(
    () => orders.filter((order) => order.status === "delivered"),
    [orders]
  );

  const pendingOrders = useMemo(
    () => orders.filter((order) => order.status === "pending"),
    [orders]
  );

  const totalRevenue = useMemo(
    () =>
      deliveredOrders.reduce(
        (sum, order) => sum + getOrderTotal(order),
        0
      ),
    [deliveredOrders]
  );

  const averageOrderValue =
    deliveredOrders.length > 0
      ? totalRevenue / deliveredOrders.length
      : 0;

  const todayOrders = useMemo(() => {
    const today = new Date();

    return orders.filter((order) => {
      if (!order.createdAt) return false;

      return isSameDay(new Date(order.createdAt), today);
    });
  }, [orders]);

  const todayRevenue = useMemo(
    () =>
      deliveredOrders
        .filter((order) => {
          if (!order.createdAt) return false;

          return isSameDay(
            new Date(order.createdAt),
            new Date()
          );
        })
        .reduce(
          (sum, order) => sum + getOrderTotal(order),
          0
        ),
    [deliveredOrders]
  );

  const monthRevenue = useMemo(
    () =>
      deliveredOrders
        .filter((order) => {
          if (!order.createdAt) return false;

          return isInCurrentMonth(
            new Date(order.createdAt)
          );
        })
        .reduce(
          (sum, order) => sum + getOrderTotal(order),
          0
        ),
    [deliveredOrders]
  );

  const totalItemsSold = useMemo(
    () =>
      deliveredOrders.reduce(
        (sum, order) =>
          sum +
          getOrderItems(order).reduce(
            (itemSum, item) =>
              itemSum + getItemQuantity(item),
            0
          ),
        0
      ),
    [deliveredOrders]
  );

  // ========================================
  // 7-DAY SALES CHART
  // ========================================

  const salesChartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = getDateStart(6 - index);

      const revenue = deliveredOrders
        .filter((order) => {
          if (!order.createdAt) return false;

          return isSameDay(
            new Date(order.createdAt),
            date
          );
        })
        .reduce(
          (sum, order) => sum + getOrderTotal(order),
          0
        );

      return {
        key: date.toISOString(),
        label: date.toLocaleDateString("en-BD", {
          weekday: "short",
        }),
        revenue,
      };
    });
  }, [deliveredOrders]);

  // ========================================
  // TOP PRODUCTS
  // ========================================

  const topProducts = useMemo(() => {
    const productMap = new Map();

    deliveredOrders.forEach((order) => {
      getOrderItems(order).forEach((item) => {
        const id =
          String(item.productId || item._id || item.name);

        const quantity = getItemQuantity(item);
        const revenue =
          Number(item.subtotal) ||
          Number(item.unitPrice || item.price || 0) * quantity;

        const current = productMap.get(id) || {
          id,
          name: getProductName(item),
          sold: 0,
          revenue: 0,
          image: item.image || "",
        };

        current.sold += quantity;
        current.revenue += revenue;

        productMap.set(id, current);
      });
    });

    return Array.from(productMap.values()).sort(
      (a, b) => b.sold - a.sold
    );
  }, [deliveredOrders]);

  // ========================================
  // SALES SUMMARY
  // ========================================

  const salesSummary = [
    {
      label: "Today",
      value: todayRevenue,
    },
    {
      label: "This Month",
      value: monthRevenue,
    },
    {
      label: "Total Revenue",
      value: totalRevenue,
    },
  ];

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2
            size={32}
            className="mx-auto animate-spin text-[#123B59]"
          />

          <p className="mt-4 text-sm text-gray-500">
            Loading your dashboard...
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Fetching live store data
          </p>
        </div>
      </div>
    );
  }

  // ========================================
  // ERROR
  // ========================================

  if (error && orders.length === 0 && products.length === 0) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <AlertCircle
            size={20}
            className="shrink-0 text-red-500"
          />

          <div className="flex-1">
            <h3 className="text-sm font-semibold text-red-700">
              Dashboard data could not be loaded
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {error}
            </p>

            <button
              onClick={() => fetchDashboard(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#123B59] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0b2c44]"
            >
              <RefreshCw size={14} />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // DASHBOARD UI
  // ========================================

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs text-gray-500">
            Welcome back to VELOR
          </p>

          <h2 className="mt-1 text-2xl font-bold text-[#171717]">
            Store Overview
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Live overview of your store performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#171717] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#333]"
          >
            <Plus size={16} />
            ADD PRODUCT
          </Link>
        </div>
      </div>

      {/* REFRESH ERROR */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
          <AlertCircle size={15} />
          {error}
        </div>
      )}

      {/* MAIN STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatPrice(totalRevenue)}
          description="Revenue from delivered orders"
          icon={TrendingUp}
          iconBg="bg-green-50"
          iconColor="text-green-600"
        />

        <StatCard
          title="Total Orders"
          value={totalOrders.toLocaleString("en-BD")}
          description="All orders in your store"
          icon={ShoppingBag}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />

        <StatCard
          title="Total Products"
          value={totalProducts.toLocaleString("en-BD")}
          description="Products in catalog"
          icon={Package}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
        />

        <StatCard
          title="Pending Orders"
          value={pendingOrders.length.toLocaleString("en-BD")}
          description="Orders awaiting processing"
          icon={Clock3}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
      </div>

      {/* SECONDARY STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Orders"
          value={todayOrders.length.toLocaleString("en-BD")}
          description="Orders received today"
          icon={CalendarDays}
        />

        <StatCard
          title="Today's Revenue"
          value={formatPrice(todayRevenue)}
          description="Delivered orders today"
          icon={TrendingUp}
          iconBg="bg-green-50"
          iconColor="text-green-600"
        />

        <StatCard
          title="Average Order Value"
          value={formatPrice(averageOrderValue)}
          description="Average delivered order"
          icon={BarChart3}
        />

        <StatCard
          title="Items Sold"
          value={totalItemsSold.toLocaleString("en-BD")}
          description="Items from delivered orders"
          icon={Boxes}
        />
      </div>

      {/* RECENT ORDERS + QUICK ACTIONS */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <RecentOrders orders={orders} />

        {/* QUICK ACTIONS */}
        <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
          <h3 className="text-sm font-semibold text-[#171717]">
            Quick Actions
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Frequently used admin shortcuts
          </p>

          <div className="mt-5 space-y-3">
            <Link
              href="/admin/products/new"
              className="flex items-center justify-between rounded-lg border border-[#EAE8E3] p-4 transition hover:bg-[#FAFAF9]"
            >
              <div className="flex items-center gap-3">
                <Package size={17} />

                <span className="text-xs font-medium">
                  Add New Product
                </span>
              </div>

              <ArrowRight size={15} className="text-gray-400" />
            </Link>

            <Link
              href="/admin/orders"
              className="flex items-center justify-between rounded-lg border border-[#EAE8E3] p-4 transition hover:bg-[#FAFAF9]"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag size={17} />

                <span className="text-xs font-medium">
                  Manage Orders
                </span>
              </div>

              <ArrowRight size={15} className="text-gray-400" />
            </Link>

            <Link
              href="/admin/analytics"
              className="flex items-center justify-between rounded-lg border border-[#EAE8E3] p-4 transition hover:bg-[#FAFAF9]"
            >
              <div className="flex items-center gap-3">
                <TrendingUp size={17} />

                <span className="text-xs font-medium">
                  View Analytics
                </span>
              </div>

              <ArrowRight size={15} className="text-gray-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* SALES CHART + ORDER STATUS */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SalesChart data={salesChartData} />

        <OrderStatusOverview orders={orders} />
      </div>

      {/* INVENTORY + TOP PRODUCTS */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <InventoryOverview products={products} />

        <TopProducts products={topProducts} />
      </div>

      {/* SALES SUMMARY */}
      <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
        <div className="flex items-center gap-2">
          <TrendingUp size={18} className="text-[#123B59]" />

          <h3 className="text-sm font-semibold text-[#171717]">
            Sales Summary
          </h3>
        </div>

        <p className="mt-1 text-xs text-gray-500">
          Revenue summary from delivered orders
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {salesSummary.map((item) => (
            <div
              key={item.label}
              className="rounded-lg bg-[#FAFAF9] p-4"
            >
              <p className="text-xs text-gray-500">
                {item.label}
              </p>

              <p className="mt-2 text-lg font-bold text-[#171717]">
                {formatPrice(item.value)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-[#EAE8E3] pt-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row">
          <p className="text-[10px] text-gray-400">
            © {new Date().getFullYear()} VELOR OUTFITS. Admin Dashboard.
          </p>

          <p className="text-[10px] text-gray-400">
            Live store data from MongoDB.
          </p>
        </div>
      </footer>
    </div>
  );
}
