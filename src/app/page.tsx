
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Pizza,
  ShoppingBag,
  Clock,
  Truck,
  Star,
  MapPin,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { useTheme } from "next-themes";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://pizzahub-server-o0rx.onrender.com";

interface PizzaItem {
  _id: string;
  name: string;
  category: string;
  price: number;
  rating?: number;
  image: string;
}

export default function Home() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [pizzas, setPizzas] = useState<PizzaItem[]>([]);
  const [loadingPizzas, setLoadingPizzas] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch Featured Pizzas from MongoDB
  useEffect(() => {
    const fetchFeaturedPizzas = async () => {
      try {
        const response = await fetch(`${API_URL}/api/menu`);

        if (!response.ok) {
          throw new Error("Failed to fetch featured pizzas");
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          setPizzas(data.slice(0, 3));
        } else {
          setPizzas([]);
        }
      } catch (error) {
        console.error("Featured Pizza Fetch Error:", error);
      } finally {
        setLoadingPizzas(false);
      }
    };

    fetchFeaturedPizzas();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <main className="min-h-screen bg-[#fffaf3] text-[#25201c] dark:bg-gray-950 dark:text-gray-100 transition-colors duration-300">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur border-b border-orange-100 dark:border-gray-700 transition-colors">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Pizza size={35} className="text-red-600" />
            <span className="text-2xl font-bold text-red-600">
              PizzaHub
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 font-medium">
            <Link href="/" className="hover:text-red-600">
              Home
            </Link>
            <Link href="/menu" className="hover:text-red-600">
              Browse Menu
            </Link>
            <Link href="#about" className="hover:text-red-600">
              About
            </Link>
            <Link href="#contact" className="hover:text-red-600">
              Contact
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {/* Dark / Light Mode Toggle */}
            <button
              onClick={() =>
                setTheme(theme === "dark" ? "light" : "dark")
              }
              className="w-11 h-11 rounded-full border border-orange-300 dark:border-gray-600 flex items-center justify-center hover:bg-orange-100 dark:hover:bg-gray-700 transition"
              aria-label="Toggle Theme"
              title="Toggle Dark / Light Mode"
            >
              {mounted && theme === "dark" ? (
                <Sun size={21} className="text-yellow-400" />
              ) : (
                <Moon size={21} className="text-gray-700 dark:text-gray-200" />
              )}
            </button>

            {isPending ? (
              <span>Loading...</span>
            ) : session?.user ? (
              <>
                <Link
                  href="/dashboard/profile"
                  className="font-semibold text-orange-600 hover:text-orange-700"
                >
                  Profile
                </Link>

                <Link
                  href="/dashboard"
                  className="bg-orange-600 text-white px-5 py-3 rounded-full hover:bg-orange-700 transition text-sm font-semibold"
                >
                  Dashboard
                </Link>

                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white px-5 py-3 rounded-full hover:bg-red-700 transition text-sm font-semibold flex items-center gap-2"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="font-semibold hover:text-red-600"
                >
                  Sign In
                </Link>

                <Link
                  href="/register"
                  className="bg-red-600 text-white px-5 py-3 rounded-full hover:bg-red-700 transition font-semibold"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-28">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-block bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 px-5 py-3 rounded-full font-semibold mb-8">
              🍕 Freshly Baked, Just for You
            </span>

            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Hot & Fresh Pizza
              <span className="block text-red-600 mt-3">
                Delivered to Your Door.
              </span>
            </h1>

            <p className="text-gray-600 dark:text-gray-300 text-lg mt-7 leading-8">
              Discover amazing local pizza restaurants, explore delicious
              menus and enjoy your favorite pizza anytime.
            </p>

            <div className="flex flex-wrap gap-4 mt-9">
              <Link
                href="/menu"
                className="bg-red-600 text-white px-7 py-4 rounded-full font-semibold hover:bg-red-700 transition"
              >
                Explore Menu
                <ArrowRight className="inline ml-2" size={19} />
              </Link>

              <Link
                href="/dashboard"
                className="border border-orange-300 dark:border-gray-600 px-7 py-4 rounded-full font-semibold hover:bg-orange-100 dark:hover:bg-gray-800 transition"
              >
                My Dashboard
              </Link>
            </div>

            <div className="flex gap-8 mt-10">
              <div>
                <h3 className="text-2xl font-bold">4.9/5</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Customer Rating
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold">30 min</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Fast Delivery
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <img
              src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=1200"
              alt="Fresh pizza"
              className="w-full h-[420px] md:h-[560px] object-cover rounded-[40px] shadow-2xl"
            />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white dark:bg-gray-900 py-16 transition-colors">
        <div className="max-w-7xl mx-auto px-6 grid sm:grid-cols-2 md:grid-cols-4 gap-8">
          {[
            {
              icon: Pizza,
              title: "Fresh Pizza",
              description: "Made with fresh ingredients.",
            },
            {
              icon: Clock,
              title: "Quick Service",
              description: "Fast and easy ordering.",
            },
            {
              icon: Truck,
              title: "Fast Delivery",
              description: "Delivered to your doorstep.",
            },
            {
              icon: Star,
              title: "Best Quality",
              description: "Delicious taste every time.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="text-center p-5">
                <div className="bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon size={30} />
                </div>

                <h3 className="font-bold text-lg">{item.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Pizzas */}
      <section id="menu" className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <span className="text-red-600 font-semibold">
            OUR SPECIAL MENU
          </span>

          <h2 className="text-4xl md:text-5xl font-bold mt-3">
            Popular Pizzas
          </h2>

          <p className="text-gray-500 dark:text-gray-400 mt-4">
            Discover our delicious and freshly baked pizzas.
          </p>
        </div>

        {loadingPizzas ? (
          <p className="text-center py-12 text-gray-500">
            Loading featured pizzas...
          </p>
        ) : pizzas.length === 0 ? (
          <p className="text-center py-12 text-gray-500">
            No featured pizzas available right now.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {pizzas.map((pizza, index) => (
              <motion.div
                key={pizza._id}
                whileHover={{ y: -8 }}
                className="bg-white dark:bg-gray-800 rounded-3xl overflow-hidden shadow-md border border-orange-100 dark:border-gray-700 transition-colors"
              >
                <img
                  src={pizza.image}
                  alt={pizza.name}
                  className="w-full h-60 object-cover"
                />

                <div className="p-6">
                  <p className="text-orange-600 dark:text-orange-400 text-sm font-semibold">
                    {pizza.category}
                  </p>

                  <h3 className="text-2xl font-bold mt-2">
                    {pizza.name}
                  </h3>

                  <div className="flex items-center justify-between mt-5">
                    <span className="text-xl font-bold text-red-600">
                      ৳{pizza.price}
                    </span>

                    <span className="flex items-center gap-1 text-sm">
                      <Star
                        size={17}
                        className="text-yellow-500 fill-yellow-500"
                      />
                      {pizza.rating ?? "New"}
                    </span>
                  </div>

                  <Link
                    href={`/menu/${pizza._id}`}
                    className="block text-center bg-red-600 text-white py-3 rounded-xl mt-5 hover:bg-red-700 transition font-semibold"
                  >
                    View Details
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 bg-orange-600 text-white px-8 py-4 rounded-full font-semibold hover:bg-orange-700 transition"
          >
            View All Pizzas
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className="bg-white dark:bg-gray-900 py-20 transition-colors"
      >
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <img
            src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1000"
            alt="Pizza"
            className="w-full h-[400px] object-cover rounded-3xl"
          />

          <div>
            <span className="text-red-600 font-semibold">
              ABOUT PIZZAHUB
            </span>

            <h2 className="text-4xl font-bold mt-4">
              We Make Every Pizza Special
            </h2>

            <p className="text-gray-600 dark:text-gray-300 leading-8 mt-6">
              PizzaHub is a pizza ordering platform designed to make
              discovering and ordering delicious pizzas easy and convenient.
              Enjoy your favorite flavors from the comfort of your home.
            </p>

            <Link
              href="/menu"
              className="inline-block mt-7 bg-red-600 text-white px-7 py-4 rounded-full hover:bg-red-700 transition font-semibold"
            >
              Explore Our Menu
            </Link>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="py-16 text-center px-6"
      >
        <MapPin className="mx-auto text-red-600 mb-4" size={35} />

        <h2 className="text-3xl font-bold">Ready to Order?</h2>

        <p className="text-gray-500 dark:text-gray-400 mt-3">
          Your favorite pizza is just a click away.
        </p>

        <Link
          href="/menu"
          className="inline-block mt-6 bg-red-600 text-white px-8 py-4 rounded-full hover:bg-red-700 transition"
        >
          Order Now
          <ShoppingBag className="inline ml-2" size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-[#211b17] text-white py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-5">
          <Link href="/" className="text-2xl font-bold text-red-400">
            🍕 PizzaHub
          </Link>

          <p className="text-gray-400 text-sm text-center">
            © 2026 PizzaHub. All rights reserved.
          </p>

          <Link href="/dashboard" className="text-gray-300 hover:text-white">
            Customer Dashboard
          </Link>
        </div>
      </footer>
    </main>
  );
}
