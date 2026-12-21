"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCog,
  CalendarDays,
  Wrench,
  ArrowRight,
  UserRound,
  FolderOpen,
  ClipboardList,
  Settings,
  Activity,
} from "lucide-react";
import { getAdminDashboardStats } from "@/services/admin.service";

interface AdminStats {
  totalUsers: number;
  totalTechnicians: number;
  totalBookings: number;
  totalServices: number;
}

const managementItems = [
  {
    title: "User Management",
    description: "Manage customers, technicians, and user accounts.",
    href: "/dashboard/admin/users",
    icon: Users,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Booking Management",
    description: "Monitor and manage all service bookings.",
    href: "/dashboard/admin/bookings",
    icon: CalendarDays,
    color: "bg-amber-100 text-amber-600",
  },
  {
    title: "Service Management",
    description: "Create and manage available home services.",
    href: "/dashboard/admin/services",
    icon: Wrench,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Category Management",
    description: "Organize and manage service categories.",
    href: "/dashboard/admin/categories",
    icon: FolderOpen,
    color: "bg-purple-100 text-purple-600",
  },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalTechnicians: 0,
    totalBookings: 0,
    totalServices: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminDashboardStats();

        setStats(data);
      } catch (err) {
        console.error("Failed to fetch admin statistics:", err);
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statItems = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: "Registered platform users",
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Technicians",
      value: stats.totalTechnicians,
      description: "Registered professionals",
      icon: UserCog,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      description: "All service bookings",
      icon: CalendarDays,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Total Services",
      value: stats.totalServices,
      description: "Available platform services",
      icon: Wrench,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="rounded-2xl bg-gradient-to-r from-slate-800 to-blue-900 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-200">
              Administration Panel
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Welcome to FixItNow Admin!
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Monitor your platform, manage users, oversee bookings, and keep
              everything running smoothly.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10">
            <Activity size={34} />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900">Platform Overview</h2>

          <p className="mt-1 text-sm text-gray-500">
            An overview of your platform activities.
          </p>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statItems.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {stat.title}
                    </p>

                    <h3 className="mt-3 text-3xl font-bold text-gray-900">
                      {loading ? "..." : stat.value}
                    </h3>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={24} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-500">{stat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Management */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900">
            Platform Management
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage different areas of your platform.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {managementItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
              >
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={25} />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>

                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {item.description}
                  </p>
                </div>

                <ArrowRight
                  size={20}
                  className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">Quick Actions</h2>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/dashboard/admin/users"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <UserRound size={18} />
            Manage Users
          </Link>

          <Link
            href="/dashboard/admin/bookings"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <ClipboardList size={18} />
            View Bookings
          </Link>

          <Link
            href="/dashboard/admin/settings"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <Settings size={18} />
            Settings
          </Link>
        </div>
      </section>
    </div>
  );
}
