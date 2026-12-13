
"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingBag,
  User,
  Truck,
  Pizza,
  LogOut,
  ArrowRight,
  Package,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";

export default function DashboardPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  if (isPending || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-orange-50 dark:bg-gray-950">
        <p className="text-orange-600 font-semibold">
          Loading Dashboard...
        </p>
      </div>
    );
  }

  const userName = session.user.name || "Customer";
  const userEmail = session.user.email || "";

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard, href: "/dashboard" },
    { name: "My Orders", icon: ShoppingBag, href: "/dashboard/orders" },
    { name: "My Profile", icon: User, href: "/dashboard/profile" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden md:flex w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex-col p-6">
          <Link href="/" className="text-2xl font-bold text-orange-600 mb-10">
            🍕 PizzaHub
          </Link>

          <p className="text-xs text-gray-400 uppercase mb-4">
            Customer Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-800 hover:text-orange-600 transition"
                >
                  <Icon size={20} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <button
            onClick={handleLogout}
            className="mt-auto flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-xl"
          >
            <LogOut size={20} />
            Logout
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-5 md:p-10">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Welcome back!
              </p>

              <h1 className="text-2xl md:text-3xl font-bold mt-1">
                Hello, {userName} 👋
              </h1>

              <p className="text-gray-500 dark:text-gray-400 mt-2">
                {userEmail}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <button
                onClick={() =>
                  setTheme(theme === "dark" ? "light" : "dark")
                }
                className="w-11 h-11 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                aria-label="Toggle Theme"
              >
                {mounted && theme === "dark" ? (
                  <Sun size={21} className="text-yellow-400" />
                ) : (
                  <Moon size={21} className="text-gray-700 dark:text-gray-200" />
                )}
              </button>

              <Link
                href="/menu"
                className="bg-orange-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-orange-700 transition text-center"
              >
                Order Pizza <ArrowRight className="inline ml-2" size={18} />
              </Link>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">

            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">Total Orders</p>
                  <h2 className="text-3xl font-bold mt-2">0</h2>
                </div>

                <div className="bg-orange-100 dark:bg-orange-950 text-orange-600 p-4 rounded-xl">
                  <ShoppingBag size={25} />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">Active Orders</p>
                  <h2 className="text-3xl font-bold mt-2">0</h2>
                </div>

                <div className="bg-blue-100 dark:bg-blue-950 text-blue-600 p-4 rounded-xl">
                  <Truck size={25} />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">Completed Orders</p>
                  <h2 className="text-3xl font-bold mt-2">0</h2>
                </div>

                <div className="bg-green-100 dark:bg-green-950 text-green-600 p-4 rounded-xl">
                  <Package size={25} />
                </div>
              </div>
            </div>

          </div>

          {/* Recent Orders */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                Recent Orders
              </h2>

              <Link
                href="/dashboard/orders"
                className="text-orange-600 text-sm font-semibold hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="text-center py-12">
              <div className="bg-orange-50 dark:bg-orange-950 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Pizza size={30} className="text-orange-600" />
              </div>

              <h3 className="text-lg font-semibold">
                No Orders Yet
              </h3>

              <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                You haven't placed any orders yet.
              </p>

              <Link
                href="/menu"
                className="inline-block mt-5 bg-orange-600 text-white px-6 py-3 rounded-xl hover:bg-orange-700 transition"
              >
                Explore All 6 Pizzas
              </Link>
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-bold mb-5">
              Account Information
            </h2>

            <div className="flex items-center gap-4">
              <div className="bg-orange-100 dark:bg-orange-950 text-orange-600 p-4 rounded-full">
                <User size={28} />
              </div>

              <div>
                <h3 className="font-semibold">
                  {userName}
                </h3>

                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  {userEmail}
                </p>

                <p className="text-green-600 text-xs mt-1">
                  Customer Account
                </p>
              </div>
            </div>
          </div>

          {/* Mobile Logout */}
          <button
            onClick={handleLogout}
            className="md:hidden mt-6 w-full flex justify-center items-center gap-2 bg-red-50 dark:bg-red-950 text-red-600 py-3 rounded-xl"
          >
            <LogOut size={18} />
            Logout
          </button>

          <p className="text-center text-gray-400 text-xs mt-10">
            © 2026 PizzaHub. All rights reserved.
          </p>

        </main>
      </div>
    </div>
  );
}
