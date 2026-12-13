
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  CheckCircle2,
  Circle,
  XCircle,
} from "lucide-react";
import { useTheme } from "next-themes";

interface Order {
  _id: string;
  customerEmail: string;
  items: {
    name?: string;
    quantity?: number;
  }[];
  totalPrice: number;
  deliveryAddress: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

const steps = [
  { title: "Order Placed", description: "Your order has been received." },
  { title: "Order Accepted", description: "Vendor accepted your order." },
  { title: "Order Completed", description: "Your order has been completed." },
];

function OrderTimeline({
  status,
  isDark,
}: {
  status: string;
  isDark: boolean;
}) {
  const isRejected = status === "Rejected";
  const isCancelled = status === "Cancelled";

  const currentStep =
    status === "Pending" ? 0 :
    status === "Accepted" ? 1 :
    status === "Completed" ? 2 : -1;

  if (isRejected || isCancelled) {
    return (
      <div className={`mt-6 rounded-xl border p-4 ${
        isDark
          ? "border-red-900 bg-red-950/40"
          : "border-red-200 bg-red-50"
      }`}>
        <div className="flex items-center gap-2 font-bold text-red-500">
          <XCircle size={22} />
          Order {status}
        </div>
        <p className="mt-2 text-sm text-red-400">
          {isRejected
            ? "The vendor rejected this order."
            : "You cancelled this order."}
        </p>
      </div>
    );
  }

  return (
    <div className={`mt-6 rounded-xl border p-5 ${
      isDark
        ? "border-gray-700 bg-gray-800"
        : "border-gray-200 bg-gray-50"
    }`}>
      <h3 className={`mb-5 font-bold ${
        isDark ? "text-white" : "text-gray-800"
      }`}>
        Order Tracking Timeline
      </h3>

      <div className="space-y-5">
        {steps.map((step, index) => {
          const completed = index <= currentStep;

          return (
            <div key={step.title} className="flex gap-3">
              <div className="flex flex-col items-center">
                {completed ? (
                  <CheckCircle2
                    size={24}
                    className="text-green-500"
                  />
                ) : (
                  <Circle
                    size={24}
                    className={isDark ? "text-gray-600" : "text-gray-300"}
                  />
                )}

                {index !== steps.length - 1 && (
                  <div
                    className={`mt-1 h-8 w-0.5 ${
                      index < currentStep
                        ? "bg-green-500"
                        : isDark
                        ? "bg-gray-600"
                        : "bg-gray-300"
                    }`}
                  />
                )}
              </div>

              <div>
                <p className={`font-semibold ${
                  completed
                    ? "text-green-500"
                    : isDark
                    ? "text-gray-500"
                    : "text-gray-400"
                }`}>
                  {step.title}
                </p>

                <p className={`text-sm ${
                  isDark ? "text-gray-400" : "text-gray-500"
                }`}>
                  {step.description}
                </p>

                {status === "Pending" && index === 0 && (
                  <p className="mt-1 text-xs text-orange-500">
                    Waiting for vendor confirmation
                  </p>
                )}

                {status === "Accepted" && index === 1 && (
                  <p className="mt-1 text-xs text-blue-500">
                    Your order has been accepted.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MyOrdersPage() {
  const { theme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";

  async function getToken() {
    const result = await authClient.token();
    return result.data?.token;
  }

  async function fetchOrders() {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      if (!token) {
        setError("Please login to view your orders.");
        return;
      }

      const response = await fetch(
        "http://https://pizzahub-server-o0rx.onrender.com/api/orders/mine",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load your orders.");
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid order response from server.");
      }

      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function cancelOrder(orderId: string) {
    if (!/^[a-fA-F0-9]{24}$/.test(orderId)) {
      alert("Invalid order ID. Please refresh the page.");
      return;
    }

    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    try {
      setCancellingId(orderId);

      const token = await getToken();

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `http://https://pizzahub-server-o0rx.onrender.com/api/orders/${encodeURIComponent(orderId)}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not cancel order.");
      }

      alert("Order cancelled successfully!");
      await fetchOrders();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Something went wrong!"
      );
    } finally {
      setCancellingId("");
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDark ? "bg-gray-950 text-white" : "bg-gray-50 text-gray-900"
      }`}>
        Loading your orders...
      </div>
    );
  }

  return (
    <main className={`min-h-screen p-6 transition-colors ${
      isDark ? "bg-gray-950 text-white" : "bg-gray-50 text-gray-900"
    }`}>
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className={`text-3xl font-bold ${
              isDark ? "text-white" : "text-gray-900"
            }`}>
              My Orders
            </h1>
            <p className={`mt-2 ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}>
              Track all your pizza orders here.
            </p>
          </div>

          <Link
            href="/menu"
            className="rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
          >
            Order Pizza
          </Link>
        </div>

        {error && (
          <div className={`rounded-lg p-4 ${
            isDark
              ? "bg-red-950 text-red-300"
              : "bg-red-100 text-red-700"
          }`}>
            {error}
            <button
              onClick={fetchOrders}
              className="ml-3 font-bold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {!error && orders.length === 0 && (
          <div className={`rounded-xl p-10 text-center shadow ${
            isDark ? "bg-gray-900" : "bg-white"
          }`}>
            <div className="mb-4 text-5xl">🍕</div>
            <h2 className={`text-xl font-bold ${
              isDark ? "text-white" : "text-gray-800"
            }`}>
              No Orders Yet
            </h2>
            <p className={`mt-2 ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}>
              You have not placed any orders yet.
            </p>
            <Link
              href="/menu"
              className="mt-5 inline-block rounded-lg bg-orange-600 px-6 py-3 text-white"
            >
              Browse Menu
            </Link>
          </div>
        )}

        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order._id}
              className={`rounded-xl p-6 shadow-sm ${
                isDark ? "bg-gray-900" : "bg-white"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className={`text-sm ${
                    isDark ? "text-gray-400" : "text-gray-500"
                  }`}>
                    Order ID
                  </p>
                  <p className={`break-all font-semibold ${
                    isDark ? "text-gray-200" : "text-gray-800"
                  }`}>
                    {order._id}
                  </p>
                </div>

                <span className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  order.status === "Completed"
                    ? "bg-green-100 text-green-800"
                    : order.status === "Rejected" || order.status === "Cancelled"
                    ? "bg-red-100 text-red-800"
                    : order.status === "Accepted"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}>
                  {order.status}
                </span>
              </div>

              <div className={`mt-5 border-t pt-4 ${
                isDark ? "border-gray-700" : "border-gray-200"
              }`}>
                <h3 className={`font-semibold ${
                  isDark ? "text-gray-200" : "text-gray-800"
                }`}>
                  Ordered Items
                </h3>

                {order.items?.map((item, index) => (
                  <p
                    key={index}
                    className={`mt-2 ${
                      isDark ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    {item.name || "Pizza"} × {item.quantity || 1}
                  </p>
                ))}

                <p className={`mt-4 ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}>
                  Delivery Address: {order.deliveryAddress}
                </p>

                <p className="mt-3 text-lg font-bold text-orange-500">
                  Total: ৳{order.totalPrice}
                </p>

                <p className={`mt-2 text-sm ${
                  isDark ? "text-gray-500" : "text-gray-400"
                }`}>
                  {new Date(order.createdAt).toLocaleString()}
                </p>

                <OrderTimeline
                  status={order.status}
                  isDark={isDark}
                />

                {order.status === "Pending" && (
                  <button
                    onClick={() => cancelOrder(order._id)}
                    disabled={cancellingId === order._id}
                    className="mt-4 rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {cancellingId === order._id
                      ? "Cancelling..."
                      : "Cancel Order"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
