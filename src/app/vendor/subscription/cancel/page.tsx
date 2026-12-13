
import Link from "next/link";
import { XCircle } from "lucide-react";

export default function SubscriptionCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-orange-50 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-lg">
        <XCircle className="mx-auto mb-5 text-red-500" size={70} />

        <h1 className="text-3xl font-bold text-gray-800">
          Payment Cancelled
        </h1>

        <p className="mt-4 text-gray-600">
          Your payment was cancelled. No subscription has been activated.
          You can try again anytime.
        </p>

        <Link
          href="/vendor/subscription"
          className="mt-8 inline-block rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
        >
          Try Again
        </Link>
      </div>
    </main>
  );
}
