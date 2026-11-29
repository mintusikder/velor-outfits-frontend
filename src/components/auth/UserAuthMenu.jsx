
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";

export default function UserAuthMenu() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const handleLogout = async () => {
    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            router.replace("/");
            router.refresh();
          },
        },
      });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (isPending) {
    return (
      <div className="h-9 w-20 rounded bg-gray-100 animate-pulse" />
    );
  }

  if (!session?.user) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href="/login"
          className="text-sm font-medium hover:underline"
        >
          Sign In
        </Link>

        <Link
          href="/register"
          className="rounded-md bg-black px-4 py-2 text-white text-sm"
        >
          Register
        </Link>
      </div>
    );
  }

  const user = session.user;
  const isAdmin = user.role === "admin";

  return (
    <div className="flex items-center gap-3">
      <Link
        href={isAdmin ? "/admin/dashboard" : "/dashboard"}
        className="flex items-center gap-2"
      >
        {user.image ? (
          <img
            src={user.image}
            alt={user.name || "Profile"}
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <div className="h-9 w-9 rounded-full bg-black text-white flex items-center justify-center font-semibold">
            {(user.name || user.email || "U")
              .charAt(0)
              .toUpperCase()}
          </div>
        )}

        <span className="hidden sm:block text-sm font-medium">
          {user.name || "Account"}
        </span>
      </Link>

      <button
        onClick={handleLogout}
        className="text-sm text-gray-500 hover:text-black"
      >
        Logout
      </button>
    </div>
  );
}
