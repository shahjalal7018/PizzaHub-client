
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, authClient } from "@/lib/auth-client";
import { useTheme } from "next-themes";
import { Pizza, PlusCircle, ArrowLeft, Moon, Sun } from "lucide-react";

type MenuItem = {
  _id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  status: string;
};

export default function VendorMenuPage() {
  const { data: session, isPending } = useSession();
  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      setLoading(false);
      return;
    }

    if ((session.user as any).role !== "vendor") {
      setError("You are not authorized to view this page.");
      setLoading(false);
      return;
    }

    async function fetchMenu() {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (tokenResult.error || !token) {
          throw new Error("Authentication token পাওয়া যায়নি। আবার Login করো।");
        }

        const response = await fetch(
          "http://https://pizzahub-server-o0rx.onrender.com/api/menu/mine",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load menu items");
        }

        setItems(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Menu items load করা যায়নি।"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchMenu();
  }, [session, isPending]);

  const dark = mounted && theme === "dark";

  if (isPending || loading) {
    return (
      <div className={`flex min-h-screen items-center justify-center ${
        dark ? "bg-gray-950 text-white" : "bg-white text-gray-800"
      }`}>
        Loading Menu Items...
      </div>
    );
  }

  if (!session) {
    return (
      <div className={`min-h-screen p-10 text-center ${
        dark ? "bg-gray-950 text-white" : "bg-white text-gray-800"
      }`}>
        Please login first.
        <Link href="/login" className="ml-2 text-orange-600 underline">
          Login
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen p-10 text-center text-red-600 ${
        dark ? "bg-gray-950" : "bg-white"
      }`}>
        {error}
      </div>
    );
  }

  return (
    <main className={`min-h-screen p-6 md:p-10 transition-colors ${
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
              className={`rounded-lg p-3 transition ${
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
              My Menu Items
            </h1>
            <p className={`mt-2 ${
              dark ? "text-gray-400" : "text-gray-500"
            }`}>
              Manage your restaurant menu.
            </p>
          </div>

          <Link
            href="/vendor/add-menu"
            className="flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
          >
            <PlusCircle size={20} />
            Add Menu Item
          </Link>
        </div>

        {items.length === 0 ? (
          <div className={`rounded-2xl p-12 text-center shadow ${
            dark ? "bg-gray-900" : "bg-white"
          }`}>
            <Pizza size={48} className="mx-auto mb-4 text-orange-500" />
            <h2 className="text-xl font-bold">No Menu Items Found</h2>
            <p className={`mt-2 ${
              dark ? "text-gray-400" : "text-gray-500"
            }`}>
              Add your first pizza to your menu.
            </p>
            <Link
              href="/vendor/add-menu"
              className="mt-5 inline-block rounded-lg bg-orange-600 px-5 py-3 text-white"
            >
              Add Your First Pizza
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item._id}
                className={`overflow-hidden rounded-2xl shadow transition hover:-translate-y-1 hover:shadow-lg ${
                  dark ? "bg-gray-900" : "bg-white"
                }`}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-48 w-full object-cover"
                />

                <div className="p-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-700">
                      {item.category}
                    </span>
                    <span className={`text-sm ${
                      dark ? "text-gray-400" : "text-gray-500"
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold">
                    {item.name}
                  </h2>

                  <p className={`mt-2 line-clamp-2 text-sm ${
                    dark ? "text-gray-400" : "text-gray-500"
                  }`}>
                    {item.description}
                  </p>

                  <p className="mt-4 text-xl font-bold text-orange-600">
                    ৳{item.price}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
