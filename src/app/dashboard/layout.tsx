"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../(auth)/context/auth-context";


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    // Login না থাকলে login page-এ পাঠাবে
    if (!user) {
      router.replace("/login");
      return;
    }

    // Role অনুযায়ী dashboard access
    const dashboardRoutes = {
      CUSTOMER: "/dashboard/customer",
      TECHNICIAN: "/dashboard/technician",
      ADMIN: "/dashboard/admin",
    };

    const allowedRoute = dashboardRoutes[user.role];

    if (!pathname.startsWith(allowedRoute)) {
      router.replace(allowedRoute);
    }
  }, [user, loading, pathname, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  const allowedRoute = {
    CUSTOMER: "/dashboard/customer",
    TECHNICIAN: "/dashboard/technician",
    ADMIN: "/dashboard/admin",
  }[user.role];

  if (!pathname.startsWith(allowedRoute)) {
    return null;
  }

  return <>{children}</>;
}
