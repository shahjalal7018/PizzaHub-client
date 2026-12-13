
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession, authClient } from "@/lib/auth-client";
import { useTheme } from "next-themes";
import { ArrowLeft, Upload, PlusCircle, Moon, Sun } from "lucide-react";

export default function AddMenuPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Classic");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const dark = mounted && theme === "dark";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!session || (session.user as any).role !== "vendor") {
      setError("Only vendors can add menu items.");
      return;
    }

    if (!image) {
      setError("Please select a pizza image.");
      return;
    }

    setLoading(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (tokenResult.error || !token) {
        throw new Error("Authentication token পাওয়া যায়নি। আবার Login করো।");
      }

      const formData = new FormData();
      formData.append("image", image);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok || !uploadData.imageUrl) {
        throw new Error(uploadData.error || "Image upload failed.");
      }

      const response = await fetch("http://https://pizzahub-server-o0rx.onrender.com/api/menu", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          category,
          price: Number(price),
          description,
          image: uploadData.imageUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add menu item.");
      }

      setSuccess("Pizza added successfully!");

      setTimeout(() => {
        router.push("/vendor/menu");
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className={`min-h-screen p-10 text-center ${
        dark ? "bg-gray-950 text-white" : "bg-white text-gray-800"
      }`}>
        Loading...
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
          login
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

  const inputClass = `w-full rounded-lg border p-3 outline-orange-500 ${
    dark
      ? "border-gray-700 bg-gray-800 text-white placeholder:text-gray-400"
      : "border-gray-300 bg-white text-gray-900"
  }`;

  return (
    <main className={`min-h-screen px-4 py-10 transition-colors ${
      dark ? "bg-gray-950 text-white" : "bg-orange-50 text-gray-800"
    }`}>
      <div className={`mx-auto max-w-2xl rounded-2xl p-6 shadow-lg md:p-8 ${
        dark ? "bg-gray-900" : "bg-white"
      }`}>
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
              type="button"
              onClick={() => setTheme(dark ? "light" : "dark")}
              className={`rounded-lg p-3 ${
                dark
                  ? "bg-gray-800 text-yellow-400 hover:bg-gray-700"
                  : "bg-orange-50 text-gray-700 hover:bg-orange-100"
              }`}
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          )}
        </div>

        <h1 className="mb-2 text-3xl font-bold">
          Add Menu Item
        </h1>

        <p className={`mb-8 ${
          dark ? "text-gray-400" : "text-gray-500"
        }`}>
          Add a new pizza to your restaurant menu.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block font-semibold">Pizza Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Chicken Tikka Pizza"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              <option>Classic</option>
              <option>Chicken</option>
              <option>Cheese</option>
              <option>Vegetarian</option>
              <option>Special</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold">Price (৳)</label>
            <input
              type="number"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              placeholder="Enter price"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              placeholder="Describe your pizza..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Pizza Image</label>
            <label className={`flex cursor-pointer items-center justify-center gap-3 rounded-lg border-2 border-dashed border-orange-400 p-6 text-orange-600 hover:bg-orange-50/10 ${
              dark ? "bg-gray-800" : "bg-white"
            }`}>
              <Upload size={22} />
              {image ? image.name : "Choose Pizza Image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && <p className="text-sm text-green-600">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 p-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
          >
            <PlusCircle size={20} />
            {loading ? "Adding Pizza..." : "Add Pizza"}
          </button>
        </form>
      </div>
    </main>
  );
}
