
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, authClient } from "@/lib/auth-client";
import AdminRoute from "@/components/auth/AdminRoute";

import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Package,
  ShoppingCart,
  Users,
  Layers,
  Settings,
  Tag,
  Megaphone,
  Plus,
  Menu,
  X,
  Search,
  Bell,
  ChevronDown,
  Store,
  ShieldCheck,
  LogOut,
  ArrowUpRight,
  CircleHelp,
} from "lucide-react";

// ========================================
// ADMIN NAVIGATION
// ========================================

const navigationGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
      },
      {
        name: "Analytics",
        href: "/admin/analytics",
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: "STORE MANAGEMENT",
    items: [
      {
        name: "Products",
        href: "/admin/products",
        icon: Package,
      },
      {
        name: "Orders",
        href: "/admin/orders",
        icon: ShoppingCart,
      },
      {
        name: "Customers",
        href: "/admin/customers",
        icon: Users,
      },
      {
        name: "Categories",
        href: "/admin/categories",
        icon: Layers,
      },
    ],
  },
  {
    title: "MARKETING",
    items: [
      {
        name: "Discounts & Coupons",
        href: "/admin/discounts",
        icon: Tag,
      },
      {
        name: "Campaigns",
        href: "/admin/campaigns",
        icon: Megaphone,
      },
    ],
  },
  // {
  //   title: "GENERAL",
  //   items: [
  //     {
  //       name: "Settings",
  //       href: "/admin/settings",
  //       icon: Settings,
  //     },j
  //   ],
  // },
];

// ========================================
// PAGE TITLE
// ========================================

function getPageTitle(pathname) {
  if (pathname === "/admin") return "Dashboard";

  if (pathname === "/admin/analytics") return "Analytics";

  if (pathname === "/admin/products/new") {
    return "Add New Product";
  }

  if (pathname.startsWith("/admin/products")) {
    return "Products";
  }

  if (pathname.startsWith("/admin/orders")) {
    return "Orders";
  }

  if (pathname.startsWith("/admin/customers")) {
    return "Customers";
  }

  if (pathname.startsWith("/admin/categories")) {
    return "Categories";
  }

  if (pathname.startsWith("/admin/discounts")) {
    return "Discounts & Coupons";
  }

  if (pathname.startsWith("/admin/campaigns")) {
    return "Campaigns";
  }

  if (pathname.startsWith("/admin/settings")) {
    return "Settings";
  }

  return "Admin Panel";
}

// ========================================
// ACTIVE NAVIGATION
// ========================================

function isNavigationActive(pathname, href) {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

// ========================================
// SIDEBAR NAVIGATION ITEM
// ========================================

function NavigationItem({
  item,
  pathname,
  onClick,
}) {
  const Icon = item.icon;

  const active = isNavigationActive(
    pathname,
    item.href
  );

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
        active
          ? "bg-[#123B59] text-white shadow-sm"
          : "text-gray-600 hover:bg-gray-100 hover:text-[#123B59]"
      }`}
    >
      <Icon
        size={18}
        className={`shrink-0 ${
          active
            ? "text-white"
            : "text-gray-500 group-hover:text-[#123B59]"
        }`}
      />

      <span className="flex-1">{item.name}</span>

      {active && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#FFE500]" />
      )}
    </Link>
  );
}

// ========================================
// SIDEBAR
// ========================================

function AdminSidebar({
  pathname,
  mobileOpen,
  setMobileOpen,
  adminName,
  adminEmail,
  adminImage,
}) {
  const router = useRouter();

  const closeMobile = () => {
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    try {
      await authClient.signOut();

      setMobileOpen(false);

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-gray-200 bg-white transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {/* LOGO AREA */}
        <div className="flex h-[76px] items-center justify-between border-b border-gray-100 px-5">
          <Link
            href="/admin"
            onClick={closeMobile}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123B59] text-white">
              <Store size={20} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-[0.12em] text-[#123B59]">
                VELOR
              </h1>

              <p className="text-[10px] font-medium tracking-[0.18em] text-gray-400">
                ADMIN PANEL
              </p>
            </div>
          </Link>

          {/* MOBILE CLOSE */}
          <button
            type="button"
            onClick={closeMobile}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* SIDEBAR CONTENT */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          {/* ADD PRODUCT */}
          <Link
            href="/admin/products/new"
            onClick={closeMobile}
            className="mb-6 flex items-center justify-center gap-2 rounded-xl bg-[#123B59] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0b2c44]"
          >
            <Plus size={18} />
            Add New Product
          </Link>

          {/* NAVIGATION GROUPS */}
          <nav className="space-y-6">
            {navigationGroups.map((group) => (
              <div key={group.title}>
                <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.16em] text-gray-400">
                  {group.title}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavigationItem
                      key={item.href}
                      item={item}
                      pathname={pathname}
                      onClick={closeMobile}
                    />
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* STORE STATUS */}
        <div className="border-t border-gray-100 p-4">
          <div className="mb-4 rounded-xl border border-green-100 bg-green-50 p-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-50" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
              </span>

              <span className="text-xs font-semibold text-green-700">
                Store is Active
              </span>
            </div>

            <p className="mt-1.5 text-[11px] text-green-600">
              Your storefront is available online.
            </p>

            <Link
              href="/"
              target="_blank"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#123B59] hover:underline"
            >
              Visit Store
              <ArrowUpRight size={13} />
            </Link>
          </div>

          {/* ADMIN PROFILE */}
          <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
            {adminImage ? (
              <img
                src={adminImage}
                alt={adminName}
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#123B59] text-xs font-bold text-white">
                {(adminName || "A")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-gray-800">
                {adminName || "Administrator"}
              </p>

              <p className="truncate text-[10px] text-gray-500">
                {adminEmail || "Admin Account"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

// ========================================
// ADMIN LAYOUT
// ========================================

export default function AdminLayout({ children }) {
  const pathname = usePathname();

  const { data: session } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const user = session?.user;

  const adminName =
    user?.name ||
    user?.username ||
    "Administrator";

  const adminEmail =
    user?.email ||
    "";

  const adminImage =
    user?.image ||
    user?.avatar ||
    "";

  const pageTitle = getPageTitle(pathname);

  return (
    <AdminRoute>
      <div className="min-h-screen bg-[#F6F5F2]">
        {/* SIDEBAR */}
        <AdminSidebar
          pathname={pathname}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          adminName={adminName}
          adminEmail={adminEmail}
          adminImage={adminImage}
        />

        {/* MAIN AREA */}
        <div className="min-h-screen lg:pl-[270px]">
          {/* TOP HEADER */}
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            {/* LEFT HEADER */}
            <div className="flex min-w-0 items-center gap-3">
              {/* MOBILE MENU BUTTON */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-50 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu size={20} />
              </button>

              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-gray-900 sm:text-xl">
                  {pageTitle}
                </h2>

                <p className="hidden text-xs text-gray-500 sm:block">
                  Welcome back to VELOR Admin
                </p>
              </div>
            </div>

            {/* RIGHT HEADER */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* SEARCH */}
              <div className="hidden md:flex">
                <div className="flex h-10 w-[220px] items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 transition focus-within:border-[#123B59] focus-within:bg-white lg:w-[260px]">
                  <Search
                    size={16}
                    className="shrink-0 text-gray-400"
                  />

                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) =>
                      setSearchQuery(e.target.value)
                    }
                    placeholder="Search anything..."
                    className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
                  />

                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="text-xs text-gray-400 hover:text-gray-700"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* STORE LINK */}
              <Link
                href="/"
                target="_blank"
                title="View Store"
                className="hidden h-10 items-center gap-2 rounded-xl border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 sm:flex"
              >
                <Store size={16} />
                <span className="hidden lg:inline">
                  View Store
                </span>
              </Link>

              {/* HELP */}
              <button
                type="button"
                title="Help"
                className="hidden h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:bg-gray-50 sm:flex"
              >
                <CircleHelp size={18} />
              </button>

              {/* NOTIFICATIONS */}
              <button
                type="button"
                title="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-50"
              >
                <Bell size={18} />

                <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
              </button>

              {/* ADMIN PROFILE */}
              <div className="hidden items-center gap-2 border-l border-gray-200 pl-3 sm:flex">
                {adminImage ? (
                  <img
                    src={adminImage}
                    alt={adminName}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#123B59] text-xs font-bold text-white">
                    {(adminName || "A")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                )}

                <div className="hidden min-w-0 xl:block">
                  <p className="max-w-[120px] truncate text-xs font-semibold text-gray-800">
                    {adminName}
                  </p>

                  <div className="flex items-center gap-1">
                    <ShieldCheck
                      size={11}
                      className="text-green-600"
                    />

                    <span className="text-[10px] text-gray-500">
                      Admin
                    </span>
                  </div>
                </div>

                <ChevronDown
                  size={15}
                  className="text-gray-400"
                />
              </div>
            </div>
          </header>

          {/* PAGE CONTENT */}
          <main className="min-h-[calc(100vh-76px)] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </AdminRoute>
  );
}
