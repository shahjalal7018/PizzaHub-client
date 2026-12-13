
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, authClient } from "@/lib/auth-client";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  Check,
  Crown,
  CreditCard,
  Moon,
  Sun,
} from "lucide-react";

export default function VendorSubscriptionPage() {
  const { data: session, isPending } = useSession();
  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const dark = mounted && theme === "dark";

  if (isPending) {
    return (
      <div className={`min-h-screen p-10 text-center ${
        dark ? "bg-gray-950 text-white" : "bg-white text-gray-800"
      }`}>
        Loading Subscription...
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
          Login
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

  const currentPlan =
    (session.user as any).subscriptionPlan || "free";

  async function handleUpgrade() {
    try {
      setLoading(true);
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token পাওয়া যায়নি। আবার Login করো।");
      }

      const response = await fetch(
        "http://https://pizzahub-server-o0rx.onrender.com/api/payment/create-checkout-session",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Payment session তৈরি করা যায়নি");
      }

      if (!data.url) {
        throw new Error("Stripe Checkout URL পাওয়া যায়নি");
      }

      window.location.href = data.url;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
      setLoading(false);
    }
  }

  const cardClass = dark
    ? "border-gray-700 bg-gray-900"
    : "bg-white";

  const mutedClass = dark ? "text-gray-400" : "text-gray-500";

  return (
    <main className={`min-h-screen p-6 transition-colors md:p-10 ${
      dark ? "bg-gray-950 text-white" : "bg-orange-50 text-gray-800"
    }`}>
      <div className="mx-auto max-w-5xl">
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

        <div className="mb-10">
          <h1 className="text-3xl font-bold">
            Vendor Subscription
          </h1>

          <p className={`mt-2 ${mutedClass}`}>
            Choose the plan that works best for your restaurant.
          </p>

          <p className="mt-4 font-semibold">
            Current Plan:{" "}
            <span className="text-orange-600 uppercase">
              {currentPlan}
            </span>
          </p>
        </div>

        {error && (
          <div className={`mb-6 rounded-lg border p-4 ${
            dark
              ? "border-red-800 bg-red-950 text-red-300"
              : "border-red-300 bg-red-50 text-red-700"
          }`}>
            {error}
          </div>
        )}

        <div className="grid gap-7 md:grid-cols-2">
          <div className={`rounded-2xl border p-8 shadow ${cardClass}`}>
            <CreditCard size={36} className="mb-5 text-orange-600" />

            <h2 className="text-2xl font-bold">Free Plan</h2>
            <p className="mt-2 text-3xl font-bold">৳0</p>
            <p className={`mt-2 ${mutedClass}`}>
              For getting started
            </p>

            <div className="my-7 space-y-4">
              <p className="flex items-center gap-2">
                <Check className="text-green-600" size={20} />
                Up to 3 active menu items
              </p>
              <p className="flex items-center gap-2">
                <Check className="text-green-600" size={20} />
                Customer order management
              </p>
              <p className="flex items-center gap-2">
                <Check className="text-green-600" size={20} />
                Vendor dashboard
              </p>
            </div>

            <button
              disabled
              className={`w-full rounded-lg border p-3 font-semibold ${
                dark
                  ? "border-gray-700 text-gray-400"
                  : "text-gray-500"
              }`}
            >
              {currentPlan === "free" ? "Current Plan" : "Free Plan"}
            </button>
          </div>

          <div className={`rounded-2xl border-2 border-orange-500 p-8 shadow-lg ${cardClass}`}>
            <Crown size={36} className="mb-5 text-orange-600" />

            <h2 className="text-2xl font-bold">Premium Plan</h2>

            <p className="mt-2 text-3xl font-bold text-orange-600">
              ৳1,000 / month
            </p>

            <p className={`mt-2 ${mutedClass}`}>
              For growing restaurants
            </p>

            <div className="my-7 space-y-4">
              <p className="flex items-center gap-2">
                <Check className="text-green-600" size={20} />
                Unlimited active menu items
              </p>
              <p className="flex items-center gap-2">
                <Check className="text-green-600" size={20} />
                Customer order management
              </p>
              <p className="flex items-center gap-2">
                <Check className="text-green-600" size={20} />
                Premium vendor membership
              </p>
              <p className="flex items-center gap-2">
                <Check className="text-green-600" size={20} />
                Subscription management
              </p>
            </div>

            <button
              onClick={handleUpgrade}
              disabled={loading || currentPlan === "premium"}
              className="w-full rounded-lg bg-orange-600 p-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : currentPlan === "premium"
                  ? "Premium Active"
                  : "Upgrade to Premium"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
