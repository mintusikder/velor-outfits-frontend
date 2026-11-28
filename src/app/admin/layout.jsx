
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminRoute from "@/components/auth/AdminRoute";
import { useSession } from "@/lib/auth-client";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Layers,
  Settings,
  Menu,
  X,
  Search,
  Bell,
  Plus,
} from "lucide-react";

const navigation = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { name: "Customers", href: "/admin/customers", icon: Users },
  { name: "Categories", href: "/admin/categories", icon: Layers },
];

const secondaryNavigation = [
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");

  const adminName = session?.user?.name || "Admin";

  const pageTitle = pathname === "/admin"
    ? "Overview"
    : pathname === "/admin/products/new"
    ? "Add New Product"
    : pathname.startsWith("/admin/products")
    ? "Products"
    : pathname.startsWith("/admin/orders")
    ? "Orders"
    : pathname.startsWith("/admin/customers")
    ? "Customers"
    : pathname.startsWith("/admin/categories")
    ? "Categories"
    : pathname.startsWith("/admin/settings")
    ? "Settings"
    : "Admin";

  function isActive(href) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <AdminRoute>
      <div className="min-h-screen bg-[#F6F5F2] text-[#202020]">

        {/* Mobile overlay */}
        {mobileOpen && (
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-[#EAE7E1] bg-[#FAF9F6] transition-transform duration-300 lg:translate-x-0 ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Brand */}
          <div className="flex h-[82px] items-center justify-between border-b border-[#EAE7E1] px-6">
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center bg-black text-sm font-bold tracking-wider text-white">
                V
              </div>

              <div>
                <h2 className="text-[15px] font-bold tracking-[0.18em] text-[#171717]">
                  VELOR
                </h2>
                <p className="mt-0.5 text-[9px] tracking-[0.25em] text-[#99948B]">
                  ADMINISTRATION
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-2 text-[#777] hover:bg-[#EEECE7] lg:hidden"
              aria-label="Close menu"
            >
              <X size={19} />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto px-4 py-7">
            <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A09B92]">
              Main Menu
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`group flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-all duration-200 ${
                      active
                        ? "bg-[#171717] text-white shadow-sm"
                        : "text-[#77736C] hover:bg-[#EEECE7] hover:text-[#171717]"
                    }`}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    <span>{item.name}</span>

                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#D8B77A]" />
                    )}
                  </Link>
                );
              })}

              {/* Add New Product */}
              <Link
                href="/admin/products/new"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-all ${
                  pathname === "/admin/products/new"
                    ? "bg-[#171717] text-white shadow-sm"
                    : "text-[#77736C] hover:bg-[#EEECE7] hover:text-[#171717]"
                }`}
              >
                <Plus size={17} strokeWidth={1.8} />
                <span>Add New Product</span>

                {pathname === "/admin/products/new" && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#D8B77A]" />
                )}
              </Link>
            </nav>

            {/* Preferences */}
            <div className="mt-10">
              <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A09B92]">
                Preferences
              </p>

              <nav className="space-y-1">
                {secondaryNavigation.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-all ${
                        active
                          ? "bg-[#171717] text-white"
                          : "text-[#77736C] hover:bg-[#EEECE7] hover:text-[#171717]"
                      }`}
                    >
                      <Icon size={17} strokeWidth={1.8} />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Store Status */}
          <div className="border-t border-[#EAE7E1] p-5">
            <div className="flex items-center gap-3 rounded-lg border border-[#EAE7E1] bg-white p-3">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                <span className="relative h-2 w-2 rounded-full bg-green-500" />
              </span>

              <div>
                <p className="text-[11px] font-semibold text-[#333]">
                  Store is online
                </p>
                <p className="mt-0.5 text-[10px] text-[#999]">
                  All systems operational
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Area */}
        <div className="min-h-screen lg:pl-[270px]">

          {/* Header */}
          <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-[#EAE8E3] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-[#EAE8E3] p-2 text-gray-700 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu size={20} />
              </button>

              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#A18B69]">
                  VELOR ADMIN
                </p>
                <h1 className="mt-0.5 text-base font-semibold text-gray-900 sm:text-lg">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              {/* Search */}
              <div className="hidden h-10 w-[220px] items-center gap-2 rounded-xl border border-[#EAE8E3] bg-[#FAFAF9] px-3 md:flex lg:w-[280px]">
                <Search size={16} className="text-gray-400" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full bg-transparent text-xs outline-none placeholder:text-gray-400"
                />

                <span className="rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[9px] text-gray-400">
                  /
                </span>
              </div>

              {/* Notifications */}
              <button
                type="button"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAE8E3] bg-white text-gray-600 hover:bg-gray-50"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#B69A70]" />
              </button>

              {/* Admin profile */}
              <div className="hidden items-center gap-2.5 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E9E2D7] text-sm font-semibold text-[#806A4B]">
                  {adminName.charAt(0).toUpperCase()}
                </div>

                <div className="hidden xl:block">
                  <p className="text-xs font-semibold text-gray-900">
                    {adminName}
                  </p>
                  <p className="text-[10px] text-gray-500">
                    Administrator
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </AdminRoute>
  );
}
