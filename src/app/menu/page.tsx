
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Star, ShoppingCart } from "lucide-react";
import { useTheme } from "next-themes";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://pizzahub-server-o0rx.onrender.com";

type Pizza = {
  _id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  image: string;
  description: string;
  status?: string;
};

export default function MenuPage() {
  const { theme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [pizzas, setPizzas] = useState<Pizza[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchPizzas = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/menu`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Pizza load করা যায়নি");
      }

      const data = await response.json();

      if (Array.isArray(data)) {
        setPizzas(data);
      } else {
        setPizzas([]);
      }
    } catch (err) {
      console.error("Pizza Fetch Error:", err);
      setError("Server-এর সঙ্গে সংযোগ করা যাচ্ছে না।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPizzas();
  }, []);

  const isDark = mounted && theme === "dark";

  const categories = [
    "All",
    ...Array.from(new Set(pizzas.map((pizza) => pizza.category))),
  ];

  let filteredPizzas = pizzas.filter((pizza) => {
    const matchesSearch = pizza.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || pizza.category === category;

    return matchesSearch && matchesCategory;
  });

  if (sort === "low") {
    filteredPizzas = [...filteredPizzas].sort(
      (a, b) => a.price - b.price
    );
  } else if (sort === "high") {
    filteredPizzas = [...filteredPizzas].sort(
      (a, b) => b.price - a.price
    );
  }

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center text-xl font-semibold ${
          isDark
            ? "bg-gray-950 text-white"
            : "bg-gray-50 text-gray-900"
        }`}
      >
        Loading Pizzas...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center gap-4 ${
          isDark ? "bg-gray-950" : "bg-gray-50"
        }`}
      >
        <p className="text-red-500">{error}</p>

        <button
          onClick={fetchPizzas}
          className="rounded-lg bg-orange-500 px-6 py-3 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main
      className={`min-h-screen px-4 py-12 transition-colors ${
        isDark
          ? "bg-gray-950 text-white"
          : "bg-gray-50 text-gray-900"
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <h1
            className={`text-4xl font-bold ${
              isDark ? "text-white" : "text-gray-900"
            }`}
          >
            Our Delicious Menu
          </h1>

          <p
            className={`mt-3 ${
              isDark ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Choose your favorite pizza and enjoy!
          </p>

          <p className="mt-2 font-semibold text-orange-500">
            {filteredPizzas.length} Pizzas Found
          </p>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-3 text-gray-400"
              size={20}
            />

            <input
              type="text"
              placeholder="Search pizza..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full rounded-xl border py-3 pl-10 pr-4 outline-none focus:border-orange-500 ${
                isDark
                  ? "border-gray-700 bg-gray-900 text-white placeholder:text-gray-500"
                  : "border-gray-200 bg-white text-gray-800"
              }`}
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`rounded-xl border px-4 py-3 outline-none ${
              isDark
                ? "border-gray-700 bg-gray-900 text-white"
                : "border-gray-200 bg-white text-gray-800"
            }`}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className={`rounded-xl border px-4 py-3 outline-none ${
              isDark
                ? "border-gray-700 bg-gray-900 text-white"
                : "border-gray-200 bg-white text-gray-800"
            }`}
          >
            <option value="default">Default Sorting</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        {filteredPizzas.length === 0 ? (
          <div className="py-20 text-center">
            <h2
              className={`text-2xl font-semibold ${
                isDark ? "text-gray-200" : "text-gray-700"
              }`}
            >
              No Pizza Found
            </h2>

            <p
              className={`mt-2 ${
                isDark ? "text-gray-400" : "text-gray-500"
              }`}
            >
              Try another search or category.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPizzas.map((pizza) => (
              <div
                key={pizza._id}
                className={`overflow-hidden rounded-2xl shadow-md transition hover:-translate-y-1 hover:shadow-xl ${
                  isDark ? "bg-gray-900" : "bg-white"
                }`}
              >
                <div className="relative h-56 w-full">
                  <Image
                    src={pizza.image}
                    alt={pizza.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>

                <div className="p-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-sm ${
                        isDark
                          ? "bg-orange-950 text-orange-400"
                          : "bg-orange-100 text-orange-600"
                      }`}
                    >
                      {pizza.category}
                    </span>

                    <span className="flex items-center gap-1 text-sm text-yellow-500">
                      <Star size={16} fill="currentColor" />
                      {pizza.rating}
                    </span>
                  </div>

                  <h2
                    className={`text-xl font-bold ${
                      isDark ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {pizza.name}
                  </h2>

                  <p
                    className={`mt-2 line-clamp-2 text-sm ${
                      isDark ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    {pizza.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-2xl font-bold text-orange-500">
                      ৳{pizza.price}
                    </span>

                    <Link
                      href={`/menu/${pizza._id}`}
                      className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white transition hover:bg-orange-600"
                    >
                      <ShoppingCart size={17} />
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
