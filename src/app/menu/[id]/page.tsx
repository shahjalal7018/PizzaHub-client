
"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Star, ShoppingCart } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { Suspense, useEffect, useState } from "react";
import { useTheme } from "next-themes";

type Pizza = {
  _id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  image: string;
  description: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://pizzahub-server-o0rx.onrender.com";

function PizzaDetailsContent() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const { data: session } = authClient.useSession();
  const { theme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [pizza, setPizza] = useState<Pizza | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [address, setAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [message, setMessage] = useState("");
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";

  const inputClass = `w-full rounded-xl border px-4 py-3 outline-none transition focus:border-orange-500 ${
    isDark
      ? "border-gray-700 bg-gray-800 text-white placeholder:text-gray-500"
      : "border-gray-200 bg-white text-gray-800"
  }`;

  // Fetch Pizza Details
  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchPizza = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/menu/${id}`
        );

        if (!response.ok) {
          throw new Error("Pizza not found");
        }

        const data = await response.json();
        setPizza(data);
      } catch (error) {
        console.error("Pizza Fetch Error:", error);
        toast.error("Pizza লোড করা যায়নি");
      } finally {
        setLoading(false);
      }
    };

    fetchPizza();
  }, [id]);

  // Place Order
  const handleOrder = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!session?.user?.email) {
      toast.error("প্রথমে Login করুন");
      router.push("/login");
      return;
    }

    if (!pizza) return;

    setOrdering(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error(
          "Login session পাওয়া যায়নি। আবার Login করুন।"
        );
      }

      const response = await fetch(
        `${API_URL}/api/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            items: [
              {
                menuItemId: pizza._id,
                quantity,
              },
            ],
            deliveryAddress: address,
            deliveryDate,
            message,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Order করা যায়নি"
        );
      }

      toast.success("Order সফলভাবে সম্পন্ন হয়েছে!");
      router.push("/dashboard/orders");
    } catch (error) {
      console.error("Order Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Order করা যায়নি"
      );
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDark
            ? "bg-gray-950 text-white"
            : "bg-gray-50 text-gray-900"
        }`}
      >
        Loading Pizza...
      </div>
    );
  }

  if (!pizza) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDark
            ? "bg-gray-950 text-white"
            : "bg-gray-50 text-gray-900"
        }`}
      >
        Pizza পাওয়া যায়নি।
        <Link
          href="/menu"
          className="ml-2 text-orange-500 underline"
        >
          Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <main
      className={`min-h-screen px-5 py-12 transition-colors ${
        isDark
          ? "bg-gray-950 text-white"
          : "bg-gray-50 text-gray-900"
      }`}
    >
      <div className="mx-auto max-w-6xl">
        <Link
          href="/menu"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-orange-500 hover:text-orange-600"
        >
          <ArrowLeft size={20} />
          Back to Menu
        </Link>

        <div className="grid gap-8 md:grid-cols-2">
          <div
            className={`overflow-hidden rounded-3xl shadow ${
              isDark ? "bg-gray-900" : "bg-white"
            }`}
          >
            <div className="relative h-80">
              <Image
                src={pizza.image}
                alt={pizza.name}
                fill
                unoptimized
                className="object-cover"
              />
            </div>

            <div className="p-8">
              <span
                className={`rounded-full px-4 py-2 text-sm ${
                  isDark
                    ? "bg-orange-950 text-orange-400"
                    : "bg-orange-50 text-orange-600"
                }`}
              >
                {pizza.category}
              </span>

              <h1
                className={`mt-5 text-3xl font-bold ${
                  isDark ? "text-white" : "text-gray-900"
                }`}
              >
                {pizza.name}
              </h1>

              <div className="mt-4 flex items-center gap-2 text-yellow-500">
                <Star size={19} fill="currentColor" />
                {pizza.rating} Customer Rating
              </div>

              <p
                className={`mt-5 leading-7 ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                {pizza.description}
              </p>

              <p className="mt-6 text-3xl font-bold text-orange-500">
                ৳{pizza.price}
              </p>
            </div>
          </div>

          <div
            className={`rounded-3xl p-8 shadow ${
              isDark ? "bg-gray-900" : "bg-white"
            }`}
          >
            <h2
              className={`mb-6 text-2xl font-bold ${
                isDark ? "text-white" : "text-gray-900"
              }`}
            >
              Place Your Order
            </h2>

            <form
              onSubmit={handleOrder}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block font-semibold">
                  Quantity
                </label>

                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.max(
                        1,
                        Math.min(20, Number(e.target.value))
                      )
                    )
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Delivery Address
                </label>

                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) =>
                    setAddress(e.target.value)
                  }
                  placeholder="Enter your full delivery address"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Delivery Date
                </label>

                <input
                  type="date"
                  required
                  min={new Date().toLocaleDateString("en-CA")}
                  value={deliveryDate}
                  onChange={(e) =>
                    setDeliveryDate(e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Special Instructions (Optional)
                </label>

                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) =>
                    setMessage(e.target.value)
                  }
                  placeholder="Any special request?"
                  className={inputClass}
                />
              </div>

              <div
                className={`rounded-xl p-5 ${
                  isDark
                    ? "bg-orange-950/40"
                    : "bg-orange-50"
                }`}
              >
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-orange-500">
                    ৳{pizza.price * quantity}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={ordering}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 font-bold text-white transition hover:bg-orange-600 disabled:opacity-60"
              >
                <ShoppingCart size={20} />
                {ordering
                  ? "Placing Order..."
                  : "Place Order"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PizzaDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-32 text-center">
          Loading Pizza...
        </div>
      }
    >
      <PizzaDetailsContent />
    </Suspense>
  );
}
