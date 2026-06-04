"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/lib/api";

interface Props {
  allow: Role[];
  children: React.ReactNode;
}

export function RouteGuard({ allow, children }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
    } else if (!allow.includes(user.role)) {
      if (user.role === "admin") router.replace("/admin");
      else if (user.role === "owner") router.replace("/owner");
      else router.replace("/stores");
    }
  }, [user, loading, router, allow]);

  if (loading || !user || !allow.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
