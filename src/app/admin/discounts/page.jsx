"use client";

import { useMemo, useState } from "react";
import {
  Ticket,
  Plus,
  Search,
  Percent,
  Tag,
  CalendarDays,
  Users,
  MoreHorizontal,
  Pencil,
  Trash2,
  Copy,
  X,
  Check,
  Ban,
} from "lucide-react";

const initialCoupons = [
  {
    id: 1,
    code: "VELOR10",
    name: "Welcome Discount",
    type: "percentage",
    value: 10,
    minimumOrder: 1000,
    usageLimit: 100,
    used: 32,
    startDate: "2026-11-01",
    endDate: "2026-12-31",
    status: "Active",
  },
  {
    id: 2,
    code: "NEWUSER200",
    name: "New Customer Offer",
    type: "fixed",
    value: 200,
    minimumOrder: 1500,
    usageLimit: 50,
    used: 18,
    startDate: "2026-11-10",
    endDate: "2026-12-15",
    status: "Active",
  },
  {
    id: 3,
    code: "WINTER25",
    name: "Winter Sale",
    type: "percentage",
    value: 25,
    minimumOrder: 2500,
    usageLimit: 200,
    used: 145,
    startDate: "2026-10-01",
    endDate: "2026-11-20",
    status: "Expired",
  },
  {
    id: 4,
    code: "FREESHIP",
    name: "Free Shipping",
    type: "fixed",
    value: 100,
    minimumOrder: 2000,
    usageLimit: 500,
    used: 76,
    startDate: "2026-11-15",
    endDate: "2027-01-15",
    status: "Active",
  },
  {
    id: 5,
    code: "BLACK30",
    name: "Black Friday",
    type: "percentage",
    value: 30,
    minimumOrder: 3000,
    usageLimit: 100,
    used: 0,
    startDate: "2026-11-28",
    endDate: "2026-11-30",
    status: "Scheduled",
  },
];

const emptyCoupon = {
  code: "",
  name: "",
  type: "percentage",
  value: "",
  minimumOrder: "",
  usageLimit: "",
  startDate: "",
  endDate: "",
  status: "Active",
};

function StatCard({ title, value, icon: Icon, subtitle }) {
  return (
    <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className="rounded-xl bg-[#F5F4F1] p-2.5">
          <Icon size={18} className="text-gray-600" />
        </div>
      </div>

      <h3 className="mt-3 text-2xl font-semibold text-[#242424]">{value}</h3>
      <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Active: "bg-emerald-50 text-emerald-700",
    Expired: "bg-gray-100 text-gray-500",
    Scheduled: "bg-blue-50 text-blue-700",
    Inactive: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] || styles.Inactive
      }`}
    >
      {status}
    </span>
  );
}

function CouponModal({ coupon, onClose, onSave }) {
  const [form, setForm] = useState(coupon || emptyCoupon);

  function update(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function submit(e) {
    e.preventDefault();

    if (!form.code.trim() || !form.name.trim() || !form.value) {
      alert("Please fill in all required fields.");
      return;
    }

    onSave({
      ...form,
      code: form.code.trim().toUpperCase(),
      value: Number(form.value),
      minimumOrder: Number(form.minimumOrder || 0),
      usageLimit: Number(form.usageLimit || 0),
    });
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">
          <div>
            <h2 className="text-lg font-semibold text-[#242424]">
              {coupon ? "Edit Coupon" : "Create Coupon"}
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Configure your discount coupon
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4 p-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Coupon Code *
            </label>
            <input
              value={form.code}
              onChange={(e) => update("code", e.target.value.toUpperCase())}
              placeholder="e.g. VELOR20"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Coupon Name *
            </label>
            <input
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Winter Special Offer"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Discount Type
              </label>
              <select
                value={form.type}
                onChange={(e) => update("type", e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (৳)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Discount Value *
              </label>
              <input
                type="number"
                min="1"
                value={form.value}
                onChange={(e) => update("value", e.target.value)}
                placeholder={form.type === "percentage" ? "10" : "200"}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Minimum Order (৳)
              </label>
              <input
                type="number"
                min="0"
                value={form.minimumOrder}
                onChange={(e) => update("minimumOrder", e.target.value)}
                placeholder="1000"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Usage Limit
              </label>
              <input
                type="number"
                min="0"
                value={form.usageLimit}
                onChange={(e) => update("usageLimit", e.target.value)}
                placeholder="100"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Start Date
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => update("startDate", e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Expiry Date
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => update("endDate", e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => update("status", e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
            >
              <option>Active</option>
              <option>Inactive</option>
              <option>Scheduled</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-[#242424] px-5 py-2.5 text-sm font-medium text-white hover:bg-black"
            >
              {coupon ? "Update Coupon" : "Create Coupon"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DiscountsPage() {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalCoupon, setModalCoupon] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const matchesSearch =
        coupon.code.toLowerCase().includes(search.toLowerCase()) ||
        coupon.name.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || coupon.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [coupons, search, filter]);

  const activeCount = coupons.filter((c) => c.status === "Active").length;
  const expiredCount = coupons.filter((c) => c.status === "Expired").length;
  const totalUsage = coupons.reduce((sum, c) => sum + c.used, 0);

  function saveCoupon(form) {
    if (modalCoupon?.id) {
      setCoupons((previous) =>
        previous.map((coupon) =>
          coupon.id === modalCoupon.id ? { ...form, id: coupon.id } : coupon
        )
      );
    } else {
      setCoupons((previous) => [
        { ...form, id: Date.now(), used: 0 },
        ...previous,
      ]);
    }

    setModalOpen(false);
    setModalCoupon(null);
  }

  function deleteCoupon(id) {
    if (!confirm("Are you sure you want to delete this coupon?")) return;

    setCoupons((previous) => previous.filter((coupon) => coupon.id !== id));
  }

  function toggleStatus(coupon) {
    const nextStatus = coupon.status === "Active" ? "Inactive" : "Active";

    setCoupons((previous) =>
      previous.map((item) =>
        item.id === coupon.id ? { ...item, status: nextStatus } : item
      )
    );
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);
      alert(`Coupon ${code} copied!`);
    } catch {
      alert("Could not copy coupon code.");
    }
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#242424]">
            Discounts & Coupons
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create and manage discount codes for your customers.
          </p>
        </div>

        <button
          onClick={() => {
            setModalCoupon(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#242424] px-4 py-2.5 text-sm font-medium text-white hover:bg-black"
        >
          <Plus size={17} />
          Create Coupon
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Coupons"
          value={coupons.length}
          icon={Ticket}
          subtitle="All created coupons"
        />
        <StatCard
          title="Active Coupons"
          value={activeCount}
          icon={Check}
          subtitle="Currently active"
        />
        <StatCard
          title="Expired Coupons"
          value={expiredCount}
          icon={CalendarDays}
          subtitle="Expired promotions"
        />
        <StatCard
          title="Total Usage"
          value={totalUsage}
          icon={Users}
          subtitle="Coupon redemption count"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE8E3] bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#242424]">Coupon List</h2>
            <p className="mt-1 text-xs text-gray-400">
              Manage your discount offers
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search coupon..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-gray-400 sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
            >
              <option>All</option>
              <option>Active</option>
              <option>Inactive</option>
              <option>Expired</option>
              <option>Scheduled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#FAFAF9]">
              <tr className="text-xs font-medium text-gray-500">
                <th className="px-5 py-3.5">Coupon</th>
                <th className="px-5 py-3.5">Discount</th>
                <th className="px-5 py-3.5">Minimum Order</th>
                <th className="px-5 py-3.5">Usage</th>
                <th className="px-5 py-3.5">Expiry</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCoupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F4F1]">
                        <Ticket size={17} className="text-gray-600" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#242424]">
                            {coupon.code}
                          </span>
                          <button
                            onClick={() => copyCode(coupon.code)}
                            className="text-gray-400 hover:text-gray-700"
                            title="Copy code"
                          >
                            <Copy size={13} />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-gray-400">
                          {coupon.name}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="font-medium text-gray-700">
                      {coupon.type === "percentage"
                        ? `${coupon.value}%`
                        : `৳${coupon.value}`}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    ৳{coupon.minimumOrder.toLocaleString()}
                  </td>

                  <td className="px-5 py-4">
                    <div className="text-sm text-gray-700">
                      {coupon.used} / {coupon.usageLimit || "∞"}
                    </div>

                    {coupon.usageLimit > 0 && (
                      <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-[#242424]"
                          style={{
                            width: `${Math.min(
                              (coupon.used / coupon.usageLimit) * 100,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    )}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {coupon.endDate || "No expiry"}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={coupon.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => toggleStatus(coupon)}
                        title="Toggle status"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <Ban size={15} />
                      </button>

                      <button
                        onClick={() => {
                          setModalCoupon(coupon);
                          setModalOpen(true);
                        }}
                        title="Edit"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        onClick={() => deleteCoupon(coupon.id)}
                        title="Delete"
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCoupons.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-gray-400">
                    No coupons found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-400">
          Showing {filteredCoupons.length} of {coupons.length} coupons
        </div>
      </div>

      {modalOpen && (
        <CouponModal
          coupon={modalCoupon}
          onClose={() => {
            setModalOpen(false);
            setModalCoupon(null);
          }}
          onSave={saveCoupon}
        />
      )}
    </div>
  );
}