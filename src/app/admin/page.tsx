
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut, authClient } from "@/lib/auth-client";
import { useTheme } from "next-themes";

import {
  LayoutDashboard,
  Users,
  Pizza,
  CreditCard,
  LogOut,
  ShieldCheck,
  ArrowRight,
  ShoppingBag,
  RefreshCw,
  Moon,
  Sun,
} from "lucide-react";

type Order = {
  createdAt?: string;
  orderDate?: string;
};

export default function AdminDashboard() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState(0);
  const [pizzas, setPizzas] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isPending) {
      if (!session) {
        router.push("/login");
        return;
      }

      if ((session.user as any).role !== "admin") {
        router.push("/dashboard");
      }
    }
  }, [session, isPending, router]);

  async function loadStats() {
    try {
      setLoadingStats(true);

      const tokenResult = await authClient.token();

      if (tokenResult.error || !tokenResult.data?.token) {
        throw new Error("Authentication token unavailable");
      }

      const token = tokenResult.data.token;

      const [userRes, pizzaRes, orderRes, transactionRes] =
        await Promise.all([
          fetch("http://https://pizzahub-server-o0rx.onrender.com/api/admin/users", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://https://pizzahub-server-o0rx.onrender.com/api/menu"),
          fetch("http://https://pizzahub-server-o0rx.onrender.com/api/orders"),
          fetch("http://https://pizzahub-server-o0rx.onrender.com/api/payment/transactions", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

      const [userData, pizzaData, orderData, transactionData] =
        await Promise.all([
          userRes.json(),
          pizzaRes.json(),
          orderRes.json(),
          transactionRes.json(),
        ]);

      if (userRes.ok && Array.isArray(userData)) {
        setUsers(userData.length);
      }

      if (pizzaRes.ok && Array.isArray(pizzaData)) {
        setPizzas(pizzaData.length);
      }

      if (orderRes.ok && Array.isArray(orderData)) {
        setOrders(orderData);
      }

      if (transactionRes.ok && Array.isArray(transactionData)) {
        setTransactions(transactionData.length);
      }
    } catch (error) {
      console.error("Dashboard statistics error:", error);
    } finally {
      setLoadingStats(false);
    }
  }

  useEffect(() => {
    if (!isPending && session && (session.user as any).role === "admin") {
      loadStats();
    }
  }, [session, isPending]);

  if (isPending || !session || (session.user as any).role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 text-gray-800 dark:bg-gray-950 dark:text-white">
        Loading Admin Dashboard...
      </div>
    );
  }

  const menuItems = [
    { name: "Overview", href: "/admin", icon: LayoutDashboard },
    { name: "Manage Users", href: "/admin/users", icon: Users },
    { name: "Manage Menu", href: "/admin/menu", icon: Pizza },
    { name: "Transactions", href: "/admin/transactions", icon: CreditCard },
  ];

  // Monthly orders for the last six months
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const count = orders.filter((order) => {
      const orderDate = new Date(
        order.createdAt || order.orderDate || ""
      );

      return (
        !isNaN(orderDate.getTime()) &&
        orderDate.getMonth() === month &&
        orderDate.getFullYear() === year
      );
    }).length;

    return {
      label: date.toLocaleString("en-US", { month: "short" }),
      count,
    };
  });

  const maxOrders = Math.max(...monthlyData.map((item) => item.count), 1);

  const cards = [
    {
      title: "Total Users",
      value: users,
      icon: Users,
      color: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
      href: "/admin/users",
    },
    {
      title: "Menu Items",
      value: pizzas,
      icon: Pizza,
      color: "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400",
      href: "/admin/menu",
    },
    {
      title: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
      href: "/admin",
    },
    {
      title: "Transactions",
      value: transactions,
      icon: CreditCard,
      color: "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400",
      href: "/admin/transactions",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 transition-colors dark:bg-gray-950 dark:text-gray-100 md:flex">

      {/* Sidebar */}
      <aside className="w-full bg-gray-950 p-6 text-white md:min-h-screen md:w-64">
        <h1 className="mb-2 text-2xl font-bold text-orange-500">
          PizzaHub
        </h1>

        <p className="mb-8 text-sm text-gray-400">
          Admin Panel
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-4 py-3 transition hover:bg-orange-600"
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={async () => {
            await signOut();
            router.push("/login");
          }}
          className="mt-10 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-red-400 hover:bg-gray-800"
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 transition-colors md:p-10">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-orange-600" size={32} />

            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                Admin Overview
              </h2>

              <p className="text-gray-500 dark:text-gray-400">
                Welcome, {session.user.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            {mounted && (
              <button
                onClick={() =>
                  setTheme(theme === "dark" ? "light" : "dark")
                }
                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 font-semibold text-gray-700 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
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
              disabled={loadingStats}
              className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-white hover:bg-orange-700 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loadingStats ? "animate-spin" : ""}
              />
              {loadingStats ? "Loading..." : "Refresh Stats"}
            </button>
          </div>
        </div>

        {/* STATISTICS */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                href={item.href}
                key={item.title}
                className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:bg-gray-900"
              >
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-lg ${item.color}`}
                >
                  <Icon size={24} />
                </div>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {item.title}
                </p>

                <h3 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">
                  {loadingStats ? "..." : item.value}
                </h3>
              </Link>
            );
          })}
        </div>

        {/* MONTHLY ORDERS CHART */}
        <section className="mt-10 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Monthly Orders
            </h3>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Order statistics for the last six months
            </p>
          </div>

          {loadingStats ? (
            <p className="py-10 text-center text-gray-500 dark:text-gray-400">
              Loading chart...
            </p>
          ) : (
            <div className="flex h-64 items-end justify-around gap-3 border-b border-l border-gray-200 px-3 dark:border-gray-700">
              {monthlyData.map((item) => (
                <div
                  key={`${item.label}-${item.count}`}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    {item.count}
                  </span>

                  <div
                    className="w-full max-w-16 rounded-t-lg bg-orange-500 transition-all hover:bg-orange-600"
                    style={{
                      height: `${Math.max(
                        (item.count / maxOrders) * 75,
                        item.count > 0 ? 5 : 0
                      )}%`,
                    }}
                  />

                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ADMIN MANAGEMENT */}
        <section className="mt-10 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <h3 className="mb-5 text-xl font-bold text-gray-900 dark:text-white">
            Admin Management
          </h3>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Manage Users",
                description: "View and manage customer and vendor accounts.",
                href: "/admin/users",
                icon: Users,
              },
              {
                title: "Manage Menu Items",
                description: "Review and manage PizzaHub menu items.",
                href: "/admin/menu",
                icon: Pizza,
              },
              {
                title: "Transactions",
                description: "View subscription payment records.",
                href: "/admin/transactions",
                icon: CreditCard,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="rounded-xl border border-gray-200 p-5 transition hover:border-orange-500 hover:shadow-md dark:border-gray-700 dark:hover:bg-gray-800"
                >
                  <Icon className="mb-3 text-orange-600" size={28} />

                  <h4 className="font-bold text-gray-900 dark:text-white">
                    {item.title}
                  </h4>

                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    {item.description}
                  </p>

                  <span className="mt-4 flex items-center gap-2 text-sm font-semibold text-orange-600">
                    Open <ArrowRight size={16} />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

      </main>
    </div>
  );
}
