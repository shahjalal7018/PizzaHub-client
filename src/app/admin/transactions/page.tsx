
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

      const response = await fetch(
        "http://https://pizzahub-server-o0rx.onrender.com/api/payment/transactions",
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
    if (!isPending) {
      if (!session) {
        router.push("/login");
        return;
      }

      if ((session.user as any).role !== "admin") {
        router.push("/dashboard");
        return;
      }

      loadTransactions();
    }
  }, [session, isPending, router]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if ((session.user as any).role !== "admin") return null;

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

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin"
          className="mb-6 inline-flex items-center gap-2 text-orange-600 hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Admin Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CreditCard size={32} className="text-orange-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Transactions
              </h1>
              <p className="text-gray-500">
                View PizzaHub payment transactions.
              </p>
            </div>
          </div>

          <button
            onClick={loadTransactions}
            className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-white hover:bg-orange-700"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Transactions</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {transactions.length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Successful Payments</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {successful}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Amount</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-600">
              ৳{totalAmount.toLocaleString()}
            </h2>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            Loading transactions...
          </div>
        ) : transactions.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center">
            <CreditCard
              size={45}
              className="mx-auto mb-3 text-gray-300"
            />
            <h2 className="text-lg font-bold text-gray-700">
              No Transactions Found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              No payment transaction records are available yet.
            </p>
            {pending > 0 && <p>Pending: {pending}</p>}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">Vendor</th>
                  <th className="p-4">Plan</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="p-4">
                      {item.vendorEmail || "Not available"}
                    </td>
                    <td className="p-4">
                      {item.plan || "Premium"}
                    </td>
                    <td className="p-4 font-semibold">
                      ৳{Number(item.amount || 0).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1">
                        {item.status?.toLowerCase() === "success" ? (
                          <CheckCircle size={14} className="text-green-600" />
                        ) : item.status?.toLowerCase() === "pending" ? (
                          <Clock size={14} className="text-yellow-600" />
                        ) : (
                          <XCircle size={14} className="text-red-600" />
                        )}
                        {item.status || "Unknown"}
                      </span>
                    </td>
                    <td className="p-4">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
