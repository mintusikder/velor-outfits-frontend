"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Filter,
  Download,
  MoreHorizontal,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  Package,
  MapPin,
  Phone,
  Mail,
  CreditCard,
} from "lucide-react";

const initialOrders = [
  {
    id: "VO-1048",
    customer: "Ahmed Rahman",
    email: "ahmed@example.com",
    phone: "+880 1712-345678",
    date: "2026-11-28",
    items: 3,
    total: 4250,
    payment: "Paid",
    method: "Cash on Delivery",
    status: "Delivered",
    address: "Dhanmondi, Dhaka, Bangladesh",
  },
  {
    id: "VO-1047",
    customer: "Nusrat Jahan",
    email: "nusrat@example.com",
    phone: "+880 1812-987654",
    date: "2026-11-28",
    items: 2,
    total: 2850,
    payment: "Paid",
    method: "bKash",
    status: "Processing",
    address: "Uttara, Dhaka, Bangladesh",
  },
  {
    id: "VO-1046",
    customer: "Tanvir Hasan",
    email: "tanvir@example.com",
    phone: "+880 1912-223344",
    date: "2026-11-27",
    items: 1,
    total: 1650,
    payment: "Pending",
    method: "Cash on Delivery",
    status: "Pending",
    address: "Chattogram, Bangladesh",
  },
  {
    id: "VO-1045",
    customer: "Sadia Islam",
    email: "sadia@example.com",
    phone: "+880 1612-778899",
    date: "2026-11-27",
    items: 4,
    total: 6200,
    payment: "Paid",
    method: "Card",
    status: "Shipped",
    address: "Mirpur, Dhaka, Bangladesh",
  },
  {
    id: "VO-1044",
    customer: "Rafi Ahmed",
    email: "rafi@example.com",
    phone: "+880 1512-445566",
    date: "2026-11-26",
    items: 2,
    total: 3100,
    payment: "Refunded",
    method: "bKash",
    status: "Cancelled",
    address: "Sylhet, Bangladesh",
  },
  {
    id: "VO-1043",
    customer: "Maliha Chowdhury",
    email: "maliha@example.com",
    phone: "+880 1711-112233",
    date: "2026-11-26",
    items: 3,
    total: 4850,
    payment: "Paid",
    method: "Card",
    status: "Delivered",
    address: "Banani, Dhaka, Bangladesh",
  },
  {
    id: "VO-1042",
    customer: "Imran Hossain",
    email: "imran@example.com",
    phone: "+880 1811-556677",
    date: "2026-11-25",
    items: 1,
    total: 2200,
    payment: "Pending",
    method: "Cash on Delivery",
    status: "Processing",
    address: "Rajshahi, Bangladesh",
  },
  {
    id: "VO-1041",
    customer: "Farzana Akter",
    email: "farzana@example.com",
    phone: "+880 1911-889900",
    date: "2026-11-25",
    items: 2,
    total: 3750,
    payment: "Paid",
    method: "bKash",
    status: "Shipped",
    address: "Gazipur, Bangladesh",
  },
  {
    id: "VO-1040",
    customer: "Shakib Mahmud",
    email: "shakib@example.com",
    phone: "+880 1611-334455",
    date: "2026-11-24",
    items: 2,
    total: 2900,
    payment: "Paid",
    method: "Card",
    status: "Delivered",
    address: "Khulna, Bangladesh",
  },
  {
    id: "VO-1039",
    customer: "Ayesha Siddika",
    email: "ayesha@example.com",
    phone: "+880 1511-667788",
    date: "2026-11-24",
    items: 3,
    total: 5400,
    payment: "Pending",
    method: "Cash on Delivery",
    status: "Pending",
    address: "Narayanganj, Bangladesh",
  },
];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Processing: "bg-blue-50 text-blue-700 border-blue-200",
  Shipped: "bg-violet-50 text-violet-700 border-violet-200",
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const paymentStyles = {
  Paid: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Refunded: "bg-rose-50 text-rose-700",
};

const tabs = [
  "All Orders",
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[status] || "bg-gray-100 text-gray-600"}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function PaymentBadge({ payment }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${paymentStyles[payment] || "bg-gray-100 text-gray-600"}`}
    >
      {payment}
    </span>
  );
}

function StatCard({ title, value, change, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#242424]">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${iconBg}`}>
          <Icon size={20} className={iconColor} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs">
        <span className="flex items-center gap-1 font-medium text-emerald-600">
          <ArrowUpRight size={14} />
          {change}
        </span>
        <span className="text-gray-400">vs last month</span>
      </div>
    </div>
  );
}

function OrderDetailsModal({ order, onClose, onStatusChange }) {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <p className="text-xs text-gray-400">Order details</p>
            <h2 className="mt-1 text-xl font-semibold text-gray-900">
              {order.id}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400">Customer</p>
              <p className="mt-2 font-semibold text-gray-800">{order.customer}</p>
              <div className="mt-3 space-y-2 text-sm text-gray-500">
                <p className="flex items-center gap-2">
                  <Mail size={14} />
                  {order.email}
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={14} />
                  {order.phone}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400">Order information</p>
              <p className="mt-2 font-semibold text-gray-800">
                {formatDate(order.date)}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                {order.items} item(s)
              </p>
              <p className="mt-1 text-lg font-semibold text-gray-900">
                {formatCurrency(order.total)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-400">Delivery address</p>
            <p className="mt-2 flex items-start gap-2 text-sm text-gray-700">
              <MapPin size={16} className="mt-0.5 shrink-0 text-gray-400" />
              {order.address}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400">Payment method</p>
              <p className="mt-2 flex items-center gap-2 font-medium text-gray-800">
                <CreditCard size={16} />
                {order.method}
              </p>
              <div className="mt-3">
                <PaymentBadge payment={order.payment} />
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400">Order status</p>
              <div className="mt-3">
                <StatusBadge status={order.status} />
              </div>
              <select
                value={order.status}
                onChange={(e) => onStatusChange(order.id, e.target.value)}
                className="mt-3 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-gray-400"
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="rounded-lg bg-[#242424] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState(initialOrders);
  const [activeTab, setActiveTab] = useState("All Orders");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesTab =
        activeTab === "All Orders" || order.status === activeTab;

      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase()) ||
        order.email.toLowerCase().includes(search.toLowerCase());

      const matchesDate = !dateFilter || order.date === dateFilter;

      return matchesTab && matchesSearch && matchesDate;
    });
  }, [orders, activeTab, search, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalRevenue = orders
    .filter((order) => order.payment === "Paid")
    .reduce((sum, order) => sum + order.total, 0);

  const pendingCount = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const processingCount = orders.filter(
    (order) => order.status === "Processing"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  function updateOrderStatus(orderId, newStatus) {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );

    setSelectedOrder((previous) =>
      previous?.id === orderId
        ? { ...previous, status: newStatus }
        : previous
    );
  }

  function handleTabChange(tab) {
    setActiveTab(tab);
    setCurrentPage(1);
  }

  function handleSearchChange(value) {
    setSearch(value);
    setCurrentPage(1);
  }

  function exportOrders() {
    const headers = [
      "Order ID",
      "Customer",
      "Email",
      "Phone",
      "Date",
      "Items",
      "Total",
      "Payment",
      "Method",
      "Status",
    ];

    const rows = filteredOrders.map((order) => [
      order.id,
      order.customer,
      order.email,
      order.phone,
      order.date,
      order.items,
      order.total,
      order.payment,
      order.method,
      order.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "velor-orders.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#242424]">
            Orders
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track all customer orders in one place.
          </p>
        </div>

        <button
          onClick={exportOrders}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E3DE] bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <Download size={16} />
          Export Orders
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Orders"
          value={orders.length}
          change="+12.8%"
          icon={ShoppingBag}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />

        <StatCard
          title="Pending Orders"
          value={pendingCount}
          change="+4.2%"
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />

        <StatCard
          title="Processing"
          value={processingCount}
          change="+8.1%"
          icon={Package}
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
        />

        <StatCard
          title="Delivered"
          value={deliveredCount}
          change="+16.4%"
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
      </div>

      {/* Revenue summary */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EAE8E3] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Paid revenue from listed orders</p>
          <h2 className="mt-1 text-2xl font-semibold text-[#242424]">
            {formatCurrency(totalRevenue)}
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
          <ArrowUpRight size={16} />
          Revenue overview
        </div>
      </div>

      {/* Orders table container */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE8E3] bg-white">
        {/* Tabs */}
        <div className="border-b border-gray-100">
          <div className="flex gap-1 overflow-x-auto px-4 pt-4 sm:px-5">
            {tabs.map((tab) => {
              const count =
                tab === "All Orders"
                  ? orders.length
                  : orders.filter((order) => order.status === tab).length;

              return (
                <button
                  key={tab}
                  onClick={() => handleTabChange(tab)}
                  className={`flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 text-sm transition ${
                    activeTab === tab
                      ? "border-[#242424] font-medium text-[#242424]"
                      : "border-transparent text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {tab}
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      activeTab === tab
                        ? "bg-gray-100 text-gray-700"
                        : "bg-gray-50 text-gray-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search order, customer or email..."
              className="w-full rounded-xl border border-gray-200 bg-[#FAFAF9] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <CalendarDays
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-600 outline-none focus:border-gray-400"
              />
            </div>

            {dateFilter && (
              <button
                onClick={() => setDateFilter("")}
                className="rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50"
                title="Clear date"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead>
              <tr className="bg-[#FAFAF9] text-xs font-medium text-gray-500">
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Items</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paginatedOrders.map((order) => (
                <tr
                  key={order.id}
                  className="transition hover:bg-[#FAFAF8]"
                >
                  <td className="px-5 py-4">
                    <span className="font-medium text-[#242424]">{order.id}</span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-medium text-gray-800">
                      {order.customer}
                    </div>
                    <div className="mt-1 text-xs text-gray-400">
                      {order.email}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {formatDate(order.date)}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {order.items} items
                  </td>

                  <td className="px-5 py-4 font-medium text-gray-800">
                    {formatCurrency(order.total)}
                  </td>

                  <td className="px-5 py-4">
                    <PaymentBadge payment={order.payment} />
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={order.status} />
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      title="View order"
                      className="inline-flex items-center justify-center rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-gray-300 hover:bg-white hover:text-gray-900"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}

              {paginatedOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                      <ShoppingBag size={20} className="text-gray-400" />
                    </div>
                    <h3 className="mt-3 font-medium text-gray-800">
                      No orders found
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Rows per page</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm outline-none"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>

            <span>
              Showing{" "}
              {filteredOrders.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}
              -
              {Math.min(currentPage * pageSize, filteredOrders.length)} of{" "}
              {filteredOrders.length}
            </span>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={currentPage === 1}
              className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="min-w-20 text-center text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              disabled={currentPage >= totalPages}
              className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={updateOrderStatus}
        />
      )}
    </div>
  );
}