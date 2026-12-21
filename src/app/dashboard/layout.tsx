"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";


import Sidebar from "@/components/shared/sidebar";
import { useAuth } from "../(auth)/context/auth-context";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const dashboardRoutes = {
    CUSTOMER: "/dashboard/customer",
    TECHNICIAN: "/dashboard/technician",
    ADMIN: "/dashboard/admin",
  };

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    const allowedRoute = dashboardRoutes[user.role];

    if (pathname !== allowedRoute && !pathname.startsWith(`${allowedRoute}/`)) {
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

  const allowedRoute = dashboardRoutes[user.role];

  if (pathname !== allowedRoute && !pathname.startsWith(`${allowedRoute}/`)) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="relative h-full">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="flex-1 bg-black/40"
            aria-label="Close sidebar"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="min-w-0 flex-1">
        {/* Mobile Header */}
        <header className="flex h-16 items-center border-b bg-white px-4 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-2 text-gray-600 hover:bg-gray-100"
            aria-label="Open sidebar"
          >
            <Menu size={24} />
          </button>

          <h2 className="ml-3 text-lg font-bold text-blue-600">FixItNow</h2>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
