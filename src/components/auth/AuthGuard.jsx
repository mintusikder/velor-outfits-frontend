
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function AuthGuard({
  children,
  role,
  redirectTo = "/login",
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace(redirectTo);
      return;
    }

    if (role && session.user.role !== role) {
      if (session.user.role === "admin") {
        router.replace("/admin/dashboard");
      } else {
        router.replace("/dashboard");
      }
    }
  }, [session, isPending, role, router, redirectTo]);

  if (isPending) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-sm text-gray-500 animate-pulse">
          Checking your session...
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  if (role && session.user.role !== role) {
    return null;
  }

  return children;
}
