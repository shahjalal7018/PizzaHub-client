
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSession, authClient } from "@/lib/auth-client";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  ShoppingBag,
  RefreshCw,
  CheckCircle2,
  Moon,
  Sun,
} from "lucide-react";

type Order = {
  _id: string;
  customerEmail: string;
  items: any[];
  totalPrice: number;
  deliveryAddress: string;
  deliveryDate: string;
  message?: string;
  status: string;
  createdAt: string;
};

export default function VendorOrdersPage() {
  const { data: session, isPending } = useSession();
  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const dark = mounted && theme === "dark";

  const fetchOrders = useCallback(async () => {
    try {
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (tokenResult.error || !token) {
        throw new Error("Authentication token পাওয়া যায়নি। আবার Login করো।");
      }

      const response = await fetch(
        "http://https://pizzahub-server-o0rx.onrender.com/api/orders/vendor/mine",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load orders");
      }

      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Orders load করা যায়নি।"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      setLoading(false);
      return;
    }

    if ((session.user as any).role !== "vendor") {
      setError("Access Denied");
      setLoading(false);
      return;
    }

    fetchOrders();
  }, [session, isPending, fetchOrders]);

  const updateOrderStatus = async (
    orderId: string,
    status: "Accepted" | "Rejected" | "Completed"
  ) => {
    setUpdating(orderId);
    setError("");

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (tokenResult.error || !token) {
        throw new Error("Authentication token পাওয়া যায়নি। আবার Login করো।");
      }

      const response = await fetch(
        `http://https://pizzahub-server-o0rx.onrender.com/api/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId ? { ...order, status } : order
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setUpdating("");
    }
  };

  if (isPending || loading) {
    return (
      <div className={`flex min-h-screen items-center justify-center ${
        dark ? "bg-gray-950 text-white" : "bg-orange-50 text-gray-800"
      }`}>
        Loading Orders...
      </div>
    );
  }

  if (!session) {
    return (
      <div className={`min-h-screen p-10 text-center ${
        dark ? "bg-gray-950 text-white" : "bg-white text-gray-800"
      }`}>
        Please{" "}
        <Link href="/login" className="text-orange-600 underline">
          login
        </Link>.
      </div>
    );
  }

  if ((session.user as any).role !== "vendor") {
    return (
      <div className={`min-h-screen p-10 text-center text-red-600 ${
        dark ? "bg-gray-950" : "bg-white"
      }`}>
        Access Denied
      </div>
    );
  }

  return (
    <main className={`min-h-screen p-6 transition-colors md:p-10 ${
      dark ? "bg-gray-950 text-white" : "bg-orange-50 text-gray-800"
    }`}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/vendor"
            className="inline-flex items-center gap-2 text-orange-600"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          {mounted && (
            <button
              onClick={() => setTheme(dark ? "light" : "dark")}
              className={`rounded-lg p-3 ${
                dark
                  ? "bg-gray-800 text-yellow-400 hover:bg-gray-700"
                  : "bg-white text-gray-700 hover:bg-orange-100"
              }`}
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          )}
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Customer Orders
            </h1>
            <p className={`mt-2 ${
              dark ? "text-gray-400" : "text-gray-500"
            }`}>
              Manage your restaurant orders.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-white hover:bg-orange-700"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {error && (
          <p className={`mb-5 rounded-lg p-3 ${
            dark
              ? "bg-red-950 text-red-300"
              : "bg-red-100 text-red-700"
          }`}>
            {error}
          </p>
        )}

        {orders.length === 0 ? (
          <div className={`rounded-2xl p-12 text-center shadow ${
            dark ? "bg-gray-900" : "bg-white"
          }`}>
            <ShoppingBag size={48} className="mx-auto mb-4 text-orange-500" />
            <h2 className="text-xl font-bold">No Orders Yet</h2>
            <p className={`mt-2 ${
              dark ? "text-gray-400" : "text-gray-500"
            }`}>
              Customer orders for your pizzas will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const vendorItems = order.items.filter(
                (item) => item.vendorEmail === session.user.email
              );

              const vendorTotal = vendorItems.reduce(
                (total, item) =>
                  total + Number(item.price) * Number(item.quantity),
                0
              );

              return (
                <div
                  key={order._id}
                  className={`rounded-2xl p-6 shadow ${
                    dark ? "bg-gray-900" : "bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-bold">
                      Order #{order._id.slice(-6)}
                    </h2>

                    <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className={`text-sm ${
                        dark ? "text-gray-400" : "text-gray-500"
                      }`}>
                        Customer Email
                      </p>
                      <p className="font-medium">{order.customerEmail}</p>
                    </div>

                    <div>
                      <p className={`text-sm ${
                        dark ? "text-gray-400" : "text-gray-500"
                      }`}>
                        Delivery Address
                      </p>
                      <p className="font-medium">{order.deliveryAddress}</p>
                    </div>

                    <div>
                      <p className={`text-sm ${
                        dark ? "text-gray-400" : "text-gray-500"
                      }`}>
                        Delivery Date
                      </p>
                      <p className="font-medium">{order.deliveryDate}</p>
                    </div>

                    <div>
                      <p className={`text-sm ${
                        dark ? "text-gray-400" : "text-gray-500"
                      }`}>
                        Your Pizza Total
                      </p>
                      <p className="font-bold text-orange-600">
                        ৳{vendorTotal}
                      </p>
                    </div>
                  </div>

                  {vendorItems.map((item: any, index: number) => (
                    <div
                      key={index}
                      className={`mt-3 rounded-lg p-3 ${
                        dark ? "bg-gray-800" : "bg-orange-50"
                      }`}
                    >
                      <p className="font-medium">
                        {item.name} × {item.quantity}
                      </p>
                    </div>
                  ))}

                  {order.message && (
                    <p className={`mt-3 text-sm ${
                      dark ? "text-gray-300" : "text-gray-600"
                    }`}>
                      Message: {order.message}
                    </p>
                  )}

                  {order.status === "Pending" && (
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        onClick={() =>
                          updateOrderStatus(order._id, "Accepted")
                        }
                        disabled={updating === order._id}
                        className="rounded-lg bg-green-600 px-5 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {updating === order._id ? "Updating..." : "Accept Order"}
                      </button>

                      <button
                        onClick={() =>
                          updateOrderStatus(order._id, "Rejected")
                        }
                        disabled={updating === order._id}
                        className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {updating === order._id ? "Updating..." : "Reject Order"}
                      </button>
                    </div>
                  )}

                  {order.status === "Accepted" && (
                    <div className="mt-5">
                      <button
                        onClick={() =>
                          updateOrderStatus(order._id, "Completed")
                        }
                        disabled={updating === order._id}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <CheckCircle2 size={18} />
                        {updating === order._id
                          ? "Updating..."
                          : "Mark as Completed"}
                      </button>
                    </div>
                  )}

                  {order.status === "Completed" && (
                    <p className="mt-5 font-semibold text-green-600">
                      <CheckCircle2 className="mr-2 inline" size={18} />
                      Order Completed Successfully
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
