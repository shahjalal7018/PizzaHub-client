
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const userRole = session
  ? (session.user as { role?: string }).role?.toLowerCase()
  : undefined;

    console.log("ADMIN USER:", session?.user);
     console.log("ADMIN ROLE:", (session?.user as any)?.role);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (userRole !== "admin") {
      router.replace("/dashboard");
    }
  }, [session, isPending, router, userRole]);

  if (isPending || !session || userRole !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-semibold text-orange-600">
          Checking Admin Access...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
