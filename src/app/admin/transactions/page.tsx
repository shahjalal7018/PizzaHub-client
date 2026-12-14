
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, authClient } from "@/lib/auth-client";
import {
  ArrowLeft,
  CreditCard,
  RefreshCw,
  CheckCircle,
  Clock,
  XCircle,
  Wallet,
  TrendingUp,
  Receipt,
} from "lucide-react";

type Transaction = {
  _id: string;
  vendorEmail?: string;
  amount?: number;
  status?: string;
  createdAt?: string;
  plan?: string;
};

export default function AdminTransactions() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTransactions() {
    try {
      setLoading(true);
      setError("");

      const tokenResult = await authClient.token();

      if (tokenResult.error || !tokenResult.data?.token) {
        throw new Error("Authentication token unavailable. Login again.");
      }

      const API_URL =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://pizzahub-server-o0rx.onrender.com";

      const response = await fetch(
        `${API_URL}/api/payment/transactions`,
        {
          headers: {
            Authorization: `Bearer ${tokenResult.data.token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load transactions");
      }

      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if ((session.user as any).role?.toLowerCase() !== "admin") {
      router.replace("/dashboard");
      return;
    }

    loadTransactions();
  }, [session, isPending, router]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-950">
        <p className="font-semibold text-orange-600">
          Loading Transactions...
        </p>
      </div>
    );
  }

  if ((session.user as any).role?.toLowerCase() !== "admin") {
    return null;
  }

  const totalAmount = transactions.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  const successful = transactions.filter(
    (item) => item.status?.toLowerCase() === "success"
  ).length;

  const pending = transactions.filter(
    (item) => item.status?.toLowerCase() === "pending"
  ).length;

  const failed = transactions.filter(
    (item) =>
      item.status?.toLowerCase() !== "success" &&
      item.status?.toLowerCase() !== "pending"
  ).length;

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6 text-gray-900 transition-colors dark:bg-gray-950 dark:text-white md:px-8 md:py-10">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/admin"
          className="mb-7 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-orange-600 transition hover:text-orange-700"
        >
          <ArrowLeft size={18} />
          Back to Admin Dashboard
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-orange-100 p-4 dark:bg-orange-500/15">
              <CreditCard
                size={30}
                className="text-orange-600 dark:text-orange-400"
              />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold md:text-3xl">
                Transactions
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Manage and monitor PizzaHub payments.
              </p>
            </div>
          </div>

          <button
            onClick={loadTransactions}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white shadow-md transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Total Transactions
                </p>
                <h2 className="mt-3 text-3xl font-extrabold">
                  {transactions.length}
                </h2>
              </div>

              <div className="rounded-xl bg-blue-100 p-3 dark:bg-blue-500/15">
                <Receipt className="text-blue-600 dark:text-blue-400" size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Successful Payments
                </p>
                <h2 className="mt-3 text-3xl font-extrabold text-green-600">
                  {successful}
                </h2>
              </div>

              <div className="rounded-xl bg-green-100 p-3 dark:bg-green-500/15">
                <CheckCircle className="text-green-600" size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Pending Payments
                </p>
                <h2 className="mt-3 text-3xl font-extrabold text-yellow-600">
                  {pending}
                </h2>
              </div>

              <div className="rounded-xl bg-yellow-100 p-3 dark:bg-yellow-500/15">
                <Clock className="text-yellow-600" size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Total Amount
                </p>
                <h2 className="mt-3 text-3xl font-extrabold text-orange-600">
                  ৳{totalAmount.toLocaleString()}
                </h2>
              </div>

              <div className="rounded-xl bg-orange-100 p-3 dark:bg-orange-500/15">
                <Wallet className="text-orange-600 dark:text-orange-400" size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Transaction Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-5 dark:border-gray-800">
            <div>
              <h2 className="text-lg font-bold">
                Payment History
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                All vendor subscription transactions.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <TrendingUp size={17} className="text-orange-600" />
              {transactions.length} Records
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <RefreshCw
                size={30}
                className="mx-auto mb-3 animate-spin text-orange-600"
              />
              <p className="text-gray-500 dark:text-gray-400">
                Loading transactions...
              </p>
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-12 text-center">
              <CreditCard
                size={48}
                className="mx-auto mb-4 text-gray-300 dark:text-gray-700"
              />
              <h2 className="text-lg font-bold">
                No Transactions Found
              </h2>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                No payment transaction records are available yet.
              </p>
              <p className="mt-3 text-sm text-yellow-600">
                Pending: {pending} | Failed: {failed}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Vendor</th>
                    <th className="px-6 py-4">Plan</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {transactions.map((item) => {
                    const status = item.status?.toLowerCase();

                    return (
                      <tr
                        key={item._id}
                        className="transition hover:bg-orange-50/60 dark:hover:bg-gray-800/60"
                      >
                        <td className="px-6 py-5 font-medium text-gray-800 dark:text-gray-200">
                          {item.vendorEmail || "Not available"}
                        </td>

                        <td className="px-6 py-5">
                          <span className="rounded-lg bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-700 dark:bg-orange-500/15 dark:text-orange-400">
                            {item.plan || "Premium"}
                          </span>
                        </td>

                        <td className="px-6 py-5 font-bold text-gray-900 dark:text-white">
                          ৳{Number(item.amount || 0).toLocaleString()}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                              status === "success"
                                ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400"
                                : status === "pending"
                                ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-400"
                                : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"
                            }`}
                          >
                            {status === "success" ? (
                              <CheckCircle size={14} />
                            ) : status === "pending" ? (
                              <Clock size={14} />
                            ) : (
                              <XCircle size={14} />
                            )}

                            {item.status || "Unknown"}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-gray-500 dark:text-gray-400">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
