
"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession, signOut, authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";

import {
  LayoutDashboard,
  Pizza,
  PlusCircle,
  ShoppingBag,
  CreditCard,
  User,
  LogOut,
  RefreshCw,
  Moon,
  Sun,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

type StatusCounts = {
  Pending: number;
  Accepted: number;
  Rejected: number;
  Completed: number;
  Cancelled: number;
};

const COLORS = [
  "#f59e0b",
  "#3b82f6",
  "#ef4444",
  "#22c55e",
  "#9ca3af",
];

export default function VendorDashboard() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);

  const [menuCount, setMenuCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);

  const [statusCounts, setStatusCounts] = useState<StatusCounts>({
    Pending: 0,
    Accepted: 0,
    Rejected: 0,
    Completed: 0,
    Cancelled: 0,
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  const currentPlan =
    (session?.user as any)?.subscriptionPlan || "free";

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      setStatsError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token পাওয়া যায়নি");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [menuResponse, orderResponse, statsResponse] =
        await Promise.all([
          fetch("http://https://pizzahub-server-o0rx.onrender.com/api/menu/mine", {
            headers,
            cache: "no-store",
          }),
          fetch("http://https://pizzahub-server-o0rx.onrender.com/api/orders/vendor/mine", {
            headers,
            cache: "no-store",
          }),
          fetch("http://https://pizzahub-server-o0rx.onrender.com/api/orders/vendor/stats", {
            headers,
            cache: "no-store",
          }),
        ]);

      const menuData = await menuResponse.json();
      const orderData = await orderResponse.json();
      const statsData = await statsResponse.json();

      if (!menuResponse.ok) {
        throw new Error(menuData.message || "Menu load failed");
      }

      if (!orderResponse.ok) {
        throw new Error(orderData.message || "Orders load failed");
      }

      if (!statsResponse.ok) {
        throw new Error(statsData.message || "Statistics load failed");
      }

      setMenuCount(Array.isArray(menuData) ? menuData.length : 0);
      setOrderCount(Array.isArray(orderData) ? orderData.length : 0);

      setStatusCounts({
        Pending: Number(statsData.statusCounts?.Pending || 0),
        Accepted: Number(statsData.statusCounts?.Accepted || 0),
        Rejected: Number(statsData.statusCounts?.Rejected || 0),
        Completed: Number(statsData.statusCounts?.Completed || 0),
        Cancelled: Number(statsData.statusCounts?.Cancelled || 0),
      });
    } catch (error) {
      console.error("Vendor Dashboard Error:", error);

      setStatsError(
        error instanceof Error
          ? error.message
          : "Unable to load statistics"
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if ((session.user as any).role !== "vendor") {
      router.replace("/dashboard");
      return;
    }

    loadStats();
  }, [session, isPending, router, loadStats]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50 text-gray-800 dark:bg-gray-950 dark:text-white">
        Loading Vendor Dashboard...
      </div>
    );
  }

  if ((session.user as any).role !== "vendor") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50 text-gray-800 dark:bg-gray-950 dark:text-white">
        Access Denied
      </div>
    );
  }

  const menuItems = [
    { title: "Overview", href: "/vendor", icon: LayoutDashboard },
    { title: "My Menu Items", href: "/vendor/menu", icon: Pizza },
    { title: "Add Menu Item", href: "/vendor/add-menu", icon: PlusCircle },
    { title: "Customer Orders", href: "/vendor/orders", icon: ShoppingBag },
    { title: "Subscription", href: "/vendor/subscription", icon: CreditCard },
    { title: "Profile Settings", href: "/dashboard/profile", icon: User },
  ];

  const chartData = [
    { name: "Pending", orders: statusCounts.Pending },
    { name: "Accepted", orders: statusCounts.Accepted },
    { name: "Rejected", orders: statusCounts.Rejected },
    { name: "Completed", orders: statusCounts.Completed },
    { name: "Cancelled", orders: statusCounts.Cancelled },
  ];

  const pieData = chartData.filter((item) => item.orders > 0);

  return (
    <div className="min-h-screen bg-orange-50 text-gray-800 transition-colors dark:bg-gray-950 dark:text-gray-100 md:flex">

      {/* Sidebar */}
      <aside className="w-full bg-white p-6 shadow-md transition-colors dark:bg-gray-900 md:min-h-screen md:w-64">
        <Link href="/" className="text-2xl font-bold text-orange-600">
          PizzaHub
        </Link>

        <p className="mb-8 mt-2 text-sm text-gray-500 dark:text-gray-400">
          Vendor Dashboard
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="flex items-center gap-3 rounded-lg p-3 text-gray-700 transition hover:bg-orange-100 hover:text-orange-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-orange-400"
              >
                <Icon size={20} />
                {item.title}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={async () => {
            await signOut();
            router.push("/login");
          }}
          className="mt-8 flex w-full items-center gap-3 rounded-lg p-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
        >
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-6 transition-colors md:p-10">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              Vendor Overview
            </h1>

            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Welcome, {session.user.name}!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            {mounted && (
              <button
                onClick={() =>
                  setTheme(theme === "dark" ? "light" : "dark")
                }
                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                {theme === "dark" ? (
                  <>
                    <Sun size={18} />
                    Light Mode
                  </>
                ) : (
                  <>
                    <Moon size={18} />
                    Dark Mode
                  </>
                )}
              </button>
            )}

            <button
              onClick={loadStats}
              disabled={statsLoading}
              className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={statsLoading ? "animate-spin" : ""}
              />
              Refresh Statistics
            </button>
          </div>
        </div>

        {/* Error */}
        {statsError && (
          <div className="mb-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {statsError}
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

          <div className="rounded-2xl bg-white p-6 shadow transition-colors dark:bg-gray-900">
            <Pizza className="mb-4 text-orange-600" size={32} />
            <h2 className="text-gray-500 dark:text-gray-400">
              My Menu Items
            </h2>
            <p className="mt-2 text-3xl font-bold text-gray-800 dark:text-white">
              {statsLoading ? "..." : menuCount}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow transition-colors dark:bg-gray-900">
            <ShoppingBag className="mb-4 text-blue-600" size={32} />
            <h2 className="text-gray-500 dark:text-gray-400">
              Customer Orders
            </h2>
            <p className="mt-2 text-3xl font-bold text-gray-800 dark:text-white">
              {statsLoading ? "..." : orderCount}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow transition-colors dark:bg-gray-900">
            <CreditCard className="mb-4 text-green-600" size={32} />
            <h2 className="text-gray-500 dark:text-gray-400">
              Subscription Plan
            </h2>
            <p className="mt-2 text-3xl font-bold capitalize text-gray-800 dark:text-white">
              {currentPlan}
            </p>
          </div>

        </div>

        {/* Charts */}
        <div className="mt-8 grid gap-6 xl:grid-cols-2">

          {/* Pie Chart */}
          <div className="rounded-2xl bg-white p-6 shadow transition-colors dark:bg-gray-900">
            <h2 className="mb-2 text-xl font-bold text-gray-800 dark:text-white">
              Order Status Distribution
            </h2>

            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              Your orders by current status
            </p>

            {statsLoading ? (
              <p className="py-20 text-center text-gray-500 dark:text-gray-400">
                Loading chart...
              </p>
            ) : pieData.length === 0 ? (
              <p className="py-20 text-center text-gray-500 dark:text-gray-400">
                No order data available yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="orders"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={95}
                    label
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          COLORS[
                            chartData.findIndex(
                              (item) => item.name === entry.name
                            )
                          ]
                        }
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend
                    formatter={(value) => (
                      <span className="text-gray-700 dark:text-gray-300">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Bar Chart */}
          <div className="rounded-2xl bg-white p-6 shadow transition-colors dark:bg-gray-900">
            <h2 className="mb-2 text-xl font-bold text-gray-800 dark:text-white">
              Order Status Overview
            </h2>

            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              Number of orders in each status
            </p>

            {statsLoading ? (
              <p className="py-20 text-center text-gray-500 dark:text-gray-400">
                Loading chart...
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme === "dark" ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: theme === "dark" ? "#d1d5db" : "#4b5563" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: theme === "dark" ? "#d1d5db" : "#4b5563" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#111827" : "#ffffff",
                      borderColor: theme === "dark" ? "#374151" : "#e5e7eb",
                      color: theme === "dark" ? "#ffffff" : "#111827",
                    }}
                  />
                  <Bar
                    dataKey="orders"
                    name="Orders"
                    fill="#ea580c"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

        </div>

        {/* Quick Actions */}
        <div className="mt-8 rounded-2xl bg-white p-6 shadow transition-colors dark:bg-gray-900">
          <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
            Quick Actions
          </h2>

          <div className="flex flex-wrap gap-4">

            <Link
              href="/vendor/add-menu"
              className="rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
            >
              + Add Menu Item
            </Link>

            <Link
              href="/vendor/menu"
              className="rounded-lg border border-orange-600 px-5 py-3 font-semibold text-orange-600 hover:bg-orange-50 dark:hover:bg-gray-800"
            >
              View My Menu
            </Link>

            <Link
              href="/vendor/orders"
              className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              View Orders
            </Link>

          </div>
        </div>

        {statsLoading && (
          <p className="mt-5 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <RefreshCw size={16} className="animate-spin" />
            Loading dashboard statistics...
          </p>
        )}

      </main>
    </div>
  );
}
