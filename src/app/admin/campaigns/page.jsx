"use client";

import { useMemo, useState } from "react";
import {
  Megaphone,
  Plus,
  Search,
  CalendarDays,
  Users,
  Pencil,
  Trash2,
  X,
  Check,
  Clock,
  TrendingUp,
  Gift,
} from "lucide-react";

const initialCampaigns = [
  {
    id: 1,
    name: "Winter Collection Sale",
    description: "Special discounts on winter fashion essentials.",
    type: "Seasonal Sale",
    audience: "All Customers",
    discount: "25% OFF",
    startDate: "2026-11-20",
    endDate: "2026-12-20",
    status: "Active",
  },
  {
    id: 2,
    name: "New Collection Launch",
    description: "Promote the latest premium fashion collection.",
    type: "Product Launch",
    audience: "All Customers",
    discount: "New Arrivals",
    startDate: "2026-12-05",
    endDate: "2026-12-15",
    status: "Scheduled",
  },
  {
    id: 3,
    name: "Black Friday Sale",
    description: "Limited-time special Black Friday promotion.",
    type: "Flash Sale",
    audience: "All Customers",
    discount: "30% OFF",
    startDate: "2026-11-25",
    endDate: "2026-11-30",
    status: "Active",
  },
  {
    id: 4,
    name: "VIP Customer Rewards",
    description: "Exclusive offers for loyal customers.",
    type: "Customer Rewards",
    audience: "VIP Customers",
    discount: "20% OFF",
    startDate: "2026-10-01",
    endDate: "2026-10-31",
    status: "Completed",
  },
];

const emptyCampaign = {
  name: "",
  description: "",
  type: "Seasonal Sale",
  audience: "All Customers",
  discount: "",
  startDate: "",
  endDate: "",
  status: "Scheduled",
};

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className="rounded-xl bg-[#F5F4F1] p-2.5">
          <Icon size={18} className="text-gray-600" />
        </div>
      </div>

      <h3 className="mt-3 text-2xl font-semibold text-[#242424]">{value}</h3>
      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

function CampaignStatus({ status }) {
  const styles = {
    Active: "bg-emerald-50 text-emerald-700",
    Scheduled: "bg-blue-50 text-blue-700",
    Completed: "bg-gray-100 text-gray-500",
    Draft: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] || styles.Draft
      }`}
    >
      {status}
    </span>
  );
}

function CampaignModal({ campaign, onClose, onSave }) {
  const [form, setForm] = useState(campaign || emptyCampaign);

  function update(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function submit(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.startDate || !form.endDate) {
      alert("Please provide campaign name and campaign dates.");
      return;
    }

    if (form.endDate < form.startDate) {
      alert("End date must be after start date.");
      return;
    }

    onSave(form);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">
          <div>
            <h2 className="text-lg font-semibold text-[#242424]">
              {campaign ? "Edit Campaign" : "Create Campaign"}
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Set up a marketing campaign for your store.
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
              Campaign Name *
            </label>
            <input
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Winter Fashion Sale"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Describe your campaign..."
              className="w-full resize-none rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-400"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Campaign Type
              </label>
              <select
                value={form.type}
                onChange={(e) => update("type", e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
              >
                <option>Seasonal Sale</option>
                <option>Flash Sale</option>
                <option>Product Launch</option>
                <option>Customer Rewards</option>
                <option>Brand Awareness</option>
                <option>Clearance Sale</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Target Audience
              </label>
              <select
                value={form.audience}
                onChange={(e) => update("audience", e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
              >
                <option>All Customers</option>
                <option>New Customers</option>
                <option>Returning Customers</option>
                <option>VIP Customers</option>
                <option>Inactive Customers</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Promotion / Offer
            </label>
            <input
              value={form.discount}
              onChange={(e) => update("discount", e.target.value)}
              placeholder="e.g. 20% OFF, Free Shipping, New Arrivals"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Start Date *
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
                End Date *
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
              Campaign Status
            </label>
            <select
              value={form.status}
              onChange={(e) => update("status", e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none"
            >
              <option>Draft</option>
              <option>Scheduled</option>
              <option>Active</option>
              <option>Completed</option>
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
              {campaign ? "Update Campaign" : "Create Campaign"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalCampaign, setModalCampaign] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((campaign) => {
      const matchesSearch =
        campaign.name.toLowerCase().includes(search.toLowerCase()) ||
        campaign.type.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        filter === "All" || campaign.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [campaigns, search, filter]);

  const activeCount = campaigns.filter((c) => c.status === "Active").length;
  const scheduledCount = campaigns.filter(
    (c) => c.status === "Scheduled"
  ).length;
  const completedCount = campaigns.filter(
    (c) => c.status === "Completed"
  ).length;

  function saveCampaign(form) {
    if (modalCampaign?.id) {
      setCampaigns((previous) =>
        previous.map((campaign) =>
          campaign.id === modalCampaign.id
            ? { ...form, id: campaign.id }
            : campaign
        )
      );
    } else {
      setCampaigns((previous) => [
        { ...form, id: Date.now() },
        ...previous,
      ]);
    }

    setModalOpen(false);
    setModalCampaign(null);
  }

  function deleteCampaign(id) {
    if (!confirm("Are you sure you want to delete this campaign?")) return;

    setCampaigns((previous) => previous.filter((campaign) => campaign.id !== id));
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#242424]">Campaigns</h1>
          <p className="mt-1 text-sm text-gray-500">
            Plan, organize and manage your marketing campaigns.
          </p>
        </div>

        <button
          onClick={() => {
            setModalCampaign(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#242424] px-4 py-2.5 text-sm font-medium text-white hover:bg-black"
        >
          <Plus size={17} />
          Create Campaign
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Campaigns"
          value={campaigns.length}
          icon={Megaphone}
          description="All campaigns"
        />
        <StatCard
          title="Active Campaigns"
          value={activeCount}
          icon={TrendingUp}
          description="Currently running"
        />
        <StatCard
          title="Scheduled"
          value={scheduledCount}
          icon={Clock}
          description="Upcoming campaigns"
        />
        <StatCard
          title="Completed"
          value={completedCount}
          icon={Check}
          description="Finished campaigns"
        />
      </div>

      {/* Campaign List */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE8E3] bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#242424]">Campaign List</h2>
            <p className="mt-1 text-xs text-gray-400">
              Manage your marketing activities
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
                placeholder="Search campaigns..."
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
              <option>Scheduled</option>
              <option>Completed</option>
              <option>Draft</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#FAFAF9]">
              <tr className="text-xs font-medium text-gray-500">
                <th className="px-5 py-3.5">Campaign</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Audience</th>
                <th className="px-5 py-3.5">Offer</th>
                <th className="px-5 py-3.5">Campaign Period</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCampaigns.map((campaign) => (
                <tr key={campaign.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F4F1]">
                        <Megaphone size={17} className="text-gray-600" />
                      </div>

                      <div>
                        <p className="font-medium text-[#242424]">
                          {campaign.name}
                        </p>
                        <p className="mt-1 max-w-[220px] truncate text-xs text-gray-400">
                          {campaign.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {campaign.type}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {campaign.audience}
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-[#F5F4F1] px-2.5 py-1 text-xs font-medium text-gray-700">
                      {campaign.discount || "—"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <CalendarDays size={13} />
                      {campaign.startDate}
                    </div>
                    <p className="mt-1 pl-5">to {campaign.endDate}</p>
                  </td>

                  <td className="px-5 py-4">
                    <CampaignStatus status={campaign.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => {
                          setModalCampaign(campaign);
                          setModalOpen(true);
                        }}
                        title="Edit campaign"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        onClick={() => deleteCampaign(campaign.id)}
                        title="Delete campaign"
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCampaigns.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-gray-400">
                    No campaigns found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-400">
          Showing {filteredCampaigns.length} of {campaigns.length} campaigns
        </div>
      </div>

      {modalOpen && (
        <CampaignModal
          campaign={modalCampaign}
          onClose={() => {
            setModalOpen(false);
            setModalCampaign(null);
          }}
          onSave={saveCampaign}
        />
      )}
    </div>
  );
}