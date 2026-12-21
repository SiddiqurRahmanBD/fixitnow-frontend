"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ClipboardList,
  UserRound,
  Settings,
} from "lucide-react";
import {
  getMyBookings,
  type TechnicianBooking,
} from "@/services/technician.service";

export default function TechnicianDashboard() {
  const [bookings, setBookings] = useState<TechnicianBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyBookings();
        setBookings(data);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const stats = [
    {
      title: "Total Bookings",
      value: bookings.length,
      description: "All assigned bookings",
      icon: CalendarDays,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Requests",
      value: bookings.filter((b) => b.status === "REQUESTED").length,
      description: "Waiting for your response",
      icon: Clock,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Completed Jobs",
      value: bookings.filter((b) => b.status === "COMPLETED").length,
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Declined Jobs",
      value: bookings.filter((b) => b.status === "DECLINED").length,
      description: "Declined booking requests",
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
  ];

  const recentBookings = bookings.slice(0, 5);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white sm:p-8">
        <p className="text-sm font-medium text-blue-100">
          Technician Dashboard
        </p>

        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
          Welcome to FixItNow!
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
          Manage your service requests, track your jobs, and provide excellent
          service to your customers.
        </p>

        <Link
          href="/dashboard/technician/bookings"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          View Booking Requests
          <ArrowRight size={18} />
        </Link>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900">Work Overview</h2>
          <p className="mt-1 text-sm text-gray-500">
            Track your service activities and performance.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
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

      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Recent Booking Requests
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review and manage your latest service requests.
            </p>
          </div>

          <Link
            href="/dashboard/technician/bookings"
            className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-gray-500">
            Loading bookings...
          </div>
        ) : error ? (
          <div className="py-12 text-center text-sm text-red-500">
            Unable to load bookings.
          </div>
        ) : recentBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="rounded-full bg-blue-50 p-5 text-blue-600">
              <ClipboardList size={32} />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              No Booking Requests
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              You do not have any booking requests yet. New customer requests
              will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {recentBookings.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {booking.service?.name || "Service"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Customer: {booking.customer?.name || "Unknown"}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {new Date(booking.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {booking.status.replaceAll("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-5 text-xl font-bold text-gray-900">Quick Actions</h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/dashboard/technician/bookings"
            className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <CalendarDays size={24} />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">Manage Bookings</h3>
              <p className="mt-1 text-sm text-gray-500">
                View your assigned jobs.
              </p>
            </div>

            <ArrowRight
              size={18}
              className="text-gray-400 group-hover:text-blue-600"
            />
          </Link>

          <Link
            href="/dashboard/technician/profile"
            className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <UserRound size={24} />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">My Profile</h3>
              <p className="mt-1 text-sm text-gray-500">
                Update your information.
              </p>
            </div>

            <ArrowRight
              size={18}
              className="text-gray-400 group-hover:text-blue-600"
            />
          </Link>

          <Link
            href="/dashboard/technician/availability"
            className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
              <Settings size={24} />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">Availability</h3>
              <p className="mt-1 text-sm text-gray-500">
                Manage your working schedule.
              </p>
            </div>

            <ArrowRight
              size={18}
              className="text-gray-400 group-hover:text-blue-600"
            />
          </Link>
        </div>
      </section>
    </div>
  );
}
