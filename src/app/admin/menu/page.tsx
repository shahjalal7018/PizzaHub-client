
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import {
  ArrowLeft,
  Pizza,
  RefreshCw,
  Trash2,
  Search,
} from "lucide-react";

type MenuItem = {
  _id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  image?: string;
  status?: string;
  vendorEmail?: string;
};

export default function AdminManageMenu() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const getToken = async () => {
    const result = await authClient.token();

    if (result.error || !result.data?.token) {
      throw new Error("Authentication token unavailable. Please login again.");
    }

    return result.data.token;
  };

  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://https://pizzahub-server-o0rx.onrender.com/api/menu");
      const data = await response.json();

      if (!response.ok) {
        throw new Error("Unable to load menu items");
      }

      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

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

      loadItems();
    }
  }, [session, isPending, router, loadItems]);

  async function deleteItem(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this Pizza?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const token = await getToken();

      const response = await fetch(
        `http://https://pizzahub-server-o0rx.onrender.com/api/admin/menu/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete Pizza");
      }

      setItems((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId("");
    }
  }

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if ((session.user as any).role !== "admin") return null;

  const filteredItems = items.filter((item) =>
    `${item.name} ${item.category} ${item.vendorEmail || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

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
            <Pizza className="text-orange-600" size={32} />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Manage Menu Items
              </h1>
              <p className="text-gray-500">
                View and manage all PizzaHub pizzas.
              </p>
            </div>
          </div>

          <button
            onClick={loadItems}
            className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-white hover:bg-orange-700"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Menu Items</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {items.length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Search Results</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-600">
              {filteredItems.length}
            </h2>
          </div>
        </div>

        <div className="mb-6 flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
          <Search className="text-gray-400" size={20} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Pizza by name, category or vendor..."
            className="w-full bg-transparent text-gray-900 outline-none"
          />
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            Loading menu items...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            No Pizza found.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-xl bg-white shadow-sm"
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-orange-50">
                    <Pizza size={48} className="text-orange-300" />
                  </div>
                )}

                <div className="p-5">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h2 className="text-lg font-bold text-gray-900">
                      {item.name}
                    </h2>
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                      {item.category}
                    </span>
                  </div>

                  <p className="text-xl font-bold text-orange-600">
                    ৳{item.price}
                  </p>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                    {item.description || "No description available."}
                  </p>

                  <div className="mt-4 space-y-1 text-xs text-gray-500">
                    <p>Vendor: {item.vendorEmail || "Not available"}</p>
                    <p>Status: {item.status || "Pending"}</p>
                  </div>

                  <button
                    onClick={() => deleteItem(item._id)}
                    disabled={deletingId === item._id}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <Trash2 size={18} />
                    {deletingId === item._id ? "Deleting..." : "Delete Pizza"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
