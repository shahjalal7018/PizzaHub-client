
"use client";

import { useSession, signOut, authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";

import {
  User,
  Mail,
  ShieldCheck,
  LayoutDashboard,
  ShoppingBag,
  LogOut,
  ArrowLeft,
  Camera,
} from "lucide-react";

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { theme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";

  useEffect(() => {
    if (session?.user?.image) {
      setImageUrl(session.user.image);
    }
  }, [session?.user?.image]);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("শুধু ছবির ফাইল নির্বাচন করো।");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("ছবির সাইজ 5MB-এর কম হতে হবে।");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);
    setMessage("");

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "ছবি আপলোড করা যায়নি।");
      }

      const updateResult = await authClient.updateUser({
        image: result.imageUrl,
      });

      if (updateResult.error) {
        throw new Error(updateResult.error.message);
      }

      setImageUrl(result.imageUrl);
      setMessage("ছবি সফলভাবে সংরক্ষণ হয়েছে!");

      await authClient.getSession();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "ছবি আপলোড করতে সমস্যা হয়েছে।"
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  if (isPending || !session) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDark ? "bg-gray-950 text-white" : "bg-orange-50 text-gray-900"
      }`}>
        Loading Profile...
      </div>
    );
  }

  const user = session.user;

  const infoCardClass = `rounded-2xl p-5 ${
    isDark ? "bg-gray-800" : "bg-gray-50"
  }`;

  const secondaryText = isDark ? "text-gray-400" : "text-gray-500";
  const primaryText = isDark ? "text-white" : "text-gray-900";

  return (
    <div className={`min-h-screen transition-colors ${
      isDark ? "bg-gray-950 text-white" : "bg-orange-50 text-gray-900"
    }`}>
      <header className={`shadow-sm ${
        isDark ? "bg-gray-900" : "bg-white"
      }`}>
        <div className="max-w-5xl mx-auto px-6 py-5 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-orange-600">
            🍕 PizzaHub
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-500 font-semibold"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-orange-500 font-semibold mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <h1 className={`text-3xl font-bold ${primaryText}`}>
          My Profile
        </h1>

        <p className={`${secondaryText} mt-2 mb-8`}>
          Your personal account information.
        </p>

        <div className={`rounded-3xl shadow-sm border overflow-hidden ${
          isDark
            ? "bg-gray-900 border-gray-800"
            : "bg-white border-gray-200"
        }`}>
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-10 text-center">
            <div className="relative w-28 h-28 mx-auto">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Profile Photo"
                  className="w-28 h-28 rounded-full object-cover border-4 border-white"
                />
              ) : (
                <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center">
                  <User size={45} className="text-orange-600" />
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="absolute bottom-0 right-0 bg-gray-900 text-white p-2 rounded-full hover:bg-gray-700 disabled:opacity-50"
                title="Upload Profile Photo"
              >
                <Camera size={18} />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />

            <h2 className="text-2xl font-bold text-white mt-4">
              {user.name || "Customer"}
            </h2>

            <p className="text-orange-100 mt-1">
              Customer Account
            </p>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="mt-4 bg-white text-orange-600 px-5 py-2 rounded-full font-semibold hover:bg-orange-50 disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload Profile Photo"}
            </button>

            {message && (
              <p className="mt-3 text-sm text-white">
                {message}
              </p>
            )}
          </div>

          <div className="p-6 md:p-10">
            <h3 className={`text-xl font-bold mb-6 ${
              isDark ? "text-white" : "text-gray-800"
            }`}>
              Personal Information
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div className={infoCardClass}>
                <div className="flex items-center gap-3 mb-3">
                  <User className="text-orange-500" />
                  <span className={`${secondaryText} text-sm`}>
                    Full Name
                  </span>
                </div>
                <p className={`font-semibold ${primaryText}`}>
                  {user.name || "Not provided"}
                </p>
              </div>

              <div className={infoCardClass}>
                <div className="flex items-center gap-3 mb-3">
                  <Mail className="text-orange-500" />
                  <span className={`${secondaryText} text-sm`}>
                    Email Address
                  </span>
                </div>
                <p className={`font-semibold break-all ${primaryText}`}>
                  {user.email || "Not provided"}
                </p>
              </div>

              <div className={infoCardClass}>
                <div className="flex items-center gap-3 mb-3">
                  <ShieldCheck className="text-green-500" />
                  <span className={`${secondaryText} text-sm`}>
                    Account Status
                  </span>
                </div>
                <p className="font-semibold text-green-500">
                  Active
                </p>
              </div>

              <div className={infoCardClass}>
                <div className="flex items-center gap-3 mb-3">
                  <User className="text-orange-500" />
                  <span className={`${secondaryText} text-sm`}>
                    Account Type
                  </span>
                </div>
                <p className={`font-semibold ${primaryText}`}>
                  Customer
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mt-10">
              <Link
                href="/dashboard"
                className="bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-700 flex items-center gap-2"
              >
                <LayoutDashboard size={18} />
                Dashboard
              </Link>

              <Link
                href="/dashboard/orders"
                className={`border border-orange-400 px-6 py-3 rounded-xl font-semibold flex items-center gap-2 ${
                  isDark
                    ? "text-orange-400 hover:bg-gray-800"
                    : "text-orange-700 hover:bg-orange-50"
                }`}
              >
                <ShoppingBag size={18} />
                My Orders
              </Link>
            </div>
          </div>
        </div>

        <p className={`text-center text-sm mt-8 ${secondaryText}`}>
          © 2026 PizzaHub. All rights reserved.
        </p>
      </main>
    </div>
  );
}
