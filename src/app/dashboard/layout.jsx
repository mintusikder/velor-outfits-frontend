
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  UserRound,
  MapPin,
  Heart,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Store,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const NAV_ITEMS = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Orders",
    href: "/dashboard/orders",
    icon: ShoppingBag,
  },
  // {
  //   label: "My Profile",
  //   href: "/dashboard/profile",
  //   icon: UserRound,
  // },
  // {
  //   label: "Addresses",
  //   href: "/dashboard/addresses",
  //   icon: MapPin,
  // },
  {
    label: "Wishlist",
    href: "/dashboard/wishlist",
    icon: Heart,
  },
  // {
  //   label: "Settings",
  //   href: "/dashboard/settings",
  //   icon: Settings,
  // },
];

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "U";
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const user = session?.user;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login?callbackUrl=/dashboard");
    }
  }, [isPending, user, router]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  };

  const isActive = (href) => {
    if (href === "/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (isPending || !user) {
    return (
      <div className="min-h-screen bg-[#f8f8f8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-sm text-gray-500">
            Loading your account...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f7] text-[#171717]">
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <button
          aria-label="Close menu overlay"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 h-screen w-[270px] bg-white border-r border-gray-200 flex flex-col transition-transform duration-300
        ${
          mobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand */}
        <div className="h-[82px] px-7 border-b border-gray-100 flex items-center justify-between">
          <Link href="/" className="block">
            <span className="text-[25px] tracking-[5px] font-semibold">
              VELOR
            </span>
            <span className="block text-[9px] tracking-[4px] text-gray-500 mt-[-2px]">
              OUTFITS
            </span>
          </Link>

          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-2"
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        {/* Account */}
        <div className="p-5">
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-black text-white flex items-center justify-center text-sm font-semibold shrink-0">
              {getInitials(user.name)}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {user.name || "Customer"}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user.email || ""}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-4 flex-1">
          <p className="px-3 mb-3 text-[10px] uppercase tracking-[2px] font-semibold text-gray-400">
            My Account
          </p>

          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all ${
                    active
                      ? "bg-black text-white"
                      : "text-gray-600 hover:bg-gray-100 hover:text-black"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span className="flex-1">{item.label}</span>

                  {active && <ChevronRight size={16} />}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom links */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-3 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <Store size={18} />
            Back to Store
          </Link>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-3 py-3 text-sm text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="lg:ml-[270px] min-h-screen">
        {/* Header */}
        <header className="h-[70px] bg-white border-b border-gray-200 sticky top-0 z-30 px-4 sm:px-6 lg:px-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 hover:bg-gray-100 rounded-lg"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-[2px] text-gray-400">
                VELOR ACCOUNT
              </p>
              <p className="text-sm font-medium">
                {NAV_ITEMS.find((item) => isActive(item.href))?.label ||
                  "My Account"}
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="text-xs sm:text-sm flex items-center gap-2 hover:underline"
          >
            Continue Shopping
            <ChevronRight size={15} />
          </Link>
        </header>

        {/* Page Content */}
        <main className="px-4 sm:px-6 lg:px-10 py-7 sm:py-10 max-w-[1500px] mx-auto">
          {children}
        </main>

        {/* Footer */}
        <footer className="px-4 sm:px-6 lg:px-10 py-6 border-t border-gray-200">
          <p className="text-xs text-gray-400 text-center">
            © {new Date().getFullYear()} VELOR OUTFITS. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
