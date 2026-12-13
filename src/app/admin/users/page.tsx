
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  Ban,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  image?: string;
  isBlocked?: boolean;
  subscriptionPlan?: string;
  createdAt?: string;
};

export default function ManageUsersPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const tokenResult = await authClient.token();

      if (tokenResult.error || !tokenResult.data?.token) {
        throw new Error("Could not get authentication token. Login again.");
      }

      const response = await fetch(
        "http://https://pizzahub-server-o0rx.onrender.com/api/admin/users",
        {
          headers: {
            Authorization: `Bearer ${tokenResult.data.token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load users");
      }

      setUsers(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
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

      loadUsers();
    }
  }, [session, isPending, router, loadUsers]);

  async function handleBlockToggle(user: User) {
    try {
      setUpdatingId(user.id);
      setError("");

      const tokenResult = await authClient.token();

      if (tokenResult.error || !tokenResult.data?.token) {
        throw new Error("Authentication token unavailable. Login again.");
      }

      const response = await fetch(
        `http://https://pizzahub-server-o0rx.onrender.com/api/admin/users/${encodeURIComponent(user.id)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenResult.data.token}`,
          },
          body: JSON.stringify({
            isBlocked: !user.isBlocked,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update user");
      }

      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id
            ? { ...item, isBlocked: !user.isBlocked }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Update failed"
      );
    } finally {
      setUpdatingId("");
    }
  }

  if (isPending || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if ((session.user as any).role !== "admin") {
    return null;
  }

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
          <div>
            <div className="flex items-center gap-3">
              <Users className="text-orange-600" size={32} />
              <h1 className="text-3xl font-bold text-gray-900">
                Manage Users
              </h1>
            </div>
            <p className="mt-2 text-gray-500">
              View and manage PizzaHub customer and vendor accounts.
            </p>
          </div>

          <button
            onClick={loadUsers}
            className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-white hover:bg-orange-700"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Users</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {users.length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Customers</p>
            <h2 className="mt-2 text-3xl font-bold text-blue-600">
              {users.filter((user) => user.role === "customer").length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Vendors</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-600">
              {users.filter((user) => user.role === "vendor").length}
            </h2>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="text-xl font-bold text-gray-900">
              All Registered Users
            </h2>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              No users found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-gray-50 text-sm text-gray-600">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Plan</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                              <Users size={20} />
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-gray-900">
                              {user.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                          {user.role}
                        </span>
                      </td>

                      <td className="p-4 capitalize text-gray-700">
                        {user.subscriptionPlan || "free"}
                      </td>

                      <td className="p-4">
                        {user.isBlocked ? (
                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-red-600">
                            <Ban size={16} />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-green-600">
                            <CheckCircle size={16} />
                            Active
                          </span>
                        )}
                      </td>

                      <td className="p-4">
                        {user.role === "admin" ? (
                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600">
                            <ShieldCheck size={16} />
                            Admin
                          </span>
                        ) : (
                          <button
                            disabled={updatingId === user.id}
                            onClick={() => handleBlockToggle(user)}
                            className={`rounded-lg px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                              user.isBlocked
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-red-600 hover:bg-red-700"
                            }`}
                          >
                            {updatingId === user.id
                              ? "Please wait..."
                              : user.isBlocked
                                ? "Unblock"
                                : "Block"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
