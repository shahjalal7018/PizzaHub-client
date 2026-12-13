
import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function SubscriptionSuccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-orange-50 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-lg">
        <CheckCircle className="mx-auto mb-5 text-green-600" size={70} />

        <h1 className="text-3xl font-bold text-gray-800">
          Payment Completed!
        </h1>

        <p className="mt-4 text-gray-600">
          Your Stripe Checkout has completed.
          Your Premium subscription is awaiting server verification.
        </p>

        <Link
          href="/vendor/subscription"
          className="mt-8 inline-block rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
        >
          Back to Subscription
        </Link>
      </div>
    </main>
  );
}
