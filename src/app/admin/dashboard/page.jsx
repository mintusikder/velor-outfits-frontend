
"use client";

import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const user = session?.user;

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, isPending, router]);

  if (isPending || !user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-black border-t-transparent" />
          <p className="mt-4 text-sm text-gray-500">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  const dashboardItems = [
    {
      title: "Products",
      description: "Manage your products and inventory",
      href: "/admin/products",
      icon: Package,
    },
    {
      title: "Orders",
      description: "View and manage customer orders",
      href: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      title: "Users",
      description: "Manage registered customers",
      href: "/admin/users",
      icon: Users,
    },
    {
      title: "Settings",
      description: "Manage store settings",
      href: "/admin/settings",
      icon: Settings,
    },
  ];

  return (
    <main className="min-h-screen bg-[#f7f7f7] px-5 py-10 md:px-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs tracking-[0.25em] text-gray-500">
              VELOR OUTFITS
            </p>

            <h1 className="mt-3 text-3xl font-semibold md:text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Welcome back, {user.name || "Admin"}.
            </p>
          </div>

          <div className="flex items-center gap-2 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <ShieldCheck size={18} />
            Administrator Access
          </div>
        </div>

        {/* DASHBOARD CARDS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {dashboardItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="group border border-gray-200 bg-white p-6 transition hover:border-black hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center bg-gray-100 transition group-hover:bg-black group-hover:text-white">
                    <Icon size={22} />
                  </div>

                  <ArrowRight
                    size={18}
                    className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-black"
                  />
                </div>

                <h2 className="mt-5 text-lg font-semibold">
                  {item.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>

        {/* QUICK ACCESS */}
        <div className="mt-10 border border-gray-200 bg-white p-6 md:p-8">
          <div className="flex items-center gap-3">
            <LayoutDashboard size={22} />

            <h2 className="text-xl font-semibold">
              Quick Access
            </h2>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-2 bg-black px-5 py-3 text-sm text-white transition hover:bg-gray-800"
            >
              <Package size={17} />
              Add New Product
            </Link>

            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-2 border border-black px-5 py-3 text-sm transition hover:bg-black hover:text-white"
            >
              <ShoppingCart size={17} />
              Manage Orders
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-2 border border-gray-200 px-5 py-3 text-sm transition hover:border-black"
            >
              View Store
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}
