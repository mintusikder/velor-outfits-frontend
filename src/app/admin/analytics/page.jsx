"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChartNoAxesCombined,
  TrendingUp,
  ShoppingBag,
  Package,
  CalendarDays,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Layers3,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  BarChart3,
} from "lucide-react";

// ========================================
// API CONFIG
// ========================================

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ORDERS_ENDPOINTS = [
  `${API_URL}/api/v1/orders/admin`,
  `${API_URL}/api/v1/orders`,
];

const PRODUCTS_ENDPOINT = `${API_URL}/api/v1/products/admin/all`;

// ========================================
// CONSTANTS
// ========================================

const DATE_RANGES = [
  { label: "Last 7 Days", value: "7" },
  { label: "Last 30 Days", value: "30" },
  { label: "Last 90 Days", value: "90" },
  { label: "This Year", value: "year" },
  { label: "All Time", value: "all" },
];

const SUCCESS_STATUSES = ["delivered"];

const CANCELLED_STATUSES = [
  "cancelled",
  "canceled",
  "rejected",
  "failed",
];

const PENDING_STATUSES = [
  "pending",
  "processing",
  "confirmed",
  "placed",
];

const SHIPPING_STATUSES = [
  "shipped",
  "shipping",
  "out for delivery",
  "in transit",
];

const CURRENCY = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

const NUMBER_FORMAT = new Intl.NumberFormat("en-BD");

// ========================================
// HELPERS
// ========================================

function formatMoney(value) {
  return CURRENCY.format(Number(value) || 0);
}

function formatNumber(value) {
  return NUMBER_FORMAT.format(Number(value) || 0);
}

function getOrderStatus(order) {
  return String(
    order?.status ||
      order?.orderStatus ||
      order?.paymentStatus ||
      "unknown"
  )
    .trim()
    .toLowerCase()
    .replace(/_/g, " ");
}

function isDelivered(order) {
  return SUCCESS_STATUSES.includes(getOrderStatus(order));
}

function isCancelled(order) {
  return CANCELLED_STATUSES.includes(getOrderStatus(order));
}

function getOrderDate(order) {
  const value =
    order?.createdAt ||
    order?.created_at ||
    order?.orderDate ||
    order?.date ||
    order?.updatedAt;

  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function getOrderTotal(order) {
  const possibleValues = [
    order?.pricing?.total,
    order?.totalAmount,
    order?.totalPrice,
    order?.grandTotal,
    order?.total,
    order?.amount,
    order?.summary?.total,
  ];

  for (const value of possibleValues) {
    const number = Number(value);

    if (value !== undefined && value !== null && !Number.isNaN(number)) {
      return number;
    }
  }

  return 0;
}

function getOrderItems(order) {
  if (Array.isArray(order?.items)) return order.items;
  if (Array.isArray(order?.products)) return order.products;
  if (Array.isArray(order?.orderItems)) return order.orderItems;

  return [];
}

function getItemQuantity(item) {
  return Math.max(
    0,
    Number(item?.quantity || item?.qty || item?.count || 1)
  );
}

function getItemName(item) {
  return (
    item?.name ||
    item?.productName ||
    item?.title ||
    item?.product?.name ||
    "Unnamed Product"
  );
}

function getItemPrice(item) {
  return Number(
    item?.salePrice ??
      item?.price ??
      item?.unitPrice ??
      item?.product?.salePrice ??
      item?.product?.price ??
      0
  );
}

function getItemProductId(item) {
  const id =
    item?.productId ||
    item?.product_id ||
    item?.product?._id ||
    item?.product?.id ||
    item?._id;

  return id ? String(id) : "";
}

function getItemCategory(item, products) {
  const productId = getItemProductId(item);

  const matchedProduct = products.find((product) => {
    return String(product._id || product.id) === productId;
  });

  const category =
    item?.category ||
    item?.product?.category ||
    matchedProduct?.category ||
    matchedProduct?.categoryName;

  if (typeof category === "string") return category;

  return (
    category?.name ||
    category?.title ||
    category?.label ||
    category?.slug ||
    "Uncategorized"
  );
}

function extractArray(result, type) {
  const data = result?.data;

  if (type === "orders") {
    return (
      result?.orders ||
      result?.data?.orders ||
      result?.data?.data ||
      result?.data?.results ||
      result?.results ||
      result?.items ||
      (Array.isArray(data) ? data : null) ||
      (Array.isArray(result) ? result : [])
    );
  }

  return (
    result?.products ||
    result?.data?.products ||
    result?.data?.data ||
    result?.data?.results ||
    result?.results ||
    result?.items ||
    (Array.isArray(data) ? data : null) ||
    (Array.isArray(result) ? result : [])
  );
}

function getPagination(result) {
  return (
    result?.pagination ||
    result?.data?.pagination ||
    result?.meta?.pagination ||
    result?.meta ||
    {}
  );
}

// ========================================
// API FETCH
// ========================================

async function fetchPage(endpoint, page = 1) {
  const response = await fetch(
    `${endpoint}?page=${page}&limit=100`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      result?.message ||
        result?.error ||
        `Request failed (${response.status})`
    );

    error.status = response.status;
    throw error;
  }

  if (result?.success === false) {
    throw new Error(result?.message || "API request failed.");
  }

  return result;
}

async function fetchAllPages(endpoint, type) {
  const firstResult = await fetchPage(endpoint, 1);
  const firstItems = extractArray(firstResult, type);

  const pagination = getPagination(firstResult);

  const totalPages = Math.max(
    1,
    Number(
      pagination?.totalPages ||
        pagination?.pages ||
        pagination?.pageCount ||
        1
    )
  );

  if (totalPages <= 1) {
    return firstItems;
  }

  const remainingPages = Array.from(
    { length: totalPages - 1 },
    (_, index) => index + 2
  );

  const remainingResults = await Promise.all(
    remainingPages.map((page) => fetchPage(endpoint, page))
  );

  const remainingItems = remainingResults.flatMap((result) =>
    extractArray(result, type)
  );

  return [...firstItems, ...remainingItems];
}

async function fetchOrders() {
  let lastError;

  for (const endpoint of ORDERS_ENDPOINTS) {
    try {
      return await fetchAllPages(endpoint, "orders");
    } catch (error) {
      lastError = error;

      // Try the next route only for missing endpoint.
      if (error.status !== 404) {
        throw error;
      }
    }
  }

  throw lastError || new Error("Orders API not found.");
}

async function fetchProducts() {
  return fetchAllPages(PRODUCTS_ENDPOINT, "products");
}

// ========================================
// DATE HELPERS
// ========================================

function getDateRange(range) {
  const now = new Date();
  const start = new Date(now);

  if (range === "7") {
    start.setDate(now.getDate() - 6);
  } else if (range === "30") {
    start.setDate(now.getDate() - 29);
  } else if (range === "90") {
    start.setDate(now.getDate() - 89);
  } else if (range === "year") {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
  } else if (range === "all") {
    return null;
  }

  start.setHours(0, 0, 0, 0);

  return {
    start,
    end: now,
  };
}

function isInsideRange(date, range) {
  if (!date) return false;
  if (!range) return true;

  return date >= range.start && date <= range.end;
}

function getDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getShortDate(date) {
  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
  });
}

function getMonthLabel(date) {
  return date.toLocaleDateString("en-BD", {
    month: "short",
    year: "2-digit",
  });
}

function getChartData(orders, range) {
  const currentDate = new Date();
  const days =
    range === "7" ? 7 :
    range === "30" ? 30 :
    range === "90" ? 90 :
    range === "year" ? 365 : 30;

  const start = new Date(currentDate);
  start.setDate(start.getDate() - days + 1);
  start.setHours(0, 0, 0, 0);

  const chartOrders = orders.filter((order) => {
    const date = getOrderDate(order);
    return date && date >= start && date <= currentDate && isDelivered(order);
  });

  // 90 days and year views are grouped by week/month for cleaner chart.
  if (range === "90" || range === "year" || range === "all") {
    const groups = {};

    chartOrders.forEach((order) => {
      const date = getOrderDate(order);
      if (!date) return;

      let key;
      let label;

      if (range === "90") {
        const weekStart = new Date(date);
        weekStart.setDate(
          weekStart.getDate() - weekStart.getDay()
        );

        key = getDateKey(weekStart);
        label = getShortDate(weekStart);
      } else {
        key = `${date.getFullYear()}-${date.getMonth()}`;
        label = getMonthLabel(date);
      }

      if (!groups[key]) {
        groups[key] = {
          label,
          revenue: 0,
          orders: 0,
        };
      }

      groups[key].revenue += getOrderTotal(order);
      groups[key].orders += 1;
    });

    return Object.values(groups);
  }

  const groups = {};

  for (let index = 0; index < days; index++) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);

    groups[getDateKey(date)] = {
      label: getShortDate(date),
      revenue: 0,
      orders: 0,
    };
  }

  chartOrders.forEach((order) => {
    const date = getOrderDate(order);
    if (!date) return;

    const key = getDateKey(date);

    if (groups[key]) {
      groups[key].revenue += getOrderTotal(order);
      groups[key].orders += 1;
    }
  });

  return Object.values(groups);
}

// ========================================
// STATUS COMPONENT
// ========================================

function StatusBadge({ status }) {
  const normalized = status.toLowerCase();

  let color = "bg-gray-100 text-gray-600";

  if (
    normalized.includes("deliver") ||
    normalized.includes("complete")
  ) {
    color = "bg-green-50 text-green-700";
  } else if (
    normalized.includes("cancel") ||
    normalized.includes("reject") ||
    normalized.includes("fail")
  ) {
    color = "bg-red-50 text-red-700";
  } else if (
    normalized.includes("ship") ||
    normalized.includes("transit")
  ) {
    color = "bg-blue-50 text-blue-700";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("process") ||
    normalized.includes("confirm")
  ) {
    color = "bg-amber-50 text-amber-700";
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${color}`}
    >
      {status}
    </span>
  );
}

// ========================================
// METRIC CARD
// ========================================

function MetricCard({
  title,
  value,
  note,
  icon: Icon,
  accent = "gray",
}) {
  const accents = {
    gray: "bg-gray-100 text-gray-600",
    green: "bg-green-50 text-green-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="rounded-xl border border-[#EAE8E3] bg-white p-5 transition hover:shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-gray-500">
          {title}
        </p>

        <div className={`rounded-lg p-2 ${accents[accent]}`}>
          <Icon size={17} />
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold tracking-tight text-[#171717]">
        {value}
      </h3>

      <p className="mt-2 text-[11px] text-gray-400">
        {note}
      </p>
    </div>
  );
}

// ========================================
// SALES CHART
// ========================================

function SalesChart({ data }) {
  const maxRevenue = Math.max(
    ...data.map((item) => item.revenue),
    1
  );

  const hasSales = data.some((item) => item.revenue > 0);

  return (
    <div className="mt-6">
      <div className="flex h-[250px] items-end gap-1.5 sm:gap-2">
        {data.map((item, index) => {
          const height = Math.max(
            item.revenue > 0 ? 4 : 0,
            (item.revenue / maxRevenue) * 100
          );

          return (
            <div
              key={`${item.label}-${index}`}
              className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
            >
              {/* Tooltip */}
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-lg bg-[#171717] px-3 py-2 text-white shadow-lg group-hover:block">
                <p className="whitespace-nowrap text-[10px] text-gray-300">
                  {item.label}
                </p>

                <p className="mt-1 whitespace-nowrap text-xs font-semibold">
                  {formatMoney(item.revenue)}
                </p>

                <p className="whitespace-nowrap text-[10px] text-gray-300">
                  {item.orders} orders
                </p>
              </div>

              <div
                className={`w-full rounded-t-sm transition-all duration-300 ${
                  item.revenue > 0
                    ? "bg-[#087BC1] hover:bg-[#05669f]"
                    : "bg-[#F0F0ED]"
                }`}
                style={{
                  height: `${height}%`,
                  minHeight: item.revenue > 0 ? "5px" : "2px",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Chart Labels */}
      <div className="mt-3 flex justify-between gap-1 border-t border-gray-100 pt-3">
        {data.length <= 10
          ? data.map((item, index) => (
              <span
                key={index}
                className="min-w-0 flex-1 truncate text-center text-[9px] text-gray-400 sm:text-[10px]"
              >
                {item.label}
              </span>
            ))
          : [data[0], data[Math.floor(data.length / 2)], data[data.length - 1]].map(
              (item, index) => (
                <span
                  key={index}
                  className="text-[10px] text-gray-400"
                >
                  {item?.label}
                </span>
              )
            )}
      </div>

      {!hasSales && (
        <p className="mt-4 text-center text-xs text-gray-400">
          No delivered sales in this date range.
        </p>
      )}
    </div>
  );
}

// ========================================
// PRODUCT PERFORMANCE
// ========================================

function ProductPerformance({ products }) {
  const maxUnits = Math.max(
    ...products.map((product) => product.units),
    1
  );

  if (!products.length) {
    return (
      <div className="flex min-h-[180px] items-center justify-center rounded-lg bg-[#FAFAF9] p-5 text-center">
        <p className="text-xs text-gray-400">
          No product sales data available for this date range.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-5">
      {products.slice(0, 5).map((product, index) => (
        <div key={`${product.name}-${index}`}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-gray-700">
                {product.name}
              </p>

              <p className="mt-1 text-[10px] text-gray-400">
                {formatNumber(product.units)} units sold
              </p>
            </div>

            <p className="shrink-0 text-xs font-semibold text-[#171717]">
              {formatMoney(product.revenue)}
            </p>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#087BC1]"
              style={{
                width: `${(product.units / maxUnits) * 100}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ========================================
// CATEGORY PERFORMANCE
// ========================================

function CategoryPerformance({ categories }) {
  const totalUnits = categories.reduce(
    (sum, item) => sum + item.units,
    0
  );

  if (!categories.length) {
    return (
      <div className="flex min-h-[180px] items-center justify-center rounded-lg bg-[#FAFAF9] p-5 text-center">
        <p className="text-xs text-gray-400">
          No category sales data available.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-4">
      {categories.slice(0, 6).map((category, index) => {
        const percentage =
          totalUnits > 0
            ? (category.units / totalUnits) * 100
            : 0;

        return (
          <div key={`${category.name}-${index}`}>
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers3 size={13} className="text-gray-400" />

                <p className="text-xs font-medium text-gray-700">
                  {category.name}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs font-semibold text-gray-700">
                  {formatMoney(category.revenue)}
                </p>

                <p className="text-[10px] text-gray-400">
                  {percentage.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#F0C928]"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ========================================
// ORDER STATUS
// ========================================

function OrderStatusSection({ statuses, total }) {
  const icons = {
    delivered: CheckCircle2,
    pending: Clock3,
    processing: Clock3,
    shipped: Truck,
    cancelled: XCircle,
    canceled: XCircle,
  };

  if (!statuses.length) {
    return (
      <div className="rounded-lg bg-[#FAFAF9] p-8 text-center">
        <p className="text-xs text-gray-400">
          No order status data.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-3">
      {statuses.map((item) => {
        const Icon = icons[item.status] || Package;

        const percentage =
          total > 0 ? (item.count / total) * 100 : 0;

        return (
          <div
            key={item.status}
            className="flex items-center gap-3"
          >
            <div className="rounded-lg bg-gray-50 p-2">
              <Icon size={14} className="text-gray-500" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-xs capitalize text-gray-600">
                  {item.status}
                </p>

                <p className="text-xs font-semibold text-gray-700">
                  {item.count}{" "}
                  <span className="font-normal text-gray-400">
                    ({percentage.toFixed(1)}%)
                  </span>
                </p>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#087BC1]"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ========================================
// MAIN ANALYTICS PAGE
// ========================================

export default function AnalyticsPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [dateRange, setDateRange] = useState("30");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ----------------------------------------
  // LOAD DATA
  // ----------------------------------------

  const loadAnalytics = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [ordersResult, productsResult] = await Promise.allSettled([
        fetchOrders(),
        fetchProducts(),
      ]);

      if (ordersResult.status === "rejected") {
        throw ordersResult.reason;
      }

      setOrders(ordersResult.value);

      if (productsResult.status === "fulfilled") {
        setProducts(productsResult.value);
      } else {
        console.warn(
          "Analytics products fetch error:",
          productsResult.reason
        );

        setProducts([]);
      }
    } catch (err) {
      console.error("Analytics loading error:", err);

      setError(
        err?.message ||
          "Unable to load analytics data. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  // ----------------------------------------
  // FILTER ORDERS BY DATE
  // ----------------------------------------

  const filteredOrders = useMemo(() => {
    const range = getDateRange(dateRange);

    return orders.filter((order) =>
      isInsideRange(getOrderDate(order), range)
    );
  }, [orders, dateRange]);

  // ----------------------------------------
  // DELIVERED ORDERS
  // ----------------------------------------

  const deliveredOrders = useMemo(
    () => filteredOrders.filter(isDelivered),
    [filteredOrders]
  );

  const cancelledOrders = useMemo(
    () => filteredOrders.filter(isCancelled),
    [filteredOrders]
  );

  // ----------------------------------------
  // METRICS
  // ----------------------------------------

  const totalRevenue = useMemo(() => {
    return deliveredOrders.reduce(
      (sum, order) => sum + getOrderTotal(order),
      0
    );
  }, [deliveredOrders]);

  const totalOrderCount = filteredOrders.length;

  const averageOrderValue =
    deliveredOrders.length > 0
      ? totalRevenue / deliveredOrders.length
      : 0;

  const productsSold = useMemo(() => {
    return deliveredOrders.reduce((total, order) => {
      return (
        total +
        getOrderItems(order).reduce(
          (sum, item) => sum + getItemQuantity(item),
          0
        )
      );
    }, 0);
  }, [deliveredOrders]);

  // ----------------------------------------
  // CHART DATA
  // ----------------------------------------

  const chartData = useMemo(
    () => getChartData(orders, dateRange),
    [orders, dateRange]
  );

  // ----------------------------------------
  // TOP PRODUCTS
  // ----------------------------------------

  const topProducts = useMemo(() => {
    const map = {};

    deliveredOrders.forEach((order) => {
      getOrderItems(order).forEach((item) => {
        const name = getItemName(item);
        const productId = getItemProductId(item);
        const key = productId || name;

        if (!map[key]) {
          map[key] = {
            name,
            units: 0,
            revenue: 0,
          };
        }

        const quantity = getItemQuantity(item);

        map[key].units += quantity;
        map[key].revenue += getItemPrice(item) * quantity;
      });
    });

    return Object.values(map).sort(
      (a, b) => b.units - a.units
    );
  }, [deliveredOrders]);

  // ----------------------------------------
  // CATEGORY DATA
  // ----------------------------------------

  const categoryData = useMemo(() => {
    const map = {};

    deliveredOrders.forEach((order) => {
      getOrderItems(order).forEach((item) => {
        const category = getItemCategory(item, products);
        const quantity = getItemQuantity(item);
        const revenue = getItemPrice(item) * quantity;

        if (!map[category]) {
          map[category] = {
            name: category,
            units: 0,
            revenue: 0,
          };
        }

        map[category].units += quantity;
        map[category].revenue += revenue;
      });
    });

    return Object.values(map).sort(
      (a, b) => b.revenue - a.revenue
    );
  }, [deliveredOrders, products]);

  // ----------------------------------------
  // STATUS DATA
  // ----------------------------------------

  const statusData = useMemo(() => {
    const map = {};

    filteredOrders.forEach((order) => {
      const status = getOrderStatus(order);

      map[status] = (map[status] || 0) + 1;
    });

    return Object.entries(map)
      .map(([status, count]) => ({
        status,
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [filteredOrders]);

  // ----------------------------------------
  // OTHER METRICS
  // ----------------------------------------

  const pendingCount = filteredOrders.filter((order) =>
    PENDING_STATUSES.includes(getOrderStatus(order))
  ).length;

  const shippingCount = filteredOrders.filter((order) =>
    SHIPPING_STATUSES.includes(getOrderStatus(order))
  ).length;

  const deliveredCount = deliveredOrders.length;

  const deliveryRate =
    totalOrderCount > 0
      ? (deliveredCount / totalOrderCount) * 100
      : 0;

  const cancellationRate =
    totalOrderCount > 0
      ? (cancelledOrders.length / totalOrderCount) * 100
      : 0;

  const totalUnitsInInventory = products.reduce((sum, product) => {
    return sum + Number(product.stock || product.inventory || 0);
  }, 0);

  const lowStockProducts = products.filter((product) => {
    const stock = Number(product.stock || product.inventory || 0);

    return stock > 0 && stock <= 5;
  }).length;

  // ----------------------------------------
  // LOADING STATE
  // ----------------------------------------

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-xs text-gray-500">
            Store performance & insights
          </p>

          <h2 className="mt-1 text-2xl font-bold text-[#171717]">
            Analytics
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-xl border border-[#EAE8E3] bg-white p-5"
            >
              <div className="h-3 w-24 rounded bg-gray-100" />
              <div className="mt-6 h-8 w-32 rounded bg-gray-100" />
              <div className="mt-3 h-3 w-28 rounded bg-gray-100" />
            </div>
          ))}
        </div>

        <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-[#EAE8E3] bg-white">
          <div className="text-center">
            <RefreshCw
              size={22}
              className="mx-auto animate-spin text-[#087BC1]"
            />

            <p className="mt-3 text-xs text-gray-500">
              Loading analytics data...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------
  // ERROR STATE
  // ----------------------------------------

  if (error && !orders.length) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-xs text-gray-500">
            Store performance & insights
          </p>

          <h2 className="mt-1 text-2xl font-bold text-[#171717]">
            Analytics
          </h2>
        </div>

        <div className="rounded-xl border border-red-100 bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
            <ChartNoAxesCombined
              size={22}
              className="text-red-500"
            />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-gray-800">
            Analytics data could not be loaded
          </h3>

          <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-gray-500">
            {error}
          </p>

          <button
            onClick={() => loadAnalytics(true)}
            disabled={refreshing}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#087BC1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#05669f] disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs text-gray-500">
            Store performance & insights
          </p>

          <h2 className="mt-1 text-2xl font-bold text-[#171717]">
            Analytics
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Monitor sales, orders and product performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-[#EAE8E3] bg-white px-3 py-2.5">
            <CalendarDays size={14} className="text-gray-500" />

            <select
              value={dateRange}
              onChange={(event) => setDateRange(event.target.value)}
              className="cursor-pointer bg-transparent text-xs font-medium text-gray-700 outline-none"
            >
              {DATE_RANGES.map((range) => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => loadAnalytics(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-[#EAE8E3] bg-white px-3.5 py-2.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* ERROR BANNER */}
      {error && (
        <div className="rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-700">
          {error}
        </div>
      )}

      {/* MAIN METRICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={formatMoney(totalRevenue)}
          note={`${deliveredCount} delivered orders`}
          icon={TrendingUp}
          accent="green"
        />

        <MetricCard
          title="Total Orders"
          value={formatNumber(totalOrderCount)}
          note={`${pendingCount} pending / processing`}
          icon={ShoppingBag}
          accent="blue"
        />

        <MetricCard
          title="Average Order Value"
          value={formatMoney(averageOrderValue)}
          note="Average of delivered orders"
          icon={ChartNoAxesCombined}
          accent="amber"
        />

        <MetricCard
          title="Products Sold"
          value={formatNumber(productsSold)}
          note="Units from delivered orders"
          icon={Package}
          accent="gray"
        />
      </div>

      {/* SALES CHART */}
      <div className="rounded-xl border border-[#EAE8E3] bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-[#171717]">
              Sales Overview
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Delivered revenue and order trends
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#087BC1]" />

            <span className="text-[10px] text-gray-500">
              Delivered revenue
            </span>
          </div>
        </div>

        <SalesChart data={chartData} />
      </div>

      {/* PERFORMANCE */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* TOP PRODUCTS */}
        <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">
                Top Performing Products
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Best sellers by units sold
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-2">
              <TrendingUp size={16} className="text-[#087BC1]" />
            </div>
          </div>

          <ProductPerformance products={topProducts} />
        </div>

        {/* CATEGORY */}
        <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">
                Category Performance
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Revenue by product category
              </p>
            </div>

            <div className="rounded-lg bg-amber-50 p-2">
              <Layers3 size={16} className="text-amber-600" />
            </div>
          </div>

          <CategoryPerformance categories={categoryData} />
        </div>
      </div>

      {/* ORDER STATUS + STORE PERFORMANCE */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* ORDER STATUS */}
        <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
          <div>
            <h3 className="text-sm font-semibold text-[#171717]">
              Order Status Breakdown
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Orders grouped by current status
            </p>
          </div>

          <OrderStatusSection
            statuses={statusData}
            total={totalOrderCount}
          />
        </div>

        {/* STORE PERFORMANCE */}
        <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
          <div>
            <h3 className="text-sm font-semibold text-[#171717]">
              Store Performance
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Operational metrics for selected period
            </p>
          </div>

          <div className="mt-5 space-y-4">
            {/* Delivered */}
            <div className="flex items-center justify-between rounded-lg bg-[#FAFAF9] p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-50 p-2">
                  <CheckCircle2
                    size={16}
                    className="text-green-600"
                  />
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-700">
                    Delivered Orders
                  </p>

                  <p className="mt-1 text-[10px] text-gray-400">
                    Successfully completed
                  </p>
                </div>
              </div>

              <p className="text-lg font-bold text-gray-800">
                {formatNumber(deliveredCount)}
              </p>
            </div>

            {/* Shipping */}
            <div className="flex items-center justify-between rounded-lg bg-[#FAFAF9] p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2">
                  <Truck size={16} className="text-blue-600" />
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-700">
                    In Shipping
                  </p>

                  <p className="mt-1 text-[10px] text-gray-400">
                    Shipped / in transit
                  </p>
                </div>
              </div>

              <p className="text-lg font-bold text-gray-800">
                {formatNumber(shippingCount)}
              </p>
            </div>

            {/* Inventory */}
            <div className="flex items-center justify-between rounded-lg bg-[#FAFAF9] p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-50 p-2">
                  <Package size={16} className="text-amber-600" />
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-700">
                    Total Inventory
                  </p>

                  <p className="mt-1 text-[10px] text-gray-400">
                    Units currently in stock
                  </p>
                </div>
              </div>

              <p className="text-lg font-bold text-gray-800">
                {formatNumber(totalUnitsInInventory)}
              </p>
            </div>

            {/* Low Stock */}
            <div className="flex items-center justify-between rounded-lg bg-[#FAFAF9] p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-red-50 p-2">
                  <ArrowDownRight size={16} className="text-red-600" />
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-700">
                    Low Stock Products
                  </p>

                  <p className="mt-1 text-[10px] text-gray-400">
                    Stock of 1–5 units
                  </p>
                </div>
              </div>

              <p className="text-lg font-bold text-gray-800">
                {formatNumber(lowStockProducts)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SUMMARY FOOTER */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-green-50 p-2">
              <ArrowUpRight size={16} className="text-green-600" />
            </div>

            <p className="text-xs font-medium text-gray-500">
              Delivery Rate
            </p>
          </div>

          <h3 className="mt-4 text-2xl font-bold text-[#171717]">
            {deliveryRate.toFixed(1)}%
          </h3>

          <p className="mt-2 text-[11px] text-gray-400">
            {deliveredCount} delivered out of {totalOrderCount} orders
          </p>
        </div>

        <div className="rounded-xl border border-[#EAE8E3] bg-white p-5">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-red-50 p-2">
              <ArrowDownRight size={16} className="text-red-600" />
            </div>

            <p className="text-xs font-medium text-gray-500">
              Cancellation Rate
            </p>
          </div>

          <h3 className="mt-4 text-2xl font-bold text-[#171717]">
            {cancellationRate.toFixed(1)}%
          </h3>

          <p className="mt-2 text-[11px] text-gray-400">
            {cancelledOrders.length} cancelled out of {totalOrderCount} orders
          </p>
        </div>
      </div>

      {/* LAST UPDATED */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE8E3] pt-4">
        <p className="text-[10px] text-gray-400">
          Analytics based on current backend order data.
        </p>

        <p className="text-[10px] text-gray-400">
          {orders.length} orders loaded · {products.length} products loaded
        </p>
      </div>
    </div>
  );
}