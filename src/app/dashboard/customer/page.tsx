"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  BriefcaseBusiness,
  RefreshCw,
  Loader2,
  UserRound,
  ArrowRight,
  Settings,
} from "lucide-react";

import {
  getMyCustomerBookings,
  type CustomerBooking,
} from "@/services/customer.service";

const getStatusStyle = (status: CustomerBooking["status"]) => {
  switch (status) {
    case "REQUESTED":
      return "bg-yellow-100 text-yellow-700";

    case "ACCEPTED":
      return "bg-blue-100 text-blue-700";

    case "PAID":
      return "bg-purple-100 text-purple-700";

    case "IN_PROGRESS":
      return "bg-indigo-100 text-indigo-700";

    case "COMPLETED":
      return "bg-green-100 text-green-700";

    case "DECLINED":
    case "CANCELLED":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
};

const formatStatus = (status: string) => {
  return status.replaceAll("_", " ");
};

const formatDate = (date: string) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function CustomerDashboardPage() {
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);

      const data = await getMyCustomerBookings();
      setBookings(data);
    } catch (error) {
      console.error("Failed to load customer bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "REQUESTED",
  ).length;

  const activeBookings = bookings.filter((booking) =>
    ["ACCEPTED", "PAID", "IN_PROGRESS"].includes(booking.status),
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "COMPLETED",
  ).length;

  const recentBookings = bookings.slice(0, 5);

  const stats = [
    {
      title: "Total Bookings",
      value: totalBookings,
      description: "All your bookings",
      icon: CalendarDays,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Requests",
      value: pendingBookings,
      description: "Waiting for approval",
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Active Bookings",
      value: activeBookings,
      description: "Currently in progress",
      icon: BriefcaseBusiness,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Completed Jobs",
      value: completedBookings,
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Customer Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Welcome back! Manage your bookings and home services.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-gray-900">
                    {loading ? (
                      <span className="text-xl">...</span>
                    ) : (
                      stat.value
                    )}
                  </h2>

                  <p className="mt-1 text-xs text-gray-400">
                    {stat.description}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-xl font-bold text-gray-900">Quick Actions</h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Find Service */}
          <Link
            href="/services"
            className="flex items-center justify-between rounded-xl bg-blue-600 p-5 text-white transition hover:bg-blue-700"
          >
            <div>
              <h3 className="text-lg font-semibold">Find a Service</h3>

              <p className="mt-1 text-sm text-blue-100">
                Explore available home services.
              </p>
            </div>

            <ArrowRight size={24} />
          </Link>

          {/* My Bookings */}
          <Link
            href="/dashboard/customer/bookings"
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 transition hover:bg-gray-50"
          >
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                My Bookings
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                View and manage your bookings.
              </p>
            </div>

            <ArrowRight size={24} className="text-blue-600" />
          </Link>

          {/* Account Settings */}
          <Link
            href="/dashboard/customer/settings"
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 transition hover:border-blue-300 hover:bg-blue-50"
          >
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Account Settings
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Manage profile and password.
              </p>
            </div>

            <Settings size={24} className="text-blue-600" />
          </Link>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Recent Bookings</h2>

            <p className="mt-1 text-sm text-gray-500">
              Your latest service booking activities.
            </p>
          </div>

          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="animate-spin text-blue-600" size={32} />

            <p className="mt-3 text-sm text-gray-500">
              Loading your bookings...
            </p>
          </div>
        ) : recentBookings.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="rounded-full bg-blue-50 p-4">
              <CalendarDays size={32} className="text-blue-600" />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              No bookings yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              You haven't booked any services yet. Explore our services and book
              your first home service.
            </p>

            <Link
              href="/services"
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Explore Services
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Service</th>
                    <th className="px-6 py-4">Technician</th>
                    <th className="px-6 py-4">Booking Date</th>
                    <th className="px-6 py-4">Time Slot</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {recentBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">
                          {booking.service?.name || "N/A"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="rounded-full bg-gray-100 p-2">
                            <UserRound size={16} className="text-gray-500" />
                          </div>

                          <span className="text-sm text-gray-700">
                            {booking.technician?.user?.name || "Not assigned"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDate(booking.bookingDate)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {booking.timeSlot}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        ${booking.service?.price ?? 0}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            booking.status,
                          )}`}
                        >
                          {formatStatus(booking.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-4 p-4 md:hidden">
              {recentBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {booking.service?.name || "N/A"}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {booking.technician?.user?.name || "Not assigned"}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                        booking.status,
                      )}`}
                    >
                      {formatStatus(booking.status)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-xs text-gray-400">Booking Date</p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {formatDate(booking.bookingDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Time Slot</p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {booking.timeSlot}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Price</p>

                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        ${booking.service?.price ?? 0}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/dashboard/customer/bookings`}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    View Booking Details
                    <ArrowRight size={15} />
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
