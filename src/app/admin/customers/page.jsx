"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Download,
  Eye,
  Users,
  UserCheck,
  UserPlus,
  Wallet,
  ChevronLeft,
  ChevronRight,
  X,
  Mail,
  Phone,
  MapPin,
  ShoppingBag,
  CalendarDays,
} from "lucide-react";

const initialCustomers = [
  {
    id: "CUS-1001",
    name: "Ahmed Rahman",
    email: "ahmed.rahman@gmail.com",
    phone: "+880 1712-345678",
    location: "Dhanmondi, Dhaka",
    joined: "2026-10-12",
    orders: 12,
    spent: 24500,
    status: "Active",
  },
  {
    id: "CUS-1002",
    name: "Nusrat Jahan",
    email: "nusrat.jahan@gmail.com",
    phone: "+880 1812-987654",
    location: "Uttara, Dhaka",
    joined: "2026-10-18",
    orders: 8,
    spent: 18200,
    status: "Active",
  },
  {
    id: "CUS-1003",
    name: "Tanvir Hasan",
    email: "tanvir.hasan@gmail.com",
    phone: "+880 1912-223344",
    location: "Chattogram",
    joined: "2026-11-02",
    orders: 3,
    spent: 7600,
    status: "Active",
  },
  {
    id: "CUS-1004",
    name: "Sadia Islam",
    email: "sadia.islam@gmail.com",
    phone: "+880 1612-778899",
    location: "Mirpur, Dhaka",
    joined: "2026-09-22",
    orders: 15,
    spent: 32100,
    status: "Active",
  },
  {
    id: "CUS-1005",
    name: "Rafi Ahmed",
    email: "rafi.ahmed@gmail.com",
    phone: "+880 1512-445566",
    location: "Sylhet",
    joined: "2026-11-05",
    orders: 1,
    spent: 1650,
    status: "Inactive",
  },
  {
    id: "CUS-1006",
    name: "Maliha Chowdhury",
    email: "maliha.c@gmail.com",
    phone: "+880 1711-112233",
    location: "Banani, Dhaka",
    joined: "2026-08-15",
    orders: 21,
    spent: 48750,
    status: "Active",
  },
  {
    id: "CUS-1007",
    name: "Imran Hossain",
    email: "imran.hossain@gmail.com",
    phone: "+880 1811-556677",
    location: "Rajshahi",
    joined: "2026-11-10",
    orders: 2,
    spent: 4200,
    status: "Active",
  },
  {
    id: "CUS-1008",
    name: "Farzana Akter",
    email: "farzana.akter@gmail.com",
    phone: "+880 1911-889900",
    location: "Gazipur",
    joined: "2026-09-05",
    orders: 9,
    spent: 19700,
    status: "Active",
  },
  {
    id: "CUS-1009",
    name: "Shakib Mahmud",
    email: "shakib.mahmud@gmail.com",
    phone: "+880 1611-334455",
    location: "Khulna",
    joined: "2026-10-25",
    orders: 5,
    spent: 11300,
    status: "Inactive",
  },
  {
    id: "CUS-1010",
    name: "Ayesha Siddika",
    email: "ayesha.siddika@gmail.com",
    phone: "+880 1511-667788",
    location: "Narayanganj",
    joined: "2026-11-14",
    orders: 4,
    spent: 9800,
    status: "Active",
  },
  {
    id: "CUS-1011",
    name: "Samiul Karim",
    email: "samiul.karim@gmail.com",
    phone: "+880 1713-223344",
    location: "Mohammadpur, Dhaka",
    joined: "2026-10-30",
    orders: 6,
    spent: 14200,
    status: "Active",
  },
  {
    id: "CUS-1012",
    name: "Nabila Tasnim",
    email: "nabila.tasnim@gmail.com",
    phone: "+880 1813-667788",
    location: "Barishal",
    joined: "2026-11-20",
    orders: 1,
    spent: 2200,
    status: "Active",
  },
];

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Inactive: "bg-gray-100 text-gray-600 border-gray-200",
};

const tabs = ["All Customers", "Active", "Inactive"];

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

function CustomerStatus({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        statusStyles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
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
        <span className="font-medium text-emerald-600">{change}</span>
        <span className="text-gray-400">vs last month</span>
      </div>
    </div>
  );
}

function CustomerDetailsModal({ customer, onClose }) {
  if (!customer) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <p className="text-xs text-gray-400">Customer details</p>
            <h2 className="mt-1 text-xl font-semibold text-gray-900">
              {customer.name}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal content */}
        <div className="space-y-5 p-5">
          <div className="flex items-center gap-4 rounded-xl bg-[#FAFAF9] p-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#242424] text-xl font-semibold text-white">
              {customer.name
                .split(" ")
                .map((word) => word[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>

            <div>
              <h3 className="font-semibold text-gray-900">{customer.name}</h3>
              <p className="mt-1 text-sm text-gray-500">{customer.id}</p>
              <div className="mt-2">
                <CustomerStatus status={customer.status} />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Mail size={16} className="text-gray-400" />
              <span>{customer.email}</span>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Phone size={16} className="text-gray-400" />
              <span>{customer.phone}</span>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <MapPin size={16} className="text-gray-400" />
              <span>{customer.location}</span>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <CalendarDays size={16} className="text-gray-400" />
              <span>Joined {formatDate(customer.joined)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-gray-100 p-4">
              <div className="flex items-center gap-2 text-gray-400">
                <ShoppingBag size={16} />
                <span className="text-xs">Total orders</span>
              </div>
              <p className="mt-2 text-xl font-semibold text-gray-900">
                {customer.orders}
              </p>
            </div>

            <div className="rounded-xl border border-gray-100 p-4">
              <div className="flex items-center gap-2 text-gray-400">
                <Wallet size={16} />
                <span className="text-xs">Total spent</span>
              </div>
              <p className="mt-2 text-xl font-semibold text-gray-900">
                {formatCurrency(customer.spent)}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full rounded-xl bg-[#242424] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const [customers] = useState(initialCustomers);
  const [activeTab, setActiveTab] = useState("All Customers");
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesTab =
        activeTab === "All Customers" || customer.status === activeTab;

      const searchText = search.toLowerCase();

      const matchesSearch =
        customer.name.toLowerCase().includes(searchText) ||
        customer.email.toLowerCase().includes(searchText) ||
        customer.phone.toLowerCase().includes(searchText) ||
        customer.id.toLowerCase().includes(searchText);

      return matchesTab && matchesSearch;
    });
  }, [customers, activeTab, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / pageSize)
  );

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalCustomers = customers.length;

  const activeCustomers = customers.filter(
    (customer) => customer.status === "Active"
  ).length;

  const newCustomers = customers.filter((customer) => {
    const joinedDate = new Date(`${customer.joined}T00:00:00`);
    const now = new Date();

    return (
      joinedDate.getMonth() === now.getMonth() &&
      joinedDate.getFullYear() === now.getFullYear()
    );
  }).length;

  const totalSpent = customers.reduce(
    (sum, customer) => sum + customer.spent,
    0
  );

  function handleTabChange(tab) {
    setActiveTab(tab);
    setCurrentPage(1);
  }

  function handleSearchChange(value) {
    setSearch(value);
    setCurrentPage(1);
  }

  function exportCustomers() {
    const headers = [
      "Customer ID",
      "Name",
      "Email",
      "Phone",
      "Location",
      "Joined",
      "Orders",
      "Total Spent",
      "Status",
    ];

    const rows = filteredCustomers.map((customer) => [
      customer.id,
      customer.name,
      customer.email,
      customer.phone,
      customer.location,
      customer.joined,
      customer.orders,
      customer.spent,
      customer.status,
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
    link.download = "velor-customers.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#242424]">
            Customers
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your customers and understand their shopping activity.
          </p>
        </div>

        <button
          onClick={exportCustomers}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E3DE] bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <Download size={16} />
          Export Customers
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Customers"
          value={totalCustomers}
          change="+12.5%"
          icon={Users}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />

        <StatCard
          title="Active Customers"
          value={activeCustomers}
          change="+8.2%"
          icon={UserCheck}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />

        <StatCard
          title="New Customers"
          value={newCustomers}
          change="+18.4%"
          icon={UserPlus}
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
        />

        <StatCard
          title="Customer Spending"
          value={formatCurrency(totalSpent)}
          change="+14.6%"
          icon={Wallet}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
      </div>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE8E3] bg-white">
        {/* Tabs */}
        <div className="border-b border-gray-100">
          <div className="flex gap-1 overflow-x-auto px-4 pt-4 sm:px-5">
            {tabs.map((tab) => {
              const count =
                tab === "All Customers"
                  ? customers.length
                  : customers.filter((customer) => customer.status === tab).length;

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

        {/* Search */}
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
              placeholder="Search customer, email, phone..."
              className="w-full rounded-xl border border-gray-200 bg-[#FAFAF9] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400 focus:bg-white"
            />
          </div>

          <div className="text-sm text-gray-500">
            {filteredCustomers.length} customers found
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead>
              <tr className="bg-[#FAFAF9] text-xs font-medium text-gray-500">
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Customer ID</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5">Orders</th>
                <th className="px-5 py-3.5">Total Spent</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paginatedCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className="transition hover:bg-[#FAFAF8]"
                >
                  {/* Customer */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0EFEC] text-xs font-semibold text-gray-700">
                        {customer.name
                          .split(" ")
                          .map((word) => word[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>

                      <div>
                        <p className="font-medium text-gray-800">
                          {customer.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {customer.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* ID */}
                  <td className="px-5 py-4 text-sm font-medium text-gray-600">
                    {customer.id}
                  </td>

                  {/* Location */}
                  <td className="px-5 py-4 text-sm text-gray-500">
                    {customer.location}
                  </td>

                  {/* Joined */}
                  <td className="px-5 py-4 text-sm text-gray-500">
                    {formatDate(customer.joined)}
                  </td>

                  {/* Orders */}
                  <td className="px-5 py-4 text-sm font-medium text-gray-700">
                    {customer.orders}
                  </td>

                  {/* Spending */}
                  <td className="px-5 py-4 text-sm font-medium text-gray-800">
                    {formatCurrency(customer.spent)}
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <CustomerStatus status={customer.status} />
                  </td>

                  {/* Action */}
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setSelectedCustomer(customer)}
                      title="View customer"
                      className="inline-flex items-center justify-center rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-gray-300 hover:bg-white hover:text-gray-900"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}

              {paginatedCustomers.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                      <Users size={20} className="text-gray-400" />
                    </div>

                    <h3 className="mt-3 font-medium text-gray-800">
                      No customers found
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Try a different search or filter.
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
              {filteredCustomers.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}
              -
              {Math.min(currentPage * pageSize, filteredCustomers.length)} of{" "}
              {filteredCustomers.length}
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

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <CustomerDetailsModal
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </div>
  );
}